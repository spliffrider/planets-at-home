# Six repeating dips in starlight

[Download the chart](https://github.com/spliffrider/planets-at-home/releases/download/v0.1.0/planets-at-home.html) · [Chart source](index.html) · [Target summary](summary.csv) · [20-minute bins](phase-bins.csv) · [28 December 2026 report](../archive/runs/ep-later-20261228/RESULTS.md) · [Research archive](../README.md)

Five systems remain open leads. The sixth, TIC 229377753, illustrates why the shape of an eclipse alone cannot identify a planet. Its Gaia velocity signal favours a stellar companion. None of these cases establishes a new planet or priority.

Download `index.html` and open it in a browser to explore all six curves offline. It includes the data it displays. Select a star, then choose **Compare fits** to see how its depth and duration compare with the other five on the same axes. Move across the chart or use the arrow keys on its slider to inspect each bin. Keep the neighbouring files in place to follow the local links.

## Summary of the six targets

Import **tic_id** and **gaia_dr4_source_id** as text. Both are quoted digit strings. Spreadsheet auto-conversion can round a Gaia identifier even when quoted.

| Field | Meaning |
| --- | --- |
| `assessment` | Interpretation at the date of the report. |
| `report_period_d` | Period in days as printed in the report. Separate timing estimators give slightly different values. |
| `fit_period_d`, `fit_midpoint_btjd` | Paired period and reference midpoint used for these profiles and the velocity fits. BTJD is BJD on the TDB time scale minus 2,457,000 days. Use this pair together. Stored digits preserve the fit, with no claim of equivalent timing precision. |
| `fit_duration_h`, `fit_events` | Fitted first-to-fourth contact duration in hours and number of event windows used in the earlier aperture fit. Later checks have separate counts. |
| `radius_min_rjup`, `radius_max_rjup` | Minimum and maximum companion radius in Jupiter radii across four circular fits, rounded as in the report. The two TESS reductions (aperture and point spread function) each use two choices of stellar parameters (TIC 8.2 and Gaia DR3, with TIC mass if needed). The span assumes the listed host and accurate flux correction. It omits other sources of error and has no confidence level. |
| `rv_valid`, `rv_total`, `rv_groups` | Usable and returned Gaia radial velocities, and time groups used in the fit. Consecutive visits separated by at most one day share a group. Its weight is capped at the strongest individual weight. |
| `rv_signed_k_kms`, `rv_error_kms` | Signed K and diagnostic error in km/s, rounded as in the report. The circular model is γ − K sin(2π(t − midpoint) / period). The error is the larger of the formal and grouped residual estimates. Negative K indicates the opposite sign from the expected phase. It has no negative-mass interpretation. These fits provide no formal mass limits. |

Blank velocity fields mean too few usable observations for a fit. TIC 165891935 had zero and TIC 242373782 had three. Blended spectra and eccentricity can affect the interpretation even when enough velocities survive.

## Reading the binned profiles

Each target contributes 30 bins from five hours before to five hours after the fitted midpoint, using the earlier TESS–Gaia Light Curve (TGLC) aperture profile with the TIC stellar parameters. The profiles already include local trend removal and alignment of repeated events. These are aggregate measurements. They cannot reconstruct individual exposures, establish independent repeat detections or support an unbiased occurrence rate.

| Field | Meaning |
| --- | --- |
| `tic_id` | Text key into the target summary. |
| `start_min`, `end_min` | Minutes relative to the midpoint. The left edge is included and the right edge excluded. |
| `median_offset_h` | Median of the sample offsets in hours inside this bin. |
| `median_flux_pct`, `median_model_pct` | Median detrended flux change and median circular model change, both as percentages of baseline. Fading is negative. The chart joins the model medians with straight lines. |
| `samples` | Count of contributing profile samples across all aligned events, distinct from the number of events. |

The 180 bins contain 2,421 samples. To derive them from the saved profiles, group `time_h × 60` by the minute edges above. In each bin take separate medians of `time_h`, `−loss / 10` and `−fitted / 10`. The latter two convert a loss in parts per thousand to a signed percentage. Values are rounded to seven decimal places after aggregation.

## Sources and scope

The [follow-up report](../archive/runs/ep-later-20261228/RESULTS.md) gives the per-target evidence, timing methods, selection effects and false positives. Source products for this subset were the report and its target plans, the TGLC circular fits and aligned profiles (`shapes.json`, `profiles.json`, aperture/TIC fit), and the signed Gaia DR4 velocity fits (`velocity.json`, aperture/TIC timing). Data credits include NASA TESS and TGLC, the TESS Input Catalog and ESA Gaia. The report also describes ZTF and ASAS-SN ground checks. Gaia photometry contributed to target selection. It is useful for locating the fading star, with limited independence as a follow-up test.
