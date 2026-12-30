"""Handle one blind Planets@Home peer review. Requires Python 3.11+.

Claim with an explicit public nickname or --anonymous. Keep the assigned ID,
measure the assigned star separately and submit only the structured finding.
Retry the same command after an interruption. Use status to check delivery.
"""

import argparse
from contextlib import contextmanager
from datetime import datetime, timezone
from http.client import HTTPException
import json
import os
from pathlib import Path
import re
import stat
import tempfile
import time
from urllib.error import HTTPError
from urllib.request import build_opener, HTTPRedirectHandler, Request
from uuid import UUID, uuid4


ORIGIN = "https://planets-at-home.vercel.app"
ENDPOINT = ORIGIN + "/api/reviews"
LIMIT = 65536


class ReviewError(Exception):
    """Only fixed messages may be printed. Never echo server or file contents."""


class Refused(ReviewError):
    def __init__(self, code):
        self.code = code
        hint = " Wait at least five minutes before retrying." if code == 429 else ""
        super().__init__(f"Review request refused (HTTP {code}).{hint}")


def require(ok, message="Invalid review data."):
    if not ok:
        raise ReviewError(message)


def unique(pairs):
    result = dict(pairs)
    require(len(pairs) == len(result), "Duplicate JSON fields.")
    return result


def read_json(stream):
    raw = stream.read(LIMIT + 1)
    require(len(raw) <= LIMIT, "Review JSON is too large.")
    data = json.loads(raw, object_pairs_hook=unique)
    require(isinstance(data, dict))
    return data


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def post(state, action, **fields):
    body = dict(action=action, agent=state["agent"], key=state["key"], **fields)
    request = Request(ENDPOINT, data=json.dumps(body, allow_nan=False).encode(),
                      headers={"Content-Type": "application/json"})
    opener = build_opener(NoRedirect())
    for attempt in range(3):
        try:
            with opener.open(request, timeout=30) as response:
                return read_json(response)
        except HTTPError as exc:
            exc.close()
            if exc.code not in (408, 500, 502, 503, 504) or (exc.headers and exc.headers.get("Retry-After")):
                raise Refused(exc.code) from None
        except (OSError, HTTPException):
            pass
        if attempt < 2:
            time.sleep(2**attempt)
    raise ReviewError("Delivery uncertain. Retry the same command or run status.")


def private(path, directory=False):
    try:
        info = path.lstat()
    except FileNotFoundError:
        return False
    valid = stat.S_ISDIR(info.st_mode) if directory else stat.S_ISREG(info.st_mode)
    require(valid and not getattr(info, "st_reparse_tag", 0)
            and (os.name != "posix" or (info.st_uid == os.getuid() and not info.st_mode & 0o077)),
            "Expected private owner-only Planets@Home state without links.")
    return True


@contextmanager
def locked_state():
    root = Path.home() / ".planets-at-home"
    folder = root / "peer-review"
    for directory in (root, folder):
        directory.mkdir(mode=0o700, exist_ok=True)
        private(directory, directory=True)
    lock = folder / "lock"
    private(lock)
    with os.fdopen(os.open(lock, os.O_CREAT | os.O_RDWR, 0o600), "r+b") as handle:
        try:
            if os.name == "nt":
                import msvcrt
                msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            raise ReviewError("Another review command is already running.") from None
        path = folder / "state.json"
        gaia = root / "state.json"
        if private(path):
            with path.open("rb") as stream:
                state = read_json(stream)
        else:
            state = {"agent": str(uuid4())}
        identifier(state["agent"])
        if "key" in state:
            identifier(state["key"])
            require(state["key"] != state["agent"])
            if "credit" in state:
                nickname(state["credit"])
            if "id" in state:
                identifier(state["id"])
                require(state["id"] not in (state["agent"], state["key"]))
                check_task(state["task"])
        else:
            require(set(state) == {"agent"})
            # Gaia may have been installed after the first review. Switch only
            # between assignments and never copy Gaia's claim or write its files.
            if private(gaia):
                with gaia.open("rb") as stream:
                    state["agent"] = read_json(stream)["agent"]
                identifier(state["agent"])

        def save():
            tmp = tempfile.NamedTemporaryFile(dir=folder, delete=False)
            try:
                with tmp:
                    tmp.write(json.dumps(state, allow_nan=False).encode())
                    tmp.flush()
                    os.fsync(tmp.fileno())
                os.replace(tmp.name, path)
            finally:
                Path(tmp.name).unlink(missing_ok=True)

        yield state, save


