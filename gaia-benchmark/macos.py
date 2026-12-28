# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""Manage the optional Planets@Home LaunchAgent for the current Mac user."""
import argparse
import os
from pathlib import Path
import plistlib
import shutil
import stat
import subprocess
import sys
import tempfile

import worker

LABEL = "org.planetsathome.gaia-worker"
APP = Path.home() / "Library/Application Support/PlanetsAtHome"
PLIST = Path.home() / "Library/LaunchAgents" / (LABEL + ".plist")
CLIENT = ("worker.py", "hunt.py", "mission.py", "seed_queue.py", "screen.py", "epochs.py")


def specification():
    return {
        "Label": LABEL,
        "ProgramArguments": [str(APP / "venv/bin/python"), "-B", "-s",
                             str(APP / "client/worker.py"), "--tick"],
        "WorkingDirectory": str(APP),
        "RunAtLoad": True,
        # A local timestamp gates network requests. Sleeping never builds up a backlog.
        "StartInterval": 60,
        "ProcessType": "Background",
        "Nice": 10,
        "Umask": 0o077,
        "EnvironmentVariables": {
            "HOME": str(Path.home()), "OPENBLAS_NUM_THREADS": "1",
            "OMP_NUM_THREADS": "1", "VECLIB_MAXIMUM_THREADS": "1",
        },
    }


def launch(*args, check=True):
    return subprocess.run(["/bin/launchctl", *args], check=check, stdout=subprocess.DEVNULL,
                          stderr=None if check else subprocess.DEVNULL).returncode == 0


def ensure_private(path):
    info = path.lstat()
    if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o077:
        raise ValueError(f"Expected an owner-only directory at {path}")


def prepare():
    # Refuse to adopt unrelated files or install into an existing symlink.
    marker = APP / ".owner"
    if not APP.exists():
        APP.mkdir(parents=True, mode=0o700)
        marker.write_text(LABEL, encoding="utf-8")
    ensure_private(APP)
    if marker.is_symlink() or not marker.is_file() or marker.read_text(encoding="utf-8") != LABEL:
        raise ValueError("This application folder belongs to a different installation.")
    for name in ("client", "results"):
        path = APP / name
        path.mkdir(mode=0o700, exist_ok=True)
        ensure_private(path)
    uv = shutil.which("uv")
    if not uv:
        raise ValueError("Install uv before installing the Mac worker.")
    venv = APP / "venv"
    if not venv.exists():
        subprocess.run([uv, "venv", "--no-project", "--python", sys._base_executable,
                        str(venv)], check=True)
    ensure_private(venv)
    python = str(venv / "bin/python")
    subprocess.run([uv, "pip", "install", "--link-mode", "copy", "--python", python,
                    "numpy>=1.26,<3"], check=True)
    for name in CLIENT:
        with tempfile.NamedTemporaryFile(dir=APP / "client", delete=False) as pending:
            pending.write(Path(__file__).with_name(name).read_bytes())
        os.replace(pending.name, APP / "client" / name)
    subprocess.run([python, "-B", "-s", str(APP / "client/hunt.py"), "--help"],
                   check=True, stdout=subprocess.DEVNULL, cwd=APP)


def installed():
    if PLIST.is_symlink():
        raise ValueError("Refusing to manage a linked LaunchAgent.")
    if not PLIST.exists():
        return False
    data = plistlib.loads(PLIST.read_bytes())
    for key in ("Label", "ProgramArguments", "WorkingDirectory"):
        if data.get(key) != specification()[key]:
            raise ValueError("Another job is using the Planets@Home LaunchAgent path.")
    return True


def manage(action):
    domain = f"gui/{os.getuid()}"
    service = domain + "/" + LABEL
    exists = installed()
    loaded = launch("print", service, check=False)
    results = APP / "results"
    paused = results / worker.PAUSE
    if action == "install":
        if exists or loaded:
            raise ValueError("Already installed. Use status or resume. To replace the client, uninstall first.")
        prepare()
        PLIST.parent.mkdir(parents=True, exist_ok=True)
        paused.unlink(missing_ok=True)
        with PLIST.open("xb") as f:
            plistlib.dump(specification(), f)
        launch("bootstrap", domain, str(PLIST))
        print("Installed. Completed Gaia reports will be public. Use pause to stop new claims.")
    elif action == "status":
        print("Installed" if exists else "Not installed", "·", "Loaded" if loaded else "Unloaded")
        if paused.exists():
            print("Paused. A search already in progress can finish.")
        status = worker.read_status(results)
        if status:
            print("Last attempt", worker.utc(status["started"]), status["state"], status.get("error", ""))
            if loaded and not paused.exists():
                print("Next eligible check", worker.utc(status["next_check"]))
            last = status.get("last_receipt")
            if last:
                print("Gaia DR4", last["source"], "·", last["verdict"])
                print(last["url"])
        print("Saved reports", sum(1 for _ in results.glob("mission/*/report.json")))
        print(results)
    elif not exists:
        raise ValueError("No matching job installed.")
    elif action == "pause":
        paused.touch(mode=0o600, exist_ok=True)
        print("Paused. An active search can still return its result.")
    elif action == "resume":
        paused.unlink(missing_ok=True)
        if not loaded:
            launch("bootstrap", domain, str(PLIST))
        else:
            launch("kickstart", service)
        print("Resumed. The worker will honour the current wait time.")
    elif action == "uninstall":
        if loaded:
            launch("bootout", service)
        PLIST.unlink()
        print("Removed the LaunchAgent. Local results and client files remain in", APP)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("install", "status", "pause", "resume", "uninstall"))
    args = parser.parse_args(argv)
    if sys.platform != "darwin":
        parser.error("This command is for macOS. For a terminal worker use worker.py --continuous.")
    os.umask(0o077)
    try:
        manage(args.action)
    except (OSError, ValueError, subprocess.CalledProcessError, plistlib.InvalidFileException) as exc:
        print(f"Worker control failed. {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
