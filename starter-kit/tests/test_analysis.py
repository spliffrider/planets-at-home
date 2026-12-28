"""Use the seeded exercises to test prediction and independent validation."""
import unittest
from copy import deepcopy
from dataclasses import replace
from unittest.mock import patch

import numpy as np

from planet_hunt import analysis
from planet_hunt.curves import prepare, simulate


class PredictionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.plan = analysis.search(simulate(1))
        cls.later = simulate(2)

    def test_transit_recovers_injected_period_and_repeats_without_refitting(self):
        original = deepcopy(self.plan)
        with patch.object(analysis, "BoxLeastSquares", side_effect=AssertionError("refit")):
            result = analysis.check(self.plan, self.later)
        self.assertEqual(self.plan, original)
        self.assertAlmostEqual(self.plan["clock"]["period_days"], 2.834, delta=0.002)
        self.assertEqual(result["verdict"], "Repeat for follow-up")
        self.assertEqual(result["warnings"], [])
        self.assertAlmostEqual(result["primary"]["median_ppt"], 9, delta=1)

    def test_binary_triggers_false_positive_warning(self):
        plan = analysis.search(simulate(1, "binary"))
        result = analysis.check(plan, simulate(2, "binary"))
        self.assertEqual(result["verdict"], "Repeat with warning")
        self.assertRegex(" ".join(result["warnings"]), "Odd and even|secondary eclipse")

    def test_noise_does_not_repeat(self):
        plan = analysis.search(simulate(1, "noise"))
        result = analysis.check(plan, simulate(2, "noise"))
        self.assertEqual(result["verdict"], "No reliable repeat")

    def test_missing_event_windows_are_inconclusive(self):
        dt, _ = analysis.offsets(self.later.time, self.plan["clock"])
        keep = abs(dt) > self.plan["clock"]["duration_days"]
        gapped = replace(self.later, time=self.later.time[keep], flux=self.later.flux[keep])
        result = analysis.check(self.plan, gapped)
        self.assertEqual(result["verdict"], "Insufficient coverage")
        self.assertEqual(result["primary"]["count"], 0)
        self.assertIsNone(result["primary"]["median_ppt"])

    def test_disallow_data_reuse_wrong_target_and_overlap_independently(self):
        early = self.plan["source"]
        for change in ({"sector": early["sector"]}, {"sha256": early["sha256"]},
                       {"start_btjd": early["end_btjd"]}, {"start_btjd": early["end_btjd"] - 1},
                       {"case": "noise"}, {"tic": 42}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                analysis.check(self.plan, replace(self.later, source=self.later.source | change))

    def test_invalid_prediction_times(self):
        for change in ({"period_days": 0}, {"duration_days": -1},
                       {"epoch_btjd": 9999}, {"period_days": float("nan")}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                analysis.check(dict(self.plan, clock=self.plan["clock"] | change), self.later)


class SamplingTests(unittest.TestCase):
    def test_reject_duplicate_reversed_wrong_cadence_and_short_baseline(self):
        t = np.arange(6000) / 720
        for times in (np.insert(t, 5, t[5]), t[::-1], t * 2, t[:2000]):
            with self.subTest(samples=len(times), step=times[1] - times[0]):
                with self.assertRaises(ValueError):
                    prepare(times, np.ones_like(times), {})

    def test_normalize_separate_stretches_and_drop_short_fragments(self):
        t = np.arange(2160) / 720
        times = np.concatenate([t, 4 + t[:50], 6 + t])
        curve = prepare(times, np.where(times < 6, 100., 500.), {})
        np.testing.assert_array_equal(curve.time, np.concatenate([t, 6 + t]))
        np.testing.assert_allclose(curve.flux, 1)
