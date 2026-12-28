# High EP 4 · four additional sky regions

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

28 December 2026 · [Combined follow-up](../ep-later-20261228/RESULTS.md)

The [earlier classification search](../gaia-ep-subthreshold-20261212/RESULTS.md) had data from six of twelve sky regions. We repeated the six failed requests with a longer timeout. [Request code](inventory.jsonl#L753) · [Spaced retries](inventory.jsonl#L695). Regions 03, 07, 10 and 11 returned 900, 900, 788 and 866 rows. Regions 00 and 08 remained unavailable. The first two successful regions reached the cap. No complete sky coverage or occurrence-rate inference.

[Ranking](inventory.jsonl#L534). Of 3,454 rows on 2,738 distinct sources, 361 overlapped the earlier parent sample and 159 had prior audit hits, with possible overlap. A total of 658 met the two-score and history cuts. We retained the top 550 by the original ranking. The other 108 were left untested. The [selection and timing rules](../gaia-ep-expansion-20261228/RESULTS.md) were the same for all three new groups. After recovery of the missing batches, 548 had DR3 counterparts, 531 passed the cuts, 325 had the predicted coverage, and 322 passed the Gaia checks. [Selection](inventory.jsonl#L696) · [Catalogue matches](inventory.jsonl#L436). Of 299 available after the local cross-check, this group covered the first 160 and the [next group](../gaia-ep-faces-rest-20261228/RESULTS.md) covered 139.

[TGLC](inventory.jsonl#L754) returned 431 curves and 86 missing products. [370 earlier predictions](inventory.jsonl#L533) from a sample with 152 usable training stars. [331 scored on 71 stars](inventory.jsonl#L467), 143 stars usable in both time blocks. Seven predictions passed on five stars. The single conflicting TIC pair for DR4 1968017683626483968 is documented in the [second search](../ep-second-pass-20261228/RESULTS.md). It did not pass.

- **TIC 65035911** passed at 2.74817 days and half that period. The refined 2.74789-day timing predicts ZTF and ASAS-SN dimming. A close red variable remains a concern.
- TIC 294290752 failed to reproduce the predicted 1.99191-day signal in later TESS images or ZTF.
- TIC 290287604, 188991645 and 99410494 showed deep or alternating variability. Held aperture depths reached 5.6%, 16.3% and 16.3% respectively. No promotion.

[Verification](../gaia-ep-expansion-20261228/inventory.jsonl#L738) · [Independent observations and unresolved alternatives](../ep-later-20261228/RESULTS.md).
