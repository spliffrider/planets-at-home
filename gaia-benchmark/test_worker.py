"""Offline checks for continuous volunteering. No live jobs or network calls."""
from contextlib import redirect_stdout, redirect_stderr
from email.utils import formatdate
import io
import os
from pathlib import Path
import plistlib
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from uuid import uuid4

import macos
import worker


def submitted():
    return dict(state="submitted", source="9007199254740993", id=str(uuid4()),
                verdict="No convincing signal")


class WorkerTests(unittest.TestCase):
    def setUp(self):
        self.base = Path(self.enterContext(tempfile.TemporaryDirectory())) / "results"
        self.job = self.enterContext(patch.object(worker, "run_mission"))
        self.clock = self.enterContext(patch.object(worker.time, "time", return_value=10000))
        self.output = self.enterContext(redirect_stdout(io.StringIO()))

    def test_requires_explicit_mode(self):
        for args in ([], ["--cont"], ["--continuous", "--tick"],
                     ["--tick", "--credit", "Anonymous"], ["--continuous", "--credit", "<name>"]):
            with redirect_stderr(io.StringIO()), self.assertRaises(SystemExit) as halted:
                worker.main(args)
            self.assertEqual(halted.exception.code, 2)
        self.job.assert_not_called()

    def test_continuous_mode_requires_one_public_credit_choice(self):
        with patch.object(worker, "tick", side_effect=KeyboardInterrupt) as tick:
            for flags in ([], ["--credit", "Sky", "--anonymous"], ["--anon", "--credit", "Sky"],
                          ["--credit", "Anon"]):
                errors = io.StringIO()
                with redirect_stderr(errors), self.assertRaises(SystemExit) as halted:
                    worker.main(["--continuous", *flags])
                self.assertEqual(halted.exception.code, 2)
                self.assertIn("--credit", errors.getvalue())
                self.assertIn("--anonymous", errors.getvalue())
            tick.assert_not_called()

    def test_legacy_background_tick_remains_anonymous(self):
        with patch.object(worker, "tick", return_value=300) as tick:
            self.assertEqual(worker.main(["--tick"]), 0)
        tick.assert_called_once_with(Path("results"), credit=None)

    def test_continuous_anon_alias_passes_no_name(self):
        with patch.object(worker, "tick", side_effect=KeyboardInterrupt) as tick:
            self.assertEqual(worker.main(["--continuous", "--anon"]), 0)
        tick.assert_called_once_with(Path("results"), credit=None)

    def test_one_run_per_interval_with_a_restart(self):
        first, second = submitted(), submitted()
        self.job.side_effect = [first, second]
        self.assertEqual(worker.tick(self.base), 300)
        record = worker.read_status(self.base)
        self.assertEqual(record["last_receipt"]["url"], worker.mission.ORIGIN + "/?receipt=" + first["id"])
        self.clock.return_value += 299
        self.assertEqual(worker.tick(self.base), 1)
        self.job.assert_called_once_with(self.base, credit=None)
        self.clock.return_value += 1
        self.assertEqual(worker.tick(self.base), 300)
        self.assertEqual(self.job.call_count, 2)
        self.assertEqual(worker.read_status(self.base)["last_receipt"]["source"], second["source"])

    def test_empty_queue_checks_hourly_and_preserves_receipt(self):
        self.job.side_effect = [submitted(), {"state": "empty"}, {"state": "released"}]
        worker.tick(self.base)
        last = worker.read_status(self.base)["last_receipt"]
        self.clock.return_value += 300
        self.assertEqual(worker.tick(self.base), 3600)
        self.clock.return_value += 3599
        self.assertEqual(worker.tick(self.base), 1)
        self.clock.return_value += 1
        self.assertEqual(worker.tick(self.base), 300)
        self.assertEqual(worker.read_status(self.base)["last_receipt"], last)
        self.assertEqual(self.job.call_count, 3)

    def test_failure_waits_are_capped_and_reset_on_success(self):
        self.job.side_effect = [OSError("private request data")] * 6 + [submitted()]
        for seconds in (300, 600, 1200, 2400, 3600, 3600):
            self.assertEqual(worker.tick(self.base), seconds)
            self.clock.return_value += seconds
        status = worker.read_status(self.base)
        self.assertIsNone(status["last_receipt"])
        self.assertNotIn("private request data", str(status) + self.output.getvalue())
        self.assertEqual(worker.tick(self.base), 300)
        self.assertEqual(worker.read_status(self.base)["failures"], 0)

    def test_pause_finishes_a_running_job_and_blocks_new_work(self):
        def pause(base, *, credit):
            (base / worker.PAUSE).touch()
            return submitted()
        self.job.side_effect = pause
        worker.tick(self.base)
        self.assertEqual(worker.read_status(self.base)["state"], "submitted")
        self.clock.return_value += 7200
        worker.tick(self.base)
        self.job.assert_called_once_with(self.base, credit=None)

    def test_archive_cooldown_starts_after_response_and_survives_restarts(self):
        for code, header, delay in [(429, None, 3600), (429, "1", 3600),
                                    (429, "invalid", 3600), (429, "8040", 8040),
                                    (503, None, 3600),
                                    (503, formatdate(20100, usegmt=True), 10000)]:
            with self.subTest(code=code, header=header):
                def slow_refusal(_, *, credit):
                    self.clock.return_value += 100
                    raise HTTPError("https://example.invalid", code, "private reason",
                                    {"Retry-After": header} if header else {}, None)

                base = self.base / str(uuid4())
                self.clock.return_value = 10000
                self.job.side_effect = slow_refusal
                worker.tick(base)
                status = worker.read_status(base)
                self.assertEqual(status["state"], "waiting")
                self.assertEqual(status["next_check"], 10100 + delay)
                self.assertNotIn("private reason", str(status) + self.output.getvalue())
                self.job.reset_mock()
                self.clock.return_value += 60
                worker.tick(base)
                self.clock.return_value = 10100 + delay - 1
                self.assertEqual(worker.tick(base), 1)
                self.job.assert_not_called()
                self.clock.return_value += 1
                self.job.side_effect = [submitted()]
                self.assertEqual(worker.tick(base), 300)
                self.job.assert_called_once_with(base, credit=None)

    def test_archive_access_denial_pauses_indefinitely(self):
        for code in (401, 403, 302):
            with self.subTest(code=code):
                self.job.reset_mock()
                base = self.base / str(code)
                self.job.side_effect = HTTPError("https://example.invalid", code, "private", {}, None)
                worker.tick(base)
                self.assertTrue((base / worker.PAUSE).exists())
                self.assertEqual(worker.read_status(base)["state"], "paused")
                self.clock.return_value += 86400
                worker.tick(base)
                self.job.assert_called_once_with(base, credit=None)

    def test_time_budget_cannot_be_swallowed_as_a_network_retry(self):
        self.job.side_effect = lambda base, credit: worker.expired(base)
        self.assertFalse(issubclass(worker.TimeBudgetExceeded, OSError))
        self.assertEqual(worker.tick(self.base), 300)
        self.assertEqual(worker.read_status(self.base)["error"], "TimeBudgetExceeded")
        self.assertIn("Will retry with saved state", self.output.getvalue())

    def test_ctrl_c_exits_the_foreground_loop(self):
        with patch.object(worker, "tick", return_value=300) as tick, \
                patch.object(worker.time, "sleep", side_effect=KeyboardInterrupt) as sleep:
            self.assertEqual(worker.main(["--continuous", "--anonymous"]), 0)
        tick.assert_called_once_with(Path("results"), credit=None)
        sleep.assert_called_once_with(300)


