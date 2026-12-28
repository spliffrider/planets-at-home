# Longer-window TESS replay of the off-list Gaia screen

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

11 December 2026. **One signal passes: TIC 441797803 is already TOI-1302.01. No additional unlisted lead from this replay.**

The earlier [200-source screen](../gaia-ep-extended-20261210/RESULTS.md) found 15 passes. Replay the other **185** sources plus independent prior lead **TIC 144820018**. Of these, **110** have at least three usable TGLC sectors. Nominate periods in roughly 0.39–17 d with box least squares and use other training sectors to resolve aliases. Freeze a finite set of supported clocks and score the latest usable sector in aperture and PSF light curves. The held-out sector is excluded from fitting *within this replay*; prior screening used some of the same pixels, and the two extractions share those pixels. These are exploratory time-split tests, not independent surveys or a completeness claim.

- Gaia DR4 **1652365594850012288**, TIC **441797803**: train on sectors **14, 17, 21, 25**, hold out **51**. The refined period **5.666618427 d** and epoch **BTJD 1684.413053101** recover four dips. The aperture depth is **10.17 ± 0.40 ppt** (effective uncertainty including the adopted floor), PSF depth **5.08 ± 0.87 ppt**. No matching half-phase dip in that sector. The difference in depths is not independent photometry and is not used here as a mass or planet inference.
- A fresh exact-TIC [NASA Exoplanet Archive TAP](https://exoplanetarchive.ipac.caltech.edu/docs/TAP/usingTAP.html) query returns **TOI-1302.01**, already listed since **17 October 2019**, disposition **PC** (planet candidate), period **5.6666081 d**. It is the same known signal, not a discovery. [Exact result](inventory.jsonl#L4) · [query receipt](inventory.jsonl#L5).
- The blind trial caps do not nominate the **3.91 d** period for the already established TIC 144820018 control. The local TGLC control input has only sectors 8, 9, 35, and 36, not the later independent reductions used in the control's original recovery. This failed recovery cautions against ruling anything out with an empty result from this screen; it does not undo the separately recovered Gaia, TESS and ASAS-SN measurements at the fixed 3.91-day clock.

[All trial periods, held-out measurements, and samples](inventory.jsonl#L2) · replay code (`refit_gaia_ep_disjoint.py`). No outreach.
