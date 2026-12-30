"""Exercise the stand-alone reviewer with the shipped data and a synthetic claim."""

import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
PACK = SITE / "public" / "peer-data"
sys.path.insert(0, str(SITE / "public"))
import peer_measure


class TestPeerMeasure(unittest.TestCase):
    def setUp(self):
        self.folder = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.assignment = self.folder / "assignment.json"
        report = json.loads((SITE / "research" / "toi-2573.json").read_bytes())["report"]
        task = {k: report[k] for k in ("source_id", "tic", "training")}
        task["checks"] = [dict(sector=r["sector"], sha256=r["sha256"]) for r in report["checks"]]
        self.claim = dict(id="11111111-2222-4333-8444-555555555555", task=task, files=[], extra="private")
        for digest, meta in json.loads((PACK / "index.json").read_bytes()).items():
            name = digest + ".csv"
            self.claim["files"].append(dict(meta, input_sha256=digest, path="/peer-data/" + name))
            (self.folder / name).write_bytes((PACK / name).read_bytes())
        timing = {k: report[k] for k in ("period_days", "epoch_btjd", "duration_days")}
        self.options = [s for k, v in timing.items() for s in ("--" + k.replace("_", "-"), str(v))]
        self.expected = dict(id=self.claim["id"], **timing, concern="none",
                             checks=[{k: v for k, v in r.items() if k != "sha256"} for r in report["checks"]])

    def invoke(self, *args, failure=False):
        self.assignment.write_text(json.dumps(self.claim), encoding="utf-8")
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            if failure:
                with self.assertRaises(SystemExit) as exc:
                    peer_measure.main([str(self.assignment), *args])
                self.assertEqual(exc.exception.code, 2)
                self.assertFalse(out.getvalue())
                return err.getvalue()
            peer_measure.main([str(self.assignment), *args])
        self.assertEqual(err.getvalue(), "")
        return json.loads(out.getvalue())

    def test_recovers_all_six_windows_and_emits_only_submission_fields(self):
        self.assertEqual(self.invoke(*self.options, "--concern", "none"), self.expected)

    def test_no_period_or_uncovered_windows(self):
        empty = [dict(sector=row["sector"], covered=0, dips=0, median_ppt=None)
                 for row in self.claim["task"]["checks"]]
        result = self.invoke("--period-days", "900", "--epoch-btjd", "1100",
                             "--duration-days", "0.01", "--concern", "alias")
        self.assertEqual(result["checks"], empty)
        self.claim["files"] = []
        self.assertEqual(self.invoke("--no-period", "--concern", "coverage"),
                         dict(id=self.claim["id"], period_days=None, epoch_btjd=None,
                              duration_days=None, concern="coverage", checks=empty))

    def test_refuses_bad_assignment_malformed_timing_and_corrupt_files(self):
        for args in (["--period-days", "1"], ["--no-period", "--epoch-btjd", "12"],
                     ["--no-period", "--concern", "other"], [*self.options, "--period-days", "nan"]):
            self.invoke(*args, failure=True)
        first = self.claim["files"][0]
        for key, value in [("input_sha256", "../wrong"), ("path", "../wrong.csv"),
                           ("sha256", "0" * 64), ("rows", 0), ("cadence_days", 1), ("sector", 22)]:
            with self.subTest(field=key):
                old, first[key] = first[key], value
                self.invoke(*self.options, failure=True)
                first[key] = old
        training = self.claim["task"]["training"][0]["sha256"]
        (self.folder / (training + ".csv")).write_bytes(b"bad")
        self.assertIn("SHA-256", self.invoke(*self.options, failure=True))


if __name__ == "__main__":
    unittest.main()
