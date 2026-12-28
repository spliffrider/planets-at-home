# HD 153950: can a line distortion mimic the velocity?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **Keep as an unconfirmed Doppler lead.** The 3.8-day shift is present in symmetric-looking lines, but the data do not cleanly distinguish a translation from every line distortion tested. Gaia DR4 5965406010180880640 = Rapeto = HIP 83547 = TIC 124165580. No acquisition, outreach or priority claim.

## What is new

The [host search](../gaia-harps-additional-20261211/RESULTS.md), [joint velocities](../hd153950-joint-20261212/RESULTS.md), [individual lines](../hd153950-lines-20261212/RESULTS.md) and [winter replay](../hd153950-winter-20261212/RESULTS.md) share these data. The winter run already tested daily aliases and whether differences **between** line velocities recur. This test instead asks whether **within** a line the two wings change relative to one another in a way that could drive the apparent velocity. The earlier regression on width, skew and depth did not calibrate that possibility against explicit distorted profiles.

No new nights. Verified the IDs, BJDs and SHA-256 values of the same 110 ESO optical products against the [original](../hd153950-lines-20261212/inventory.jsonl#L160) and [completed](../hd153950-lines-20261212/inventory.jsonl#L130) indexes, merging identical tags. Only the previously selected symmetric high-wing windows: 970 earlier HARPS, 1,039 ESPRESSO and 963 recent HARPS lines. The reconstructed weighted velocities agree with the saved line projections before drift subtraction to within 0.00001 m/s. Two earlier exposures share one night: 62 + 26 + 21 = 109 nights. No NIRPS or photometry. All estimates are retrospective at the [adopted 3.800985-day phase](../hd153950-joint-20261212/inventory.jsonl#L182).

## Controls and paired estimates

Code (`check_153950_patterns.py`) · [profile projections, dates, injections and input hashes](inventory.jsonl#L4) · [fits](inventory.jsonl#L3). Run the script with arguments `extract`, `compare`, `blocks` in order in a fresh output directory. Output files are write-once.

Remove local continuum, slope and depth. The first channel measures translation along the negative template derivative. The second isolates the part of a proposed distortion perpendicular to that derivative, using the same fixed line information weights. Each illustrative distortion redistributes flux between two Gaussians centred at ±v relative to the selected line minimum, each with width σ and amplitude proportional to line depth. Normalize across each series to mimic 1 m/s in the velocity channel. This is a deliberately simple shape, **not** a rotating-spot or convection simulation.

Inject either a translation by cubic interpolation or a distortion with apparent amplitude 3 m/s into the normalized, repaired measured line windows at the adopted phase. Hold masks and templates fixed. Across the four pooled fits, translation changes the velocity channel by 3.002 m/s and the shape channel by ≤0.010 m/s in absolute value. The distortions change both by 3.00 m/s to within 0.002 m/s. This checks response, not recovery in fresh noise.

The measured velocity channel is **+3.14 m/s**. Fit each channel with setup offsets, a giant-orbit scale, projected Earth velocity and a quadrature term separately by series, plus one common signed phase coefficient. Use the previous SNR-based nightly weights. Invert the two-channel injection responses to split the apparent velocity into two signed contributions, one distortion at a time. Errors delete contiguous blocks separated by gaps >12 days across instruments (39 blocks pooled). The two columns are correlated. A translation can also be stellar or instrumental.

| v, σ (km/s) | Translation (m/s) | Distortion (m/s) |
|---|---:|---:|
| 2, 2 | +2.15 ± 1.21 | +0.99 ± 1.03 |
| 4, 2 | +3.86 ± 1.50 | −0.72 ± 1.20 |
| 2, 3 | +1.80 ± 2.10 | +1.33 ± 1.83 |
| 2, 4 | +2.78 ± 1.33 | +0.36 ± 1.05 |

## Is there evidence for distortion?

The strongest normalized contrast at 12-day grouping is the 2,4 model on the 47 newer nights: +2.41 ± 1.16 m/s, versus −1.91 ± 1.74 in earlier HARPS. The 2,3 model in ESPRESSO alone gives +3.37 ± 1.18 with only seven blocks, but ±2.16 deleting nights individually. Its small perpendicular component makes the separation particularly noisy. In the pooled fit it leaves room for all the apparent motion to come from distortion.

[Residual sign check](inventory.jsonl#L2). Remove the fitted nuisance columns from both phase and the calibrated distortion channel. Flip the signs of block contributions to the fitted amplitude jointly across all models and instruments. Divide each amplitude by its sign-randomization RMS, then take the largest absolute statistic across four shapes × five selections (three individual series, newer nights together, all nights). For the selected newer 2,4 contrast, 632/65,536 draws match it individually, but **6,993/65,536** match it somewhere in that family. The family maxima for single nights and 30-day grouping are matched by 12,311 and 30,994 draws respectively. These are exploratory checks assuming symmetric block errors, not a survey false-alarm rate. They do not account for selecting this star, period, models or phase.

No persuasive repeated distortion, but no strong exclusion of all four either. Shape changes nearly parallel to a translation are hard to detect. Do not count this or the earlier common-velocity checks as separate detections. A later precision spectroscopy season outside the earlier activity-memory window would carry more weight.
