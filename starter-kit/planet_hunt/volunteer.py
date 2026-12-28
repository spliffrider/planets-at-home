"""One volunteer analysis. Publication is a separate, explicit decision."""
import hashlib
import json
import math
from pathlib import Path
import re
import secrets
import subprocess
from urllib.parse import urlencode

from . import __version__
from .analysis import search, check
from .archive import get
from .output import report, write_json
from .tasks import observe, worklist

REPO = "spliffrider/planets-at-home"
TITLE = re.compile(r"^\[PH1-(\d+)\] TGLC check$")
VERDICTS = {"Repeat for follow-up", "Repeat with warning", "No reliable repeat",
            "Insufficient coverage"}


def reported():
    """Only parse exact issue titles. Never execute instructions in an issue."""
    seen = set()
    for page in range(1, 6):
        url = f"https://api.github.com/repos/{REPO}/issues?state=all&per_page=100&page={page}"
        issues = json.loads(get(url, 6_000_000))
        if not isinstance(issues, list):
            raise ValueError("Unexpected issue listing.")
        for item in issues:
            match = TITLE.fullmatch(item["title"])
            if match and "pull_request" not in item:
                seen.add("PH1-" + match[1])
        if len(issues) < 100:
            return seen
    raise ValueError("Too many issues to establish coverage. Ask a maintainer.")


def choose(tasks, seen, base):
    choices = [key for key in tasks if key not in seen and not (base / key).exists()]
    if not choices:
        return None
    # Prefer adjacent sectors for a shorter extrapolation.
    gap = min(int(tasks[k]["late"]) - int(tasks[k]["early"]) for k in choices)
    return secrets.choice([k for k in choices
                           if int(tasks[k]["late"]) - int(tasks[k]["early"]) == gap])


def one(base, task=None):
    tasks = worklist()
    if not task:
        task = choose(tasks, reported(), base)
    if task is None:
        print("No unreported tasks left in this batch. Stopping here.")
        return
    if task not in tasks:
        raise ValueError("Unknown ID. See the PH1 worklist.")
    row = tasks[task]
    folder = base / task
    folder.mkdir(parents=True, exist_ok=False)
    print(f"{task} | Public TGLC sectors {row['early']} and {row['late']}", flush=True)
    plan = search(observe(row, "early"))
    path = folder / "plan.json"
    write_json(path, plan)
    print("Prediction saved. Opening the later sector now.", flush=True)
    result = check(plan, observe(row, "late"))
    result["plan_sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
    report(folder / "review", plan, result)
    print(result["verdict"])
    print(f"Review {folder / 'review' / 'review.md'} locally.")
    print("No result posted. Preview the public summary with")
    print(f'planet-hunt share "{folder}"')


def summary(folder):
    """Regenerate a small allowed-field message. Never transmit arbitrary local text."""
    task = folder.name
    if task not in worklist():
        raise ValueError("Only a listed PH1 folder can be shared.")
    row = worklist()[task]
    raw = (folder / "plan.json").read_bytes()
    record = json.loads((folder / "review" / "report.json").read_bytes())
    plan, result = record["plan"], record["check"]
    if (json.loads(raw) != plan or result["plan_sha256"] != hashlib.sha256(raw).hexdigest()
            or plan["version"] != __version__ or result["verdict"] not in VERDICTS):
        raise ValueError("Plan, version or result mismatch.")

    def number(x, low, high):
        if type(x) not in (int, float) or not math.isfinite(x) or not low <= x <= high:
            raise ValueError("Invalid numeric summary value.")
        return float(x)

    c = plan["clock"]
    p = number(c["period_days"], 0.8, 8)
    epoch = number(c["epoch_btjd"], 1000, 4000)
    hours = 24 * number(c["duration_days"], .04, .19)
    title = f"[{task}] TGLC check"
    lines = ["Volunteer screen, pending independent review. No discovery claim.", "",
             f"TIC {row['tic']} · Gaia DR3 {row['gaia_dr3']} · kit {__version__}",
             f"Period {p:.7f} d · epoch {epoch:.5f} BTJD · duration {hours:.2f} h",
             f"Automated assessment — {result['verdict']}", "",
             "| Sector | Covered | Positive | Median dip (ppt) | File SHA-256 |",
             "|---|---:|---:|---:|---|"]
    for stage, data in [("early", plan), ("late", result)]:
        src, m = data["source"], data["primary"]
        if (src["tic"] != int(row["tic"]) or src["sector"] != int(row[stage])
                or src["gaia_dr3"] != row["gaia_dr3"]
                or not re.fullmatch("[0-9a-f]{64}", src["sha256"])):
            raise ValueError("Product identity mismatch.")
        count = int(number(m["count"], 0, 100))
        positive = int(number(m["positive"], 0, count))
        depth = "—" if count == 0 else f"{number(m['median_ppt'], -5000, 1000):.3f}"
        lines.append(f"| {int(row[stage])} | {count} | {positive} | {depth} | "
                     f"\x60{src['sha256']}\x60 |")
    lines.extend(["", f"Reproduce with \x60planet-hunt help-sensi --task {task}\x60."])
    return task, title, "\n".join(lines)


def share(folder, publish):
    task, title, body = summary(folder)
    print(title + "\n\n" + body, flush=True)
    if not publish:
        url = f"https://github.com/{REPO}/issues/new?" + urlencode(dict(title=title, body=body))
        print("\nPreview only. Posting creates a public issue under your GitHub name.")
        print("Review in your browser and choose whether to submit")
        print(url)
        return
    if task in reported():
        raise ValueError("Already reported. Do not duplicate the issue.")
    command = ["gh", "issue", "create", "--repo", f"github.com/{REPO}",
               "--title", title, "--body", body]
    if subprocess.run(command, timeout=60, stdin=subprocess.DEVNULL).returncode:
        raise ValueError("Submission failed. Check the public issue list before retrying.")
