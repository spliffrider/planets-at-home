"""Measure a fixed prediction in later TESS QLP sectors, entirely offline.

Requires NumPy and Astropy. Supply the original TGLC files for provenance and
the early prediction in days (BTJD = BJD_TDB - 2457000). No timing is fitted.
The receipt and Gaia DR4 association are supplied by the caller. A TGLC Gaia
DR3 identifier alone cannot establish that association across releases.
"""

import argparse
import hashlib
import io
import json
import re
from pathlib import Path

import numpy as np
from astropy.io import fits


def windows(time, flux, exposure, period, epoch, duration):
    """Return covered cycle numbers and signed median aperture losses in ppt."""
    finite = np.isfinite(flux)
    if finite.sum() < 10:
        return {}
    flux = flux[finite]
    phase = (time[finite] - epoch) / period
    cycle = np.rint(phase).astype(int)
    x = (phase - cycle) / (duration / period)
    minimum = max(2, int(np.ceil(0.5 * duration / exposure - 1e-6)))
    depths = {}
    for k in np.unique(cycle):
        chosen = cycle == k
        left = chosen & (x >= -2.25) & (x <= -0.75)
        right = chosen & (x >= 0.75) & (x <= 2.25)
        event = chosen & (np.abs(x) <= 0.5)
        if min(left.sum(), right.sum(), event.sum()) < minimum:
            continue
        baseline = np.interp(x[event], [np.median(x[left]), np.median(x[right])],
                             [np.median(flux[left]), np.median(flux[right])])
        if np.all(baseline > 0):
            depths[int(k)] = float(np.median(1000 * (1 - flux[event] / baseline)))
    return depths


def read_sector(path, args, training):
    # Hash and parse the exact same bytes. Never pass a URI to Astropy.
    raw = path.read_bytes()
    with fits.open(io.BytesIO(raw), memmap=False) as hdus:
        primary = hdus[0].header
        curve = hdus["LIGHTCURVE"]
        header = curve.header
        sector = primary["SECTOR"]
        if type(sector) is not int or not 1 <= sector <= 999 or header.get("SECTOR", sector) != sector:
            raise ValueError("Invalid TESS sector")
        if (primary["TELESCOP"] != "TESS" or str(primary["TICID"]) != args.tic
                or str(header.get("TICID", args.tic)) != args.tic):
            raise ValueError(f"Sector {sector} does not match the requested TESS target")
        if (header["TIMESYS"] != "TDB" or header["TIMEREF"] != "SOLARSYSTEM"
                or header["BJDREFI"] != 2457000
                or header.get("BJDREFR", 0) or header.get("BJDREFF", 0)
                or header["TIMEUNIT"] != "d"):
            raise ValueError(f"Expected BTJD in days for sector {sector}")
        record = {"sector": sector, "sha256": hashlib.sha256(raw).hexdigest()}
        if training:
            if primary["ORIGIN"] != "UCSB/TGLC":
                raise ValueError("Training files must be TGLC light curves")
            return record, str(primary["GAIADR3"])
        if primary["ORIGIN"] != "MIT/QLP":
            raise ValueError("Checks must be QLP light curves")

        data = curve.data
        good = (data["QUALITY"] == 0) & np.isfinite(data["TIME"])
        time = data["TIME"][good].astype(float)
        flux = data["SAP_FLUX"][good].astype(float)
        exposure = float(header["TIMEDEL"])
        gaps = np.diff(time)
        if not (len(gaps) and np.all(gaps > 0) and exposure > 0
                and abs(np.median(gaps) / exposure - 1) < 0.01):
            raise ValueError(f"Invalid timestamps or cadence in sector {sector}")

        depths = windows(time, flux, exposure, args.period_days, args.epoch_btjd, args.duration_days)
        values = list(depths.values())
        median = round(float(np.median(values)), 6) if values else None
        if len(values) > 1000 or (median is not None and not -1000 <= median <= 1000):
            raise ValueError(f"Out-of-range measurements in sector {sector}")
        record.update(covered=len(values), dips=sum(d > 0 for d in values), median_ppt=median)
        return record, depths


def measure(args):
    if not re.fullmatch(r"[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}", args.receipt):
        raise ValueError("Expected a Gaia receipt UUID")
    if not re.fullmatch(r"[1-9][0-9]{0,18}", args.source_id) or not re.fullmatch(r"[1-9][0-9]{0,11}", args.tic):
        raise ValueError("Expected decimal Gaia source and TIC identifiers")
    if not (0.2 <= args.period_days <= 1000 and 0 < args.epoch_btjd < 100000
            and 0 < args.duration_days <= 1 and args.duration_days < args.period_days / 4):
        raise ValueError("Invalid prediction period, BTJD epoch or duration")
    if not (1 <= len(args.training) <= 8 and 1 <= len(args.checks) <= 8):
        raise ValueError("Supply 1 to 8 FITS files in each group")
    training = [read_sector(path, args, True) for path in args.training]
    if len({dr3 for _, dr3 in training}) != 1:
        raise ValueError("Inconsistent Gaia DR3 identities in training files")
    checks = [read_sector(path, args, False) for path in args.checks]
    for group in (training, checks):
        group.sort(key=lambda pair: pair[0]["sector"])
        if len({row["sector"] for row, _ in group}) != len(group):
            raise ValueError("Repeated sector")
    if training[-1][0]["sector"] >= checks[0][0]["sector"]:
        raise ValueError("Every check sector must be later than all training sectors")
    cycles = [cycle for _, depths in checks for cycle in depths]
    if len(cycles) != len(set(cycles)):
        raise ValueError("A predicted cycle cannot count in two check sectors")

    report = dict(receipt=args.receipt, source_id=args.source_id, tic=args.tic,
                  method="tess-window-v1", period_days=args.period_days,
                  epoch_btjd=args.epoch_btjd, duration_days=args.duration_days,
                  training=[row for row, _ in training], checks=[row for row, _ in checks])
    if args.credit is not None and args.credit.lower() not in ("anon", "anonymous"):
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,31}", args.credit):
            raise ValueError("Invalid credit nickname")
        report["credit"] = args.credit
    if not args.events:
        return report
    events = [
        dict(sector=row["sector"], cycle=k, btjd=args.epoch_btjd + k * args.period_days,
             depth_ppt=round(depth, 6))
        for row, depths in checks for k, depth in depths.items()
    ]
    return {"report": report, "events": events}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--receipt", required=True, help="Original Gaia receipt UUID")
    parser.add_argument("--source-id", required=True, help="Gaia DR4 source ID on that receipt")
    parser.add_argument("--tic", required=True)
    parser.add_argument("--period-days", required=True, type=float)
    parser.add_argument("--epoch-btjd", required=True, type=float)
    parser.add_argument("--duration-days", required=True, type=float)
    parser.add_argument("--training", required=True, nargs="+", type=Path, metavar="TGLC_FITS")
    parser.add_argument("--checks", required=True, nargs="+", type=Path, metavar="QLP_FITS")
    parser.add_argument("--credit", help="Optional public nickname, anonymous by default")
    parser.add_argument("--events", action="store_true", help="Wrap report with individual event depths")
    args = parser.parse_args(argv)
    try:
        print(json.dumps(measure(args), indent=2, allow_nan=False))
    except (OSError, ValueError, TypeError, KeyError, IndexError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
