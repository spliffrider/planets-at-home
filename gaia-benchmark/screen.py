"""Sparse Gaia G-band triage, using only the early visits to select a clock.

Try a 4% duty cycle at periods from 1 to 8 days. Pairs of faint visits
propose integer cycle spacings. This is a bounded heuristic, not a complete
period grid. The ranking score has no false-alarm or significance calibration.
Sparse sampling can miss shallow events or select an alias. A repeated dip
can also be an eclipsing binary, contamination or instrumental variability.
"""
import numpy as np


DUTY = 0.04


def _dimming(rows):
    """Larger magnitudes are fainter. Estimate each interval independently."""
    depth = 1000 * (rows[:, 1] - np.median(rows[:, 1]))
    scatter = 1.4826 * np.median(abs(depth))
    threshold = 4 * np.maximum(rows[:, 2], max(1., scatter))
    return depth, depth >= threshold


def _trials(times):
    # At most 45 pairs and 1,000 cycle counts per pair. Spread the anchors
    # across time rather than letting one cluster consume the whole budget.
    anchors = times[np.linspace(0, len(times) - 1, min(10, len(times)), dtype=int)]
    for i, first in enumerate(anchors):
        for last in anchors[i + 1:]:
            delta = last - first
            low, high = int(np.ceil(delta / 8)), int(np.floor(delta))
            if high >= low:
                cycles = np.linspace(low, high, min(high - low + 1, 1000), dtype=int)
                period = delta / cycles
                yield period[:, None], (first % period)[:, None]


def _select(t, faint):
    """Rank distinct faint cycles minus ordinary in-box visits.

    Break close ties by favoring dips concentrated near the box center.
    Multiple faint measurements in a single cycle count only once.
    """
    best = None
    if faint.sum() < 3:
        return None
    for period, epoch in _trials(t[faint]):
        phase = (t - epoch) / period
        cycle = np.rint(phase)
        distance = abs(phase - cycle) / (DUTY / 2)
        inside = distance <= 1
        hit = inside & faint
        # Sorted time makes the running maximum change once per hit cycle.
        latest = np.maximum.accumulate(np.where(hit, cycle, -2.), axis=1)
        distinct = (np.diff(latest, axis=1, prepend=-2.) > 0).sum(axis=1)
        n = hit.sum(axis=1)
        total = inside.sum(axis=1)
        # A cluster of faint measurements cannot outvote ordinary visits
        # in many other cycles. Count each positive cycle once for purity.
        eligible = (distinct >= 3) & (distinct >= 3 * (total - n))
        if not eligible.any():
            continue
        spread = np.where(hit, distance, 0).sum(axis=1) / np.maximum(n, 1)
        score = distinct - (total - n) - spread
        index = np.argmax(np.where(eligible, score, -np.inf))
        if best is None or score[index] > best[0]:
            best = float(score[index]), float(period[index, 0]), float(epoch[index, 0])
    return best


def screen(rows):
    """Screen sorted [elapsed_day, G_mag, sigma_mmag] visits.

    The returned epoch is a box center relative to the first visit. The
    duration is assumed, not measured. An uncovered prediction is inconclusive.
    """
    data = np.asarray(rows, dtype=float)
    if (data.ndim != 2 or data.shape[1] != 3 or not 1 <= len(data) <= 2048
            or not np.isfinite(data).all() or np.any(data[:, 2] <= 0)
            or np.any(np.diff(data[:, 0]) <= 0) or np.ptp(data[:, 0]) > 10000):
        raise ValueError("Expected up to 2048 ordered finite visits within 10000 days, "
                         "with positive uncertainties.")
    t = data[:, 0] - data[0, 0]
    split = t[-1] * 2 / 3
    n = int(np.searchsorted(t, split, side="right"))
    result = dict(verdict="Insufficient coverage", period_days=None, epoch_day=None,
                  duration_days=None, early_visits=n, late_visits=len(t) - n,
                  early_cycles=0, late_cycles=0, score=None)
    if len(t) < 50 or n < 30 or len(t) - n < 12:
        return result
    depth, faint = _dimming(data[:n])
    best = _select(t[:n], faint)
    if best is None:
        result["verdict"] = "No convincing signal"
        return result

    score, period, epoch = best
    duration = period * DUTY
    result.update(score=score, period_days=period, epoch_day=epoch, duration_days=duration)
    phase = (t - epoch) / period
    cycle = np.rint(phase)
    inside = abs(phase - cycle) <= DUTY / 2
    early_hits = inside[:n] & faint
    result["early_cycles"] = len(np.unique(cycle[:n][early_hits]))
    early_depth = float(np.median(depth[early_hits]))
    result["early_depth_mmag"] = early_depth

    # Never count the same eclipse twice if its box straddles the boundary.
    late_box = inside[n:] & (epoch + cycle[n:] * period - duration / 2 > split)
    later_depth, later_faint = _dimming(data[n:])
    late_hits = late_box & later_faint
    result["late_cycles"] = len(np.unique(cycle[n:][late_hits]))
    result["late_covered_cycles"] = len(np.unique(cycle[n:][late_box]))
    if result["late_covered_cycles"] < 2:
        return result
    late_depth = float(np.median(later_depth[late_box]))
    result["late_depth_mmag"] = late_depth
    missed = (late_box & ~later_faint).sum()
    repeat = (result["late_cycles"] >= 2 and result["late_cycles"] >= 3 * missed
              and 0.5 <= late_depth / early_depth <= 2)
    result["verdict"] = "Repeat for review" if repeat else "No reliable repeat"
    return result
