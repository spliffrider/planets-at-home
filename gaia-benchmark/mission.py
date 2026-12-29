"""One explicit Gaia mission. Keep credentials and retry state out of the report."""
from contextlib import contextmanager
from datetime import datetime, timezone
from http.client import HTTPException
import json
import math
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
CLIENT_DIR = Path(__file__).resolve().parent
# The installed Mac client carries a private copy alongside the scripts.
NAME_POLICY = (CLIENT_DIR / "name-policy.json" if CLIENT_DIR.name == "client" else
               CLIENT_DIR.parent / "mission-control" / "public" / "name-policy.json")
VERDICTS = {"No convincing signal", "Insufficient coverage", "No reliable repeat",
            "Repeat for review"}


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


class _Expired(ValueError):
    pass


class CreditMismatch(ValueError):
    """A pending mission must resume with the original opt-in."""


def valid_credit_shape(value):
    """Stable syntax for recognizing an installed job even if moderation rules change."""
    return (isinstance(value, str) and
            re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,31}", value) is not None and
            value.lower() != "anonymous")


def check_credit(credit):
    if credit is None:
        return
    if isinstance(credit, str) and credit.lower() in ("anon", "anonymous"):
        raise ValueError("Anon and Anonymous are reserved. Use --anonymous or --anon to publish without a name.")
    if not valid_credit_shape(credit):
        raise ValueError("Use 1 to 32 ASCII letters, digits, underscores or hyphens for --credit. "
                         "Start with a letter or digit.")
    # Check the same rules as Mission Control before claiming or downloading a star.
    try:
        policy = json.loads(NAME_POLICY.read_bytes())
        leet = str.maketrans(policy["leet"])
        fragments, words = policy["substrings"], policy["words"]
    except (OSError, KeyError, TypeError, ValueError):
        raise ValueError("Cannot load the public name policy. Update the project checkout.") from None
    parts = re.split(r"[_-]+", credit.lower())
    compact = "".join(parts)
    folded = compact.translate(leet)
    forms = (compact, folded, re.sub(r"(.)\1+", r"\1", folded))
    tokens = set()
    for part in [*parts, compact]:
        token = part.translate(leet).strip("0123456789")
        tokens.update((part.strip("0123456789"), token, re.sub(r"(.)\1+", r"\1", token)))
    if tokens.intersection(words) or any(fragment in form for fragment in fragments for form in forms):
        raise ValueError("Choose another nickname or use --anonymous for an anonymous search.")


def add_credit_argument(parser):
    def parse(name):
        try:
            check_credit(name)
        except ValueError as exc:
            parser.error(str(exc))
        return name
    choice = parser.add_mutually_exclusive_group()
    choice.add_argument("--credit", metavar="NAME", type=parse,
                        help="Credit your chosen public nickname on each report")
    choice.add_argument("--anonymous", "--anon", action="store_true",
                        help="Publish without a contributor name")


def require_credit_choice(parser, args):
    if args.credit is None and not args.anonymous:
        parser.error("Choose --credit NAME for a public nickname or --anonymous to publish without one.")


def _uuid(value, private=False):
    if not isinstance(value, str) or str(UUID(value)) != value or (private and UUID(value).version != 4):
        raise ValueError("Invalid mission identifier.")
    return value


def _request(payload=None, *, receipt=None):
    """Only the fixed HTTPS origin can receive credentials. Never follow a redirect."""
    if not re.fullmatch(r"https://[a-z0-9.-]+", ORIGIN):
        raise ValueError("Invalid mission origin.")
    url = ORIGIN + "/api/mission"
    if receipt is not None:
        url += "?receipt=" + _uuid(receipt)
    body = None if receipt is not None else json.dumps(payload, allow_nan=False).encode()
    request = Request(url, data=body, headers={"Content-Type": "application/json"})
    opener = build_opener(_NoRedirect())
    for attempt in range(3):
        try:
            with opener.open(request, timeout=30) as response:
                data = response.read(65_537)
            if len(data) > 65_536:
                raise ValueError("Mission response too large.")
            value = json.loads(data)
            if not isinstance(value, dict):
                raise ValueError("Invalid mission response.")
            return value
        except HTTPError as exc:
            exc.close()
            if exc.code == 410:
                raise _Expired("Assignment expired.") from None
            if exc.code not in (408, 500, 502, 503, 504):
                raise ValueError(f"Mission request refused (HTTP {exc.code}).") from None
        except (OSError, HTTPException):
            pass
        if attempt < 2:
            time.sleep(2 ** attempt)
    raise OSError("Mission unreachable. Run --join again to resume the same request.")


