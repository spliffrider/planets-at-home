# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=1.26,<3"]
# ///
"""Explicit opt-in for continuing public Gaia searches on one computer."""
import argparse
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
import json
import math
import os
from pathlib import Path
import signal
import tempfile
import time
from urllib.error import HTTPError

import mission
from seed_queue import UnexpectedProductPage

INTERVAL = 300
IDLE = 3600
STATUS = "worker.json"
PAUSE = "PAUSED"


def utc(seconds):
    return datetime.fromtimestamp(seconds, timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")


def read_status(base):
    path = base / STATUS
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def save_status(base, status):
    with tempfile.NamedTemporaryFile(dir=base, mode="w", encoding="utf-8", delete=False) as f:
        json.dump(status, f, indent=2)
        f.write("\n")
    os.replace(f.name, base / STATUS)


def run_mission(base, *, credit=None):
    from hunt import measure_source
    return mission.join(base, measure_source, credit=credit)


class TimeBudgetExceeded(Exception):
    """Stop the attempt even inside the client's network retry handler."""


def expired(*_):
    raise TimeBudgetExceeded("Worker exceeded its time budget")


def archive_deadline(error, now):
    """Return the earliest next check for an ESA rate limit, in Unix seconds."""
    if not isinstance(error, HTTPError):
        return 0
    header = (error.headers or {}).get("Retry-After")
    if error.code != 429 and error.code < 500 and header is None:
        return 0
    value = (header or "").strip()
    earliest = now + IDLE
    if value.isascii() and value.isdecimal():
        # Bound untrusted input to the last representable UTC date.
        digits = value.lstrip("0") or "0"
        if len(digits) > 12:
            return 253402300799
        return max(earliest, min(253402300799, now + int(digits)))
    try:
        date = parsedate_to_datetime(value)
        if date.tzinfo is None:
            date = date.replace(tzinfo=timezone.utc)
        return max(earliest, math.ceil(date.timestamp()))
    except (ValueError, TypeError, OverflowError, OSError):
        return earliest


def tick(base, *, credit=None):
    """Run at most one assignment, preserving the client's existing lock and retry key."""
    mission.check_credit(credit)
    base.mkdir(mode=0o700, parents=True, exist_ok=True)
    if (base / PAUSE).exists():
        return IDLE
    old = read_status(base)
    started = int(time.time())
    wait = old.get("next_check", 0) - started
    if wait > 0:
        return min(wait, IDLE)
    # A supervisor restart must not immediately start another search.
    status = {"state": "running", "started": started, "next_check": started + INTERVAL,
              "last_receipt": old.get("last_receipt"), "failures": old.get("failures", 0)}
    save_status(base, status)
    earliest = 0
    try:
        # Keep a generous margin on the server's 30-minute reservation.
        if hasattr(signal, "SIGALRM"):
            previous = signal.signal(signal.SIGALRM, expired)
            signal.alarm(900)
            try:
                result = run_mission(base, credit=credit)
            finally:
                signal.alarm(0)
                signal.signal(signal.SIGALRM, previous)
        else:
            result = run_mission(base, credit=credit)
        status["state"] = result["state"]
        if result["state"] == "submitted":
            status["last_receipt"] = {"url": mission.ORIGIN + "/?receipt=" + result["id"],
                                      "source": result["source"], "verdict": result["verdict"]}
            if credit is not None:
                status["last_receipt"]["credit"] = credit
        status["failures"] = 0
        delay = IDLE if result["state"] == "empty" else INTERVAL
    except mission.CreditMismatch:
        # A retry cannot change the pending opt-in. Let the original command resume.
        now = int(time.time())
        status.update(state="blocked", error="CreditMismatch", finished=now, next_check=now)
        save_status(base, status)
        raise
    except Exception as error:
        # Do not log request data, response bodies or claim identifiers.
        status["failures"] += 1
        status["state"] = "retry"
        status["error"] = type(error).__name__
        delay = min(IDLE, INTERVAL * 2 ** min(status["failures"] - 1, 4))
        earliest = archive_deadline(error, math.ceil(time.time()))
        if (isinstance(error, UnexpectedProductPage) or
                isinstance(error, HTTPError) and (error.code in (401, 403) or 300 <= error.code < 400)):
            (base / PAUSE).touch(mode=0o600, exist_ok=True)
            status.update(state="paused", error="Gaia public access unavailable")
            print("Paused. Verify public Gaia access before resuming. No login attempted.", flush=True)
        elif earliest:
            status.update(state="waiting", error="Gaia archive requested a delay")
            print("Waiting for the Gaia archive before requesting more work.", flush=True)
        else:
            print(f"Search incomplete ({type(error).__name__}). Will retry with saved state.", flush=True)
    now = int(time.time())
    status["finished"] = now
    status["next_check"] = max(started + delay, now + 30, earliest)
    save_status(base, status)
    if status["state"] == "paused":
        return IDLE
    print(f"Next check at {utc(status['next_check'])}", flush=True)
    return min(IDLE, status["next_check"] - now)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--continuous", action="store_true",
                      help="Publish verified Gaia summaries every five minutes until stopped")
    mode.add_argument("--tick", action="store_true", help=argparse.SUPPRESS)
    mission.add_credit_argument(parser)
    args = parser.parse_args(argv)
    # Existing anonymous LaunchAgents invoke the private --tick mode without flags.
    if args.continuous:
        mission.require_credit_choice(parser, args)
    base = Path("results")
    try:
        while True:
            delay = tick(base, credit=args.credit)
            if args.tick or (base / PAUSE).exists():
                return 0
            time.sleep(delay)
    except mission.CreditMismatch as exc:
        print(f"Stopped. {exc}", flush=True)
        return 2
    except KeyboardInterrupt:
        print("Stopped. Pending work resumes on the next run.")
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
