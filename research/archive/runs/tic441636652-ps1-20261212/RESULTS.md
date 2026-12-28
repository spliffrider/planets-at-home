# TIC 441636652: which nearby sources would Pan-STARRS have resolved?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Similar-colour blends at the tested 2.5″, 3″, 4″ and 5″ radii are disfavoured.** In both i and z, a replica contributing 1.5% of the combined band light was recovered at all 16 sampled angles at each of those radii. The largest positive fitted fraction in the corresponding real-image rings was 0.53%. This is not a continuous contrast curve. A closer source, especially inside 1.5″, remains unresolved by this test.

## Data and question

12 December 2026 CET. Checked project coverage, run log, targets, reports and inventories and newer live runs by TIC, Gaia IDs and aliases. The [first search](../gaia-ep-subthreshold-20261212/RESULTS.md) found a 3.97196 d signal in TESS (20, 26, 40 → 47; later 53, 60, 73, 74) with a 17.33 mmag ZTF replay (~1.58% flux). [Stellar audit](../tic441636652-star-20261212/RESULTS.md): TIC 441636652 = Gaia DR2/3/4 1137605346288223104 = 2MASS J08162455+7712290 = UCAC4 837-009670 = APASS 60872485 = WISEA J081624.58+771229.1. **New question:** would a second point source capable of a similar-colour, complete eclipse be detectable in the existing images? Can a red neighbour supply this much light?

Reuse only the [blend run's](../tic441636652-blend-20261212/RESULTS.md) [PS1 filenames](../tic441636652-blend-20261212/inventory.jsonl#L11), image, weight and mask cutouts and the prior Gaia fields. No new queries or light curves. The [stack catalogue receipt](../tic441636652-blend-20261212/inventory.jsonl#L9) was HTTP 200 with **zero bytes**, not a valid source list. The [TOI-7637](../toi7637-blend-20261208-5te0k0f6/RESULTS.md) and [TROI-00976](../troi-00976-blend-20261208-cm6_hotj/RESULTS.md) tests contribute methodology only. All synthetic trials and alternate models within a band reuse the same pixels.

## Blind recovery in each band

Code (`check_tic441636652_ps1.py`) · [audit](inventory.jsonl#L5). Offline replay verifies input hashes and counts; to recompute all trials use an unused DEST. Per-band files below contain input hashes, stack warp IDs listed in each header, original-image responses, fitted parameters, neighbour and blank apertures, and individual injections. All stacks are skycell 2605.032 at 0.25″ sampling. Centroids lie within 0.27″ of the Gaia position. Verified receipt bytes, filter, filenames and WCS; required finite science data and positive finite weights and discarded finite nonzero masks. No finite mask samples in the central fit: bad pixels cannot be independently ruled out.

Recoveries **out of 16**, 1.5% nominal fraction in each PS1 band. Columns are radii in arcsec. Last column is the largest real fitted fraction in the four outer sampled rings (±0.131″).

| Band, stack | FWHM ″ | 0.75 | 1 | 1.25 | 1.5 | 1.75 | 2 | 2.5 | 3 | 4 | 5 | Outer max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| [g 4444461](inventory.jsonl#L2) |1.53|0|0|0|0|0|0|0|0|0|0|1.94%|
| [r 4424239](inventory.jsonl#L4) |1.21|0|0|0|1|10|11|14|14|16|16|0.79%|
| [i 4425143](inventory.jsonl#L3) |1.21|0|0|0|7|12|14|16|16|16|16|0.49%|
| [z 4416940](inventory.jsonl#L7) |0.96|0|0|3|11|15|16|16|16|16|16|0.53%|
| [y 4424437](inventory.jsonl#L6) |0.97|0|0|1|6|13|13|15|16|16|12|0.61%|

- Fit a single elliptical Moffat profile and sky plane. Add a sky-subtracted target replica on a subpixel grid (empirical to 3″, tapered to a model by 4″) scaled by f/(1−f), f = 1%, 1.5%, 3%. Detector angles start at 7.5° with 22.5° spacing. Refit all ten primary parameters after each injection. A second 1.5% trial using only an analytic replica gives the same counts, not a second dataset.
- Rank the residual over a **blind** one-pixel grid from 0.75″ to 5.5″. Project templates away from the original primary model's ten local derivatives. Require the strongest positive peak within 0.5″ of the injected position, nominal score >5, estimated fraction between half and 1.5× the input, and no original fit within 0.5″ already reaching half the injected fraction. Noise weights follow the prior sky-MAD plus core floor model. Scores are **not Gaussian significances**: normalized fit RMS 1.48–2.94, structured residuals, no independent PSF, no extra shot noise and correlated pixels. A failure includes losing to a brighter residual elsewhere, hence non-monotone counts. In g the core dominates even for outer injections.
- At **1%**, i and z recover 14/16 at 2.5″ and 16/16 at 3″ but not uniformly farther out. At **3%**, r/i/z recover 16/16 at every sampled radius ≥1.75″. Positive shoulders toward decreasing detector y occur close to the core. A post-hoc check comparing the two sides at 4–10 pixels, within 2.5 pixels of the vertical axis, finds a similar sign in only some bands of the fainter [field star](../gaia-ep-subthreshold-20261212/inventory.jsonl#L409) 1137605341991688064. This does not distinguish an imperfect profile from a close companion.

## Resolved positive control

The [deeper Gaia field](../tic441636652-blend-20261212/inventory.jsonl#L3) confirms **1137605346287168512** at 7.350″, G 20.190, BP−RP 2.478, below the earlier G<20 selection. The PS1 source is within 0.28″ of its Gaia position in each band. Its approximate fraction of the two stars' combined light by matched 1.25″ apertures (primary model removed at neighbour; 1.75–2.5″ local sky annulus) is **g/r/i/z/y = 0.22/0.44/1.28/2.15/2.63%**. Profile fits give 0.24/0.43/1.28/2.12/2.62%. Seventeen rotating blank apertures per band at the same separation give absolute fractions ≤0.22%. Gaia G gives 0.75%.

Even fully eclipsed, that neighbour at its measured brightness cannot supply the entire observed optical dip in g/r assuming similar passbands and ordinary aperture mixing. It can matter at redder wavelengths. There is no direct PS1-to-TESS conversion here, no new transit detection, and no mass determination. No outreach.
