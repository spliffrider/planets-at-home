# Historical spectra: two 2000 exposures, no second precise series for HIP 64443

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

10 December 2026. **HIP 64443 still has no second precise velocity series in the checked public holdings.** A wider archive pass recovered historical exposures for HD 176441 and HD 62857. Neither can measure a planetary orbit by itself.

Follow-up: the [old FEROS frame has now been identified](../hip64443-old-feros-20261210/RESULTS.md) as the brighter neighbour HIP 64444, not the candidate, using original target coordinates and spectral line comparisons.

## HIP 64443

- The [NOIRLab archive](https://astroarchive.noirlab.edu/) returns zero `chiron` and zero `echelle` files in the exact 60″ cone. The same CHIRON search returns 81 and 8 rows at two control positions. This is a result for the specified instrument searches, not a census of all ground observations. [Target](inventory.jsonl#L49) · [π Men control](inventory.jsonl#L71) · [other control](inventory.jsonl#L1).
- The [ESO raw archive](https://archive.eso.org/cms/eso-data/programmatic-access.html) returned zero precision-instrument records under the tested exact target aliases, and one 2002 FEROS record labelled **Hd114692** under the separate primary's aliases. The downloaded raw FITS header independently reports the same unqualified name and its recorded pointing is **120.25″ from HIP 64443** and **114.69″ from the brighter HIP 64444** at the DR4 position epoch. Proper motion over the epoch difference is insufficient to identify either as the pointing from those coordinates. Given the generic label and offset, do not assign it to either star, and do not count it as a new velocity. The [ESO historical release note](https://archive.eso.org/cms/eso-archive-news/raw-feros-data-from-2001-2003-available-from-the-eso-archive.html) explicitly cautions about converted metadata. [Exact candidate aliases](inventory.jsonl#L56) · [nearby name](inventory.jsonl#L65) · [download receipt](inventory.jsonl#L15).
- Narrower and wider [CfA Reticon](https://oirsa.cfa.harvard.edu/search/) results reproduce the previously measured 1993 candidate exposure and the separate wide star. The 12 Boo position control returns 51 spectra. No exact Reticon result for TIC 144820018 in this pass. The older Heidelberg FEROS mirror returned no rows for the candidates but also none for its named control, so it adds no coverage claim.

## HD 176441 and HD 62857

Recover the two public Reticon FITS from their archive associations. File integrity, exposure IDs, the target-name cross-match and J2000 coordinates agree. Both current archive DR4 associations are labelled secure. Header-internal legacy Gaia IDs are not identical or successfully bridged in the attempted Gaia DR3/EDR3 lookups; preserve them explicitly and do not use them alone for the identity claim.

| Target | Exposure start (UTC) | Archived velocity | Header cross-correlation formal error |
|---|---|---:|---:|
| HD 176441 / HIP 93252 | 2000-07-13 05:19:14 | +21.616 km/s | 0.762 km/s |
| HD 62857 / HIP 37971 | 2000-11-23 09:27:11 | +14.633 km/s | 0.383 km/s |

These are different stars and non-differential velocities, not a two-point time series. Each needs its own unknown instrument/template offset relative to SOPHIE or Gaia; neither provides a useful new constraint at the relevant 30 or 172 m/s semi-amplitude. Formal errors are the `CZXCERR` cross-correlation errors, not a calibrated precision claim (the separate `CZERR` values are ~15 km/s). [HD 176441 query](inventory.jsonl#L37) · [spectrum](inventory.jsonl#L34) · [HD 62857 query](inventory.jsonl#L48) · [spectrum](inventory.jsonl#L45) · [analysed headers and Gaia RVS tests](../hd176441-astrometry-20261210/inventory.jsonl#L80).

No confirmed new planet or outreach.
