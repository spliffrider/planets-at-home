# Is the bright star young enough for a large brown dwarf?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**TIC 357497707 still admits a brown dwarf.** The June LAMOST spectrum has weak absorption at the stellar lithium wavelength and an ordinary Hα absorption core. They make an especially young, uninflated massive companion less attractive. The diagnostics apply to the dominant light source. They cannot establish that it is the transited star.

## What the spectra show

The existing [catalogue search](../gaia-ep-reserve-external-20261212/RESULTS.md) identified two nights. Retrieved the [June medium-resolution](inventory.jsonl#L10) and [April low-resolution](inventory.jsonl#L6) spectra from LAMOST DR12 v2.0. Both headers match the catalogue position, date, observation, spectrograph and fibre. They use heliocentric vacuum wavelengths. The June coadd and its three constituent exposures count as **one visit**. See [LAMOST's format description](https://lamost.org/dr12/v2.0/doc/mr-data-production-description).

* The June red coadd gives **14.6 mÅ** at Li I 6707.81 Å in air, about 6709.665 Å in vacuum. The formal error is 6.1 mÅ. The sample standard deviation over 50 weak-line comparison windows is **8.4 mÅ**. Separate exposures give 22.1, 13.6 and 8.3 mÅ. Four similar-colour stars on the same spectrograph give 0.5–16.9 mÅ. These are comparison measurements, with unknown true lithium.
* This measures absorption at the Li position, including unresolved blends. [Jeffries et al., §4.1](https://arxiv.org/pdf/2304.12197) discuss the nearby Fe I line. Their illustrative correction at 5556 K is about 12 mÅ. A displaced iron line contributes only partially to a Gaussian fitted at lithium, so no numerical subtraction was applied. A secure lithium detection would require a reliable deblend.
* Fit the wavelength shift and Gaussian width on 6620–6790 Å, masking ±8 Å around Li. Use the existing PHOENIX 5500 K, log g 4.5 solar template with its strong synthetic Li region removed from 6709.05–6710.40 Å. Fit a straight local continuum, template strength and a signed Gaussian area within ±9 Å. The fitted Gaussian width σ is 0.295 Å. A 5400 K template changes the result by 0.04 mÅ. Window, polynomial, velocity ±4 km/s and width ±15% variants give 9.4–26.2 mÅ. Fitting straight continua alone in ±1.65–2.6 Å gives 15.5–22.2 mÅ. Using the bright same-plate spectrum 826208236 instead of the model gives an excess of 11–13 mÅ.
* Injecting a 100 mÅ unresolved doublet into the extracted spectrum recovers 98.5 mÅ at the fitted width. With offsets up to 5 km/s and widths 0.85–1.5 times the fitted width, recovery is 74–106 mÅ. A conservative sensitivity check gives **about 58 mÅ**, from (26.2 + 2 × 8.4) / 0.74. This is a stress test, without confidence-level calibration or a guarantee against dilution, pipeline loss or template mismatch. The coadd has seven usable pixels within ±2σ. A first pass found zero flux adjoining a flagged gap in a distant comparison window. The final pass rejects zero flux and any flagged coadd pixel and requires continuous comparison cores.
* April gives 43 mÅ with a formal 16 mÅ error and a −9 to +47 mÅ range under fit changes. The fitted shift approaches the search edge, so this lower-resolution visit carries little weight. The shifts in this analysis serve only to register line profiles.
* The June mean Hα flux within ±0.8 Å of 6564.61 Å in the stellar frame is 0.415 times the average of the two sidebands 12–20 Å away. Components give 0.390–0.431 and comparisons 0.416–0.450. A ±1.5 Å core gives 0.589 against 0.581–0.614. No large emission excess is apparent. Mild activity can hide in photospheric absorption. [Frasca et al.](https://www.aanda.org/articles/aa/pdf/2022/08/aa43268-22.pdf) use photospheric subtraction for quantitative activity measurements. These ratios carry no calibrated age.

## Sensitivity to radius and age

The [earlier transit fits](../tic357497707-bd-phot-20261226/RESULTS.md) require about 0.1136 solar radii for the nominal host in the free-radius shape comparison. The table gives the latest age in Gyr at which the [solar-metallicity Sonora Bobcat tracks](https://zenodo.org/records/5063476) reach that size for a given fractional radius increase. The last column changes the radius requirement alone to the weaker 0.1060 solar-radius diagnostic from the central depth minus two estimated errors.

| Mass in Jupiter masses | No increase | +5% | +10% | +15% | Lower radius, no increase |
|---|---:|---:|---:|---:|---:|
| 13 | 0.454 | 1.066 | 3.597 | ≥10 | 1.699 |
| 20 | 0.192 | 0.361 | 0.839 | 2.668 | 0.500 |

For the nominal radius, varying model metallicity over −0.5, 0 and +0.5 dex gives latest uninflated ages 0.378–0.454 and 0.143–0.242 Gyr. Checked all tabulated knots from 0.03 through 10 Gyr with linear interpolation in mass and log age. Radius increases are illustrative sensitivity tests on isolated cloud-free tracks. They are neither predicted inflation nor self-consistent irradiated light-curve fits.

At the LAMOST temperature of 5556 K, [EAGLES equations 2–4 and Table 3](https://arxiv.org/pdf/2304.12197) give mean lithium strengths and intrinsic dispersions of **79 ± 27 mÅ at 0.454 Gyr** and **118 ± 32 mÅ at 0.192 Gyr**. Both means exceed the June sensitivity estimate, especially the second. At 1.07 and 3.60 Gyr the means fall to 49 and 23 mÅ. The empirical relation has substantial star-to-star scatter and a different measurement scale. A weak blend cannot yield a hard lower age bound. A smaller required radius, atypical depletion or radius inflation preserves viable solutions. These data supply no dynamical mass and eliminate no separate blend configuration.

## Analysis record

Checked project coverage, the target history and saved runs for Gaia 1317934702171679616 and TIC 357497707. [query.py](inventory.jsonl#L13) records the only new archive requests, including the initial failures in the restricted environment. The inputs included a medium-resolution spectrum and a 58 kB low-resolution file. Reused the [same-plate comparisons](../tic357497707-double-lines-20261226/inventory.jsonl#L63), existing PHOENIX templates and hashed Sonora and transit products.

The [analysis environment](../tic357497707-plate-rv-20261226/RESULTS.md) supported two offline checks · [analysis](inventory.jsonl#L5) → [activity](inventory.jsonl#L3). Both reruns reproduced [masked.json](inventory.jsonl#L9) and [activity.json](inventory.jsonl#L2) offline. The superseded [first pass](inventory.jsonl#L4) can be replayed with `--first-pass`. No new catalogue or archive access is needed.
