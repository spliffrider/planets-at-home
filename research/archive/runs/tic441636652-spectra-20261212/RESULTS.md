# TIC 441636652: are Gaia transit spectra published without individual velocities?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Yes.** ESA supplied 57 individual Gaia DR4 transit spectra for **1137605346288223104**, matching all 57 earlier RVS transit IDs. The spectra are very noisy. A joint spectral test of large velocity shifts is feasible. This audit fits no target velocities, gives no measured mass constraint, and is not an independent confirmation.

## Reuse and scope

12 December 2026 CET. Checked the project log, targets, reports, inventories and newer live runs for the exact ID and aliases. The [stellar audit](../tic441636652-star-20261212/RESULTS.md) links TIC 441636652 to Gaia DR2/3/4 1137605346288223104, 2MASS J08162455+7712290, UCAC4 837-009670, APASS 60872485 and WISEA J081624.58+771229.1. It already retrieved [Gaia DR4 epoch parameters](../tic441636652-star-20261212/inventory.jsonl#L10): no individual RVs calculated (reason 2048). The [combined RV](../tic441636652-star-20261212/inventory.jsonl#L25) uses the **same observations** as these spectra. Of 62 total source transits, this test covers the 57 supplied; no assumptions about the others.

**New question:** is barycentric spectral flux available independently of whether per-transit velocities were computed, and is there enough orbital coverage for a group comparison? The [earlier transit search](../gaia-ep-subthreshold-20261212/RESULTS.md) used TESS sectors 20/26/40, held-out 47, and later 53/60/73/74. Use the subsequent [TESS-only psf_host ephemeris](../gaia-ep-subthreshold-20261212/inventory.jsonl#L714), not the shorter initial timing model; do not refit the period using Gaia or ZTF. Gaia G and RVS can share spacecraft visits but are separate instruments.

## Source and quality checks

[ESA product description](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_spectroscopy/ssec_dm_rvs_epoch_spectrum.html) · [DataLink receipt](inventory.jsonl#L4) · [single-source ZIP](inventory.jsonl#L3) · [audit, exact IDs, timing and hashes](inventory.jsonl#L2) · script (`query_tic441636652_spectra.py`). One local DNS failure, then HTTP 200 on the same Gaia DR4 EPOCH_SPECTRUM_RVS request (440,585 bytes). No shards. The script's default mode verifies the cached response and reproduces the audit offline; --fetch skips an already successful response.

- Gaia barycentric grid, 961 bins, λ = 846.0 + 0.025 i nm for i = 0…960. **Do not reapply a barycentric correction.** 54,679/54,777 pixels have finite flux and finite positive errors (943–961 per spectrum).
- All contamination flags false. Eight spectra have at least one deblended CCD. The 3/2/1 CCD counts are 50/5/2. All normalisation codes are 3 (constant median scaling); median flux 1. Per-spectrum median pixel errors range 0.88–3.35, median 1.30. Negative fluxes need not be outliers.
- Match on exact transit IDs. For five spectra with fewer than three CCDs, the epoch parameter time differs by about 2.43 or 4.86 seconds. Use each **spectrum's** obs_time_rv + 2455197.5 as BJD TCB, converted to BJD TDB. Coverage BTJD −97.94 through ~1842.14. Group transits separated by >0.8 d into different visits.
- Phase φ from 3.97196271484 d, BJD TDB 2459639.86295745. The alternative aperture model changes these phases by at most 0.00244 cycles. Define x = −sin(2πφ), the velocity factor for a circular orbit of the eclipsed primary. No spectra at φ = 0.20–0.30.

| Selection | Spectra / visits | Blue x < −0.8 | Red x > 0.8 |
|---|---:|---:|---:|
| All | 57 / 45 | 5 / 4 | 14 / 11 |
| No deblended CCDs | 49 / 38 | 4 / 3 | 13 / 10 |
| As above, 3 CCDs | 47 / 37 | 4 / 3 | 12 / 10 |

With each spectrum weighted by inverse squared median error, the clean blue and red groups average x = −0.861 and +0.944. Nominal continuum S/N per combined bin is only 1.70 and 2.89, respectively (all 57: 5.91).

## Information forecast, not an RV fit

Reuse the [6000 K, log g 4.5, solar PHOENIX template](../tic144820018-full-rvs-20261211/RESULTS.md) and [wavelength grid](../hip64443-coralie-lines-20261210/inventory.jsonl#L94) with hashes checked; no other star's observations. Gaussian-broaden the model in log wavelength. Evaluate the velocity derivative at the prior combined −30.897 km/s, projecting out level, slope and line scale per spectrum. Sum squared derivatives divided by the squared median error to obtain weights w. With systemic velocity free, the local precision scale around K=0 is [Σw(x−weighted mean x)²]^(−1/2).

| Assumed Gaussian σ (km/s) | Ideal σK, all | No deblend | No deblend, quadratures only |
|---|---:|---:|---:|
| 11 | 3.98 | 4.27 | 6.01 |
| 15 | 5.20 | 5.58 | 7.84 |
| 20 | 6.47 | 6.94 | 9.76 |

All entries in km/s. This forecast assumes a matched single-star spectrum, no dilution and independent errors. Interpolation, visit correlations, normalization, spectral mismatch or a second light source may invalidate these assumptions. The three calcium regions (±0.58 nm each) carry ~51–72% of projected derivative power. The best single visit contributes ~9% overall, but visit 30 (BTJD 1278.73–1278.80) carries 26% in the clean quadrature-only comparison.

**Recommended test:** fit all spectra jointly at their individual phases; check against whole-visit deletions, unde-blended subsets, separate wavelength regions, and injected stellar shifts. A weak fit alone cannot rule out a stellar companion or establish a planetary mass. No outreach.
