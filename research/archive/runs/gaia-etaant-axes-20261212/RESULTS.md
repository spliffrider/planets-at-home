# Gaia DR4 5434468784455885056: 262-day wobble beside η Antliae

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. Use the fainter star, not 5434468784453279616. [Prior shortlist](../uncatalogued-orbits-20261208/RESULTS.md) · [8 December broad fit and velocity comparison](../doppler-signal-first-20261208/RESULTS.md). All new tests share the same DR4 material including the two published NSS fits. No new observations. This is a catalogue orbit, not an unreported signal.

New question: does a 20–5,000 day refit on strict CCDs tolerate the removal of entire visits on potentially troublesome detector axes? Test against annual and scan-direction fits, and compare to control deletions. The axis cuts are a stress test, not a physical model of glare.

## Decision

**Downgrade as a planet lead.** A repeatable motion of the centre of light and a widening image at the expected epochs are more consistent with unresolved light from another star than a simple dark companion. This is not a binary confirmation: the precise near-equal mass model does not consistently predict the line profiles, and the detector calibration is approximate. No new planet claimed. No outreach.

## Identity and reuse

[UCAC4 271-051225](https://simbad.idia.ac.za/simbad/sim-id?Ident=%401682592&Name=UCAC4+271-051225&submit=submit) = TIC 48376002, η Ant B, 2MASS J09585058−3553039, DR3 **5434468784453280000**, DR4 **5434468784455885056**. The bright source 31.18″ away is not the target. Reuse the astrometric ZIP (SHA-256 verified), nearby-source table, NSS orbit, mass limits, and 66 RVS epoch IDs from doppler-signal-first-20261208. The earlier failed request in uncatalogued-orbits-20261208 was superseded. The duplicate execution during a diagnostic returned the same fits and stopped before replacing the exclusive result file. The published ~262 d Orbital and OrbitalAlternative rows share the data and were not treated as two independent detections. Earlier screening found no exoplanet tag, not evidence for priority. The [Gaia mass table](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_non--single_stars/ssec_dm_nss_masses.html) brackets 0.00588–0.547 solar masses, from a dark-companion lower bound into the stellar regime. Its small HR-diagram low-mass indicator (0.00245) is not a measured planet probability.

## Geometry

Analysis (`check_etaant_axes.py`) · [all fold errors](inventory.jsonl#L18) · [matched deletions](CONTROLS.md). Strict AGIS AF, 0/8192 CCD flags, no blended/multipeak flags, within-transit 3 scaled MAD clip, ≥5 CCDs, 25 µas floor, five blocks of whole visits (gaps >1 day). Mask an entire visit if either projected neighbour axis falls within the cut on any retained transit. Fit from scratch on each training set, with the old broad period search. Below, weight visits equally in the pooled five-block RMS (µas); forwards are additional overlapping time cuts.

| Exclusion | Transits / visits | Single | Annual | Orbit | Full period d | Forward wins |
|---|---:|---:|---:|---:|---:|---:|
| None | 166 / 54 | 166 | 190 | 96 | 261.19 | 6/6 |
| 10° | 95 / 38 | 166 | 192 | 99 | 261.17 | 5/6 |
| 15° | 87 / 35 | 162 | 205 | 113 | 261.11 | 4/6 |

At 15° the shape hits e=0.92, the optimization boundary, and a₀ rises from 229 to 433 µas. None of the 256 controls matched on block visit counts and total transits produces as large an axis. The first two forecasts there prefer 27–28 d and fail badly. Do not infer a robust mass or assume the glare model is correct.

## Independent light and Gaia detector tests

New IR retrieval (`fetch_etaant_ir.py`) · [2MASS row](inventory.jsonl#L23) · new images and RAVE retrieval (`fetch_etaant_axes.py`) · width calibration (`check_etaant_image.py`) · scoring (`check_etaant_width.py`) · [scores](inventory.jsonl#L29). Adapt the [Ross 196](../ross196-detector-20261210/RESULTS.md) and [HIP 64443](../hip64443-gaia-detector-20261210/RESULTS.md) tests to a new source. Reuse the saved [Pecaut–Mamajek dwarf sequence](https://www.pas.rochester.edu/~emamajek/EEM_dwarf_UBVIJHK_colors_Teff.txt) from ross196-light-budget-20261208-CTe1L3. 2MASS AAA/000, propagated offset 0.17″ at an illustrative 1999 epoch. Assume negligible extinction, ordinary mature stars, and approximate G calibration. Joint G,J,H,Ks RMS mismatch 0.121 mag for one dwarf vs 0.028 mag for a 0.5085+0.501 solar-mass pair constrained to within 0.05 mas of the catalogue photocentre amplitude. Model light fraction 0.486, relative axis 24.25 mas. These are illustrative, not spectroscopic mass estimates.

Matched all 187 image IDs to astrometry. Fit 1,213 usable AF2–9 windows on 167 transits / 54 visits, alternating a sampled core+wing profile and pixel-integrated two-Gaussian fit. Add the expected binary broadening to the empirical pixels and refit; no injection failures. Remove row, CCD, gate, field, date, peak, across-scan position and pixel-phase predictors from observations and template with three-way whole-visit cross-fitting. Regress the projected measurements on the projected injection. On common gate 10 alone (954 windows, 50 visits), the integrated core responds **1.47×** the predicted catalogue-orbit change, not zero. Held-fold scales 1.47, 1.57, 1.37. The all-gate scale is 1.71 and remains 1.74 with the 10° cut; the other profile also gives positive scales. This is stronger than the nominal prediction, not exact agreement. Sign draws are descriptive, not discovery odds. Both fits use identical photons; the astrometry and images are also linked.

The width-only local fit (`check_etaant_geometry.py`) uses a quadratic separation-to-width approximation from those injections and allows 230–295 d initialized at the Gaia orbit. [Integrated fits](inventory.jsonl#L27) on gate 10 only: core 262.09 d, inner wings 262.11 d; nodal directions, eccentricities and fitted scales differ. The core held-visit weighted RMS falls from 0.0608 to 0.0406 pixel²; forced catalogue geometry gives 0.0431. For the other profile one of three standard-core test folds reached the iteration cap; exclude that sensitivity score. Width convergence does not prove a specific orbit or luminosity. Fitted scales 30–32 mas would overpredict the mass if taken literally; do not use as absolute separations. Overlap, colour, imperfect line-spread modelling and scan-dependent effects remain plausible.

## Spectral challenge

[Independent RAVE DR6](inventory.jsonl#L20) 20090322_0950m37_100 has one 26.068 ± 1.445 km/s measurement. Its difference from Gaia's 24.010 ± 0.159 km/s is not persuasive. Expected dark interpretation K≈0.241 km/s. No phase series from RAVE.

New [Gaia RVS pixel product](inventory.jsonl#L8), **same transits** as the earlier centroid check. Use Golden Sample extractor (`query_ross196_epoch_spectra.py`) with IDS["etaantB"]=5434468784455885056 and retrieve(out,"etaantB",CDN); 77 partitions, 0 reported errors. Confirm exact source, all 66 epoch IDs and dates. Calcium triplet (`check_etaant_lines.py`) · [fits](inventory.jsonl#L17). Reuse the [Ross 196 approach](../ross196-epoch-spectra-20261210/RESULTS.md). Compare three-visit-fold predictions from a shared single profile vs a blend with the same free centroid waveform and colour-twin mass budget. Their held-out weighted squared-error difference (positive favours the pair) is **−80** at the full predicted relative K=27.15 km/s, −78 reversing the node, −78 on 59 clean spectra at the positive sign, but +12 at half separation. Widths hit the minimum in the single Voigt model, a substantial modelling caveat. There are 36 groups counting the emission-flagged epoch here; the earlier 35 valid RV groups are not new observations.

Cross-geometry (`check_etaant_width_rvs.py`) · [results](inventory.jsonl#L28). Do not retune periods/phases on spectroscopy. At fixed total mass, the integrated inner-width orbit gives +15.5 but one fold loses 7.2, and the integrated core orbit gives −15.5. Weak lines (`check_etaant_weak.py`) · [results](inventory.jsonl#L26): six good epochs with predicted catalogue separation >15 km/s compared with two disjoint references drawn from 41 good spectra in 18 low-separation groups. Exclude ±0.7 nm around shifted Ca II lines and fit cubic continuum, no recentering. Differential separation correction for nonzero reference width is approximate. Compare cross-products of split-reference residuals to avoid favouring a broadened, less noisy reference. Three epochs prefer the predicted blend and three do not; summed gain −160 without smoothing, both wavebands negative, still negative with smoothing. The 64 splits share test data. These are exploratory diagnostics, not formal exclusions of a luminous companion.

**Next discriminator:** a resolved relative orbit, or precision double-line spectroscopy spanning predicted large and small separations. No automatic follow-up. Earlier downloads and results untouched.
