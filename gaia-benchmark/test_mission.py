"""Use a fake service and a temporary home. No ESA, GitHub or mission traffic."""
from contextlib import chdir, redirect_stderr, redirect_stdout
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import io
import json
import os
from pathlib import Path
import runpy
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from uuid import UUID, uuid4

import hunt
import mission
import worker


SOURCE = "9007199254740993"


class MissionTests(unittest.TestCase):
    def setUp(self):
        self.home = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.enterContext(patch.object(Path, "home", return_value=self.home))
        self.private = self.home / ".planets-at-home"
        self.out = self.home / "results"
        self.assignment = dict(state="assigned", source_id=SOURCE, id=str(uuid4()),
                               release="Gaia DR4", method="gaia-g-v1", purpose="first",
                               expires=(datetime.now(timezone.utc) + timedelta(hours=1)).isoformat())
        self.dest = self.out / "mission" / self.assignment["id"]
        visits = {i: (1500. + i, 12.123456, 1.) for i in range(61)}
        self.archive = self.enterContext(patch.object(
            hunt, "read_visits", return_value=("private-archive-metadata", {SOURCE: visits})))
        self.network = self.enterContext(patch("urllib.request.urlopen"))
        self.opener = self.enterContext(patch.object(mission, "build_opener"))
        self.open = self.opener.return_value.open
        self.open.side_effect = self.respond
        self.enterContext(patch.object(mission.time, "sleep"))
        self.calls = []
        self.saved = None

    def respond(self, request, timeout):
        endpoint = mission.ORIGIN + "/api/mission"
        self.assertTrue(endpoint.startswith("https://"))
        self.assertGreater(timeout, 0)
        if request.data is None:
            self.assertEqual(request.full_url, endpoint + "?receipt=" + self.assignment["id"])
            self.assertEqual(request.get_method(), "GET")
            self.calls.append({"action": "receipt"})
            return self.response(self.saved)
        self.assertEqual(request.full_url, endpoint)
        self.assertEqual(request.get_method(), "POST")
        payload = json.loads(request.data)
        self.calls.append(payload)
        action = payload["action"]
        if action == "claim":
            self.assertEqual(set(payload), {"action", "key", "agent"})
            return self.response(self.saved or self.assignment)
        if action == "release":
            self.assertEqual(set(payload), {"action", "key"})
            return self.response({"state": "released"})
        self.assertEqual(action, "submit")
        self.assertEqual(set(payload), {"action", "key", "report"})
        self.saved = dict(state="submitted", id=self.assignment["id"],
                          report=payload["report"], other="untrusted response text")
        return self.response(self.saved)

    @staticmethod
    def response(data):
        return io.BytesIO(json.dumps(data).encode())

    def invoke(self, expected=0, *flags):
        log = io.StringIO()
        with redirect_stdout(log), redirect_stderr(log):
            status = hunt.main(["--join", "--out", str(self.out), *(flags or ("--anonymous",))])
        self.assertEqual(status, expected, log.getvalue())
        self.network.assert_not_called()
        return log.getvalue()

    def state(self):
        return json.loads((self.private / "state.json").read_bytes())

    def test_explicit_credit_is_on_report_and_verified_local_copy_only(self):
        log = self.invoke(0, "--credit", "Sky_Observer-3")
        claim, submission, _ = self.calls
        self.assertNotIn("Sky_Observer-3", str(claim))
        self.assertEqual(submission["report"]["credit"], "Sky_Observer-3")
        self.assertEqual(self.state(), {"agent": claim["agent"]})
        self.assertEqual(json.loads((self.dest / "report.json").read_bytes()), submission["report"])
        self.assertIn("Sky_Observer-3", (self.dest / "review.md").read_text())
        self.assertIn("Sky_Observer-3", log)
        # Explicit anonymous mode must never inherit the previous nickname.
        self.assignment["id"] = str(uuid4())
        self.saved = None
        self.invoke()
        self.assertNotIn("credit", self.saved["report"])

    def test_join_requires_a_choice_before_any_public_work(self):
        errors = io.StringIO()
        with redirect_stderr(errors), self.assertRaises(SystemExit) as halted:
            hunt.main(["--join", "--out", str(self.out)])
        self.assertEqual(halted.exception.code, 2)
        message = errors.getvalue().splitlines()[-1]
        self.assertLess(message.index("--credit NAME"), message.index("--anonymous"))
        self.assertFalse(self.private.exists())
        self.open.assert_not_called()
        self.archive.assert_not_called()

    def test_invalid_or_local_credit_stops_before_claim(self):
        invalid = ["", " Anonymous", "aNonYmouS", "X" * 33, "_name", "-name", "a\n",
                   "two words", "a.b", "a@b", "é", "x<y"]
        for args in [*(["--join", "--credit=" + name] for name in invalid),
                     ["--credit", "A"], ["--source", SOURCE, "--credit", "B"],
                     ["--anonymous"], ["--example", "--anonymous"],
                     ["--join", "--anonymous", "--credit", "Sky"]]:
            with self.subTest(args=args), redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
                hunt.main(args)
        self.assertFalse(self.private.exists())
        self.open.assert_not_called()
        self.archive.assert_not_called()

    def test_anonymous_pending_cannot_be_renamed(self):
        self.open.side_effect = TimeoutError()
        self.invoke(2)
        pending = self.state()
        self.open.reset_mock()
        self.assertIn("--credit", self.invoke(2, "--credit", "A"))
        self.open.assert_not_called()
        self.assertEqual(pending, self.state())

    def test_anon_alias_resumes_anonymous_only(self):
        self.open.side_effect = TimeoutError()
        self.invoke(2, "--anonymous")
        pending = self.state()
        self.open.side_effect = self.respond
        self.invoke(0, "--anon")
        self.assertEqual(self.calls[0]["key"], pending["key"])
        self.assertNotIn("credit", self.saved["report"])

    def test_reserved_names_explain_anonymous_option_before_claim(self):
        for name in ("anon", "ANON", "aNoN", "Anonymous"):
            errors = io.StringIO()
            with self.subTest(name=name), redirect_stderr(errors), self.assertRaises(SystemExit):
                hunt.main(["--join", "--credit", name, "--out", str(self.out)])
            self.assertIn("--anonymous", errors.getvalue().splitlines()[-1])
        self.open.assert_not_called()
        self.archive.assert_not_called()
        self.assertFalse(self.private.exists())

    def test_disallowed_credit_never_claims_or_falls_back_to_anonymous(self):
        for name in ("N_4-Z-1", "Hitler123", "s1eg_h31l", "x1488x", "w_h_i_t_e_p_o_w_e_r",
                     "naaazii", "star-Naaazii2"):
            for main, mode in ((hunt.main, "--join"), (worker.main, "--tick")):
                errors = io.StringIO()
                with self.subTest(name=name, mode=mode), chdir(self.home), redirect_stderr(errors):
                    with self.assertRaises(SystemExit):
                        main([mode, "--credit", name])
                    self.assertIn("another nickname", errors.getvalue())
                    self.assertIn("anonymous", errors.getvalue())
                    self.assertNotIn(name, errors.getvalue())
        self.assertFalse(self.private.exists())
        self.open.assert_not_called()
        self.archive.assert_not_called()

    def test_ordinary_names_and_anonymous_credit_are_allowed(self):
        for name in (None, "Cassie88", "Ignazio", "sky-watcher"):
            with self.subTest(name=name):
                mission.check_credit(name)

    def test_installed_client_uses_bundled_policy(self):
        client = self.home / "client"
        client.mkdir()
        script = client / "mission.py"
        script.write_bytes(Path(mission.__file__).read_bytes())
        policy = client / "name-policy.json"
        policy.write_bytes(mission.NAME_POLICY.read_bytes())
        installed = runpy.run_path(str(script))
        self.assertEqual(installed["NAME_POLICY"], policy.resolve())
        installed["check_credit"]("SkyWatcher")
        with self.assertRaises(ValueError):
            installed["check_credit"]("N_4-Z-1")

    def test_worker_blocks_on_credit_mismatch_then_resumes_named(self):
        self.open.side_effect = TimeoutError()
        self.invoke(2, "--credit", "StarWatch")
        self.open.reset_mock()
        self.open.side_effect = self.respond
        with chdir(self.home), redirect_stdout(io.StringIO()):
            self.assertEqual(worker.main(["--continuous", "--anonymous"]), 2)
            self.open.assert_not_called()
            self.assertEqual(worker.read_status(self.out)["state"], "blocked")
            self.assertEqual(worker.main(["--tick", "--credit", "StarWatch"]), 0)
        self.assertEqual(self.saved["report"]["credit"], "StarWatch")
        self.assertEqual(worker.read_status(self.out)["last_receipt"]["credit"], "StarWatch")

    def test_continuous_worker_passes_name_through_to_mission(self):
        with chdir(self.home), redirect_stdout(io.StringIO()), \
                patch.object(worker.time, "sleep", side_effect=KeyboardInterrupt):
            self.assertEqual(worker.main(["--continuous", "--credit", "StarWatch"]), 0)
        self.assertEqual(self.saved["report"]["credit"], "StarWatch")

    def test_credit_bound_even_if_claim_ack_lost(self):
        name = "X" * 32
        self.open.side_effect = TimeoutError()
        self.invoke(2, "--credit", name)
        pending = self.state()
        self.open.reset_mock()
        self.open.side_effect = self.respond
        self.invoke(2)
        self.invoke(2, "--credit", name.lower())
        self.open.assert_not_called()
        self.assertEqual(pending, self.state())
        self.invoke(0, "--credit", name)
        self.assertEqual(self.calls[0]["key"], pending["key"])
        self.assertEqual(self.saved["report"]["credit"], name)

    def test_receipt_must_keep_exact_credit_across_retries(self):
        def drop_credit(request, timeout):
            response = self.respond(request, timeout)
            if request.data is None:
                wrong = deepcopy(self.saved)
                del wrong["report"]["credit"]
                return self.response(wrong)
            return response

        self.open.side_effect = drop_credit
        self.invoke(2, "--credit", "A")
        self.assertFalse(self.dest.exists())
        self.assertEqual(self.state()["report"], self.saved["report"])
        self.open.side_effect = self.respond
        self.invoke(2)
        self.invoke(0, "--credit", "A")
        self.assertEqual([x["action"] for x in self.calls],
                         ["claim", "submit", "receipt", "claim", "receipt"])
        self.archive.assert_called_once_with([SOURCE])

    def test_one_anonymous_report_verified_against_public_get(self):
        log = self.invoke()
        self.assertEqual([x["action"] for x in self.calls], ["claim", "submit", "receipt"])
        claim, submission, _ = self.calls
        self.assertEqual(claim["key"], submission["key"])
        self.assertNotEqual(claim["agent"], claim["key"])
        self.assertEqual(self.state(), {"agent": claim["agent"]})
        report = json.loads((self.dest / "report.json").read_bytes())
        self.assertEqual(report, submission["report"])
        self.assertEqual(set(report), {"input_sha256", "first_g_obs_time", "method",
                                       "release", "source_id", "result"})
        self.assertEqual(report["result"]["verdict"], "No convincing signal")
        self.assertIn(mission.ORIGIN + "/?receipt=" + self.assignment["id"], log)
        public = log + "".join(path.read_text() for path in self.dest.iterdir())
        for field in ("key", "agent"):
            self.assertEqual(UUID(claim[field]).version, 4)
            self.assertNotIn(claim[field], public)
        for text in ("github.com", "private-archive-metadata", "untrusted response text"):
            self.assertNotIn(text, public)
        if os.name == "posix":
            self.assertEqual(self.private.stat().st_mode & 0o777, 0o700)
            self.assertEqual((self.private / "state.json").stat().st_mode & 0o777, 0o600)

    def test_empty_uses_same_installation_but_fresh_key_without_looping(self):
        self.assignment = {"state": "empty"}
        self.invoke()
        self.assertEqual(len(self.calls), 1)
        self.invoke()
        self.assertEqual(self.calls[0]["agent"], self.calls[1]["agent"])
        self.assertNotEqual(self.calls[0]["key"], self.calls[1]["key"])
        self.archive.assert_not_called()
        self.assertFalse(self.out.exists())

    def test_esa_failure_releases_without_publishing(self):
        self.archive.side_effect = TimeoutError("ESA offline")
        self.invoke(2)
        claim, release = self.calls
        self.assertEqual(release, {"action": "release", "key": claim["key"]})
        self.assertEqual(self.state(), {"agent": claim["agent"]})
        self.assertFalse(self.out.exists())

    def test_interrupted_release_finishes_before_another_claim(self):
        def drop_release(request, timeout):
            if json.loads(request.data)["action"] == "release":
                raise TimeoutError()
            return self.respond(request, timeout)

        self.archive.return_value = ("unused", {SOURCE: {}})
        self.open.side_effect = drop_release
        self.invoke(2)
        self.assertTrue(self.state()["releasing"])
        self.open.side_effect = self.respond
        self.invoke()
        self.assertEqual([x["action"] for x in self.calls], ["claim", "release"])
        self.assertEqual(self.calls[0]["key"], self.calls[1]["key"])
        self.assertFalse(self.out.exists())

    def test_dropped_release_preserves_esa_retry_after(self):
        def drop_release(request, timeout):
            if json.loads(request.data)["action"] == "release":
                raise TimeoutError()
            return self.respond(request, timeout)

        self.open.side_effect = drop_release
        self.archive.side_effect = HTTPError("https://example.invalid", 429, "busy",
                                             {"Retry-After": "7200"}, None)
        with redirect_stdout(io.StringIO()), self.assertRaises(HTTPError) as caught:
            mission.join(self.out, hunt.measure_source)
        self.assertEqual(caught.exception.headers["Retry-After"], "7200")
        self.assertTrue(self.state()["releasing"])
        self.archive.assert_called_once()
        self.assertFalse(self.out.exists())

    @unittest.skipUnless(os.name == "posix", "POSIX directory modes")
    def test_unsafe_state_directory_is_rejected_before_claim(self):
        self.private.mkdir()
        self.private.chmod(0o755)
        self.invoke(2)
        self.open.assert_not_called()
        self.archive.assert_not_called()

    def test_invalid_assignment_never_reaches_archive(self):
        self.assignment["source_id"] = "42&extra=1"
        self.invoke(2)
        self.assertEqual([x["action"] for x in self.calls], ["claim", "release"])
        self.archive.assert_not_called()

    def test_claim_timeout_persists_key_across_commands(self):
        self.open.side_effect = TimeoutError()
        self.invoke(2)
        self.assertEqual(self.open.call_count, 3)
        key = self.state()["key"]
        self.open.side_effect = self.respond
        self.invoke()
        self.assertEqual(self.calls[0]["key"], key)
        self.archive.assert_called_once_with([SOURCE])

    def test_lost_submit_ack_rechecks_identical_saved_report_without_new_job(self):
        def drop_ack(request, timeout):
            response = self.respond(request, timeout)
            if self.calls[-1]["action"] == "submit":
                raise TimeoutError()
            return response

        self.open.side_effect = drop_ack
        self.invoke(2)
        pending = self.state()
        self.assertEqual(pending["report"], self.saved["report"])
        self.assertEqual(self.calls[1:], [self.calls[1]] * 3)
        self.open.side_effect = self.respond
        self.invoke()
        self.assertEqual(self.calls[-2], self.calls[0])
        self.assertEqual(self.calls[-1]["action"], "receipt")
        self.archive.assert_called_once_with([SOURCE])
        self.assertNotIn("key", self.state())

    def test_unreceived_submission_is_retried_without_recomputing(self):
        def drop_submit(request, timeout):
            if json.loads(request.data)["action"] == "submit":
                raise TimeoutError()
            return self.respond(request, timeout)

        # A later independent repeat exercises the optional trial diagnostics.
        visits = {i: (1500. + i / 2, 12.02 if i % 7 == 1 else 12., 1.) for i in range(90)}
        self.archive.return_value = ("unused", {SOURCE: visits})
        self.assignment["purpose"] = "followup"
        self.open.side_effect = drop_submit
        self.invoke(2)
        pending = self.state()
        self.assertEqual(pending["report"]["result"]["verdict"], "Repeat for review")
        self.open.side_effect = self.respond
        self.invoke()
        self.assertEqual(self.calls[0], self.calls[1])
        self.assertEqual(self.calls[2]["report"], pending["report"])
        self.archive.assert_called_once_with([SOURCE])

    def test_modified_public_receipt_stays_unverified_until_correct_readback(self):
        def corrupt(request, timeout):
            response = self.respond(request, timeout)
            if request.data is None:
                wrong = deepcopy(self.saved)
                wrong["report"]["source_id"] = "43"
                return self.response(wrong)
            return response

        self.open.side_effect = corrupt
        self.invoke(2)
        self.assertFalse(self.dest.exists())
        self.assertEqual(self.state()["report"], self.saved["report"])
        self.open.side_effect = self.respond
        self.invoke()
        self.archive.assert_called_once_with([SOURCE])

    def test_arbitrary_text_never_enters_submission(self):
        original = hunt.measure_source

        def extra(sid):
            report = original(sid)
            report["result"]["notes"] = "local text"
            return report

        with patch.object(hunt, "measure_source", side_effect=extra):
            self.invoke(2)
        self.assertEqual([x["action"] for x in self.calls], ["claim", "release"])

    def test_redirect_is_refused_and_credentials_are_not_in_error(self):
        self.open.side_effect = HTTPError(mission.ORIGIN, 307, "private text", {}, None)
        log = self.invoke(2)
        self.assertEqual(self.open.call_count, 1)
        self.assertNotIn("private text", log)
        self.assertNotIn(self.state()["key"], log)
        handler = self.opener.call_args.args[0]
        self.assertIsNone(handler.redirect_request(None, None, 307, "", {}, "https://example.org"))

    def test_join_requires_full_explicit_option_and_excludes_other_modes(self):
        for args in (["--jo"], ["--join", "--example"], ["--source", SOURCE, "--join"]):
            with self.subTest(args=args), redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
                hunt.main(args)
        self.open.assert_not_called()
        self.archive.assert_not_called()