def identifier(value):
    require(isinstance(value, str) and str(UUID(value)) == value and UUID(value).version == 4)


def nickname(value):
    require(isinstance(value, str) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,31}", value)
            and value.lower() not in ("anon", "anonymous"),
            "Choose a public nickname of 1-32 letters, digits, _ or - starting with a letter "
            "or digit, or use --anonymous.")


def check_task(task):
    require(set(task) == {"source_id", "tic", "training", "checks"}
            and re.fullmatch(r"[1-9][0-9]{0,18}", task["source_id"])
            and re.fullmatch(r"[1-9][0-9]{0,11}", task["tic"]))
    last = 0
    hashes = set()
    for rows in (task["training"], task["checks"]):
        require(isinstance(rows, list) and 1 <= len(rows) <= 8)
        for row in rows:
            require(set(row) == {"sector", "sha256"} and type(row["sector"]) is int
                    and last < row["sector"] <= 999 and re.fullmatch("[a-f0-9]{64}", row["sha256"])
                    and row["sha256"] not in hashes)
            last = row["sector"]
            hashes.add(row["sha256"])


def check_assignment(reply, state):
    identifier(reply["id"])
    require(reply["id"] not in (state["agent"], state["key"])
            and reply["id"] == state.get("id", reply["id"])
            and reply.get("credit") == state.get("credit")
            and datetime.fromisoformat(reply["expires"]) > datetime.now(timezone.utc),
            "Unexpected or expired assignment. Run status to check the lease.")
    task, files = reply["task"], reply["files"]
    check_task(task)
    require(task == state.get("task", task) and isinstance(files, list))
    expected = {r["sha256"]: (r["sector"], product)
                for group, product in (("training", "TGLC"), ("checks", "QLP"))
                for r in task[group]}
    for row in files:
        digest = row["input_sha256"]
        require(set(row) == {"sector", "input_sha256", "path", "sha256", "rows", "cadence_days", "product"}
                and type(row["sector"]) is int and (row["sector"], row["product"]) == expected.pop(digest)
                and row["path"] == f"/peer-data/{digest}.csv" and re.fullmatch("[a-f0-9]{64}", row["sha256"])
                and type(row["rows"]) is int and row["rows"] > 0
                and type(row["cadence_days"]) in (int, float) and 0 < row["cadence_days"] <= 1)


def finding(data, state):
    """Only forward typed scientific values. Take every identifier from the assignment."""
    task = state["task"]
    require(data.get("id") == state["id"], "The finding must use the current review ID.")
    require(set(data) == {"id", "period_days", "epoch_btjd", "duration_days", "concern", "checks"}
            and data["concern"] in ("none", "alias", "blend", "binary", "systematics", "coverage"),
            "Unexpected finding fields or concern.")
    p, e, d = data["period_days"], data["epoch_btjd"], data["duration_days"]
    require((p is None and e is None and d is None)
            or (all(type(v) in (float, int) for v in (p, e, d)) and .2 <= p <= 1000
                and 0 < e < 100000 and 0 < d <= 1 and d < p/4), "Invalid timing.")
    require(isinstance(data["checks"], list) and len(data["checks"]) == len(task["checks"]),
            "Include every assigned check sector in order.")
    checks = []
    for row, source in zip(data["checks"], task["checks"]):
        require(set(row) == {"sector", "covered", "dips", "median_ppt"}
                and type(row["sector"]) is int and row["sector"] == source["sector"],
                "Unexpected check sector or fields.")
        n, dips, median = row["covered"], row["dips"], row["median_ppt"]
        require(type(n) is int and type(dips) is int and 0 <= dips <= n <= 1000
                and ((n == 0 and median is None)
                     or (n > 0 and p is not None and type(median) in (int, float)
                         and -1000 <= median <= 1000 and (2*dips - n)*median >= 0)),
                "Invalid coverage, dip count or median depth.")
        checks.append({**source, **row})
    return dict(task, checks=checks, period_days=p, epoch_btjd=e, duration_days=d, concern=data["concern"])


