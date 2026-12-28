# Does GaiaDR4-ULENS-0898 need a companion?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No.** Two shoulders appear when the ground light curves are compared with some smooth fits. The first is robust across the two available reductions of the same KMT images in Chile and Australia. But the independent OGLE observations are close to its published ordinary single-lens light curve at the four times it sampled these shoulders. In a geographic prediction test, a single lens passing in front of one extended background star even outpredicts the binary lens for the withheld South African shoulder. Keep this as an interesting event, not as evidence for a new planet.

## What survives changing the telescope?

In each fold, the physical model is chosen using only observations from the other countries. OGLE and KMT Chile are held out **together**. The baseline and flux scale of each withheld telescope are fitted using only observations outside ±10 days of the reference peak. No shoulder measurement from a withheld site is used for model fitting or flux scaling. The dataset, windows and approximate search ranges were selected after the earlier all-data screen: this is a retrospective, site-blocked comparison, not a fully blind discovery test.

| Model; lower held-out loss is better | Australia (11 measurements) | Chile (25 measurements) | South Africa (14 measurements, second shoulder only) |
|---|---:|---:|---:|
| One lens, one point source | 380.3 | 528.6 | 205.3 |
| One lens, two point sources | 38.3 | 153.5 | 115.0 |
| One lens, one extended source | 92.0 | 162.4 | **26.6** |
| One lens, two extended sources | 49.8 | 119.0 | 65.5 |
| Binary lens, extended source, mass ratio free | **25.7** | **94.3** | 43.7 |
| Binary lens, extended source, mass ratio ≤0.012 | 32.1 | 100.0 | 39.0 |

These are robust residual losses, not probabilities or independent-night significances. For the main table KMT difference-image zero points can absorb negative blends. The test uses common I-band component flux ratios for the two-source models, a uniform stellar disc for extended sources, separate instrumental zero points, and a 0.6% per-point error floor. Training components and convergence records are retained. The bounded and unrestricted companion searches use nested starts chosen on training only. The lowest training losses among the unrestricted binary-lens branches give mass ratios 0.0135, 0.0113 and 0.0129 depending on which location is held out—different from the initial all-data local solution of 0.0339. This does **not** measure a companion mass. Negative difference-image blends, correlated residuals, unknown source brightness and alternate local minima limit this comparison; see also the separate constrained-blend sensitivity test.

## The independent OGLE and Gaia checks

**Blend sensitivity:** Requiring both the source flux and unrelated blended light to be nonnegative in every telescope, while refitting each model on training sites only, changes the ordering. Two extended background stars magnified by a *single* lens now give lower held-out losses than the best unrestricted binary lens in **all three countries**: Australia 114 vs 196, Chile 715 vs 1,125, South Africa 38 vs 136. These are considerably worse fits in absolute terms: relative survey photometry need not admit an accurately measured physical zero point. The best searched binary-lens mass ratios move to 0.047, 0.462 and 0.042 respectively. The sign of the physical-model preference depends on how blended light is treated. [Nonnegative-blend fits, all branches and held-out predictions](inventory.jsonl#L15).

- At OGLE's own four I-band observations of the shoulders, the observed flux differs from the [published ordinary OGLE prediction](https://ogle.astrouw.edu.pl/ogle4/ews/2016/blg-0466.html) by **−0.12%, +0.76%, +1.30%, −1.49%**, in time order. No new flux calibration or fitting to these points was used. Nine OGLE visits inside ten days of peak have an RMS difference of **0.0102 mag** from that model. OGLE used its own data to construct its published model, so this is not cross-validation of the OGLE model itself; it shows that the KMT contrast should not be read as a 10% departure from every credible ordinary-lens light curve.
- The two Gaia G visits in the valley (HJD−2450000 ≈7504.49874 and 7504.67495) faded by **0.0157 mag**. A static lens on the previously reported free-ratio branch predicts −0.0013 mag; two lensed sources of different relative brightness in G can reproduce either sign. Flux calibration using the 63 off-peak Gaia visits moves materially when the one useful shoulder-of-the-broad-event calibration day is removed. No space-based measurement samples either ground bump, and the Gaia spacecraft need not see precisely the terrestrial trajectory. This calculation is diagnostic, not model selection. [Gaia DR4 epoch photometry timing convention](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_photometry/ssec_dm_epoch_photometry.html).
- The [second KMT reduction](DIAPL-CROSSCHECK.md) gives a small Chilean second-shoulder contrast dependent on sky/seeing treatment (−2.1% to +1.2%, instead of +6.4% to +6.5% in pySIS on the same images). Differences across reductions are not new observations.
- [Colour](0898-COLOUR.md): only five usable Chilean V/I pairs across the shoulders. The differential colour change of +0.012 mag (conditional 95% interval −0.184 to +0.173) does not distinguish similar-colour background stars.
- [Final ESA table check](FINAL-GAIA-MASS.md): the fitted angular Einstein radius is **1.14 ± 1.01 mas**; there is no measured microlensing parallax from which to infer lens mass.
- [Independent Las Cumbres pixel photometry](../0898-independent-archives-20261210/LCO-PHOTOMETRY.md): its Australian telescope saw the field brighten in Sloan i. When calibrated only on the off-event baseline and April 20 wing, the published OGLE smooth geometry predicts most of the April 22 and 28 bright flux. The second night has no stable excess across alternative apertures. This independently verifies the broad event, not two anomalous brightenings or a planet.

[Geographic fits and scores](inventory.jsonl#L6) · [Extended-source checks](inventory.jsonl#L4) · [OGLE archived-model replay](inventory.jsonl#L14) · [Gaia valley predictions/calibration-night jackknife](inventory.jsonl#L5) · Model implementation (`holdout_ulens0898.py`). For a clean reproduction run the geographic script first with no option and then with `--nested`, and the other scripts in this directory's companion project using their default positional run directory. Numerical outputs are write-once.
