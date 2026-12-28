"""PH1 exercises use fictional TGLC products, fake issues and a mocked GitHub CLI."""
import io
import json
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

import numpy as np
from astropy.io import fits

from planet_hunt import cli, output, tasks, volunteer


ROW = dict(tic="42", gaia_dr3="1234567890123456789",
           early="26", early_camera="1", early_ccd="2",
           late="27", late_camera="3", late_ccd="4")
TASK = "PH1-42"
TITLE = "[PH1-42] TGLC check"


def tglc(sector):
    samples = 48 if sector == 26 else 144
    t = 2000 + (sector - 26) * 28 + np.arange(samples * 12) / samples
    y = np.where(abs((t - 2001 + 1.25) % 2.5 - 1.25) < .05, .99, 1.)
    primary = fits.PrimaryHDU()
    primary.header.update(TELESCOP="TESS", SECTOR=sector, GAIADR3=ROW["gaia_dr3"],
                          TICID=42, RA_OBJ=120., DEC_OBJ=-20., TIMESYS="TDB")
    table = fits.BinTableHDU.from_columns([
        fits.Column(name="time", format="D", array=t),
        fits.Column(name="cal_aper_flux", format="E", array=y),
        fits.Column(name="TESS_flags", format="J", array=np.arange(len(t)) == 0),
        fits.Column(name="TGLC_flags", format="J", array=np.arange(len(t)) == 1),
    ])
    table.header.update(BJDREFI=2457000, TIMEUNIT="d")
    stream = io.BytesIO()
    fits.HDUList([primary, table]).writeto(stream)
    return stream.getvalue()


class VolunteerTests(unittest.TestCase):
    def setUp(self):
        self.base = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.folder = self.base / TASK
        self.log = self.enterContext(redirect_stdout(io.StringIO()))
        self.enterContext(patch.object(volunteer, "worklist", return_value={TASK: ROW}))
        self.enterContext(patch.object(output, "plot"))
        self.issues = self.enterContext(patch.object(volunteer, "get", return_value=b"[]"))
        self.download = self.enterContext(patch.object(tasks, "get"))
        self.run = self.enterContext(patch.object(volunteer.subprocess, "run"))
        self.run.return_value.returncode = 0

    def test_skip_reported_and_local_prefer_short_gap_then_stop(self):
        rows = {f"PH1-{i}": ROW for i in range(3)}
        rows[TASK] = dict(ROW, late="31")
        (self.base / "PH1-1").mkdir()
        seen = {"PH1-0"}
        self.assertEqual(volunteer.choose(rows, seen, self.base), "PH1-2")
        seen.add("PH1-2")
        self.assertEqual(volunteer.choose(rows, seen, self.base), TASK)
        self.issues.return_value = json.dumps([{"title": TITLE}])
        volunteer.one(self.base)
        self.download.assert_not_called()
        self.run.assert_not_called()
        self.assertFalse(self.folder.exists())

    def test_parse_only_exact_titles_across_pages_excluding_pull_requests(self):
        page = [{"title": "other", "body": TITLE}] * 100
        last = [{"title": TITLE}, {"title": "[PH1-7] TGLC check", "pull_request": {}},
                {"title": "[PH1-8] TGLC check extra"}, {"title": "prefix " + TITLE}]
        self.issues.side_effect = [json.dumps(page), json.dumps(last)]
        self.assertEqual(volunteer.reported(), {TASK})
        self.assertEqual(self.issues.call_count, 2)
        self.assertIn("page=2", self.issues.call_args.args[0])
        self.run.assert_not_called()

    def test_unknown_task_and_wrong_product_fail_closed(self):
        with self.assertRaises(ValueError):
            volunteer.one(self.base, "unlisted")
        self.download.assert_not_called()
        self.download.return_value = tglc(26)
        with self.assertRaises(ValueError):
            tasks.observe(dict(ROW, tic="43"), "early")

    def make_review(self):
        plan = self.folder / "plan.json"

        def download(url, limit):
            if url == tasks.product(ROW, "early"):
                self.assertFalse(plan.exists())
                return tglc(26)
            self.assertEqual(url, tasks.product(ROW, "late"))
            self.assertTrue(plan.is_file(), "Save the plan before opening later data")
            return tglc(27)

        self.download.side_effect = download
        volunteer.one(self.base, TASK)
        self.assertEqual(self.download.call_count, 2)
        self.issues.assert_not_called()
        self.run.assert_not_called()
        return self.folder / "review" / "report.json"

    def test_both_cadences_and_quality_flags(self):
        record = json.loads(self.make_review().read_bytes())
        for key, cadence in [("plan", 1800), ("check", 600)]:
            src = record[key]["source"]
            self.assertEqual(src["cadence_seconds"], cadence)
            self.assertEqual(src["kept"], src["rows"] - 2)

    def test_preview_and_explicit_publication_use_same_allowed_fields_only(self):
        path = self.make_review()
        marker = "LOCAL-ONLY-NOTES"
        path.with_name("review.md").write_text(marker)
        record = json.loads(path.read_bytes())
        record["check"]["warnings"] = [marker]
        record["check"]["source"]["url"] = marker
        path.write_text(json.dumps(record))
        args = ["share", str(self.folder)]
        self.assertEqual(cli.main(args), 0)
        self.issues.assert_not_called()
        self.run.assert_not_called()
        preview = parse_qs(urlsplit(self.log.getvalue().splitlines()[-1]).query)
        self.assertEqual(preview["title"], [TITLE])
        body = preview["body"][0]
        self.assertIn("TIC 42", body)
        self.assertNotIn(marker, body)
        self.assertNotIn(str(self.base), body)
        self.assertEqual(cli.main(args + ["--publish"]), 0)
        self.issues.assert_called_once()
        self.run.assert_called_once()
        command = self.run.call_args.args[0]
        self.assertEqual(command[:3], ["gh", "issue", "create"])
        self.assertEqual(command[command.index("--title") + 1], TITLE)
        self.assertEqual(command[command.index("--body") + 1], body)

    def test_duplicate_is_never_posted(self):
        self.make_review()
        self.issues.return_value = json.dumps([{"title": TITLE}])
        with self.assertRaises(ValueError):
            volunteer.share(self.folder, publish=True)
        self.run.assert_not_called()

    def test_reject_modified_plan_identity_and_untrusted_values_before_publication(self):
        path = self.make_review()
        raw = path.read_bytes()
        for key, field, value in [("source", "tic", 43), ("source", "sha256", "bad"),
                                  ("primary", "positive", 1000), ("primary", "count", True),
                                  ("primary", "median_ppt", "arbitrary text")]:
            with self.subTest(field=field), self.assertRaises(ValueError):
                record = json.loads(raw)
                record["check"][key][field] = value
                path.write_text(json.dumps(record))
                volunteer.share(self.folder, publish=True)
        path.write_bytes(raw)
        plan = self.folder / "plan.json"
        plan.write_bytes(plan.read_bytes() + b" ")
        with self.assertRaises(ValueError):
            volunteer.share(self.folder, publish=True)
        self.issues.assert_not_called()
        self.run.assert_not_called()
