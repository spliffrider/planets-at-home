# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=1.26,<3"]
# ///
"""Explicit opt-in for continuing public Gaia searches on one computer."""
import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import signal
import tempfile
import time

import mission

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


def run_mission(base):
    from hunt import measure_source
    return mission.join(base, measure_source)


class TimeBudgetExceeded(Exception):
    """Stop the attempt even inside the client's network retry handler."""


def expired(*_):
    raise TimeBudgetExceeded("Worker exceeded its time budget")


def tick(base):
    """Run at most one assignment, preserving the client's existing lock and retry key."""
    base.mkdir(mode=0o700, parents=True, exist_ok=True)
    if (base / PAUSE).exists():
        return IDLE
    old = read_status(base)
    started = int(time.time())
    wait = old.get("next_check", 0) - started
    if 0 < wait <= IDLE:
        return wait
    # A supervisor restart must not immediately start another search.
    status = {"state": "running", "started": started, "next_check": started + INTERVAL,
              "last_receipt": old.get("last_receipt"), "failures": old.get("failures", 0)}
    save_status(base, status)
    try:
        # Keep a generous margin on the server's 30-minute reservation.
        if hasattr(signal, "SIGALRM"):
            previous = signal.signal(signal.SIGALRM, expired)
            signal.alarm(900)
            try:
                result = run_mission(base)
            finally:
                signal.alarm(0)
                signal.signal(signal.SIGALRM, previous)
        else:
            result = run_mission(base)
        status["state"] = result["state"]
        if result["state"] == "submitted":
            status["last_receipt"] = {"url": mission.ORIGIN + "/?receipt=" + result["id"],
                                      "source": result["source"], "verdict": result["verdict"]}
        status["failures"] = 0
        delay = IDLE if result["state"] == "empty" else INTERVAL
    except Exception as error:
        # Do not log request data, response bodies or claim identifiers.
        status["failures"] += 1
        status["state"] = "retry"
        status["error"] = type(error).__name__
        delay = min(IDLE, INTERVAL * 2 ** min(status["failures"] - 1, 4))
        print(f"Search incomplete ({type(error).__name__}). Will retry with saved state.", flush=True)
    now = int(time.time())
    status["finished"] = now
    status["next_check"] = max(started + delay, now + 30)
    save_status(base, status)
    print(f"Next check at {utc(status['next_check'])}", flush=True)
    return status["next_check"] - now


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--continuous", action="store_true",
                      help="Publish verified Gaia summaries every five minutes until stopped")
    mode.add_argument("--tick", action="store_true", help=argparse.SUPPRESS)
    args = parser.parse_args(argv)
    base = Path("results")
    try:
        while True:
            delay = tick(base)
            if args.tick:
                return 0
            time.sleep(delay)
    except KeyboardInterrupt:
        print("Stopped. Pending work resumes on the next run.")
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
