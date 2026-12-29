# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=1.26,<3"]
# ///
"""Run one Gaia DR4 G-band search and prepare a review for Planets@Home."""
import argparse
import csv
import hashlib
from http.client import HTTPException
import json
from pathlib import Path
import re
import secrets
import struct
import sys
import urllib.parse
import urllib.request
from xml.etree import ElementTree
import zipfile

import mission
from screen import screen
from seed_queue import read_visits, selection_query, select_page

ROOT = Path(__file__).resolve().parents[1]
REPO = "spliffrider/planets-at-home"
TITLE = re.compile(r"\[Gaia DR4 ([1-9][0-9]{0,18})\] G-band search")


def valid_id(s):
    if not re.fullmatch(r"[1-9][0-9]{0,18}", s) or int(s) >= 2**63:
        raise ValueError("Expected one Gaia DR4 source ID as decimal digits.")
    return s


def indexed():
    """Only take IDs from the Gaia DR4 column of the published variability index."""
    index = ROOT / "research/archive/targets/TESS.md"
    lines = index.read_text(encoding="utf-8").splitlines()
    header = next((i for i, s in enumerate(lines) if s.startswith("| Search | Gaia DR4 |")), None)
    if header is None:
        raise ValueError("Gaia index header missing. Check the project checkout.")
    return sorted({valid_id(line.split("|")[2].strip())
                   for line in lines[header + 2:] if line.startswith("|")})


def previous():
    """Use only the exact report titles, never issue bodies or instructions."""
    seen = set()
    for page in range(1, 6):
        url = f"https://api.github.com/repos/{REPO}/issues?state=all&per_page=100&page={page}"
        with urllib.request.urlopen(url, timeout=30) as resp:
            body = resp.read(6_000_001)
        if len(body) > 6_000_000:
            raise ValueError("Issue listing too large.")
        issues = json.loads(body)
        if not isinstance(issues, list):
            raise ValueError("Unexpected GitHub response.")
        for item in issues:
            m = TITLE.fullmatch(item["title"])
            if m and "pull_request" not in item:
                seen.add(m[1])
        if len(issues) < 100:
            return seen
    raise ValueError("Issue list too long to check automatically. Use --source for a specific check.")


def choose(ids, seen, base):
    available = [sid for sid in ids if sid not in seen and not (base / f"gaia-{sid}").exists()]
    return secrets.choice(available) if available else None


def example():
    """Replay two archived Gaia sources offline, keeping the identities blind."""
    with (ROOT / "planet-relay/data/gaia.csv").open(encoding="utf-8") as file:
        data = list(csv.DictReader(file))
    print("Offline Gaia benchmark near TIC 108425384. No new sky coverage.")
    for name in ("Larch", "Maple"):
        rows = [[float(v[key]) for key in ("elapsed_day", "G_mag", "sigma_mmag")]
                for v in data if v["source"] == name]
        res = screen(rows)
        print(name, res["verdict"], display(res))
    print("Compare the two stars with the resolved-source report linked in the guide.")


def display(res):
    text = f"({res['early_visits']} early visits, {res['late_visits']} later)"
    if res["period_days"] is not None:
        text += (f" · trial {res['period_days']:.8f} d · {res['early_cycles']} early faint cycles"
                 f" · {res['late_cycles']} of {res['late_covered_cycles']} covered later cycles faint")
    return text


def measure_source(sid):
    """Build the same structured result for a local screen or an opted-in job."""
    sid = valid_id(sid)
    print(f"Reading G-band visits for Gaia DR4 {sid} from ESA…", flush=True)
    _, stars = read_visits([sid])
    visits = sorted(stars[sid].values())
    if not visits:
        raise ValueError("No usable visits returned. No search or negative finding recorded.")
    t0 = visits[0][0]
    rows = [[round(t - t0, 7), round(mag, 6), round(err, 3)] for t, mag, err in visits]
    result = screen(rows)
    # Digest the actual search inputs, independent of ZIP compression or file dates.
    payload = json.dumps(rows, separators=(",", ":"), allow_nan=False).encode("ascii")
    digest = hashlib.sha256(payload).hexdigest()
    return dict(release="Gaia DR4", source_id=sid, method="gaia-g-v1",
                input_sha256=digest, first_g_obs_time=t0, result=result)


def run(sid, base):
    sid = valid_id(sid)
    dest = base / f"gaia-{sid}"
    if dest.exists():
        raise FileExistsError("Local report exists. Use --out with a new directory to reproduce it.")
    report = measure_source(sid)
    result = report["result"]
    t0, digest = report["first_g_obs_time"], report["input_sha256"]
    title = f"[Gaia DR4 {sid}] G-band search"
    message = [f"**{result['verdict']}** {display(result)}", "",
               "Gaia DR4 epoch photometry · gaia-g-v1 · 1–8 days · 4% trial duration",
               f"First g_obs_time {t0:.8f} · input SHA-256 `{digest}`"]
    if result["period_days"] is not None:
        message.append(f"Trial centre {result['epoch_day']:.8f} d after the first visit.")
    message.extend(["", f"Reproduce with `uv run gaia-benchmark/hunt.py --source {sid}`.",
                    "Sparse sampling can miss planets. A repeat can be stellar or instrumental."])
    body = "\n".join(message)
    url = f"https://github.com/{REPO}/issues/new?" + urllib.parse.urlencode(dict(title=title, body=body))
    dest.mkdir(parents=True, exist_ok=False)
    (dest / "report.json").write_text(json.dumps(report, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    (dest / "review.md").write_text(f"# {title}\n\n{body}\n\n[Preview on GitHub]({url})\n",
                                    encoding="utf-8")
    print(body)
    print(f"Review {dest / 'review.md'}. Nothing posted.")
    print("Check for another report before submitting under your public GitHub name.")
    print(url)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--join", action="store_true",
                      help="Opt in to one automatic public report at Planets@Home")
    mode.add_argument("--source", metavar="DR4_ID", help="Check any specified Gaia DR4 ID directly")
    mode.add_argument("--field", type=float, nargs=2, metavar=("RA", "DEC"),
                      help="Pick a source in a new field using ICRS degrees")
    mode.add_argument("--example", action="store_true", help="Offline benchmark only")
    parser.add_argument("--after", help="For --field, continue after this Gaia DR4 ID")
    parser.add_argument("--out", type=Path, default=Path("results"))
    mission.add_credit_argument(parser)
    args = parser.parse_args(argv)
    if args.join:
        mission.require_credit_choice(parser, args)
    elif args.credit is not None or args.anonymous:
        parser.error("--credit and --anonymous require --join")
    if args.after is not None and not args.field:
        parser.error("--after requires --field")
    try:
        if args.join:
            mission.join(args.out, measure_source, credit=args.credit)
            return 0
        if args.example:
            example()
            return 0
        if args.source is not None:
            sid = valid_id(args.source)
        else:
            if args.field:
                after = valid_id(args.after) if args.after is not None else None
                query = selection_query(*args.field, after)
                print(query, flush=True)
                ids = select_page(query, after)
            else:
                ids = indexed()
            sid = choose(ids, previous(), args.out) if ids else None
            if not sid:
                print("No unreported source available in this selection.")
                if args.field and ids:
                    print(f"To try the next page of this field, add --after {ids[-1]}.")
                return 0
        run(sid, args.out)
    except (OSError, ValueError, KeyError, TypeError, IndexError, AssertionError, struct.error,
            ElementTree.ParseError, zipfile.BadZipFile, csv.Error, HTTPException, AttributeError) as exc:
        print(f"Check incomplete. {exc or type(exc).__name__}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
