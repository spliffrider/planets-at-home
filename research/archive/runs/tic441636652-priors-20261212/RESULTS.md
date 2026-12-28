# TIC 441636652: published variability and transit cross-check

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **No earlier catalogue period at this star found here.** No period among the returned VizieR rows or the two Gaia DR4 classifier features lies within 1% of **1.98598, 3.97196 or 7.94392 d**. This is a targeted prior-record check, not a validation, a novelty claim or an exclusion of binaries.

## What changed

Checked the project COVERAGE/RUNS, targets, reports and inventory records by ID/alias, then newer live runs. Reused the [Gaia EP screen](../gaia-ep-subthreshold-20261212/RESULTS.md), [100″ Gaia field](../gaia-ep-subthreshold-20261212/inventory.jsonl#L409), its [VSX control](../gaia-ep-subthreshold-20261212/inventory.jsonl#L425), [stellar identity](../tic441636652-star-20261212/inventory.jsonl#L9), [earlier Gaia check](../gaia-ep-edge-gaia-20261212/RESULTS.md) and [TESS prior alerts](../tic441636652-tce-20261212/RESULTS.md). TIC 441636652 = Gaia DR4/DR3 1137605346288223104 = 2MASS J08162455+7712290. The question here is whether additional published samples, including nearby objects and Gaia's non-transit variability products, already identify this period or suggest a different variable. No repeated flux downloads, light-curve fits, NASA TOI/PS, VSX, SuperWASP or TCE searches. Gaia, ZTF and TESS reductions that use the same observations count as shared data, including TESS sectors 20, 26, 40, 47, 53, 60, 73 and 74.

## Position check

Eleven VizieR queries, centred at 124.10241794°, +77.20805533°, radius 100″, returned four rows. **All four are the same known neighbour**, TIC **441636657** = Gaia 1137605483727175296. No row closer than 69.279″. [Machine-readable results and periods](inventory.jsonl#L10) · code (`query_441636652_priors.py`).

| Published sample | Separation | Reported period (days) |
|---|---:|---:|
| [ZTF periodic variables](https://cdsarc.cds.unistra.fr/viz-bin/cat/J/ApJS/249/18) · [EW](inventory.jsonl#L36) | 69.42″ | 0.2759986 |
| [ASAS-SN V](https://cdsarc.cds.unistra.fr/viz-bin/cat/II/366) · [EW](inventory.jsonl#L7) | 69.73″ | 0.27600 |
| [ASAS-SN g](https://cdsarc.cds.unistra.fr/viz-bin/cat/J/MNRAS/519/5271) · [EW](inventory.jsonl#L5) | 69.279″ | 0.275995 |
| [ATLAS](https://cdsarc.cds.unistra.fr/viz-bin/cat/J/AJ/156/241) · [NSINE](inventory.jsonl#L9) | 69.29″ | 0.276002 (ls-Pday); 0.137997 (short Fourier) |

No entries in [WISE variables and suspects](inventory.jsonl#L34), [Panahi Gaia–TESS transits and background EBs](inventory.jsonl#L20), [Kunimoto TESS LEO-vetted candidates](inventory.jsonl#L24), [TESS FFI short-period variables](inventory.jsonl#L28), [TESS OBAF eclipsers](inventory.jsonl#L26), [LAMOST/TESS/VSX eclipsers](inventory.jsonl#L22) or [Gaia/TESS/ASAS-SN single-lined binary subset](inventory.jsonl#L3). These are selected lists with different magnitude, spectral-type and period cuts; none establishes a complete search for shallow events at T=14.44. The neighbour is a position check, not a sensitivity control.

## Gaia exact-ID check

No [DR3 vari_summary row](inventory.jsonl#L29). DR4 [summary flags](inventory.jsonl#L15) indicate classifier features and results, but no compact-companion, eclipsing-binary, flare, transit, rotation-modulation or short-timescale table entry ([ESA flag meanings](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu7var/sec_cu7var_intro/ssec_cu7var_dataproducts.html)). These are catalogue membership flags, not physical exclusions. Both [classifier rows](inventory.jsonl#L11) show used_in_training=false and no best-class name. The one-vs-rest scores include both EP=0.9426 and OTHER=0.7506; they are not mutually exclusive planet probabilities.

The [stored frequencies](inventory.jsonl#L17) imply 1.884007 d (hybrid) and 0.071463 d (least squares, reported log10 FAP 0.0). These [classifier features](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_variability/ssec_dm_vari_classifier_feature.html) do not recover the trial periods, but neither search is an independent transit test. The full 12-ID DR4 summary and full feature queries timed out twice. The narrow target-only queries succeeded; no DR4 variability completeness claim for neighbours. The original run preserved the request parameters, errors and responses. The comparison used the `audit` mode of `query_441636652_priors.py`.
