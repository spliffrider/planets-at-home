# External spectroscopy at the reserve predictions · 2026-12-12

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**TIC 357497707: two independent nights, no significant velocity difference.** LAMOST DR12 v2.0 positions agree to <0.5″ and the Gaia IDs match. Both epochs have useful phase leverage, but only one per resolution.

| UTC night | LAMOST obsid | approximate BTJD / phase | RV (km/s) |
|---|---|---|---|
| 2020-04-17 | [820316043 LRS](inventory.jsonl#L55) | 1957.287 / 0.782 | +33.10 ± 4.59 LASP |
| 2020-06-15 | [826208222 MRS](inventory.jsonl#L62) | 2016.124 / 0.343 | +37.00 ± 1.43 coadded RV_BR1 |

[Contrast](inventory.jsonl#L76): in a circular primary-transit model v=γ−K sin(2πφ), Apr−Jun predicts +1.813 K; observed −3.90 ± 4.81 km/s (formal errors). At K=10 km/s the central values require a −22.0 km/s LRS−MRS offset. This weighs against a large circular reflex of the measured star **if** offsets are modest. No calibrated inter-resolution offset here: a free offset absorbs K. No planet-mass sensitivity, hard limit or exclusion of eccentricity, wrong period, blended spectra or a faint eclipsing companion.

[LRS LASP](https://lamost.org/dr12/v2.0/table/stellar) gives 5556±31 K, log g 4.569±0.043, [Fe/H] +0.093±0.025 (catalogue errors). General redshift and LASP share the same 3×1500 s visit. [MRS](https://lamost.org/dr12/v2.0/table/med_catalogue) zero-point-corrected combined-arm velocities 35.67,34.93,35.13 km/s from 3×1200 s are repeated in B/R rows and not independent of the coadd. [Plan](inventory.jsonl#L71) and [MRS starts](inventory.jsonl#L66): interpret [LMJM](https://lamost.org/dr12/v2.0/doc/faq) as UTC+8 minutes; approximate LRS centre by half total exposure after plate start (unknown gaps), MRS by mean exposure midpoint. Correct to barycentric TDB at Xinglong.

**TIC 195156650:** no velocity located. [CFHT 2874884 and 2875326](inventory.jsonl#L7) are ESPaDOnS ALIGN calibrations, not stellar spectra. Neither target had science matches in ESO ObsCore/selected raw instrument pointings, Keck HIRES, NEID L2, HERMES, CFHT or APOGEE DR17/19. See query (`query_reserve_external.py`) for limits: ±30″ pointing boxes, 12″ survey half-width or radius; no claim of exhaustive coverage. SOPHIE HTTP 403 unresolved. Initial network failures retried; timed-out MRS boxes replaced with successful cones and exact IDs.

Project COVERAGE, RUNS, targets, reports, inventories and new live records checked by IDs/aliases and matched observation IDs. Reused [prior IDs](../gaia-ep-reserve-priors-20261212/inventory.jsonl#L2), [reserve](../gaia-ep-reserve-20261212/RESULTS.md) and [frozen followup.json refits](../gaia-ep-reserve-20261212/inventory.jsonl#L1087) including held TGLC sectors; [previous Gaia G test](../gaia-ep-reserve-phot-20261212/RESULTS.md) was photometry. New question: are published non-Gaia velocities consistent with a large reflex on this clock? No raw spectra, Gaia velocities, new photometry or period adjustment. [Frozen identities and hashes](inventory.jsonl#L77): TIC 357497707 = DR3/4 1317934702171679616 = 2MASS J16260231+2933321 (24/25/51/52); TIC 195156650 = 3378014013353101696 = J06414436+2037548 (43/44/45). Offline check (`check_reserve_external.py`).
