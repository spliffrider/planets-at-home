"""FITS, archive and CLI tests with invented measurements and no network."""
import hashlib
import io
import json
import os
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest.mock import patch

import numpy as np
from astropy.io import fits

from planet_hunt import archive, cli
from planet_hunt.curves import read_spoc


def product(sector=1, tic=42, **headers):
    """Make a small two-minute product with one bad sample of each kind."""
    t = np.arange(8640) / 720 + 1700 + 28 * (sector - 1)
    flux = np.full(t.shape, 1000.)
    flux[abs((t - 1701 + 1.25) % 2.5 - 1.25) < .05] -= 10
    quality = np.zeros(len(t), dtype=int)
    quality[0] = 4
    flux[1:4] = [np.nan, 0, -1]
    t[4] = np.nan
    primary = fits.PrimaryHDU()
    primary.header.update(TELESCOP="TESS", TICID=tic, SECTOR=sector,
                          RA_OBJ=120., DEC_OBJ=-20., OBSERVER="unused-header")
    table = fits.BinTableHDU.from_columns([
        fits.Column(name="TIME", format="D", array=t),
        fits.Column(name="PDCSAP_FLUX", format="E", array=flux),
        fits.Column(name="QUALITY", format="J", array=quality),
    ], name="LIGHTCURVE")
    table.header.update(TIMESYS="TDB", BJDREFI=2457000, BJDREFF=0., TIMEUNIT="d")
    table.header.update(headers)
    stream = io.BytesIO()
    fits.HDUList([primary, table]).writeto(stream)
    return stream.getvalue()


class ProductTests(unittest.TestCase):
    def setUp(self):
        self.folder = Path(self.enterContext(tempfile.TemporaryDirectory()))
        # Fail immediately if an offline command attempts an archive request.
        self.network = self.enterContext(patch.object(archive, "urlopen",
                                                      side_effect=AssertionError("network")))

    def test_quality_finite_positive_flux_and_metadata(self):
        path = self.folder / "input.fits"
        data = product()
        path.write_bytes(data)
        curve = read_spoc(path)
        self.assertEqual(curve.source["rows"], 8640)
        self.assertEqual(curve.source["kept"], 8635)
        np.testing.assert_allclose(curve.time, 1700 + np.arange(5, 8640) / 720,
                                   rtol=0, atol=1e-10)
        self.assertAlmostEqual(np.median(curve.flux), 1)
        self.assertEqual(curve.source["sha256"], hashlib.sha256(data).hexdigest())
        self.assertNotIn("unused-header", json.dumps(curve.source))

    def test_reject_inconsistent_time_system_reference_units_and_target(self):
        path = self.folder / "bad.fits"
        for header in ({"TIMESYS": "UTC"}, {"TIMEUNIT": "s"}, {"BJDREFI": 2450000},
                       {"BJDREFF": .5}, {"TICID": 43}, {"SECTOR": 2}):
            with self.subTest(header=header):
                path.write_bytes(product(**header))
                with self.assertRaises(ValueError):
                    read_spoc(path)

    def test_public_fetch_selects_one_matching_product_and_never_replaces_it(self):
        key = "tess/public/tid/s0001/0000/0000/0000/0042/tess123-s0001-0000000000000042-0010-s_lc.fits"
        listing = (f'<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/">'
                   f'<IsTruncated>false</IsTruncated><Contents><Key>{key}</Key></Contents>'
                   f'<Contents><Key>{key.replace("lc.fits", "tp.fits")}</Key></Contents>'
                   '</ListBucketResult>').encode()
        data = product()
        self.network.side_effect = [io.BytesIO(listing), io.BytesIO(data)]
        path, url, digest = archive.fetch(42, 1, self.folder)
        self.assertEqual(url, archive.BUCKET + key)
        self.assertEqual(self.network.call_args.args[0], url)
        self.assertEqual(path.read_bytes(), data)
        self.assertEqual(digest, hashlib.sha256(data).hexdigest())
        with self.assertRaises(FileExistsError):
            archive.fetch(42, 1, self.folder)
        self.assertEqual(self.network.call_count, 2)

    def test_download_rejects_wrong_target_or_changed_tutorial_before_saving(self):
        with patch.object(archive, "get", return_value=product(tic=43)):
            with patch.object(archive, "locate", return_value=(archive.BUCKET, None)):
                with self.assertRaisesRegex(ValueError, "header"):
                    archive.fetch(42, 1, self.folder)
            with self.assertRaisesRegex(ValueError, "SHA-256"):
                archive.fetch(archive.WASP4, 28, self.folder)
        self.assertEqual(list(self.folder.iterdir()), [])

    def test_incomplete_or_ambiguous_listing_must_not_select_a_file(self):
        prefix = "tess/public/tid/s0001/0000/0000/0000/0042/"
        entry = f"<Contents><Key>{prefix}tess123-s0001-0000000000000042-0010-s_lc.fits</Key></Contents>"
        multiple = entry + entry.replace("0010-", "0011-")
        for flag, matches in [("true", entry), ("false", ""), ("false", multiple)]:
            listing = f"<ListBucketResult><IsTruncated>{flag}</IsTruncated>{matches}</ListBucketResult>"
            with self.subTest(listing=listing), patch.object(archive, "get", return_value=listing.encode()):
                with self.assertRaises(ValueError):
                    archive.locate(42, 1)

    def invoke(self, expected, *args):
        log = io.StringIO()
        with redirect_stdout(log), redirect_stderr(log):
            status = cli.main(list(map(str, args)))
        self.assertEqual(status, expected, log.getvalue())
        return log.getvalue()

    def test_cli_saved_prediction_and_review_are_write_once(self):
        self.enterContext(patch.dict(os.environ, MPLCONFIGDIR=str(self.folder / "mpl")))
        first, later = self.folder / "first.fits", self.folder / "later.fits"
        first.write_bytes(product())
        plan, out = self.folder / "plan.json", self.folder / "review"
        self.invoke(0, "search", first, "--plan", plan)
        original = plan.read_bytes()
        later.write_bytes(product(sector=2, tic=43))
        self.invoke(2, "check", plan, later, "--out", out)
        self.assertFalse(out.exists())
        later.write_bytes(product(sector=2))
        self.invoke(2, "search", later, "--plan", plan)
        self.assertEqual(plan.read_bytes(), original)
        self.invoke(2, "check", plan, first, "--out", out)
        self.assertFalse(out.exists())
        self.invoke(0, "check", plan, later, "--out", out)
        report = json.loads((out / "report.json").read_bytes())
        self.assertEqual(report["plan"], json.loads(original))
        self.assertEqual(report["check"]["plan_sha256"], hashlib.sha256(original).hexdigest())
        self.assertNotIn(str(self.folder), json.dumps(report))
        self.assertTrue((out / "comparison.png").read_bytes().startswith(b"\x89PNG"))
        self.assertIn("gaiadr3.gaia_source", (out / "neighbours.adql").read_text())
        notes = out / "review.md"
        notes.write_text("Preserve these notes.")
        self.invoke(2, "check", plan, later, "--out", out)
        self.assertEqual(notes.read_text(), "Preserve these notes.")

    def test_cli_bad_plan_fails_cleanly(self):
        plan = self.folder / "plan.json"
        plan.write_text("{")
        out = self.folder / "invalid-review"
        message = self.invoke(2, "check", plan, self.folder / "unused.fits", "--out", out)
        self.assertIn("Cannot complete check", message)
        self.assertFalse(out.exists())
