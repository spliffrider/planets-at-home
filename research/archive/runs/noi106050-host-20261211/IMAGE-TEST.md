# TIC 297211249 — directional image test

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No significant static double detected.** The null test does not exclude very close or faint blends. This is not a planet confirmation. See [earlier host checks](RESULTS.md), analysis (`check_noi106050_images.py`), [final numerical results](inventory.jsonl#L16). The exploratory image-tests.json used an unconverted background rate; it is superseded.

Checked all 60 matching Gaia DR4 image and astrometry transit IDs. Used [AF sample ordering and background units](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_image.html), trimming only verified nonfinite padding. Of 480 possible AF2–9 strips, 6 absent, 32 without geometry (four visits), 26 rejected by flag/gate checks. 416 profiles from 56 visits, including both dimmings. Collapse 12 across-scan pixels (already binned for class 2), subtract the per-pixel rate times 12 and ~4.42 seconds [ungated integration](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu4sso/sec_cu4sso_intro/cu4sso_introduction.html). Also tested no subtraction.

Fit log normalised Fourier power at the first two frequencies against a shifted-copy binary template in 10 separation bins, position angles every 5°. Project out detector × field, class, time, pixel-phase sine/cosine, across-scan rate and its square. Randomly reverse signs of whole groups separated by >1 d (30 blocks, 8,192 trials) to compare the strongest positive match against the maximum over the same grid. Observed score 1.43 versus 99th-percentile 2.90; 53% of sign tests as strong or stronger. No convincing detection with one or three frequencies, a simpler detector correction, 2-D windows only, or without background subtraction. Correlated instrumental changes and small block count limit the calibration.

## Sensitivity, not a population exclusion

Added a linearly interpolated copy of each actual along-scan profile, truncated to the original window, scaling the original down to conserve light before truncation. Added the resulting score increments to the sign-test draws at the true template, keeping the observed noise scale fixed. Fraction exceeding the global threshold, averaged over 72 directions:

| Separation | 1% of total light | 10% of total light |
|---|---:|---:|
| 0.05″ | 0.2% | 9% |
| 0.10″ | 0.9% | 84% |
| 0.15″ | 4.6% | 99.8% |
| 0.20″ | 15.6% | 100% |

At 0.10″ and 10% light the least favourable direction recovered only 16%. At 0.20″ and 10%, the periodic analytic shift, 2-D subset and raw-background variants all recovered >99% on average. These are conditional sensitivity estimates, **not** a probability of a planet. They assume a fixed geometry and identical profiles, and do not simulate detection, re-centring, orbital motion, colour differences, photon noise changes or Gaia's source selection. A close eclipsing pair may remain hidden. Next useful discriminator: independent precision velocities or high-resolution imaging.
