"""Check the blind public files and the offline FITS conversion."""

import hashlib
import io
import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
from astropy.io import fits

SITE = Path(__file__).resolve().parents[1]
PACK = SITE / "public" / "peer-data"
sys.path.insert(0, str(SITE / "public"))
sys.path.insert(0, str(SITE / "scripts"))
import tess_windows
import pack_peer


def fixture(product, sector, timesys="TDB"):
    tglc = product == "TGLC"
    primary = fits.PrimaryHDU()
    primary.header.update(TELESCOP="TESS", TICID=12, SECTOR=sector,
                          ORIGIN="UCSB/TGLC" if tglc else "MIT/QLP")
    times = list(100 + np.arange(10) / 128)
    times[4] = np.nan
    columns = [
        fits.Column(name="TIME", format="D", array=times),
        fits.Column(name="cal_aper_flux" if tglc else "SAP_FLUX", format="D",
                    array=[10, 12, 400, 500, 300, 0, np.nan, 14, 16, 18]),
        fits.Column(name="TESS_flags" if tglc else "QUALITY", format="J",
                    array=[0, 0, 1, 0 if tglc else 1, 0, 0, 0, 0, 0, 0]),
    ]
    if tglc:
        columns.append(fits.Column(name="TGLC_flags", format="J", array=np.arange(10) == 3))
    curve = fits.BinTableHDU.from_columns(columns, name="LIGHTCURVE")
    curve.header.update(TIMESYS=timesys, TIMEREF="SOLARSYSTEM", TIMEUNIT="d",
                        BJDREFI=2457000, XPTIME=675, TIMEDEL=1/120 if tglc else 1/128)
    raw = io.BytesIO()
    fits.HDUList([primary, curve]).writeto(raw)
    return raw.getvalue()


class TestPeerFiles(unittest.TestCase):
    def test_quality_filter_normalization_and_hash_checks(self):
        inputs = {Path("first"): fixture("TGLC", 1), Path("last"): fixture("QLP", 4)}
        first, last = [hashlib.sha256(raw).hexdigest() for raw in inputs.values()]
        report = dict(tic="12", training=[dict(sector=1, sha256=first)],
                      checks=[dict(sector=4, sha256=last)])
        with patch.object(Path, "read_bytes", lambda p: inputs[p]):
            files = pack_peer.build(report, inputs)
            self.assertEqual(files, pack_peer.build(report, reversed(inputs)))
            for name in (first, last):
                t, y = np.loadtxt(io.BytesIO(files[name + ".csv"]), delimiter=",", skiprows=1, unpack=True)
                np.testing.assert_array_equal(t, 100 + np.array([0, 1, 7, 8, 9]) / 128)
                np.testing.assert_array_equal(y, np.array([10, 12, 14, 16, 18]) / 14)
            with self.assertRaisesRegex(ValueError, "Missing"):
                pack_peer.build(report, [Path("first")])
            inputs[Path("last")] += b"bad"
            with self.assertRaisesRegex(ValueError, "SHA-256"):
                pack_peer.build(report, inputs)
        with self.assertRaisesRegex(ValueError, "BTJD"):
            pack_peer.extract(fixture("QLP", 4, "UTC"), 4, "QLP", "12")

    def test_blind_csv_reproduces_held_out_events(self):
        source = json.loads((SITE / "research" / "toi-2573.json").read_bytes())
        report = source["report"]
        index = json.loads((PACK / "index.json").read_bytes())
        self.assertEqual(set(index), {row["sha256"] for row in report["training"] + report["checks"]})
        recovered = {}
        for group, product in [("training", "TGLC"), ("checks", "QLP")]:
            for entry in report[group]:
                digest = entry["sha256"]
                meta = index[digest]
                self.assertEqual(set(meta), {"sha256", "sector", "product", "rows", "cadence_days"})
                self.assertEqual((meta["sector"], meta["product"]), (entry["sector"], product))
                raw = (PACK / f"{digest}.csv").read_bytes()
                self.assertEqual(hashlib.sha256(raw).hexdigest(), meta["sha256"])
                self.assertTrue(raw.startswith(b"btjd,flux\n"))
                self.assertNotIn(b"\r", raw)
                self.assertEqual(raw.count(b"\n"), meta["rows"] + 1)
                t, y = np.loadtxt(io.BytesIO(raw), delimiter=",", skiprows=1, unpack=True, comments=None)
                self.assertTrue(np.all(np.diff(t) > 0) and np.all(np.isfinite(t)))
                self.assertTrue(np.all(y > 0) and np.all(np.isfinite(y)))
                self.assertAlmostEqual(np.median(y), 1)
                self.assertAlmostEqual(np.median(np.diff(t)) / meta["cadence_days"], 1, places=3)
                if product == "QLP":
                    depths = tess_windows.windows(t, y, meta["cadence_days"], report["period_days"],
                                                  report["epoch_btjd"], report["duration_days"])
                    recovered.update({(entry["sector"], k): round(d, 6) for k, d in depths.items()})
        self.assertEqual(len(recovered), 6)
        self.assertEqual(recovered, {(e["sector"], e["cycle"]): e["depth_ppt"]
                                     for e in source["review"]["events"]})


if __name__ == "__main__":
    unittest.main()
