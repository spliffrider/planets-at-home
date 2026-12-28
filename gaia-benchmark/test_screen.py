"""Offline synthetic visits. These examples do not calibrate a discovery rate."""
import json
import unittest

import numpy as np

from screen import screen


def visits():
    rng = np.random.default_rng(0)
    t = np.r_[0, np.sort(rng.uniform(0, 600, 300)), 600]
    mag = rng.normal(12, .001, len(t))
    # One 19 mmag eclipse every 3.3 days with random offsets inside each box.
    mag[abs((t - .735 + 1.65) % 3.3 - 1.65) < .066] += .019
    return np.column_stack((t, mag, np.ones(len(t))))


class SparseScreenTests(unittest.TestCase):
    def test_injected_period_and_relative_epoch(self):
        data = visits()
        data[:, 0] += 1500
        out = screen(data.tolist())
        json.dumps(out, allow_nan=False)
        self.assertEqual(out["verdict"], "Repeat for review")
        self.assertAlmostEqual(out["period_days"], 3.3, delta=.002)
        self.assertAlmostEqual(out["epoch_day"], .735, delta=.05)
        self.assertAlmostEqual(out["duration_days"], .132, delta=.001)
        self.assertGreaterEqual(out["early_cycles"], 3)
        self.assertGreaterEqual(out["late_cycles"], 2)
        self.assertEqual(out["early_visits"], int((data[:, 0] <= 1900).sum()))
        self.assertEqual(out["late_visits"], len(data) - out["early_visits"])

    def test_later_measurements_never_change_selected_box_or_score(self):
        data = visits()
        original = screen(data)
        data[data[:, 0] > 400, 1] = 12.
        out = screen(data)
        self.assertEqual(out["verdict"], "No reliable repeat")
        self.assertEqual(out["late_cycles"], 0)
        for key in ("period_days", "epoch_day", "duration_days", "score", "early_cycles"):
            self.assertEqual(out[key], original[key])

    def test_unobserved_and_single_cycle_predictions_are_inconclusive(self):
        early = visits()
        early = early[early[:, 0] <= 400]
        # Many visits tightly packed into one predicted event still count once.
        late = [[.735 + 3.3 * 150 + i / 1000, 12.02, 1.] for i in range(5)]
        ordinary = [[2 + 3.3 * k, 12., 1.] for k in range(140, 160)] + [[600, 12., 1.]]
        for count, extra in enumerate(([], late)):
            data = np.vstack((early, sorted(extra + ordinary)))
            out = screen(data)
            self.assertEqual(out["verdict"], "Insufficient coverage")
            self.assertEqual(out["late_cycles"], count)
            self.assertEqual(out["late_covered_cycles"], count)
            self.assertIsNotNone(out["period_days"])

    def test_large_uncertainties_and_single_outliers(self):
        data = visits()
        data[:, 2] = 10
        data[8, 1] = 13
        out = screen(data)
        self.assertEqual(out["verdict"], "No convincing signal")
        self.assertIsNone(out["period_days"])
        self.assertIsNone(out["score"])
        json.dumps(out, allow_nan=False)

    def test_two_clusters_of_faint_visits_are_only_two_events(self):
        baseline = [[day, 12., 1.] for day in range(61)]
        faint = [[day + i / 1000, 12.02, 1.] for day in (4, 17) for i in range(1, 5)]
        out = screen(sorted(baseline + faint))
        self.assertEqual(out["verdict"], "No convincing signal")

    def test_mismatched_depth_is_not_a_repeat(self):
        data = visits()
        data[(data[:, 0] > 400) & (data[:, 1] > 12.01), 1] += .08
        out = screen(data)
        self.assertGreaterEqual(out["late_cycles"], 2)
        self.assertEqual(out["verdict"], "No reliable repeat")

    def test_minimum_coverage_and_time_boundary(self):
        rows = [[day, 12., 1.] for day in range(61)]
        out = screen(rows)
        self.assertEqual(out["early_visits"], 41)
        self.assertEqual(out["late_visits"], 20)
        self.assertEqual(screen(rows[:49])["verdict"], "Insufficient coverage")
        self.assertEqual(screen(rows[:50] + [[500, 12., 1.]])["verdict"],
                         "Insufficient coverage")

    def test_bad_rows(self):
        for column, value in [(0, 0), (0, -1), (1, np.nan), (2, 0), (2, np.inf)]:
            data = visits()
            data[1, column] = value
            with self.subTest(column=column, value=value), self.assertRaises(ValueError):
                screen(data)
