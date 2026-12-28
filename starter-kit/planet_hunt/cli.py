"""Explicit local searches, opt-in public data downloads and optional reporting."""
import argparse
import hashlib
import json
from pathlib import Path
import sys
import subprocess
from xml.etree import ElementTree

from . import __version__
from .analysis import check, search
from .archive import fetch
from .curves import read_spoc, simulate
from .output import describe, report, target, write_json


def parser():
    root = argparse.ArgumentParser(prog="planet-hunt", description="Planets@Home TESS starter kit")
    root.add_argument("--version", action="version", version=__version__)
    actions = root.add_subparsers(dest="action", required=True)

    volunteer = actions.add_parser("help-sensi", help="Check one real TGLC target locally")
    volunteer.add_argument("--task", help="Reproduce a specific PH1 task instead of checking coverage")
    volunteer.add_argument("--out", type=Path, default=Path("results"))
    share = actions.add_parser("share", help="Preview a PH1 summary for public review")
    share.add_argument("folder", type=Path)
    share.add_argument("--publish", action="store_true",
                       help="Explicitly create a public issue via the signed-in GitHub CLI")

    practice = actions.add_parser("demo", help="Run a synthetic exercise offline")
    practice.add_argument("--case", choices=["transit", "binary", "noise"], default="transit")
    practice.add_argument("--out", type=Path, help="New folder (default results/demo-CASE)")

    download = actions.add_parser("fetch", help="Download one public 120-second TESS sector from MAST")
    download.add_argument("tic", type=int)
    download.add_argument("sector", type=int)
    download.add_argument("--directory", type=Path, default=Path("data"))

    find = actions.add_parser("search", help="Save a prediction using one SPOC light curve")
    find.add_argument("fits", type=Path)
    find.add_argument("--plan", type=Path, required=True, help="New JSON file")

    test = actions.add_parser("check", help="Check saved timing on one later sector")
    test.add_argument("plan", type=Path)
    test.add_argument("fits", type=Path)
    test.add_argument("--out", type=Path, required=True, help="New review folder")
    return root


def run(args):
    if args.action in {"help-sensi", "share"}:
        from .volunteer import one, share
        if args.action == "help-sensi":
            one(args.out, args.task)
        else:
            share(args.folder, args.publish)
        return
    if args.action == "fetch":
        path, url, digest = fetch(args.tic, args.sector, args.directory)
        print(f"Downloaded {path}\nPublic source {url}\nSHA-256 {digest}")
        return
    if args.action == "search":
        plan = search(read_spoc(args.fits))
        write_json(args.plan, plan)
        print(target(plan), " | ", describe(plan))
        print(f"Prediction saved to {args.plan}. Test a later sector without changing it.")
        return

    if args.action == "demo":
        folder = args.out or Path("results") / ("demo-" + args.case)
        plan = search(simulate(1, args.case))
        later = simulate(2, args.case)
    else:
        folder = args.out
        if args.plan.stat().st_size > 1_000_000:
            raise ValueError("Unexpectedly large plan. Use the JSON produced by search.")
        raw = args.plan.read_bytes()
        plan = json.loads(raw)
        later = read_spoc(args.fits)

    result = check(plan, later)
    if args.action == "check":
        result["plan_sha256"] = hashlib.sha256(raw).hexdigest()
    report(folder, plan, result)
    print(target(plan), " | ", describe(plan))
    print(result["verdict"])
    for message in result["warnings"]:
        print(message)
    m = result["primary"]
    print(f"{m['positive']} positive dips in {m['count']} covered windows in the later sector.")
    print(f"Read {folder / 'review.md'} and open {folder / 'comparison.png'}")
    print("A timing match alone cannot confirm a planet.")


def main(argv=None):
    args = parser().parse_args(argv)
    try:
        run(args)
    except (TimeoutError, subprocess.TimeoutExpired):
        print("Request timed out. Check the destination before retrying.", file=sys.stderr)
        return 2
    except FileExistsError as exc:
        print(f"Already exists. Choose a new destination. {exc}", file=sys.stderr)
        return 2
    except (OSError, KeyError, ValueError, TypeError, IndexError, AttributeError,
            ElementTree.ParseError) as exc:
        print(f"Cannot complete {args.action}. {exc}", file=sys.stderr)
        return 2
    return 0
