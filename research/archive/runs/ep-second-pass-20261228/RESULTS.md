# TIC 242373782 repeats after the two-year TESS gap

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

28 December 2026 · [All 82 initial passes](inventory.jsonl#L498) · [Prediction chart](inventory.jsonl#L497) · [Test and refit](inventory.jsonl#L470)

**TIC 242373782, Gaia 6097368708527044352**, is the only additional star to pass the tighter two-event test in this second search. Seven earlier events predicted three more, each about 1% deep. The 3.65-day timing fits these TESS observations better than the two nearest competing cycle counts. Blends, stellar companions and brown dwarfs remain possible. This test establishes neither the host star nor the companion mass.

[Figure record · Earlier and reserved TESS photometry at the predicted period](inventory.jsonl#L497)

## Timing and depth

TGLC identifies the same Gaia DR3 and TIC numbers in sectors 11 and 38. The original prediction used sector 11 and the first half of sector 38, split before detrending. The second half of sector 38 was withheld for this algorithm. The earlier parent search had access to the full sector. Both TGLC reductions share pixels.

| Measurement | Result |
|---|---:|
| [Prediction](inventory.jsonl#L1212) | 3.65058835 d, BTJD 1604.93512, width 3.60 h |
| Earlier aperture, seven positive events | 10.21 ± 0.72 ppt |
| [Reserved aperture](inventory.jsonl#L804), individual depths | 9.94, 11.76, 10.63 ppt |
| Reserved aperture and PSF, combined separately | 10.33 ± 0.69 and 8.74 ± 1.12 ppt |
| TESS refit using all ten events | 3.65059412 d, BTJD 1604.92849 |
| Trapezoid depth, full duration and fractional ingress | 11.01 ppt, 3.70 h, 0.145 |
| [Odd minus even](inventory.jsonl#L496) and half-phase depths | +2.47 ± 1.52 and −0.42 ± 0.72 ppt |

Depths are parts per thousand. Positive means fainter. The strongest other box in the combined folded data had a local depth of 1.05 ppt with signal-to-noise 1.64. No compelling second eclipse stands out. Alternating depths are weakly constrained. These are internal noise estimates. Digits in BTJD (BJD TDB − 2457000) and period preserve the fit for later checks.

**[Competing periods](inventory.jsonl#L493).** Both the 3.65059 d prediction and a shorter 3.63254 d alias passed the tighter cuts. After fitting all sectors, compare three fixed trapezoids over identical windows with 891 native-cadence measurements from ten events. Fit a separate linear baseline per event and a common amplitude for each template. The weighted squared residuals were 1040.5 at 3.650594 d, 1208.1 at 3.668871 d and 1233.4 at 3.632490 d. Dropping any one event while holding the templates fixed still favoured the first by at least 120 units. The same observations set the shapes and the noise model is approximate. This is a sensitivity test without formal statistical odds.

## Two weaker leads

- [TIC 264274109](inventory.jsonl#L464), Gaia 5960686356578363520, sectors 12 and 39. All eight earlier and three reserved aperture events dimmed. The refit gives 3.41102081 d, BTJD 1631.14569, 3.28 h and 8.69 ppt. Reserved PSF depth 10.09 ± 0.81 ppt. The reserved aperture value 6.48 ± 1.63 ppt missed the signal-to-noise cut of 4.5. Half phase +0.49 ± 0.73 ppt.
- [TIC 311858931](inventory.jsonl#L455), Gaia 5801174157336914304, sectors 12, 13 and 39. Thirteen of fourteen earlier aperture events and all four reserved events dimmed. The refit gives 4.18309327 d, BTJD 1631.82095, 3.23 h and 17.01 ppt. The reserved aperture depth is 16.29 ± 2.11 ppt against 9.78 ± 1.96 ppt earlier. Depths vary substantially. Training aperture signal-to-noise was 4.98, below the cut of 5. Half phase −0.20 ± 0.87 ppt.

## Scope and safeguards

Reanalyse the parent runs below with the [existing split, box search and controls](../ep-extended-20261228/RESULTS.md). A two-year gap can make a short-baseline prediction miss the event completely. Using the first half of the final sector for timing tests different periods on the same observations. These samples cover different Gaia IDs from the earlier 345-star sample. No new photometry was fetched here.

| Parent run | Targets | Eligible | Sector files used | Stars with a prediction | Predictions |
|---|---:|---:|---:|---:|---:|
| Expansion (`runs/gaia-ep-expansion-20261228`) | 151 | 139 | 465 | 100 | 470 |
| Faces (`runs/gaia-ep-faces-20261228`) | 160 | 143 | 388 | 102 | 564 |
| Remaining faces (`runs/gaia-ep-faces-rest-20261228`) | 139 | 125 | 332 | 89 | 462 |
| Total | 450 | 407 | 1,185 | 291 | 1,496 |

- The first screen scanned 23,408,397 periods. Of 291 stars with predictions, 130 had no nomination in the parent screens. The loose test returned 82 predictions on 29 stars. The tighter test retained 36 predictions across seven stars. Six had already passed the parent tests, leaving one additional star. Multiple periods can describe one eclipse sequence.
- [Control shifts](inventory.jsonl#L492) include 242 tighter passes away from the original phase, concentrated in six stars. Among stars without a previous parent pass, the only such cases were two double-period predictions for TIC 242373782 shifted by half a cycle. These pick up alternate primary dips. Neither the 3.650588 d forecast nor its nearby 3.632543 d competitor passed at any of the 23 shifts. Strong eclipsing binaries and their harmonics make these controls unsuitable for estimating a false-alarm probability.
- [Identity reconciliation](inventory.jsonl#L495) across 450 entries found 448 consistent TIC assignments. Gaia 1810046523038275456 had no delivered TGLC files. [Gaia 1968017683626483968](inventory.jsonl#L53) matched TIC 512773066 in sector 15 and 240493086 in sector 16. None of its eight predictions passed. All reported leads have consistent identifiers. No TIC was shared by distinct Gaia IDs in these batches.
- [TIC 352224640](inventory.jsonl#L478) illustrates a false positive. A 3.34 d alias matched several dips but a 6.68750 d fold showed a second eclipse of 5.06 ppt near phase 0.508, with local signal-to-noise about 12.

## Analysis record

[Driver](inventory.jsonl#L499) · [Common-window test](inventory.jsonl#L907) · [Chart](inventory.jsonl#L491). The driver used modules from the earlier run and saved the results separately. The three driver stages were `2 expansion faces`, `1 faces-rest` and `summarize`.

Module records in execution order

[second](inventory.jsonl#L499) → [timing](inventory.jsonl#L907) → [chart](inventory.jsonl#L491)
