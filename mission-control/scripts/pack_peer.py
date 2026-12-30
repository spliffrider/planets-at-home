"""Build public, unlabeled light curves from the FITS files in one reviewed record.

Run python scripts/pack_peer.py --manifest research/<record>.json <files...>
from mission-control with NumPy and Astropy. Input names and order do not matter.
Only hashes, product types, sectors, cadence and sample counts enter the index.
"""

import argparse
import hashlib
import io
import json
from pathlib import Path

import numpy as np
from astropy.io import fits


OUTPUT = Path(__file__).resolve().parents[1] / "public" / "peer-data"


def extract(raw, sector, product, tic):
    """Keep full sectors in BTJD (BJD_TDB minus 2457000), with no timing fit."""
    with fits.open(io.BytesIO(raw), memmap=False) as hdus:
        primary = hdus[0].header
        curve = hdus["LIGHTCURVE"]
        header = curve.header
        origin = {"TGLC": "UCSB/TGLC", "QLP": "MIT/QLP"}[product]
        if (primary["TELESCOP"] != "TESS" or primary["ORIGIN"] != origin
                or primary["SECTOR"] != sector or header.get("SECTOR", sector) != sector
                or str(primary["TICID"]) != tic or str(header.get("TICID", tic)) != tic):
            raise ValueError(f"Unexpected target, sector or product for {product} sector {sector}")
        if (header["TIMESYS"] != "TDB" or header["TIMEREF"] != "SOLARSYSTEM"
                or header["BJDREFI"] != 2457000 or header.get("BJDREFR", 0)
                or header.get("BJDREFF", 0) or header["TIMEUNIT"] != "d"):
            raise ValueError(f"Expected BTJD in days for sector {sector}")

        data = curve.data
        time = data["TIME"].astype(float)
        if product == "TGLC":
            # XPTIME matches the measured sample spacing even when TIMEDEL includes gaps.
            cadence = float(header["XPTIME"]) / 86400
            flux = data["cal_aper_flux"].astype(float)
            good = (data["TESS_flags"] == 0) & (data["TGLC_flags"] == 0)
        else:
            cadence = float(header["TIMEDEL"])
            flux = data["SAP_FLUX"].astype(float)
            good = data["QUALITY"] == 0
        good &= np.isfinite(time) & np.isfinite(flux) & (flux > 0)
        time, flux = time[good], flux[good]
        gaps = np.diff(time)
        if not (len(gaps) and np.all(gaps > 0) and cadence > 0
                and abs(np.median(gaps) / cadence - 1) < 0.01):
            raise ValueError(f"Invalid timestamps or cadence for sector {sector}")

        # Round-trip floats and explicit LF give the same digest on every platform.
        flux /= np.median(flux)
        rows = (f"{float(t)},{float(y)}\n" for t, y in zip(time, flux))
        csv = ("btjd,flux\n" + "".join(rows)).encode("ascii")
        return csv, dict(sha256=hashlib.sha256(csv).hexdigest(), rows=len(time),
                         cadence_days=cadence, sector=sector, product=product)


def build(report, paths):
    expected = {}
    for group, product in [("training", "TGLC"), ("checks", "QLP")]:
        for row in report[group]:
            digest = row["sha256"]
            if digest in expected:
                raise ValueError("Duplicate FITS digest in record")
            expected[digest] = row["sector"], product

    files, index = {}, {}
    for path in paths:
        raw = path.read_bytes()
        digest = hashlib.sha256(raw).hexdigest()
        if digest not in expected:
            raise ValueError("Unexpected or duplicate FITS file. Check SHA-256 against the record.")
        sector, product = expected.pop(digest)
        files[f"{digest}.csv"], index[digest] = extract(raw, sector, product, report["tic"])
    if expected or not index:
        raise ValueError("Missing FITS files for this record")
    files["index.json"] = (json.dumps(index, indent=2, sort_keys=True, allow_nan=False) + "\n").encode("ascii")
    return files


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, required=True, help="Reviewed JSON containing the original report")
    parser.add_argument("--output", type=Path, default=OUTPUT)
    parser.add_argument("files", nargs="+", type=Path, metavar="FITS")
    args = parser.parse_args(argv)
    try:
        # Verify every input before writing anything. Write the index last.
        files = build(json.loads(args.manifest.read_bytes())["report"], args.files)
        args.output.mkdir(parents=True, exist_ok=True)
        for name, raw in files.items():
            (args.output / name).write_bytes(raw)
    except (OSError, ValueError, KeyError, TypeError, IndexError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
