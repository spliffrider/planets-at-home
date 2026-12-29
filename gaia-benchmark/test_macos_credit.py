"""Exercise LaunchAgent installation and control without starting a worker."""
from contextlib import redirect_stderr, redirect_stdout
import io
import os
from pathlib import Path
import plistlib
import runpy
import tempfile
import unittest
from unittest.mock import patch

import macos
import mission


class MacCredit(unittest.TestCase):
    def setUp(self):
        root = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.app, self.plist = root / "app", root / "job.plist"
        self.enterContext(patch.object(macos, "APP", self.app))
        self.enterContext(patch.object(macos, "PLIST", self.plist))
        self.enterContext(patch.object(os, "getuid", return_value=501, create=True))
        self.enterContext(patch.object(os, "umask"))
        self.enterContext(patch.object(macos.sys, "platform", "darwin"))
        self.ctl = self.enterContext(patch.object(macos, "launch", return_value=False))
        self.output = self.enterContext(redirect_stdout(io.StringIO()))
        self.enterContext(redirect_stderr(io.StringIO()))

    def test_explicit_choice_only_at_install(self):
        with patch.object(macos, "prepare") as prepare:
            for args in (["install"], ["install", "--credit", "Anonymous"],
                         ["install", "--credit", "AnOn"],
                         ["install", "--credit", "N_4-Z-1"],
                         ["install", "--credit", "Vega", "--anonymous"],
                         ["resume", "--credit", "Vega"], ["status", "--anonymous"]):
                with self.subTest(args=args), self.assertRaises(SystemExit):
                    macos.main(args)
            prepare.assert_not_called()
        self.ctl.assert_not_called()

    def test_named_job_copies_policy_and_keeps_credit_across_resume(self):
        with patch.object(macos, "ensure_private"), patch.object(macos.shutil, "which", return_value="uv"), \
                patch.object(macos.subprocess, "run"):
            self.assertEqual(macos.main(["install", "--credit", "Vega_42"]), 0)
        policy = self.app / "client" / "name-policy.json"
        self.assertEqual(policy.read_bytes(), mission.NAME_POLICY.read_bytes())
        installed = runpy.run_path(str(self.app / "client" / "mission.py"))
        self.assertEqual(installed["NAME_POLICY"], policy.resolve())
        installed["check_credit"]("Vega_42")
        with self.assertRaises(ValueError):
            installed["check_credit"]("N_4-Z-1")
        before = self.plist.read_bytes()
        args = plistlib.loads(before)["ProgramArguments"]
        self.assertEqual(args[-3:], ["--tick", "--credit", "Vega_42"])
        self.output.truncate(0)
        self.output.seek(0)
        self.assertEqual(macos.main(["status"]), 0)
        self.assertIn("Vega_42", self.output.getvalue())
        macos.manage("pause")
        macos.manage("resume")
        self.assertEqual(self.plist.read_bytes(), before)
        with patch.object(mission, "check_credit", side_effect=ValueError("policy changed")):
            macos.manage("pause")
            with self.assertRaises(ValueError):
                macos.manage("resume")
            self.assertTrue((self.app / "results" / macos.worker.PAUSE).exists())
            macos.manage("uninstall")
        self.assertFalse(self.plist.exists())

    def test_anonymous_matches_legacy_job(self):
        with patch.object(macos, "prepare"):
            self.assertEqual(macos.main(["install", "--anonymous"]), 0)
        self.assertEqual(plistlib.loads(self.plist.read_bytes()), macos.specification())
        self.assertEqual(macos.main(["status"]), 0)
        self.assertIn("Anonymous", self.output.getvalue())

    def test_anon_alias_installs_anonymous_job(self):
        with patch.object(macos, "prepare"):
            self.assertEqual(macos.main(["install", "--anon"]), 0)
        self.assertEqual(macos.installed(), (True, None))

    def test_legacy_anon_nickname_can_be_removed_but_never_reassigned(self):
        self.plist.write_bytes(plistlib.dumps(macos.specification("AnOn")))
        self.assertEqual(macos.installed(), (True, "AnOn"))
        with self.assertRaisesRegex(ValueError, "--anonymous"):
            macos.manage("resume")
        macos.manage("uninstall")
        self.assertFalse(self.plist.exists())

    def test_reject_unexpected_arguments_before_launchctl(self):
        for extra in (["--credit"], ["--credit", "--unsafe"], ["--credit", "x", "--extra"],
                      ["--credit", "Anonymous"], ["--credit", 4], ["--other", "x"]):
            job = macos.specification()
            job["ProgramArguments"] += extra
            self.plist.write_bytes(plistlib.dumps(job))
            with self.subTest(extra=extra), self.assertRaises(ValueError):
                macos.manage("uninstall")
        self.ctl.assert_not_called()


if __name__ == "__main__":
    unittest.main()
