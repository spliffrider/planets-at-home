"""Exercise the Gaia command using only synthetic visits and mocked services."""
import hashlib
import io
import json
import tempfile
import unittest
import zipfile
from contextlib import redirect_stderr, redirect_stdout
from http.client import IncompleteRead
from pathlib import Path
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

import hunt
import seed_queue


SOURCE = "9007199254740993"  # preserve IDs above the exact integer range of float
TITLE = f"[Gaia DR4 {SOURCE}] G-band search"


def archive_result(count=61):
    # Deliberately unordered by time. Only the normalized input should be hashed.
    visits = {i: (1500. + i, 12.1234561, 1.2341) for i in reversed(range(count))}
    return "unused-archive-metadata", {SOURCE: visits}


class HuntTests(unittest.TestCase):
    def setUp(self):
        root = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.out = root / "local-only"
        self.dest = self.out / f"gaia-{SOURCE}"
        self.enterContext(patch.object(hunt, "ROOT", root))
        self.github = self.enterContext(patch("urllib.request.urlopen"))
        self.field = self.enterContext(patch("seed_queue.fetch"))
        self.archive = self.enterContext(patch.object(hunt, "read_visits",
                                                      return_value=archive_result()))

    def invoke(self, status, *args):
        log = io.StringIO()
        with redirect_stdout(log), redirect_stderr(log):
            code = hunt.main(["--out", str(self.out), *args])
        self.assertEqual(code, status, log.getvalue())
        return log.getvalue()

    def test_explicit_source_bypasses_selection_and_prepares_only_a_preview(self):
        log = self.invoke(0, "--source", SOURCE)
        self.github.assert_not_called()
        self.field.assert_not_called()
        self.archive.assert_called_once_with([SOURCE])
        report = json.loads((self.dest / "report.json").read_bytes())
        self.assertEqual(report["source_id"], SOURCE)
        self.assertEqual(report["result"]["verdict"], "No convincing signal")
        rows = [[float(day), 12.123456, 1.234] for day in range(61)]
        raw = json.dumps(rows, separators=(",", ":")).encode()
        self.assertEqual(report["input_sha256"], hashlib.sha256(raw).hexdigest())
        url = log.splitlines()[-1]
        self.assertIn(url, (self.dest / "review.md").read_text())
        parts = urlsplit(url)
        self.assertEqual(parts.scheme, "https")
        self.assertEqual(parts.netloc, "github.com")
        self.assertEqual(parts.path, f"/{hunt.REPO}/issues/new")
        params = parse_qs(parts.query)
        self.assertEqual(params["title"], [TITLE])
        body = params["body"][0]
        self.assertIn("No convincing signal", body)
        self.assertIn(report["input_sha256"], body)
        self.assertIn(f"--source {SOURCE}", body)
        for marker in (str(self.out), "local-only", "unused-archive-metadata", "12.123456"):
            self.assertNotIn(marker, body)

    def test_reject_invalid_source_before_any_request_or_write(self):
        for bad in ("0", "042", "-1", "42\nextra", "../42", str(2**63)):
            with self.subTest(source=bad):
                self.invoke(2, "--source", bad)
        self.github.assert_not_called()
        self.archive.assert_not_called()
        self.assertFalse(self.out.exists())

    def test_local_report_is_preserved_even_for_explicit_source(self):
        self.dest.mkdir(parents=True)
        prior = self.dest / "review.md"
        prior.write_text("Notes")
        self.invoke(2, "--source", SOURCE)
        self.archive.assert_not_called()
        self.assertEqual(prior.read_text(), "Notes")

    def test_default_uses_only_dr4_column_and_skips_reported_or_local(self):
        index = hunt.ROOT / "research/archive/targets/TESS.md"
        index.parent.mkdir(parents=True)
        index.write_text("| Search | Gaia DR4 | Other |\n|---|---|---|\n"
                         "| A | 123 | 999 |\n| B | 456 | 998 |\n"
                         f"| C | {SOURCE} | 997 |\n")
        (self.out / "gaia-123").mkdir(parents=True)
        first = [{"title": "other", "body": TITLE}] * 100
        last = [{"title": "[Gaia DR4 456] G-band search", "state": "closed"},
                {"title": TITLE + " extra"}, {"title": TITLE, "pull_request": {}}]
        self.github.side_effect = [io.BytesIO(json.dumps(page).encode()) for page in (first, last)]
        self.invoke(0)
        self.archive.assert_called_once_with([SOURCE])
        self.assertEqual(self.github.call_count, 2)
        self.assertIn("page=2", self.github.call_args.args[0])

    def test_field_cursor_skips_reported_and_stops_without_another_page(self):
        self.field.return_value = f"source_id\n{SOURCE}\n".encode()
        self.github.return_value = io.BytesIO(json.dumps([{"title": TITLE}]).encode())
        log = self.invoke(0, "--field", "120", "-20", "--after", "42")
        self.field.assert_called_once()
        self.assertIn("source_id > 42 ORDER BY", self.field.call_args.args[1]["QUERY"])
        self.assertIn(f"--after {SOURCE}", log)
        self.archive.assert_not_called()
        self.assertFalse(self.out.exists())

    def test_failed_issue_lookup_does_not_assign_a_source(self):
        self.field.return_value = f"source_id\n{SOURCE}\n".encode()
        self.github.side_effect = TimeoutError("offline")
        self.invoke(2, "--field", "120", "-20")
        self.archive.assert_not_called()
        self.assertFalse(self.out.exists())

    def test_archive_failure_or_empty_response_never_records_a_miss(self):
        for response in (TimeoutError("offline"), IncompleteRead(b"partial"),
                         zipfile.BadZipFile(), archive_result(0)):
            with self.subTest(response=response):
                self.archive.side_effect = [response]
                log = self.invoke(2, "--source", SOURCE)
                self.assertIn("Check incomplete", log)
                self.assertNotIn("No convincing signal", log)
                self.assertNotIn("issues/new", log)
                self.assertFalse(self.out.exists())

    def test_truncated_field_csv_is_an_incomplete_check(self):
        self.field.return_value = b'source_id\n"unterminated'
        log = self.invoke(2, "--field", "120", "-20")
        self.assertIn("Check incomplete", log)
        self.github.assert_not_called()
        self.archive.assert_not_called()
        self.assertFalse(self.out.exists())

    def test_missing_votable_data_never_produces_a_finding(self):
        stream = io.BytesIO()
        with zipfile.ZipFile(stream, "w") as archive:
            archive.writestr("empty.xml", "<VOTABLE><RESOURCE/></VOTABLE>")
        self.field.return_value = stream.getvalue()
        self.archive.side_effect = seed_queue.read_visits
        log = self.invoke(2, "--source", SOURCE)
        self.assertIn("Check incomplete", log)
        self.assertNotIn("issues/new", log)
        self.assertFalse(self.out.exists())

    def test_sparse_valid_data_is_inconclusive(self):
        self.archive.return_value = archive_result(20)
        self.invoke(0, "--source", SOURCE)
        report = json.loads((self.dest / "report.json").read_bytes())
        self.assertEqual(report["result"]["verdict"], "Insufficient coverage")

    def test_example_keeps_both_sources_offline_and_creates_no_review(self):
        path = hunt.ROOT / "planet-relay/data/gaia.csv"
        path.parent.mkdir(parents=True)
        path.write_text("source,elapsed_day,G_mag,sigma_mmag\n" + "".join(
            f"{name},{day},12.,1.\n" for name in ("Larch", "Maple") for day in range(61)))
        log = self.invoke(0, "--example")
        self.assertIn("Larch", log)
        self.assertIn("Maple", log)
        self.github.assert_not_called()
        self.field.assert_not_called()
        self.archive.assert_not_called()
        self.assertFalse(self.out.exists())
