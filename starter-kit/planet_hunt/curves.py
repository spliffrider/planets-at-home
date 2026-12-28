"""Read the documented TESS SPOC light curve format. Never copy full headers."""
import hashlib
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from astropy.io import fits
from scipy.ndimage import median_filter


@dataclass
class Curve:
    time: np.ndarray
    flux: np.ndarray  # relative flux, normalized to one
    source: dict


def prepare(time, flux, source, expected_seconds=120):
    t = np.asarray(time, dtype=float)
    y = np.asarray(flux, dtype=float)
    good = np.isfinite(t) & np.isfinite(y) & (y > 0)
    t, y = t[good], y[good]
    if len(t) < 200 or np.any(np.diff(t) <= 0):
        raise ValueError("Need at least 200 usable samples in strictly increasing time order.")
    step = np.median(np.diff(t))
    if not np.isclose(step * 86400, expected_seconds, atol=2):
        raise ValueError(f"Expected {expected_seconds}-second TESS data.")
    # Filter each continuous stretch separately so a gap cannot set its trend.
    width = 2 * round(0.5 / step) + 1
    flat = np.full(len(t), np.nan)
    for indices in np.split(np.arange(len(t)), np.where(np.diff(t) > 0.20)[0] + 1):
        if len(indices) >= width:
            trend = median_filter(y[indices], size=width, mode="reflect")
            flat[indices] = y[indices] / trend
    use = np.isfinite(flat)
    t, flat = t[use], flat[use]
    if len(t) < 300 or not 5 <= np.ptp(t) <= 40 or len(t) > 32000:
        raise ValueError("Need one well-sampled sector spanning 5 to 40 days after filtering.")
    meta = dict(source, start_btjd=float(t[0]), end_btjd=float(t[-1]), kept=len(t),
                cadence_seconds=expected_seconds)
    return Curve(t, flat, meta)


def read_spoc(path):
    path = Path(path)
    if path.stat().st_size > 64 * 1024**2:
        raise ValueError("Expected a single, uncompressed SPOC light curve under 64 MiB.")
    with path.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    with fits.open(path, memmap=False) as hdus:
        primary = hdus[0].header
        table = hdus["LIGHTCURVE"]
        head = table.header
        if primary.get("TELESCOP") != "TESS" or primary.get("CREATOR", "").lower().startswith("tglc"):
            raise ValueError("Use a TESS SPOC light curve.")
        if (head.get("TIMESYS") != "TDB" or head.get("BJDREFI") != 2457000
                or head.get("BJDREFF", 0) != 0 or head.get("TIMEUNIT") != "d"):
            raise ValueError("Time must be BTJD in days (BJD TDB minus 2457000).")
        tic, sector = int(primary["TICID"]), int(primary["SECTOR"])
        if tic < 1 or sector < 1 or head.get("TICID", tic) != tic or head.get("SECTOR", sector) != sector:
            raise ValueError("Missing or inconsistent target or sector.")
        data = table.data
        cols = {"TIME", "PDCSAP_FLUX", "QUALITY"}
        if data is None or not cols.issubset(data.names):
            raise ValueError("Missing TIME, PDCSAP_FLUX or QUALITY.")
        keep = data["QUALITY"] == 0
        meta = dict(tic=tic, sector=sector, sha256=digest, rows=len(data),
                    ra_deg=float(primary["RA_OBJ"]), dec_deg=float(primary["DEC_OBJ"]))
        return prepare(data["TIME"][keep], data["PDCSAP_FLUX"][keep], meta)


def simulate(sector, case="transit"):
    """An invented light curve, with no association to any actual sky position."""
    if case not in {"transit", "binary", "noise"} or sector not in {1, 2}:
        raise ValueError("Invalid demo case or sector.")
    rng = np.random.default_rng(2027 + sector)
    t = np.arange(0, 25, 1 / 720)
    t = t[(t < 12.1) | (t > 12.95)] + (sector - 1) * 28
    y = 1 + 0.0015 * np.sin(2 * np.pi * t / 7.6) + rng.normal(0, 0.0019, len(t))
    period = 2.834
    if case != "noise":
        for phase, depth in [(0, .009), (.5, .0045 if case == "binary" else 0)]:
            distance = abs((t - 1.37 - phase * period + period / 2) % period - period / 2)
            y -= depth * np.clip((.066 - distance) / .021, 0, 1)
    return prepare(t, y, dict(tic=None, case=case, sector=sector, rows=len(t),
                              sha256=hashlib.sha256(y.astype("<f8").tobytes()).hexdigest()))
