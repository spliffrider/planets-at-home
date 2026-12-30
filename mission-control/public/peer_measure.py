"""Check one fixed timing on QLP data, offline with Python 3.11+.

Save assignment.json and all its CSVs together. Keep each CSV named
<input_sha256>.csv. First fit the timing independently using only TGLC.
Use days for P and D, and BTJD (BJD_TDB minus 2457000) for the center C.

  python peer_measure.py assignment.json --period-days P --epoch-btjd C --duration-days D --concern none
  python peer_measure.py assignment.json --no-period --concern coverage

The second command records an inconclusive search without measuring windows.
Redirect stdout to finding.json to save the JSON result. Nothing is submitted.
"""

import argparse
import hashlib
import json
import math
import re
from pathlib import Path
from statistics import median


def windows(samples, cadence, period, epoch, duration):
    """Measure signed losses in parts per thousand, one depth per covered cycle."""
    if len(samples) < 10:
        return {}
    minimum = max(2, math.ceil(0.5 * duration / cadence - 1e-6))
    cycles = {}
    for time, flux in samples:
        phase = (time - epoch) / period
        cycle = round(phase)
        x = (phase - cycle) / (duration / period)
        if abs(x) > 2.25:
            continue
        left, event, right = cycles.setdefault(cycle, ([], [], []))
        if x <= -0.75:
            left.append((x, flux))
        elif x >= 0.75:
            right.append((x, flux))
        elif abs(x) <= 0.5:
            event.append((x, flux))

    depths = {}
    for cycle, (left, event, right) in cycles.items():
        if min(len(left), len(event), len(right)) < minimum:
            continue
        x0, f0 = map(median, zip(*left))
        x1, f1 = map(median, zip(*right))
        slope = (f1 - f0) / (x1 - x0)
        depths[cycle] = median(1000 * (1 - f / (f0 + slope * (x - x0))) for x, f in event)
    return depths


def read_samples(folder, meta, digest, sector, product):
    # Never resolve a supplied URL or path. Only read an adjacent file by FITS digest.
    name = digest + ".csv"
    if (meta["product"] != product or meta["sector"] != sector
            or meta["path"] != "/peer-data/" + name):
        raise ValueError("CSV metadata does not match the assigned sector")
    path = folder / name
    if path.is_symlink() or not path.is_file():
        raise ValueError(f"Expected a local CSV for sector {sector} beside the assignment")
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != meta["sha256"]:
        raise ValueError(f"CSV SHA-256 mismatch for sector {sector}")

    lines = raw.decode("ascii").splitlines()
    if len(lines) < 3 or lines[0] != "btjd,flux" or len(lines) - 1 != meta["rows"]:
        raise ValueError(f"Unexpected CSV header or row count for sector {sector}")
    samples = []
    previous = -math.inf
    for line in lines[1:]:
        time, flux = map(float, line.split(","))
        if not (math.isfinite(time) and time > previous and math.isfinite(flux) and flux > 0):
            raise ValueError(f"Invalid timestamps or flux for sector {sector}")
        samples.append((time, flux))
        previous = time
    cadence = meta["cadence_days"]
    spacing = median(b[0] - a[0] for a, b in zip(samples, samples[1:]))
    if not (type(cadence) in (float, int) and cadence > 0 and abs(spacing / cadence - 1) < 0.01):
        raise ValueError(f"Invalid cadence for sector {sector}")
    return samples


def measure(args):
    period, epoch, duration = args.period_days, args.epoch_btjd, args.duration_days
    if args.no_period:
        if epoch is not None or duration is not None:
            raise ValueError("Omit epoch and duration with --no-period")
    elif not (0.2 <= period <= 1000 and epoch is not None and 0 < epoch < 100000
              and duration is not None and 0 < duration <= 1 and duration < period / 4):
        raise ValueError("Supply a valid period, BTJD epoch and duration in days")
    assignment = json.loads(args.assignment.read_bytes())
    claim = assignment["id"]
    if not re.fullmatch(r"[a-f0-9]{8}-(?:[a-f0-9]{4}-)4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}", claim):
        raise ValueError("Invalid claim ID")
    files = {}
    if not args.no_period:
        files = {f["input_sha256"]: f for f in assignment["files"]}
        if len(files) != len(assignment["files"]):
            raise ValueError("Repeated file in assignment")
    checks, seen, cycles = [], set(), set()
    last = 0
    for group, product in [("training", "TGLC"), ("checks", "QLP")]:
        rows = assignment["task"][group]
        if not isinstance(rows, list) or not 1 <= len(rows) <= 8:
            raise ValueError("Expected 1 to 8 assigned sectors per stage")
        for row in rows:
            digest, sector = row["sha256"], row["sector"]
            if (not re.fullmatch("[a-f0-9]{64}", digest) or digest in seen
                    or type(sector) is not int or not last < sector <= 999):
                raise ValueError("Expected distinct FITS hashes and chronological sectors")
            seen.add(digest)
            last = sector
            depths = {}
            if not args.no_period:
                if digest not in files:
                    raise ValueError(f"No CSV available for sector {sector}")
                meta = files.pop(digest)
                samples = read_samples(args.assignment.parent, meta, digest, sector, product)
                if product == "QLP":
                    depths = windows(samples, meta["cadence_days"], period, epoch, duration)
                    if cycles.intersection(depths):
                        raise ValueError("One cycle cannot count in two check sectors")
                    cycles.update(depths)
            if product == "QLP":
                center = round(median(depths.values()), 6) if depths else None
                if len(depths) > 1000 or (center is not None and not -1000 <= center <= 1000):
                    raise ValueError(f"Out-of-range measurements for sector {sector}")
                checks.append(dict(sector=sector, covered=len(depths), dips=sum(d > 0 for d in depths.values()),
                                   median_ppt=center))
    if files:
        raise ValueError("Unexpected files in assignment")
    return dict(id=claim, period_days=period, epoch_btjd=epoch, duration_days=duration,
                concern=args.concern, checks=checks)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
                                     allow_abbrev=False)
    parser.add_argument("assignment", type=Path)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--period-days", type=float)
    mode.add_argument("--no-period", action="store_true")
    parser.add_argument("--epoch-btjd", type=float)
    parser.add_argument("--duration-days", type=float)
    parser.add_argument("--concern", default="none", choices=("none", "blend", "alias", "binary", "systematics", "coverage"))
    args = parser.parse_args(argv)
    try:
        print(json.dumps(measure(args), allow_nan=False))
    except (OSError, KeyError, TypeError, ArithmeticError, RecursionError):
        parser.error("Cannot read the assignment or its local CSV files. Check the files and timing.")
    except ValueError as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
