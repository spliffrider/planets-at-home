"""Exercise the CLI with a temporary home and a simulated HTTPS service."""

import io
import json
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError
from uuid import UUID, uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "public"))
import peer_review


URL = "https://planets-at-home.vercel.app/api/reviews"
RECEIPT = "https://planets-at-home.vercel.app/review?receipt="


class PeerReviewTests(unittest.TestCase):
    def setUp(self):
        self.home = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.enterContext(patch.object(Path, "home", return_value=self.home))
        self.enterContext(patch("time.sleep"))
        self.opener = self.enterContext(patch("peer_review.build_opener"))
        self.open = self.opener.return_value.open
        self.open.side_effect = self.respond
        self.private = self.home / ".planets-at-home"
        self.state = self.private / "peer-review" / "state.json"
        self.file = self.home / "finding.json"
        self.calls = []
        self.task = dict(source_id="9007199254740993", tic="123",
                         training=[dict(sector=1, sha256="a"*64)],
                         checks=[dict(sector=5, sha256="b"*64)])
        files = [dict(sector=row["sector"], input_sha256=row["sha256"],
                      path="/peer-data/" + row["sha256"] + ".csv", sha256="c"*64,
                      rows=2109, cadence_days=1/72, product=product)
                 for product, row in zip(("TGLC", "QLP"), self.task["training"] + self.task["checks"])]
        self.id = str(uuid4())
        self.result = dict(id=self.id, period_days=1.5, epoch_btjd=1500, duration_days=.12,
                           concern="none", checks=[dict(sector=5, covered=3, dips=2, median_ppt=9.4)])
        self.assignment = dict(state="assigned", id=self.id, expires="2099-01-01T00:00:00Z",
                               task=self.task, files=files)
        self.receipt = None

    def respond(self, request, timeout):
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(request.full_url, URL)
        self.assertEqual(request.get_header("Content-type"), "application/json")
        self.assertGreater(timeout, 0)
        body = json.loads(request.data)
        self.calls.append(body)
        action = body["action"]
        allowed = {"action", "agent", "key"}
        if action == "claim" and "credit" in body:
            allowed.add("credit")
            self.assignment["credit"] = body["credit"]
        if action == "submit":
            allowed.update(("id", "finding"))
            self.assertEqual(body["id"], self.id)
            self.receipt = dict(state="submitted", id=self.id, finding=body["finding"],
                                submitted="2026-01-01T00:00:00Z")
            if "credit" in self.assignment:
                self.receipt["credit"] = self.assignment["credit"]
        self.assertEqual(set(body), allowed)
        self.assertIn(action, ("claim", "mine", "submit", "release"))
        reply = dict(state="released") if action == "release" else self.receipt or self.assignment
        return io.BytesIO(json.dumps(reply).encode())

    def invoke(self, *args, failure=False):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            try:
                status = peer_review.main(args)
            except SystemExit as exc:
                status = exc.code
        self.assertEqual(status, 2 if failure else 0, err.getvalue())
        for call in self.calls:
            for name in ("agent", "key"):
                self.assertNotIn(call[name], out.getvalue() + err.getvalue())
        if failure:
            self.assertEqual(out.getvalue(), "")
            self.assertNotIn("receipt=", err.getvalue())
            return err.getvalue()
        return json.loads(out.getvalue())

    def submit(self, result, failure=False):
        self.file.write_text(json.dumps(result), encoding="utf-8")
        return self.invoke("submit", str(self.file), failure=failure)

    def test_one_star_with_credit_reuses_gaia_identity_and_verifies_receipt(self):
        self.private.mkdir(mode=0o700)
        agent = str(uuid4())
        gaia = self.private / "state.json"
        original = json.dumps(dict(agent=agent, key=str(uuid4()), report="private")).encode()
        gaia.write_bytes(original)
        gaia.chmod(0o600)
        claim = self.invoke("claim", "--credit", "Sky_2")
        self.assertEqual(claim, self.assignment)
        self.assertEqual(claim, self.invoke("status"))
        confirmed = self.submit(self.result)
        self.assertEqual(confirmed, dict(self.receipt, receipt=RECEIPT + self.id))
        self.assertEqual(confirmed["credit"], "Sky_2")
        self.assertEqual([x["action"] for x in self.calls], ["claim", "mine", "submit", "mine"])
        self.assertEqual(self.calls[0]["credit"], "Sky_2")
        self.assertEqual({x["agent"] for x in self.calls}, {agent})
        key = self.calls[0]["key"]
        self.assertEqual(UUID(key).version, 4)
        self.assertNotEqual(key, agent)
        self.assertEqual({x["key"] for x in self.calls}, {key})
        self.assertEqual(self.calls[2]["finding"], dict(
            self.task, period_days=1.5, epoch_btjd=1500, duration_days=.12, concern="none",
            checks=[dict(sector=5, sha256="b"*64, covered=3, dips=2, median_ppt=9.4)]))
        self.assertEqual(gaia.read_bytes(), original)
        self.assertEqual(json.loads(self.state.read_bytes()), {"agent": agent})
        if os.name == "posix":
            self.assertEqual(self.state.parent.stat().st_mode & 0o777, 0o700)
            self.assertEqual(self.state.stat().st_mode & 0o777, 0o600)

    def test_gaia_created_after_first_claim_is_adopted_only_between_reviews(self):
        self.invoke("claim", "--anonymous")
        previous = self.calls[0]["agent"]
        agent = str(uuid4())
        gaia = self.private / "state.json"
        original = json.dumps(dict(agent=agent, key=str(uuid4()))).encode()
        gaia.write_bytes(original)
        gaia.chmod(0o600)
        self.invoke("status")
        self.invoke("release")
        self.assertEqual([call["agent"] for call in self.calls], [previous] * 3)
        with patch.object(self, "assignment", {"state": "empty"}):
            self.invoke("claim", "--anonymous")
        self.assertEqual(self.calls[-1]["agent"], agent)
        self.assertEqual(json.loads(self.state.read_bytes()), {"agent": agent})
        self.assertEqual(gaia.read_bytes(), original)

    def test_anonymous_null_result_without_pack(self):
        self.assignment["files"] = []
        self.invoke("claim", "--anonymous")
        result = dict(self.result, period_days=None, epoch_btjd=None, duration_days=None,
                      concern="coverage", checks=[dict(sector=5, covered=0, dips=0, median_ppt=None)])
        verified = self.submit(result)
        self.assertNotIn("credit", verified)
        self.assertIsNone(verified["finding"]["period_days"])
        self.assertTrue(all("credit" not in request for request in self.calls))

    def test_choice_required_initially_and_frozen_across_retries(self):
        for flags in ([], ["--credit", "anon"], ["--credit", "a b"], ["--cred", "A"],
                      ["--anonymous", "--credit", "A"]):
            self.invoke("claim", *flags, failure=True)
        self.open.assert_not_called()
        self.open.side_effect = TimeoutError()
        self.invoke("claim", "--credit", "Observer", failure=True)
        self.assertEqual(self.open.call_count, 3)
        saved = json.loads(self.state.read_bytes())
        self.open.side_effect = self.respond
        self.invoke("claim", "--anonymous", failure=True)
        self.invoke("claim", "--credit", "observer", failure=True)
        self.invoke("claim", "--credit", "Observer")
        self.assertEqual(len(self.calls), 1)
        self.assertEqual(self.calls[0]["key"], saved["key"])

    def test_idle_empty_and_release_never_start_another_review(self):
        self.assertEqual(self.invoke("status"), {"state":"idle"})
        self.invoke("release", failure=True)
        self.submit(self.result, failure=True)
        self.open.assert_not_called()
        with patch.object(self, "assignment", {"state":"empty"}):
            self.assertEqual(self.invoke("claim", "--anonymous"), {"state":"empty"})
        self.invoke("claim", "--anonymous")
        self.open.side_effect = TimeoutError()
        self.invoke("release", failure=True)
        self.open.side_effect = self.respond
        self.assertEqual(self.invoke("release"), {"state":"released"})
        self.assertEqual([x["action"] for x in self.calls], ["claim", "claim", "release"])
        self.assertEqual(len({x["agent"] for x in self.calls}), 1)
        self.assertNotEqual(self.calls[0]["key"], self.calls[1]["key"])
        self.assertEqual(self.calls[1]["key"], self.calls[2]["key"])
        self.assertEqual(self.invoke("status"), {"state":"idle"})

    def test_rejects_private_fields_wrong_target_and_invalid_measurements_before_upload(self):
        self.invoke("claim", "--anonymous")
        row = self.result["checks"][0]
        for changes in (dict(id=str(uuid4())), dict(notes="private"), dict(credit="new"),
                        dict(period_days=None), dict(period_days=float("nan")), dict(epoch_btjd=True),
                        dict(duration_days=.5), dict(concern="free text"), dict(checks=[]),
                        *(dict(checks=[dict(row, **bad)]) for bad in (
                            dict(sector=4), dict(sha256="b"*64), dict(log="private"),
                            dict(covered=True), dict(dips=4), dict(median_ppt="text"),
                            dict(median_ppt=None), dict(median_ppt=-10)))):
            with self.subTest(changes=changes):
                self.submit(dict(self.result, **changes), failure=True)
        self.assertEqual(len(self.calls), 1)

    def test_mine_must_match_frozen_finding_and_credit(self):
        self.invoke("claim", "--credit", "A")

        def tamper(request, timeout):
            reply = self.respond(request, timeout)
            if self.calls[-1]["action"] == "mine":
                wrong = json.loads(reply.read())
                wrong["finding"]["period_days"] = 2
                return io.BytesIO(json.dumps(wrong).encode())
            return reply

        self.open.side_effect = tamper
        self.submit(self.result, failure=True)
        self.open.side_effect = self.respond
        self.submit(dict(self.result, period_days=2), failure=True)
        self.receipt.pop("credit")
        self.invoke("status", failure=True)
        self.receipt["credit"] = "A"
        self.assertEqual(self.invoke("status")["receipt"], RECEIPT + self.id)
        self.assertEqual([x["action"] for x in self.calls], ["claim", "submit", "mine", "mine", "mine"])

    def test_redirect_is_refused_and_errors_never_echo_secrets(self):
        self.open.side_effect = HTTPError(URL, 307, "private text", {}, None)
        err = self.invoke("claim", "--anonymous", failure=True)
        self.assertNotIn("private text", err)
        self.assertNotIn(json.loads(self.state.read_bytes())["key"], err)
        self.assertEqual(self.open.call_count, 1)
        handler = self.opener.call_args.args[0]
        self.assertIsNone(handler.redirect_request(None, None, 307, "", {}, "https://example.org"))

    def test_expired_or_throttled_does_not_start_a_replacement(self):
        for code in (400, 429):
            self.open.side_effect = HTTPError(URL, code, "hidden", {}, None)
            self.assertIn(str(code), self.invoke("claim", "--credit", "Sky", failure=True))
            self.assertNotIn("key", json.loads(self.state.read_bytes()))
        self.assertEqual(self.open.call_count, 2)
        self.open.side_effect = self.respond
        self.invoke("claim", "--anonymous")
        self.open.side_effect = HTTPError(URL, 410, "expired", {}, None)
        self.assertIn("expired", self.invoke("status", failure=True))
        self.assertEqual(self.invoke("status"), {"state": "idle"})
        self.assertEqual(self.open.call_count, 4)

    def test_concurrent_commands_blocked_and_unsafe_identity_not_replaced(self):
        with peer_review.locked_state():
            self.invoke("claim", "--anonymous", failure=True)
        gaia = self.private / "state.json"
        gaia.write_text('{"agent": "private text"}', encoding="utf-8")
        gaia.chmod(0o600)
        self.assertNotIn("private text", self.invoke("claim", "--anonymous", failure=True))
        self.assertFalse(self.state.exists())
        self.open.assert_not_called()

    def test_bad_release_ack_or_unexpected_status_never_discards_claim(self):
        self.invoke("claim", "--anonymous")
        original = self.state.read_bytes()
        for action, reply in (("release", {"state": "empty"}), ("status", {"state": "released"})):
            self.open.side_effect = [io.BytesIO(json.dumps(reply).encode())]
            self.invoke(action, failure=True)
            self.assertEqual(self.state.read_bytes(), original)
        self.open.side_effect = self.respond
        self.invoke("release")

    def test_rejects_mismatched_pack_and_assignment_but_allows_partial_pack(self):
        self.assignment["files"].pop()
        row = self.assignment["files"][0]
        with patch.dict(row, path="https://example.org/fake.csv"):
            self.invoke("claim", "--anonymous", failure=True)
        self.assertEqual(self.invoke("status"), self.assignment)
        with patch.dict(self.task, tic="987"):
            self.invoke("status", failure=True)
        self.assertEqual(self.invoke("status")["task"]["tic"], "123")

    def test_dropped_submit_ack_can_be_verified_with_status(self):
        self.invoke("claim", "--anonymous")

        def drop_ack(request, timeout):
            self.respond(request, timeout)
            raise TimeoutError()

        self.open.side_effect = drop_ack
        self.submit(self.result, failure=True)
        self.assertEqual(self.calls[1:], [self.calls[1]]*3)
        self.open.side_effect = self.respond
        self.submit(dict(self.result, concern="blend"), failure=True)
        with patch.dict(self.receipt["finding"]["training"][0], sector=True):
            self.invoke("status", failure=True)
        self.assertEqual(self.invoke("status")["receipt"], RECEIPT + self.id)

    def test_422_allows_correcting_measurements_only_at_the_original_timing(self):
        self.invoke("claim", "--anonymous")
        self.open.side_effect = HTTPError(URL, 422, "hidden", {}, None)
        self.assertIn("422", self.submit(self.result, failure=True))
        self.open.side_effect = self.respond
        self.submit(dict(self.result, period_days=8), failure=True)
        self.result["checks"][0]["median_ppt"] = 10
        self.assertEqual(self.submit(self.result)["finding"]["checks"][0]["median_ppt"], 10)


if __name__ == "__main__":
    unittest.main()
