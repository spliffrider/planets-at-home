# TIC 441636652 — Gaia Sky Mapper static-image test

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No robust companion detected.** A tentative 200 mas feature at position angle 45° depends on the detector model and fails the separate AF pixel test. The Sky Mapper search has essentially no response to the much closer bound examples tested here.

## Reuse and question

Checked the project COVERAGE, RUNS, targets, reports and inventories and newer live runs by TIC, [aliases](../tic441636652-star-20261212/RESULTS.md), Gaia source, release and transit IDs. No network or new observation. Reuse the [DR4 EPOCH_IMAGE audit](../tic441636652-image-20261212/inventory.jsonl#L9), not the RVS arrays. All 106 image IDs for Gaia DR4 **1137605346288223104** exactly match the [epoch astrometry](../tic441636652-astrometry-20261212/RESULTS.md). Earlier tests addressed motion and displacement. New question: is there persistent asymmetric light in the separate Sky Mapper (SM) pixels? AF and SM share visits and scan geometry but not pixel values. No fitting of eclipse differences or AF positions here.

Exclude 45192728021705681 and 51341184733294677, the two known primary crossings. Twelve more windows fail metadata cuts and five fail the profile fit. [Exact inventory and hashes](inventory.jsonl#L4): 87 SM arrays in 53 visit groups, 41/46 by telescope. Samples are 20 along scan by 3 across scan, each 235.7 × 707.1 mas. The known 7.35″ neighbour lies outside the nominal SM box; stray-light effects are not modelled.

## Static test and checks

Reuse the TIC 144820018 search (`check_144820018_sm_companions.py`): fit each window with a Gaussian core plus wings, free centre and shear, column amplitudes, background and slopes. Project out the fitted profile and cross-fit centring and telescope residuals on alternating visits. Search 10 separations from 100 to 700 mas and 24 position angles east of north. Compare maximum score with 5,000 visit-block sign replays. These are exploratory diagnostics; persistent model errors need not flip signs.

- [Two-axis fit](inventory.jsonl#L5): 200 mas / 45°, fitted companion-to-primary response 1.59%, scan tail 6.88%. Chronological halves improve each other's scores at nearby angles; alternating-visit splits worsen them in both directions. These splits share preprocessing and are not independent validation.
- [Fixed column proportions](inventory.jsonl#L6): switches to 100 mas / 75°, ratio 11.89%, tail 24.5%. The ratio is a template amplitude, not calibrated contrast.
- [Fixed-vector check](inventory.jsonl#L3) using the HATS method (`check_hats755_013_sm.py`) adds time, row and image width terms. At 200 mas / 45° the two-axis estimate drops to **+0.26%** (visit-sign interval −0.55% to +1.08%). Telescope estimates +0.32% and +0.12%; the reverse direction +0.04%. A synthetic 3.5% companion has 87% response gain after refitting. This location was selected from these same SM pixels.
- [Separate AF transfer](../tic441636652-image-20261212/inventory.jsonl#L7): the two calibrations give only +0.124% and +0.146% at that location. A 1.59% fixed companion worsens all reported holdouts. This disagrees with a persistent same-profile companion at the SM peak.

Reused the archived [HATS755-013 transfer](../hats755-013-host-20261210/SM-XP-RESULTS.md) and [TIC 144820018 comparison](../tic144820018-blend-retry-20261210/SM-AF-RESULTS.md) by checksum. At the HATS-specific 220 mas / 267° vector those prior SM fits gave +0.90% and +0.53%, respectively. TIC 144820018's own stronger SM search peak (1.86% scan tail) failed its AF check. These are method comparisons, not physical companion standards.

## What remains hidden?

[Nonlinear injections](inventory.jsonl#L2). Replace the fitted point source by two copies with the same total light and photocentre, retaining measured pixel residuals. Use the [bound examples' combined G fractions](../tic441636652-orbit-20261212/inventory.jsonl#L3) 20.30% and 36.47%, offsets 18 and 35 mas at 45° and 135°. Refit every window; no failed refits. Pass the change through the identical detector projection and add it to the visit-sign null scores. The original **100–700 mas search** crosses its threshold in only **4.9–5.5%**, versus 5% without injection. This tests leakage into that search, not an optimized subpixel binary fit. For comparison, a 1.6%-of-total source at 200 mas crosses threshold in 54% and 31% at the same angles, and at 300 mas in all replays for both tested angles. Not a general contrast curve, and colours, profile mismatch and orbital motion are not simulated.

Script (`check_sm441636652.py`) with arguments `scan`, `transfer`, then `inject`. All stages use cached inputs. No outreach.