@contextmanager
def _private_state():
    """Serialize concurrent runs. Atomic mode-0600 snapshots survive interrupted writes."""
    root = Path.home() / ".planets-at-home"
    root.mkdir(mode=0o700, exist_ok=True)
    info = root.lstat()
    if not stat.S_ISDIR(info.st_mode) or (os.name == "posix" and
            (info.st_uid != os.getuid() or info.st_mode & 0o077)):
        raise ValueError("Expected a private, owner-only ~/.planets-at-home directory.")
    path = root / "state.json"
    lock = root / "lock"
    if lock.is_symlink() or path.is_symlink():
        raise ValueError("Refusing a linked mission state file.")
    with os.fdopen(os.open(lock, os.O_CREAT | os.O_RDWR, 0o600), "r+b") as handle:
        try:
            if os.name == "nt":
                import msvcrt
                msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            raise ValueError("Another mission is already running.") from None
        if path.exists():
            info = path.lstat()
            if not stat.S_ISREG(info.st_mode) or info.st_size > 65_536 or (
                    os.name == "posix" and (info.st_uid != os.getuid() or info.st_mode & 0o077)):
                raise ValueError("Unsafe mission state file.")
            state = json.loads(path.read_bytes())
            _uuid(state["agent"], private=True)
        else:
            state = {"agent": str(uuid4())}

        def save():
            data = json.dumps(state, allow_nan=False).encode()
            pending = tempfile.NamedTemporaryFile(dir=root, delete=False)
            try:
                with pending:
                    pending.write(data)
                    pending.flush()
                    os.fsync(pending.fileno())
                os.replace(pending.name, path)
            finally:
                Path(pending.name).unlink(missing_ok=True)

        yield state, save


def _number(value):
    return type(value) in (int, float) and math.isfinite(value)


def _check_report(report, source, credit=None):
    """Apply the same allowlist to new and recovered data before transmission."""
    expected = {"release", "source_id", "method", "input_sha256", "first_g_obs_time", "result"}
    if credit is not None:
        expected.add("credit")
    if report.get("credit") != credit:
        raise CreditMismatch("Report credit differs from the original --credit setting.")
    if (set(report) != expected or report["release"] != "Gaia DR4"
            or report["method"] != "gaia-g-v1" or report["source_id"] != source
            or not re.fullmatch(r"[1-9][0-9]{0,18}", source) or int(source) >= 2**63
            or not re.fullmatch("[0-9a-f]{64}", report["input_sha256"])
            or not _number(report["first_g_obs_time"])):
        raise ValueError("Invalid mission report.")
    result = report["result"]
    counts = {"early_visits", "late_visits", "early_cycles", "late_cycles"}
    trial = {"period_days", "epoch_day", "duration_days", "score"}
    has_trial = result["period_days"] is not None
    if has_trial:
        counts.add("late_covered_cycles")
        trial.add("early_depth_mmag")
        if result["late_covered_cycles"] >= 2:
            trial.add("late_depth_mmag")
    if (set(result) != counts | trial | {"verdict"} or result["verdict"] not in VERDICTS
            or any(type(result[k]) is not int or not 0 <= result[k] <= 2048 for k in counts)
            or any(not _number(result[k]) if has_trial else result[k] is not None for k in trial)):
        raise ValueError("Invalid mission measurements.")


def _public_copy(base, assignment, report):
    folder = base / "mission" / assignment
    folder.mkdir(parents=True, exist_ok=True)
    url = f"{ORIGIN}/?receipt={assignment}"
    byline = f"Public credit: `{report['credit']}`\n\n" if "credit" in report else ""
    text = (f"# Gaia DR4 {report['source_id']}\n\n**{report['result']['verdict']}**\n\n"
            f"{byline}[Verified public receipt]({url})\n\nA repeat still needs independent review.\n")
    for name, content in [("report.json", json.dumps(report, indent=2, allow_nan=False) + "\n"),
                          ("review.md", text)]:
        path = folder / name
        try:
            with path.open("x", encoding="utf-8") as file:
                file.write(content)
        except FileExistsError:
            if path.is_symlink() or path.read_text(encoding="utf-8") != content:
                raise ValueError("Local copy differs. Use --out with a new folder to resume.")
    print(f"Gaia DR4 {report['source_id']} · {report['result']['verdict']}")
    if "credit" in report:
        print(f"Public credit: {report['credit']}")
    print(f"Verified public receipt {url}")
    print(f"Local review {folder / 'review.md'}")


