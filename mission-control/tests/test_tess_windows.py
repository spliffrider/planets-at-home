"""Offline tests with in-memory FITS files. Run with unittest discovery."""

import contextlib
import hashlib
import io
import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
from astropy.io import fits

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "public"))
import tess_windows


def product(sector, *, training=False, tic=123, timesys="TDB", cadence=1/128, missing=False):
    primary = fits.PrimaryHDU()
    primary.header.update(TELESCOP="TESS", TICID=tic, SECTOR=sector,
                          ORIGIN="UCSB/TGLC" if training else "MIT/QLP")
    if training:
        primary.header["GAIADR3"] = 456
    # Two events on a sloping baseline. The first dims, the second brightens.
    # Flagged samples outnumber the usable ones in the first window.
    time = 1500 + np.arange(-64, 193) / 128
    flux = 100 + 2 * (time - 1500)
    inside = np.abs(time - 1500) <= 1/16
    flux[inside] *= 0.99
    flux[np.abs(time - 1501) <= 1/16] *= 1.02
    flagged = inside & ((time < 1500) | (time == 1500))
    flux[flagged] = 300
    if missing:
        flux[np.abs(time - np.rint(time)) < 0.08] = np.nan
    curve = fits.BinTableHDU.from_columns([
        fits.Column(name="TIME", format="D", array=time),
        fits.Column(name="SAP_FLUX", format="D", array=flux),
        fits.Column(name="QUALITY", format="J", array=flagged.astype(int)),
    ], name="LIGHTCURVE")
    curve.header.update(TIMESYS=timesys, TIMEREF="SOLARSYSTEM", TIMEUNIT="d", BJDREFI=2457000, TIMEDEL=cadence)
    raw = io.BytesIO()
    fits.HDUList([primary, curve]).writeto(raw)
    return raw.getvalue()


class TestTessWindows(unittest.TestCase):
    def run_cli(self, files, *options):
        argv = ["--receipt", "11111111-2222-4333-8444-555555555555", "--source-id", "1234567890123456789",
                "--tic", "123", "--period-days", "1", "--duration-days", "0.125",
                "--epoch-btjd", "1500", "--training", "early", "--checks", *files, *options]
        inputs = {"early": product(1, training=True), **files}
        out = io.StringIO()
        with patch.object(Path, "read_bytes", lambda p: inputs[p.name]), contextlib.redirect_stdout(out):
            tess_windows.main(argv)
        return json.loads(out.getvalue())

    def test_quality_cut_baseline_and_signed_depths(self):
        raw = product(2)
        result = self.run_cli({"later": raw}, "--events")
        self.assertNotIn("credit", result["report"])
        self.assertEqual(result["report"]["checks"], [
            dict(sector=2, sha256=hashlib.sha256(raw).hexdigest(), covered=2, dips=1, median_ppt=-5)
        ])
        self.assertEqual(result["events"], [
            dict(sector=2, cycle=0, btjd=1500, depth_ppt=10),
            dict(sector=2, cycle=1, btjd=1501, depth_ppt=-20),
        ])

    def test_uncovered_sectors_have_no_depth(self):
        result = self.run_cli({"last": product(7), "gap": product(3, missing=True)}, "--credit", "observer")
        self.assertEqual(result["credit"], "observer")
        self.assertEqual([r["sector"] for r in result["checks"]], [3, 7])
        first = result["checks"][0]
        self.assertEqual((first["covered"], first["dips"], first["median_ppt"]), (0, 0, None))

    def test_invalid_files_and_predictions(self):
        for files, extra, message in [
                ({"a": product(2, tic=124)}, [], "target"),
                ({"a": product(2, timesys="UTC")}, [], "BTJD"),
                ({"a": product(2, cadence=1/64)}, [], "cadence"),
                ({"a": product(1)}, [], "later"),
                ({"a": product(2), "b": product(2)}, [], "Repeated"),
                ({"a": product(2), "b": product(3)}, [], "cycle"),
                ({"a": product(2)}, ["--period-days", "nan"], "prediction")]:
            with self.subTest(message=message), contextlib.redirect_stderr(io.StringIO()) as err:
                with self.assertRaises(SystemExit) as exc:
                    self.run_cli(files, *extra)
                self.assertEqual(exc.exception.code, 2)
                self.assertIn(message, err.getvalue())


if __name__ == "__main__":
    unittest.main()
