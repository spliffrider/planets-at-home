# Can removing whole Gaia visits push eccentricity to the fitting limit?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Yes, occasionally.** For DR4 5434468784455885056 the plain 15° fit reaches e = 0.92 and a 433 µas photocentre semimajor axis. With exactly the same retained visit counts in five blocks and the same total number of transits, 13 of 256 random masks also hit the eccentricity ceiling. None produced an axis as large. The 15° cut is unusually influential; it does not establish glare, the true eccentricity or a larger mass.

**Reuse and new question.** Same [8 December astrometry](../doppler-signal-first-20261208/RESULTS.md), same brighter neighbour 5434468784453279616, same [strict selection and actual axis cuts](inventory.jsonl#L18) as the [current report](RESULTS.md). No new observations. Does reducing coverage alone cause comparable changes in full-fit orbital shape? This is not a new period search or a new withheld prediction test.

Keep all transits of a visit together. Of 54 visits (166 strict transits) in consecutive blocks of 11/11/11/11/10, the 10° mask keeps 5/9/7/9/8 (95 transits), and 15° keeps 4/9/7/9/6 (87). For each of 256 random block-wise permutations, use nested prefixes of these lengths. The resulting median transit counts are 115 and 108. A second ensemble accepts random masks only if the total transit count also matches exactly (256 per cut, not nested). Each set has 256 distinct masks. The two ensembles are sensitivity comparisons, not independent data.

| Cut and model | Actual e | Actual axis (µas) | Hit e limit: visits / exact | At least actual e: visits / exact | At least actual axis: visits / exact |
|---|---:|---:|---:|---:|---:|
| 10°, plain | 0.665 | 231.5 | 2 / 4 | 51 / 54 | 158 / 151 |
| 10°, scan terms | 0.920 | 415.5 | 5 / 15 | 5 / 15 | 2 / 7 |
| 15°, plain | 0.920 | 432.5 | 10 / 13 | 10 / 13 | 2 / 0 |
| 15°, scan terms | 0.899 | 362.1 | 17 / 25 | 24 / 27 | 27 / 26 |

Each count is out of 256; comparisons use unrounded values, tolerance 0.000001 for eccentricity. For the plain 15° exact-count controls the period's 5th–95th percentiles are 260.52–263.67 d, axis 212–346 µas. The timing is more stable here than the projected size. Random removals do not reproduce the scan directions, phase gaps or correlations of the angle cuts. These frequencies are not false-alarm probabilities.

Code (`check_etaant_random.py`) takes this run directory as destination, once without options ([visit counts](inventory.jsonl#L4)), once with `--exact` ([transit counts too](inventory.jsonl#L3)). Both files retain exact transit IDs by visit, selected visits, seed and input checksum. Refit the weighted sky coefficients and ordinary astrometric nuisance terms, with or without the original scan harmonics, at each nonlinear step. Use two starting eccentricities (0.50 and 0.90), local period 250–272 d, phase 0.31–0.55 and e 0–0.92. All six actual fits reproduce the earlier unrestricted solutions. No random fit hit the period bounds. Eight of 2,048 selected optimizations did not return a success flag; retained because both starts agreed in χ² to within 10⁻⁹. None hit the eccentricity limit or exceeded the actual axis. Ignoring those fits changes the 15° plain exact-count ceiling fraction only to 13/255.
