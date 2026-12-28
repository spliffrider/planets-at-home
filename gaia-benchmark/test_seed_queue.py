"""Offline tests. Run python -B -m unittest discover -s gaia-benchmark -p test_seed_queue.py."""
import copy
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.request import Request

import seed_queue as seed


FIELD = """SELECT TOP 8 source_id FROM gaiadr4.gaia_source
WHERE 1=CONTAINS(POINT('ICRS',ra,dec),CIRCLE('ICRS',120.0,-20.0,0.5))
AND phot_g_mean_mag BETWEEN 10 AND 15 AND phot_g_n_obs >= 600
AND phot_variable_best_class IS NULL ORDER BY source_id"""


def page(ids):
    return ("source_id\n" + "".join(f"{sid}\n" for sid in ids)).encode()


class TestPublicProduct(unittest.TestCase):
    def test_denial_never_retries_or_attaches_login_information(self):
        body = io.BytesIO(b"private")
        with patch("seed_queue.urllib.request.build_opener") as opener:
            request = opener.return_value.open
            request.side_effect = HTTPError(seed.ENDPOINT, 429, "busy", {"Retry-After": "7200"}, body)
            with self.assertRaises(HTTPError) as caught:
                seed.read_visits(["9007199254740993"])
            self.assertTrue(body.closed)
            self.assertEqual(caught.exception.headers["Retry-After"], "7200")
            request.assert_called_once()
            self.assertEqual(request.call_args.kwargs, {"timeout": 300})
            url, = request.call_args.args
            self.assertTrue(url.startswith(seed.ENDPOINT + "?RELEASE=Gaia+DR4"))
            self.assertNotIn("login", url)

    def test_public_download_redirect_is_limited_to_the_archive_data_service(self):
        handler = seed._ProductRedirect()
        def redirect(target):
            return handler.redirect_request(Request(seed.ENDPOINT), None, 303, "See Other", {}, target)
        self.assertEqual(handler.max_redirections, 1)
        safe = "https://gea.esac.esa.int/data-server/product/example.zip"
        self.assertEqual(redirect(safe).full_url, safe)
        for target in (seed.ENDPOINT, seed.ENDPOINT + "?action=login",
                       "https://login.example.invalid/data-server/data",
                       "https://gea.esac.esa.int/login", "https://gea.esac.esa.int/data-server/login",
                       "https://gea.esac.esa.int/data-server/%2E%2E/login",
                       "http://gea.esac.esa.int/data-server/product/example.zip"):
            self.assertIsNone(redirect(target))

    def test_login_html_is_never_interpreted_as_a_product(self):
        with patch("seed_queue.urllib.request.build_opener") as opener:
            request = opener.return_value.open
            response = request.return_value.__enter__.return_value
            response.headers.get_content_type.return_value = "text/html"
            with self.assertRaises(seed.UnexpectedProductPage):
                seed.read_visits(["9007199254740993"])
            request.assert_called_once()
            response.read.assert_not_called()


class TestSelection(unittest.TestCase):
    def setUp(self):
        self.fetch = self.enterContext(patch.object(seed, "fetch"))
        self.data = {"batches": [], "targets": []}

    def test_stale_writer_cannot_erase_another_import(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "test.json"
            seed.save_catalog(path, None, self.data)
            with self.assertRaises(RuntimeError):
                seed.save_catalog(path, None, {"batches": [{"query": "late writer"}]})
            self.assertEqual(json.loads(path.read_bytes()), self.data)
            self.assertFalse(path.with_suffix(".tmp").exists())

    def test_resume_legacy_and_skip_overlapping_sources(self):
        ids = [str(9007199254740993 + i) for i in range(17)]
        self.data["batches"] = [
            {"query": FIELD, "requested": ids[:8]},
            {"query": seed.selection_query(121, -20), "requested": [ids[8], ids[9], ids[15]]},
        ]
        self.data["targets"] = [{"source": ids[0]}, {"source": ids[8]}]
        original = copy.deepcopy(self.data)
        self.fetch.side_effect = [page(ids[8:16]), page([ids[16]])]
        times = [range(60), range(49), [0, *range(100, 150)], [*range(50), 100], []]
        stars = {sid: {day: (day, 12, 1) for day in days} for sid, days in zip(ids[10:15], times)}
        with patch.object(seed, "read_visits", return_value=("hash", stars)) as read:
            batch = seed.append_page(self.data, 120, -20)
            read.assert_called_once_with(ids[10:15])
        self.assertIn(f"source_id > {ids[7]} ORDER BY", batch["query"])
        self.assertEqual(self.fetch.call_args.args[1]["QUERY"], batch["query"])
        self.assertEqual(batch["selected"], ids[8:16])
        self.assertEqual(batch["accepted"], [ids[10]])
        self.assertEqual(self.data["targets"][:2], original["targets"])
        self.assertEqual(self.data["batches"][:2], original["batches"])
        self.assertCountEqual([row["reason"] for row in batch["skipped"]], [
            "already_queued", "already_requested", "already_requested", "too_few_visits",
            "too_few_early_visits", "too_few_later_visits", "too_few_visits"])
        self.assertFalse(batch["complete"])
        with patch.object(seed, "read_visits", return_value=("hash2", {ids[16]: {}})):
            last = seed.append_page(self.data, 120, -20)
        self.assertIn(f"source_id > {ids[15]} ORDER BY", last["query"])
        self.assertTrue(last["complete"])
        self.assertIsNone(seed.append_page(self.data, 120, -20))
        self.assertEqual(self.fetch.call_count, 2)

    def test_duplicate_only_page_then_empty_page(self):
        ids = list(map(str, range(1, 9)))
        self.data["batches"].append({"query": "another field", "requested": ids})
        self.fetch.side_effect = [page(ids), page([])]
        first = seed.append_page(self.data, 120, -20)
        self.assertEqual(first["requested"], [])
        self.assertIsNone(first["archiveSha256"])
        self.assertFalse(first["complete"])
        last = seed.append_page(self.data, 120, -20)
        self.assertIn("source_id > 8 ORDER BY", last["query"])
        self.assertTrue(last["complete"])
        self.assertIsNone(seed.append_page(self.data, 120, -20))
        self.assertEqual(self.fetch.call_count, 2)

    def test_failed_pages_never_advance(self):
        self.data["batches"].append({"query": FIELD, "requested": ["4"]})
        original = copy.deepcopy(self.data)
        for response in [b"Archive failed", page([4]), page([6, 5]), page([5, 5]), page(["bad"])]:
            self.fetch.return_value = response
            with self.assertRaises(ValueError):
                seed.append_page(self.data, 120, -20)
            self.assertEqual(self.data, original)
        self.fetch.return_value = page([5])
        with patch.object(seed, "read_visits", side_effect=TimeoutError), self.assertRaises(TimeoutError):
            seed.append_page(self.data, 120, -20)
        self.assertEqual(self.data, original)
