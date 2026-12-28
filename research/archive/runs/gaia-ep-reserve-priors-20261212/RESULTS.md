# Gaia reserve: public prior signals, 12 December 2026

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**TIC 353301311 is a host-identification problem, not an unreported clock.** The [RAVEN supplementary catalogue](https://zenodo.org/records/19661443) already reports the same signal under **TIC 353301305.1**, DR3 3451888202461557760, G=12.285, 27.94″ away. In the [cached nsfp09 table](../tic144820018-raven-20261210/inventory.jsonl#L2) its 6.55169730 d, 4.032 h, 2620 ppm event at BTJD 2536.542900 is just −6.29 min from 1822.370423 + 109 × 6.552081172 d, the frozen TGLC prediction. This is a screening-list entry (prob_NSFP_mean 0.9814), not validation or secure host attribution. The much deeper TGLC signal (~17 ppt) motivates comparing the two source positions in difference images; different apertures and reductions of TESS are shared data.

The [IJspeert et al. 2024 parent sample](https://cdsarc.cds.unistra.fr/viz-bin/cat/J/A%2BA/691/A242) also has [an entry](inventory.jsonl#L48) 0.069″ from 353301311. QLP year 2 gives epoch 1822.412017 and period 13.041896 d (0.475% below 2P). Its first two times are +62 and −32 min from the two measured Sector 19 dips. Likely a trace of those same events, **score zero**, not a positive EB identification.

## Checks and boundaries

Reviewed project COVERAGE.md, RUNS.md, targets, reports and inventories and newer live matches by source and alias. Reused the [subthreshold catalogue screen](../gaia-ep-subthreshold-20261212/inventory.jsonl#L653) and reserve (`runs/gaia-ep-reserve-20261212`) freeze, nominations, holdout and TIC alias checks. New question: could public alerts or a different catalogue host outside the earlier 10″ search already account for these surviving periods? No new observations or refit.

| TIC | Gaia DR3/DR4 | 2MASS | TGLC train → hold | Period d |
|---|---|---|---|---|
| [353301311](https://exofop.ipac.caltech.edu/tess/target.php?id=353301311) | 3451888275478143232 | J05593837+3431364 | 19,43,44 → 45 | 6.55208 |
| [357497707](https://exofop.ipac.caltech.edu/tess/target.php?id=357497707) | 1317934702171679616 | J16260231+2933321 | 24,25,51 → 52 | 3.00782–3.00791 |
| [195156650](https://exofop.ipac.caltech.edu/tess/target.php?id=195156650) | 3378014013353101696 | J06414436+2037548 | 43,44 → 45 | 5.04408 |

All three original TICs: [NASA archive](https://exoplanetarchive.ipac.caltech.edu/) TOI by TIC and PSCompPars by TIC or DR3 returned headers only. Public ExoFOP TOI/CTOI/planet counts and exo.MAST TCE lists all empty. No associated Villanova EB; [357497707](https://tessebs.villanova.edu/0357497707) has a star page only. No additional signal located in indexed literature searches by TIC, Gaia, 2MASS or other aliases. The 10–120″ extension of cached position-bearing lists found only the RAVEN row; VizieR 120″ searches of J/AJ/170/280, J/AJ/168/83/table1, J/A+A/667/A14 and J/A+A/691/A242/tessobaf found only the OBAF record. No new prior for 357497707 or 195156650 **within these checks**. Incomplete catalogue coverage, missing positions and indexing prevent a discovery-priority claim.

[Audit](inventory.jsonl#L2) contains aliases, checksums and timing comparisons. Scripts: query (`query_reserve_prior.py`) and offline check (`check_reserve_prior.py`). Use successful -retry receipts for the first 11 requests (initial network failures); the 12 literature cones succeeded directly.
