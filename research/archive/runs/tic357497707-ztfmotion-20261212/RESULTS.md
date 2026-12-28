# TIC 357497707 — relative motion in the ZTF positions

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No secure relative motion and no ZTF veto of the projected binary.**
The g−i east coordinate has an interesting trend, but no common motion is
established by the eclipse shifts or the other colours. A relative motion
of order 10 mas/yr could easily be missed. These are conditional response
tests, not an angular exclusion curve, probability or independent detection.

## What is new and what is shared

Before fitting, checked project COVERAGE.md, RUNS.md, targets, reports and
inventories, then newer live runs by Gaia DR2/3/4 1317934702171679616,
TIC 357497707, 2MASS J16260231+2933321, UCAC4 598-055152, APASS 47272474,
WISE J162602.30+293331.9 and SDSS 1237662503760494604, object IDs,
exposure IDs and dates. No earlier matching project entry found. Reuse
[IRSA ZTF CSV](../gaia-ep-reserve-20261212/inventory.jsonl#L607)
from the [reserve run](../gaia-ep-reserve-20261212/RESULTS.md); no release
number specified in the request, no downloads. Same photometry and positions
as its ground, centroid, centroid-checks, pairs and the subsequent
[offset-secondary](../tic357497707-blend-20261212/inventory.jsonl#L17) tests;
the earlier centroid tests assumed a static dip vector. New question: with a
physical colour-dependent response, can a *linearly moving* eclipsing pair
explain both the positions in and outside eclipse?

Rechecked file SHA256 against ground/centroid/pairs, unique exposure IDs,
sky positions and heliocentric times (<1 s difference); [motion.json](inventory.jsonl#L2)
lists kept IDs, MJD and BTJD TDB. 3,468 distinct exposures, 3,259 after
catflags=0 and 0<magerr<0.3, 1,096 nights MJD 58198.395–60965.156.
Same 2,995 g/r records as the static centroids: 633115200001492 (1,374),
633215200003450 (1,527), 1677106200000408 (38), 1677206200000704 (56).
Added 264 already cached i records, 633315200003716, previously outside
the g/r selection. Not a fresh holdout. Annual bins start MJD 58120,
365.25 d apart; eight seasons, i present only in first seven.

## Fixed physical response

Code (`check_357_ztfmotion.py`). Freeze the TESS
[flex-projected-360 solution](../tic357497707-blend-20261212/inventory.jsonl#L11):
P=3.007906103121312 d, C=1957.9418072401738 BTJD, e=0.23409, ω=360°.
Five subexposures; quadratic limb coefficients (0.55,0.20), (0.40,0.23),
(0.31,0.24); uniform occulted secondary. Approximate g/r/i light by BP/G/RP
from the fit. Check relative Planck colours at 480/620/760 nm anchored to
G fractions at 620 nm. Neither is calibrated ZTF synthetic photometry.
Pair shares f=0.26563/0.25501/0.23760 (alternative 0.27696/0.25501/0.24233).

For unresolved linear centroids with total fractional eclipse loss d,
pair weight is B=f−(1−f)d/(1−d). The displacement is B times
[separation at 2022.0 + relative proper motion × years + differential
parallax × parallax factor], relative to the foreground star. Model
parallax from 545/1459 pc with Earth's barycentric position; subtract
catalogue proper motion but leave free common drift. Object intercepts
absorb static colour terms; only the eclipse lever measures separation
without assuming common filter zero points. Fit common seasonal offsets,
per-band zenith displacement and annual sin/cos terms. The dip-only
variant allows independent object×season offsets and per-band trends,
retaining only the time-changing eclipse lever. A synthetic addition
of (+100,−40) mas and (+15,−20) mas/yr is recovered to <0.001 in each
coordinate; this checks implementation, not catalogue centroid fidelity.

Radial robust regression (2.5 scaled residual transition), night-cluster
and leave-one-season jackknife errors; exploratory, not formal confidence.
Separately fit photometric depth with object×season offsets, zenith terms
and free secondary scale. Peak mmag observed vs predicted, with larger
of night and season errors:

| Band | Primary samples / cycles | Fitted | Predicted |
|---|---:|---:|---:|
| g | 69 / 42 | 21.3 ± 1.6 | 22.1 |
| r | 56 / 38 | 18.3 ± 1.7 | 20.0 |
| i | 10 / 10 | 15.9 ± 5.6 | 18.0 |

Different weighting, physical contacts and clock from the original box-like
fit; do not combine estimates. The photometry does not distinguish this blend.

## Relative motion and season checks

East, north; separation from foreground star to pair in mas at MJD 59580,
motion in mas/yr. Errors here are season jackknife scatter.

| Fit | Separation | Motion | Motion scatter |
|---|---:|---:|---:|
| Joint g/r | +243, +902 | −51, −36 | 150, 76 |
| Joint g/r/i | +236, +979 | −56, +17 | 46, 98 |
| g/r eclipse only | +118, +879 | +6, +47 | 139, 325 |
| g/r/i eclipse only | +129, +941 | +20, +69 | 130, 304 |
| g/r out of eclipse | unidentifiable | −46, −92 | 174, 66 |

The large north separation is not a detection: g/r eclipse-only scatter
272,679 mas; at r maximum it implies about −1.6,−12.2 mas on the sky.
Shifting both eclipse templates to 21 control phases gives motion scatter
217,203 mas/yr, 21/21 and 17/21 with at least the observed absolute motion
respectively. One control exceeds the absolute north offset. These are
correlated diagnostics. Dropping individual seasons moves the joint g/r east
motion from −198 to −9; night errors alone (42,62) understate the uncertainty.

Near-coincidence check (`check_357_ztfmotion_origin.py`) ·
[results](inventory.jsonl#L3). Condition on zero barycentric separation at MJD
58200 near the early Gaia fades; do not refit or combine Gaia astrometry.
Joint g/r/i motion (−33,+66) with season errors (29,64); changing the origin
by ±30 mas along either axis changes motion by at most 1.6 mas/yr. With
Planck colours (−25,+20) ±(37,33). Joint g/r alone (−17,+46) ±(76,77).
A 10 mas/yr motion produces just 0.11 mas/yr g−r drift and about 0.14
mas/yr r eclipse drift at peak depth in the nominal model.

## A colour trend to keep flagged

Field 633 matched-night medians outside both eclipses, separate zenith
terms for each band plus annual terms. 582 g−r nights: apparent offset
(+4.0,+1.8) mas at pivot with season errors (10.0,8.9); differential
motion (−0.10,+0.03) mas/yr with errors (2.12,0.82). No calibrated
inter-filter zero point. For 139 g−i nights the east slope is −5.38
mas/yr (night error 1.98, seven-season error 1.92); all seven leave-one
values are negative. The intercept is +0.45 ± 17.46 mas (night error).

Post-hoc stress tests (`check_357_ztfmotion_stress.py`) ·
[results](inventory.jsonl#L4). On 114 common g/r/i nights, east slopes g−i,
g−r, r−i are −6.63, −0.99, −4.29 mas/yr (night errors 2.09,1.96,2.73).
Without zenith and annual terms g−i becomes −4.67, and its intercept
changes from −29 to +11 mas. Requiring both east zenith factors within
±0.6 gives −3.91 ± 2.54 on 77 g−i nights. Seven active seasons used for
paired stress errors and i depth. The −5.38 trend alone would imply
−192 mas/yr under nominal relative light fractions, ~1.45″ change over
the full ZTF baseline. Such motion is not supported by the common fits.
The catalogue position need not be a flux centroid, especially at such
separations. No reference-star recalibration, image fitting, or proof of
a stable colour-dependent astrometric system. Treat the trend as a flag
for image-level checks, not evidence that an eclipsing neighbour was found.
