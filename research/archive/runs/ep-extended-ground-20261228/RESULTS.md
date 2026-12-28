# Five TESS signals checked against ground surveys and Gaia velocities

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

28 December 2026 · Archive analysis · No planet confirmed

**TIC 165891935 and TIC 229377753 merit follow-up.** The dips repeat in independently observed photometry. A transit-like depth alone cannot establish companion mass or rule out an unresolved eclipsing system. TIC 50993470 demonstrates why this matters. It passes a ground-survey test and has a stellar orbit.

## What was tested

The [TESS reanalysis](../ep-extended-20261228/RESULTS.md) supplied the initial predictions in [group 1](inventory.jsonl#L189) and [group 2](inventory.jsonl#L190). The fitted periods below use both early and late TESS measurements. Both versions use TESS alone. The ground fits leave period, centre and duration unchanged. They reuse the same ground exposures for the two predictions and for all splits. The errors describe individual template fits and exclude selection effects, unmodelled variability and timing uncertainty.

| TIC | Gaia DR4 | TESS period, days | ZTF g+r primary, mmag | ASAS-SN g primary, mmag | Assessment |
|---|---|---:|---:|---:|---|
| 165891935 | 716462602957144832 | 7.60600506 | [10.65 ± 2.40](inventory.jsonl#L12) | [21.20 ± 9.38](inventory.jsonl#L1) | Best resolved ground support |
| 229377753 | 3132127719776087424 | 10.14670035 | [11.13 ± 4.03](inventory.jsonl#L33) | [15.36 ± 2.77](inventory.jsonl#L21) | Strong ASAS-SN signal, weaker ZTF support |
| 23350311 | 5400854751187824896 | 3.57798788 | No rows | [7.35 ± 5.21](inventory.jsonl#L42) | Ground photometry inconclusive |
| 346638193 | 2943907748753971456 | 14.10583001 | Both requests timed out | [1.83 ± 5.69](inventory.jsonl#L98) | No strong ground support, Gaia orbit flag |
| 50993470 | 3060033670057057152 | 9.17255887 | [Too few transiting points](inventory.jsonl#L127) | [23.00 ± 3.69](inventory.jsonl#L116) | Spectroscopic binary |

### TIC 165891935

At the original 7.60580677-day prediction ZTF gave 10.15 ± 2.30 mmag on 31 points across 18 cycles. Of 1,447 quality points on 626 nights, 29 fall inside the refined model across 18 cycles. The half-phase fit gives −2.24 ± 2.90 mmag. Separate fits give 12.62 ± 4.36 in g and 9.27 ± 3.15 in r. Chronological halves give 10.05 ± 3.33 and 11.37 ± 3.47. Alternating cycles give 14.07 ± 4.08 and 7.97 ± 3.21. Seasonal offsets give 10.40 ± 2.42. [Dropping one cycle at a time](inventory.jsonl#L9) gives 9.41–11.98. None of eleven shifted phases exceeds 3.22 mmag.

The [Gaia DR3 field](inventory.jsonl#L8) has just one other source with G < 19.5 inside 45″. At 18.68″, [DR3 716462499877930240](inventory.jsonl#L141) gives −10.94 ± 15.75 mmag on 29 points from 1,417 quality observations. A deep eclipse there would be a poor explanation for the resolved target dips. Blends closer than the ground resolution remain possible.

The 1,734 ASAS-SN g points give a weak match across 16 cycles. The halves differ, the opposite phase reaches 17.66 ± 12.17 mmag, and 2 of 37 shifted windows give equally deep or deeper fits. Treat ASAS-SN as inconclusive. The [later-sector run](../ep-later-20261228/RESULTS.md) separately retrieved exactly the same ZTF file, SHA-256 9508f64a928e21aa92325d86242ad2eddba595f3cffb30d02ac9a143d469c727. Count it once.

### TIC 229377753

ASAS-SN has 7,934 usable g measurements. The original prediction gives 18.44 ± 3.29 mmag. With the refined TESS period, 123 measurements on 22 cycles give 15.36 ± 2.77 mmag. Half phase gives 0.46 ± 2.81. The early and late samples split at 1 January 2022 give 21.57 ± 4.97 and 12.85 ± 3.40. None of 37 shifted phases is as deep. The V band has only three sampled primary cycles.

ZTF has 889 quality points across 471 nights. The original 10.14656252-day prediction gives 10.99 ± 4.13 mmag, 12 points on nine cycles. The refined period gives 11.13 ± 4.03, 15 points on eleven cycles, opposite phase −2.07 ± 3.19. [Dropping one cycle](inventory.jsonl#L29) gives 9.66–14.34. The g and r fits give 13.75 ± 4.38 and 6.85 ± 5.51. The first chronological half has too few primary points for a separate fit. Neither the [8.25″ neighbour](inventory.jsonl#L95) nor the [13.04″ neighbour](inventory.jsonl#L92) shows a large eclipse. The [known 20.05469-day binary 59.24″ away](inventory.jsonl#L37) gives [−24.04 ± 22.14 mmag](inventory.jsonl#L145) at the target prediction. The larger ASAS-SN aperture makes assigning the host less secure.

### Three cautionary cases

The DR4 radial-velocity origin for TIC 346638193 and TIC 50993470 is `nss_two_body_orbit`. The [targeted DR4 period lookup](inventory.jsonl#L188) returned three HTTP 503 responses. The orbital period in DR4 remains unverified. In particular we cannot assume that the catalogue orbit explains the 14.11-day dips at TIC 346638193.

TIC 23350311 has a brighter star 14.87″ away in [Gaia DR3](inventory.jsonl#L48). The [neighbouring ASAS-SN extraction](inventory.jsonl#L136) gives 3.72 ± 2.67 mmag. These two light curves use overlapping images. ZTF returned just the column names. For TIC 346638193, the four comparison stars show no convincing positive primary dip. The target's own ZTF requests timed out.

TIC 50993470 has a [Gaia DR3 single-lined spectroscopic solution](inventory.jsonl#L152) at 9.17143 ± 0.00214 days, consistent with the TESS dips. Its 16 good visits give a velocity semiamplitude of 45.02 ± 1.66 km/s and eccentricity 0.184 ± 0.033. The [DR3 robust velocity range](inventory.jsonl#L194) is 95.22 km/s. This accounts for a strong ASAS-SN dip even with no clear opposite-phase dip. Drop this period from the planet shortlist.

## Coverage, caveats and reproduction

[Catalogue and ZTF queries](inventory.jsonl#L168) and [additional targets](inventory.jsonl#L169) used the saved selection and release-specific identifiers. Local prior lists returned no matches even with the TIC identifier. The exact TIC queries of NASA TOI and PSCompPars returned zero rows for each group. No matching period emerged from 90″ VSX and SuperWASP disposition cones. The SIMBAD cone queries timed out and the [alternate query](inventory.jsonl#L196) returned HTTP 404. These searches do not establish novelty. [DR3 velocity checks](inventory.jsonl#L191) used exact source IDs. Only TIC 50993470 has reported DR3 RV variability diagnostics among these five. [DR4 source records](inventory.jsonl#L161) returned all five after two 503 errors. The all-source RVs for TIC 165891935, 229377753 and 23350311 are 49.37 ± 4.69, −7.00 ± 1.50 and −2.15 ± 1.42 km/s, respectively. These are aggregate velocities and cannot measure the orbital amplitude. [Binary queries](inventory.jsonl#L150) include the failed full DR4 orbit requests.

[ZTF field procedure](inventory.jsonl#L167) tests positions with 1.5″ cones. The comparison set includes surveyed fields north of −33°, neighbours inside 35″ with G no more than 4.9 mag fainter in the G < 19.5 catalogue, plus the 59″ binary. This omits fainter or more distant red contaminants. [Retry details](inventory.jsonl#L192). The shared ZTF fitter (`check_troi_00976_ztf.py`) removes flagged observations, retains the lower-error g or r observation per exposure, converts exposure midpoints to BJD TDB, models per-object offsets and uses the larger of formal and night-cluster errors. [Cycle check](inventory.jsonl#L193). The [ASAS-SN retrieval](inventory.jsonl#L148) required unique archival identities. Four rate-limited downloads succeeded on [spaced retries](inventory.jsonl#L149). The existing ASAS-SN fitter (`check_tic441636652_otherphot.py`) uses quality mask 1559, camera, field and year offsets, seeing corrections and night-cluster errors. Shared exposures and offset checks cannot be counted as independent detections.

Offline analysis used NumPy and Astropy. Stage records in order · [ground](inventory.jsonl#L168) → [more](inventory.jsonl#L169) → [field](inventory.jsonl#L167) → [robust](inventory.jsonl#L193) → [radial](inventory.jsonl#L191) → [asas](inventory.jsonl#L148). The ground stage used `prepare test`, the additional retrieval used `prepare`, and field photometry and ASAS-SN used `test`. All archive responses and unsuccessful requests are retained. The field results include both predicted periods with input hashes. No telescope session, outreach or publication.
