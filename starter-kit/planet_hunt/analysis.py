"""One-sector search and a separate, fixed-time test on a later sector."""
import math

import numpy as np
from astropy.timeseries import BoxLeastSquares

from . import __version__

MIN_DAYS = 0.8
MAX_DAYS = 8.0
DURATIONS = np.array([1.2, 1.8, 2.4, 3.0, 3.6, 4.2]) / 24


def offsets(time, clock, phase=0):
    p = clock["period_days"]
    x = time - clock["epoch_btjd"] - phase * p
    cycles = np.rint(x / p).astype(int)
    return x - cycles * p, cycles


def measure(curve, clock, phase=0):
    """Use one depth per predicted event. Require baseline on both sides."""
    dt, cycle = offsets(curve.time, clock, phase)
    u = dt / clock["duration_days"]
    events = []
    # TGLC images sample every 10 or 30 minutes. A typical dip contains
    # fewer points than a 120-second SPOC transit.
    required = max(2, min(8, int(.5 * clock["duration_days"] * 86400 /
                                 curve.source["cadence_seconds"])))
    for n in np.unique(cycle[abs(u) < 0.5]):
        here = cycle == n
        center = here & (abs(u) < 0.5)
        before = here & (u > -1.65) & (u < -0.85)
        after = here & (u > 0.85) & (u < 1.65)
        if min(center.sum(), before.sum(), after.sum()) < required:
            continue
        baseline = (np.median(curve.flux[before]) + np.median(curve.flux[after])) / 2
        loss = 1000 * (1 - np.median(curve.flux[center]) / baseline)
        events.append({"cycle": int(n), "depth_ppt": float(loss)})
    d = np.array([e["depth_ppt"] for e in events])
    return dict(count=len(d), positive=int(sum(d > 0)), events=events,
                median_ppt=float(np.median(d)) if len(d) else None,
                scatter_ppt=float(np.std(d, ddof=1)) if len(d) > 1 else None)


def profile(curve, clock):
    """Binned medians for display. Empty bins stay empty."""
    dt, _ = offsets(curve.time, clock)
    u = dt / clock["duration_days"]
    edges = np.linspace(-1.75, 1.75, 57)
    bins = np.digitize(u, edges)
    return [float(1000 * (np.median(curve.flux[bins == i]) - 1))
            if (bins == i).sum() >= 3 else None for i in range(1, len(edges))]


def search(curve):
    """This function sees exactly one light curve."""
    t, y = curve.time, curve.flux
    limit = min(MAX_DAYS, float(np.ptp(t)) / 3)
    # Bound single outliers during period selection. Score the original points.
    center = np.median(y)
    sigma = 1.4826 * np.median(abs(y - center))
    clip = max(0.025, 10 * sigma)
    model = BoxLeastSquares(t, np.clip(y, center - clip, center + clip))
    grid = model.autoperiod(DURATIONS, minimum_period=MIN_DAYS,
                            maximum_period=limit, frequency_factor=1.5)
    grid = grid[(grid >= MIN_DAYS) & (grid <= limit)]
    coarse = model.power(grid, DURATIONS)
    i = int(np.argmax(coarse.power))
    fine = np.linspace(grid[max(0, i - 2)], grid[min(i + 2, len(grid) - 1)], 121)
    best = model.power(fine, DURATIONS, oversample=32)
    j = int(np.argmax(best.power))
    clock = dict(period_days=float(fine[j]), epoch_btjd=float(best.transit_time[j]),
                 duration_days=float(best.duration[j]))
    return dict(schema=1, version=__version__, source=curve.source, clock=clock,
                search_days=[MIN_DAYS, limit], primary=measure(curve, clock),
                opposite=measure(curve, clock, .5), profile_ppt=profile(curve, clock))


def validate(plan, later):
    if plan.get("schema") != 1 or plan.get("version") != __version__:
        raise ValueError("Unsupported plan version. Recreate it with this release.")
    a, b = plan["source"], later.source
    if a["tic"] != b["tic"] or a.get("case") != b.get("case"):
        raise ValueError("The target differs from the search target.")
    if (b["sector"] <= a["sector"] or b["start_btjd"] <= a["end_btjd"]
            or a["sha256"] == b["sha256"]):
        raise ValueError("Use a different, later sector with no time overlap.")
    clock = plan["clock"]
    p, c, w = (clock[k] for k in ("period_days", "epoch_btjd", "duration_days"))
    if not (MIN_DAYS <= p <= MAX_DAYS and 0.04 < w < 0.19
            and a["start_btjd"] - p <= c <= a["end_btjd"] + p):
        raise ValueError("Implausible period, epoch or duration in the plan.")


def alternating(events):
    halves = [[e["depth_ppt"] for e in events if e["cycle"] % 2 == i] for i in (0, 1)]
    if min(map(len, halves)) < 2:
        return None
    return float(abs(np.median(halves[0]) - np.median(halves[1])))


def check(plan, later):
    """Make no calls to the period finder on the test data."""
    validate(plan, later)
    clock = plan["clock"]
    early = plan["primary"]
    primary = measure(later, clock)
    opposite = measure(later, clock, .5)
    # Avoid overlap with primary or opposite-phase windows.
    phases = [q / 40 for q in range(1, 40)
              if min(q, abs(q - 20), 40 - q) / 40 * clock["period_days"]
              > 1.2 * clock["duration_days"]]
    controls = [measure(later, clock, q) for q in phases]
    control_depths = [x["median_ppt"] for x in controls if x["count"] >= 3]
    flags = []
    delta = alternating(early["events"] + primary["events"])
    if min(primary["count"], early["count"]) < 3 or len(control_depths) < 5:
        verdict = "Insufficient coverage"
    else:
        def steady(m):
            return (m["positive"] >= 0.75 * m["count"] and
                    m["median_ppt"] > 3 * m["scatter_ppt"] / math.sqrt(m["count"]))

        d = primary["median_ppt"]
        repeat = (steady(early) and steady(primary)
                  and 0.5 <= d / early["median_ppt"] <= 2
                  and d > np.percentile(control_depths, 95))
        if repeat:
            for label, half, full in [("early", plan["opposite"], early),
                                      ("later", opposite, primary)]:
                if half["count"] >= 3 and half["median_ppt"] > 0.3 * full["median_ppt"]:
                    flags.append(f"Possible secondary eclipse in {label} data")
            if delta is not None and delta > 0.35 * d:
                flags.append("Odd and even depths differ. Check twice the period.")
            verdict = "Repeat with warning" if flags else "Repeat for follow-up"
        else:
            verdict = "No reliable repeat"
    return dict(verdict=verdict, warnings=flags, source=later.source, primary=primary,
                opposite=opposite, odd_even_difference_ppt=delta, control_ppt=control_depths,
                profile_ppt=profile(later, clock))