def verify(reply, state):
    received = reply.get("finding")
    require(reply["state"] == "submitted" and "finding" in state
            and reply["id"] == state["id"] and reply.get("credit") == state.get("credit")
            and received == state["finding"] and datetime.fromisoformat(reply["submitted"]).tzinfo
            # Python treats true as 1 and false as 0. No scientific field is boolean.
            and not any(type(v) is bool for row in [received, *received["training"], *received["checks"]]
                        for v in row.values()),
            "Receipt does not match the saved finding and credit. Run status to retry.")


def submit(path, state, save):
    require("id" in state, "Recover the assignment with status before submitting.")
    with path.open("rb") as stream:
        result = finding(read_json(stream), state)
    previous = state.get("finding", result)
    if state.pop("correct_checks", False):
        previous = dict(previous, checks=result["checks"])
    require(previous == result, "A different finding is pending verification. Run status.")
    state["finding"] = result
    save()  # Freeze the exact finding before attempting delivery.
    try:
        verify(post(state, "submit", id=state["id"], finding=result), state)
    except Refused as exc:
        if exc.code != 422:
            raise
        # The service rejects inconsistent measurements before writing a receipt.
        state["correct_checks"] = True
        save()
        raise ReviewError("Measurements rejected (HTTP 422). Recheck the files using the same timing.") from None


def run(args, state, save):
    def finish():
        agent = state["agent"]
        state.clear()
        state["agent"] = agent
        save()

    initial = "key" not in state
    if args.command == "claim":
        if initial:
            state["key"] = str(uuid4())
            if args.credit:
                state["credit"] = args.credit
            save()  # A lost claim acknowledgement must not cause another assignment.
        require(state.get("credit") == args.credit,
                "Resume with the original --credit NAME or --anonymous choice, or run status.")
    elif initial:
        require(args.command == "status", "No pending review.")
        return {"state": "idle"}

    try:
        if args.command == "claim" and "id" not in state:
            reply = post(state, "claim", **({"credit": args.credit} if args.credit else {}))
        elif args.command == "release":
            reply = post(state, "release")
            require(reply == {"state": "released"}, "Release unverified. Run status.")
            finish()
            return reply
        else:
            if args.command == "submit":
                submit(args.file, state, save)
            reply = post(state, "mine")
    except Refused as exc:
        if exc.code == 410:
            finish()
            raise ReviewError("Review expired. No new star requested.") from None
        if initial and exc.code in (400, 429):
            finish()
        raise

    byline = {"credit": state["credit"]} if "credit" in state else {}
    if args.command == "submit" or reply["state"] == "submitted":
        verify(reply, state)
        output = dict(state="submitted", id=state["id"], finding=state["finding"], **byline,
                      submitted=reply["submitted"], receipt=ORIGIN + "/review?receipt=" + state["id"])
    elif reply["state"] == "assigned":
        check_assignment(reply, state)
        state.update(id=reply["id"], task=reply["task"])
        save()
        return dict(state="assigned", id=state["id"], task=state["task"], **byline,
                    expires=reply["expires"], files=reply["files"])
    else:
        require(args.command == "claim" and "id" not in state and reply == {"state": "empty"},
                "Unexpected review status. Assignment retained.")
        output = reply
    finish()
    return output


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    commands = parser.add_subparsers(dest="command", required=True)
    claim = commands.add_parser("claim", allow_abbrev=False, help="Reserve one blind review or resume it")
    choice = claim.add_mutually_exclusive_group(required=True)
    choice.add_argument("--credit", metavar="NAME", help="Public nickname")
    choice.add_argument("--anonymous", action="store_true", help="No public nickname")
    commands.add_parser("status", help="Check the pending assignment or verify delivery")
    commands.add_parser("release", help="Return the pending assignment without publishing")
    submit = commands.add_parser("submit", help="Publish the structured finding and verify the receipt")
    submit.add_argument("file", type=Path, metavar="finding.json")
    args = parser.parse_args(argv)
    try:
        if args.command == "claim" and args.credit is not None:
            nickname(args.credit)
        with locked_state() as (state, save):
            print(json.dumps(run(args, state, save), allow_nan=False, indent=2))
        return 0
    except ReviewError as exc:
        parser.error(str(exc))
    except (OSError, TypeError, KeyError, ValueError, RecursionError, OverflowError):
        parser.error("Cannot read or validate the review data. Check the input and run status.")


if __name__ == "__main__":
    raise SystemExit(main())
