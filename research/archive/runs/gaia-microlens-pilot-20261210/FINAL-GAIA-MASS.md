# Exact final ESA Gaia DR4 microlensing mass check

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

**No measured absolute lens mass for GaiaDR4-ULENS-0898 from these data.** The final ESA table query returned both requested IDs on 2026-12-10, resolving the earlier overloaded-service 503. The separate AIP endpoint returned a non-data HTML page and is not counted as confirmation.

| Released parameter | ULENS-0898, 4060991191629686912 | Positive control ULENS-0098, 4041207399653837312 |
|---|---:|---:|
| Angular Einstein radius (mas; formal) | 1.13755 ± 1.01016 | 1.56847 ± 0.20169 |
| Microlensing parallax (east, north) | (0.0, 0.0) with both errors also 0.0 | (+0.0576056, −0.0575909) |
| Fitted **source** parallax (mas) | −0.24160 ± 0.14499 | +0.16267 ± 0.03891 |
| Reduced χ², photometric Level 2 / astrometric Level 3 | 8.30 / 3.31 | 0.294 / 1.444 |

For 0898, the final angular-radius estimate is just 1.13 times its formal uncertainty. The zeros do not constitute a measurement of a vanishing true microlensing parallax. ESA notes that Level 3 uncertainties neglect uncertainty in the fixed Level 2 model. A mass from the angular Einstein radius divided by the microlensing parallax is therefore unavailable; neither the ordinary source parallax nor the fitted binary mass ratio can substitute. The [companion release](https://www.astrouw.edu.pl/~wyrzykow/GaiaDR4/) flags 0898 as having no measured mass, while publishing a median of 2.37 solar masses for control 0098. Exact-alias literature searches did not identify an independent published lens mass for 0898; this is not proof that no further measurements exist.

[Final ESA rows](inventory.jsonl#L9) · [Query receipt](inventory.jsonl#L10) · [ESA level definitions and uncertainty caveat](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu7var/sec_cu7var_ml/ssec_cu7var_ml_processing.html) · [ESA physical lens-mass validation](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu7var/sec_cu7var_ml/ssec_cu7var_ml_qa.html)
