# Reserve primary shapes — two Jupiter-sized eclipses, masses still open

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **Both primaries are compatible with dark objects the size of Jupiter. They fit low-mass stars almost equally well.** In particular, a 0.090 M☉ companion to TIC 357497707 would give the host a circular RV semi-amplitude of 12.50 km/s. This is a falsifiable alternative, not a velocity measurement. No new observations, downloads, publication or outreach.

## What changed

Checked the project coverage, runs, targets and inventories and latest [reserve](../gaia-ep-reserve-20261212/RESULTS.md), [aliases and priors](../gaia-ep-reserve-priors-20261212/RESULTS.md) and [Gaia G](../gaia-ep-reserve-phot-20261212/RESULTS.md) reports. The earlier tests used boxes and difference images. Does the shape including ingress and egress work at the catalogue density? Can a grazing or diluted binary imitate it?

- TIC 357497707 = DR3/DR4 1317934702171679616 = 2MASS J16260231+2933321. TGLC 24,25,51,52 plus TESSCut 78,79. 26 covered primary events (19 early).
- TIC 195156650 = DR3/DR4 3378014013353101696 = 2MASS J06414436+2037548. TGLC 43,44,45 plus TESSCut 71,72. 21 events (13 early).

Same data as the reserve run and orbital-variation checks, not independent evidence. Code (`check_ep_reserve_shape.py`) takes one TIC argument; uses shared extraction (`check_reserve_tides.py`), archived hashes and [followup clocks](../gaia-ep-reserve-20261212/inventory.jsonl#L1087) as starting points. **Refit** epoch and period on all TESS primaries only, no Gaia timing. This does not revise the frozen tests. For each event use ±0.26 d, requiring coverage on both sides. Local linear baseline projected out, errors from outside the central ±0.128 d and sector differences. Fit circular, quadratic limb-darkened (0.32, 0.24) batman eclipses averaged over five exposure subsamples. Robust soft-L1 cost with scale 2, quoted errors conditional local scale estimates with event clustering, not full posterior intervals.

## Primary fit

[357497707 fits](inventory.jsonl#L4) · [195156650 fits](inventory.jsonl#L2). Assume the TGLC PSF depth is on the eclipsed host. Allow a relative depth scale per later small aperture. Adopt [DR4 FLAME](../gaia-ep-reserve-20261212/inventory.jsonl#L1327) mass/radius in solar units 1.005/0.936 and 0.975/0.928 respectively. Ignore the mass of the dark companion.

| TIC | Period d / epoch BTJD | Radius ratio | Impact | First–last / full hours | Radius R_J |
|---|---|---:|---:|---:|---:|
| 357497707 | 3.00790624 / 1957.941884 | 0.1215 ± 0.0023 | 0.428 | 2.545 / 1.882 | 1.106 |
| 195156650 | 5.04394197 / 2476.949541 | 0.1341 ± 0.0024 | 0.157 | 3.277 / 2.483 | 1.212 |

Later depth scales 0.89/0.95 and 0.57/0.63. These include extraction effects; they are not measured contamination fractions. The [195156650 field](../gaia-ep-reserve-20261212/inventory.jsonl#L288) has a G=14.78 source ~16″ away, and the target lacks a DR4 parallax in the field table. Its stellar scale and attribution need particular caution. Aperture plus wider-pixel alternatives give 1.157 and 1.220 R_J, [DR3 FLAME](../gaia-ep-reserve-20261212/inventory.jsonl#L853) gives 1.118 and 1.243 R_J; changing limb darkening to (0.45,0.15) gives 1.099 and 1.198. Fifteen exposure subsamples change k by <0.00001.

## Alternatives

Free circular density prefers a nearly central chord at 1.66 and 1.27 solar densities versus catalogue 1.23 and 1.22, but improves the robust cost by only 0.83 and 0.16. Impact hits its lower bound; no precise density inference. Requiring a grazing chord even at free density costs +29.8 and +56.1 versus the catalogue fit. Diluted k=0.20 eclipses with host light fractions 0.360 and 0.453 cost only +2.54 and +4.48; k=0.30 at fractions 0.163 and 0.205 costs +9.90 and +18.65. These dilution examples are geometry tests, not coeval models. Costs are not significance levels.

Using [cached BHAC15 radii](../tic441636652-physical-20261212/inventory.jsonl#L1) at 5 Gyr and existing thermal flux approximation (`check_441636652_physical.py`), tie stellar companion mass, radius and extra light, adding the mass to Kepler's law. [357497707](inventory.jsonl#L3): 0.0901 M☉, 0.1131 R☉, Δcost −0.34. [195156650](inventory.jsonl#L1): 0.1005 M☉, 0.1245 R☉, Δcost +1.49, K₁=11.88 km/s. Indicative only: no eccentricity or radius inflation, no secondary, velocities or colours used as constraints. Shapes alone cannot distinguish these stars from planets, brown dwarfs or all blends.