class MacControls(unittest.TestCase):
    def setUp(self):
        home = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.app = home / "Application Support/PlanetsAtHome"
        self.plist = home / "LaunchAgents" / (macos.LABEL + ".plist")
        self.enterContext(patch.object(macos, "APP", self.app))
        self.enterContext(patch.object(macos, "PLIST", self.plist))
        self.enterContext(patch.object(os, "getuid", return_value=501, create=True))
        self.ctl = self.enterContext(patch.object(macos, "launch", return_value=False))
        self.output = self.enterContext(redirect_stdout(io.StringIO()))

    def test_installs_one_user_job_and_preserves_results(self):
        results = self.app / "results"
        results.mkdir(parents=True)
        existing = results / "example"
        existing.write_text("saved", encoding="utf-8")
        with patch.object(macos, "prepare"):
            macos.manage("install")
            self.ctl.assert_called_with("bootstrap", "gui/501", str(self.plist))
            with self.assertRaises(ValueError):
                macos.manage("install")
        config = plistlib.loads(self.plist.read_bytes())
        self.assertTrue(config["RunAtLoad"])
        self.assertEqual(config["ProgramArguments"][-1], "--tick")
        self.assertEqual(config["WorkingDirectory"], str(self.app))
        self.assertNotIn("KeepAlive", config)
        self.ctl.return_value = True
        macos.manage("pause")
        self.assertTrue((results / worker.PAUSE).exists())
        macos.manage("status")
        self.assertIn("Paused", self.output.getvalue())
        macos.manage("resume")
        self.ctl.assert_called_with("kickstart", "gui/501/" + macos.LABEL)
        self.assertFalse((results / worker.PAUSE).exists())
        macos.manage("uninstall")
        self.ctl.assert_called_with("bootout", "gui/501/" + macos.LABEL)
        self.assertFalse(self.plist.exists())
        self.assertEqual(existing.read_text(encoding="utf-8"), "saved")

    def test_never_adopt_an_unrelated_job(self):
        self.plist.parent.mkdir()
        original = plistlib.dumps({"Label": macos.LABEL, "ProgramArguments": ["other"]})
        self.plist.write_bytes(original)
        for action in ("install", "uninstall", "pause", "resume"):
            with self.assertRaises(ValueError):
                macos.manage(action)
        self.ctl.assert_not_called()
        self.assertEqual(self.plist.read_bytes(), original)


if __name__ == "__main__":
    unittest.main()
