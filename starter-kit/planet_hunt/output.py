"""Local-only review artifacts. No file paths or untouched headers in reports."""
import json
from pathlib import Path

import numpy as np


def write_json(path, value):
    path = Path(path)
    text = json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as stream:
        stream.write(text + "\n")


def describe(plan):
    c = plan["clock"]
    return (f"{c['period_days']:.6f} days between dips  |  "
            f"{24*c['duration_days']:.2f} h duration  |  "
            f"epoch {c['epoch_btjd']:.5f} BTJD")


def target(plan):
    info = plan["source"]
    if info["tic"] is None:
        return "Simulation / " + info["case"]
    return f"TIC {info['tic']}"


def depth(stats):
    v = stats["median_ppt"]
    return "unmeasured" if v is None else f"{v:.2f} ppt"


def plot(plan, result, filename):
    # The Agg canvas also works in a terminal without a display.
    from matplotlib.backends.backend_agg import FigureCanvasAgg
    from matplotlib.figure import Figure
    from matplotlib.ticker import MaxNLocator

    ink, gray = "#162d49", "#49647c"
    fig = Figure(figsize=(10.4, 5.0), facecolor="#f5f8fc")
    FigureCanvasAgg(fig)
    fig.text(.055, .90, "Planets@Home", fontsize=17, color=ink, weight="bold")
    fig.text(.945, .905, target(plan), fontsize=13, ha="right", color=gray)
    period = plan["clock"]["period_days"]
    fig.text(.055, .81, f"Prediction every {period:.5f} days", size=14, color=ink)
    width = plan["clock"]["duration_days"] * 24
    axes = fig.subplots(1, 2, sharey=True)
    fig.subplots_adjust(left=.095, right=.965, bottom=.26, top=.68, wspace=.10)
    for ax, data, name, color in zip(axes, [plan, result], ["Search", "Later check"],
                                     ["#245ec2", "#007667"]):
        y = np.array(data["profile_ppt"], dtype=float)
        bins = np.linspace(-1.75, 1.75, len(y) + 1) * width
        ax.axvspan(-width/2, width/2, color=color, alpha=.075, linewidth=0)
        ax.axhline(0, color="#b2c4d2", lw=1)
        ax.plot((bins[1:] + bins[:-1])/2, y, "o-", color=color, markersize=3.2, lw=1)
        ax.set_xlim(bins[0], bins[-1])
        ax.set_title(f"{name}   /   Sector {data['source']['sector']}",
                     loc="left", fontsize=11, color=color, weight="bold", pad=10)
        ax.set_xlabel("Hours from predicted centre", color=gray)
        ax.tick_params(length=0, labelsize=9, colors=gray, pad=5)
        ax.yaxis.set_major_locator(MaxNLocator(5))
        ax.spines[:].set_visible(False)
    axes[0].set_ylabel("Flux change (ppt)", color=gray)
    fig.text(.055, .068, "Shading marks the same predicted window in both sectors.",
             fontsize=10, color=gray)
    fig.text(.945, .068, result["verdict"], fontsize=11, ha="right", color=ink, weight="bold")
    fig.savefig(filename, dpi=150, metadata={"Software": "Planets@Home"})


def field_query(source):
    ra, dec = source["ra_deg"], source["dec_deg"]
    if not (0 <= ra < 360 and -90 <= dec <= 90):
        raise ValueError("Invalid sky coordinates.")
    return f"""SELECT TOP 100 source_id, ra, dec, phot_g_mean_mag, pmra, pmdec, ruwe
FROM gaiadr3.gaia_source
WHERE 1 = CONTAINS(
  POINT('ICRS', ra, dec),
  CIRCLE('ICRS', {ra:.9f}, {dec:.9f}, 60.0 / 3600.0)
)
ORDER BY phot_g_mean_mag ASC
"""


def report(directory, plan, result):
    path = Path(directory)
    path.mkdir(parents=True, exist_ok=False)
    write_json(path / "report.json", dict(plan=plan, check=result))
    plot(plan, result, path / "comparison.png")
    rows = []
    for label, data in [("Search", plan), ("Check", result)]:
        sector = data["source"]["sector"]
        a = data["primary"]
        rows.append(f"| {label} | {sector} | {a['positive']}/{a['count']} | "
                    f"{depth(a)} | {depth(data['opposite'])} |")
    lines = [f"# {target(plan)}", "", f"**{result['verdict']}**", "", describe(plan), "",
             "| Step | Sector | Positive / covered | Median dip | Half a cycle later |",
             "|---|---:|---:|---:|---:|", *rows, "",
             "One part per thousand (ppt) is 0.1% of the light. Positive depth means dimming.",
             "BTJD is BJD TDB minus 2457000. Simulated times are arbitrary.", "",
             "![Folded light curves](comparison.png)", ""]
    lines.extend("- " + warning for warning in result["warnings"])
    if plan["source"]["tic"] is not None:
        (path / "neighbours.adql").write_text(field_query(plan["source"]), encoding="utf-8")
        lines.extend(["", "Review the Gaia field query in neighbours.adql before running it."])
    lines.extend(["", "A repeat can come from an eclipsing star, a neighbour or an instrument.",
                  "Check aliases, data gaps, individual events and known catalogues.",
                  "Keep this local. A timing check cannot confirm a planet."])
    (path / "review.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