def _finish(state, save):
    agent = state["agent"]
    state.clear()
    state["agent"] = agent
    save()


def _release(state, save):
    state.pop("report", None)
    state["releasing"] = True
    save()
    try:
        _request({"action": "release", "key": state["key"]})
    except _Expired:
        pass
    _finish(state, save)


def _assignment(reply, state):
    assignment = _uuid(reply["id"])
    source = reply["source_id"]
    if (assignment in (state["agent"], state["key"])
            or assignment != state.get("id", assignment)
            or reply["release"] != "Gaia DR4" or reply["method"] != "gaia-g-v1"
            or reply["purpose"] not in ("first", "followup")
            or not re.fullmatch(r"[1-9][0-9]{0,18}", source) or int(source) >= 2**63
            or datetime.fromisoformat(reply["expires"]) <= datetime.now(timezone.utc)):
        raise ValueError("Unexpected or expired assignment.")
    return assignment, source


def _verify(reply, state):
    if (reply.get("state") != "submitted" or reply.get("id") != state["id"]
            or reply.get("report") != state["report"]):
        raise ValueError("Mission receipt differs from the saved report. No receipt verified.")
    _check_report(reply["report"], state["report"]["source_id"], state.get("credit"))


def join(base, measure, *, credit=None):
    """Opt in to one public result, or finish the single pending request."""
    check_credit(credit)
    print("Joining one Gaia search. Its structured report will be public.", flush=True)
    with _private_state() as (state, save):
        # A retry cannot name an anonymous claim, drop its name or switch names.
        # Older pending claims have no credit field and stay anonymous.
        if "key" in state and state.get("credit") != credit:
            raise CreditMismatch("Pending search. Use the original --credit NAME or --anonymous choice.")
        if "report" in state and state["report"].get("credit") != credit:
            raise CreditMismatch("Saved report differs from the original --credit setting.")
        if credit is not None:
            state["credit"] = credit
        key = _uuid(state.setdefault("key", str(uuid4())), private=True)
        if key == state["agent"]:
            raise ValueError("Invalid installation state.")
        save()  # A lost claim response must never create a second claim on retry.
        if state.get("releasing"):
            _release(state, save)
            print("Released the previous assignment. No report submitted.")
            return {"state": "released"}
        try:
            reply = _request({"action": "claim", "key": key, "agent": state["agent"]})
            if reply.get("state") == "empty" and "id" not in state:
                _finish(state, save)
                print("No Gaia searches are available. Nothing submitted.")
                return {"state": "empty"}
            if reply.get("state") == "assigned":
                try:
                    assignment, source = _assignment(reply, state)
                    if "report" not in state:
                        state["id"] = assignment
                        save()
                        state["report"] = measure(source)
                        if credit is not None:
                            state["report"]["credit"] = credit
                    _check_report(state["report"], source, credit)
                    save()  # Save the exact report before the first submit attempt.
                except Exception as failure:
                    try:
                        _release(state, save)
                    except (OSError, ValueError) as release_error:
                        # The saved release will resume later. Preserve ESA's
                        # original throttling or refusal for the worker.
                        raise failure from release_error
                    raise
                reply = _request({"action": "submit", "key": key, "report": state["report"]})
        except _Expired:
            _finish(state, save)
            raise ValueError("Assignment expired. Repeat the command to request a new one.") from None
        if "report" not in state:
            raise ValueError("Missing local report. Cannot verify this mission.")
        _verify(reply, state)
        receipt = _request(receipt=state["id"])
        _verify(receipt, state)
        _public_copy(base, state["id"], state["report"])
        _finish(state, save)
        return {"state": "submitted", "id": receipt["id"],
                "source": receipt["report"]["source_id"],
                "verdict": receipt["report"]["result"]["verdict"]}
