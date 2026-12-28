# The Planets@Home research record

[Search Gaia with the group](../gaia-benchmark/README.md) · [Investigate a source](../CONTRIBUTING.md) · [Compare five Gaia visits](measurements/gaia-pairs.md)

[Shortlist](archive/README.md) · [Diary](archive/DIARY.md) · [All runs](archive/RUNS.md) · [Target lists](archive/COVERAGE.md#search-by-target) · [Archive queries](archive/ARCHIVES.md) · [Dates and hashes](archive/PROVENANCE.md)

**7–28 December 2026** · 249 reports · 5,614 target-list rows · 279 file inventories

We started by checking a known planet, Gaia-4 b, then widened the search from the Heart Nebula field to other parts of the sky. We looked for repeated dimming and motion towards and away from us. Here is what survived the checks, what failed and where the evidence still runs out.

## Three ways to read the record

| Question | Follow the evidence |
| --- | --- |
| Could a second star imitate a planet? | [TIC 357497707](archive/runs/gaia-ep-reserve-20261212/RESULTS.md) showed dips every 3.007906 days. The [six remaining simulated tracks](archive/runs/tic357497707-six-20261226/RESULTS.md) predicted more image broadening than Gaia saw. A closer moving pair and [an inflated brown dwarf](archive/runs/tic357497707-host-age-20261226/RESULTS.md) remain possible. |
| Which star actually faded? | The [28 December follow-up](archive/runs/ep-later-20261228/RESULTS.md) compares five open leads with TIC 229377753, where velocities favour a stellar companion. Explore the [six measured profiles](measurements/README.md) and their underlying assumptions. |
| Can a star’s own activity look like orbital motion? | [HD 153950](archive/runs/hd153950-joint-20261212/RESULTS.md) has a known giant planet. The separate 3.8-day residual still needs [activity checks](archive/runs/hd153950-lande-20261212/RESULTS.md) and independent observations. |

**No new planet has been confirmed.** Later reports can revise earlier assessments. Check the [diary](archive/DIARY.md) and [coverage guide](archive/COVERAGE.md) before repeating a search. Some runs have only an inventory. A failed download tells us nothing about the star.

## Dates, credit and reproducibility

The [manifest](archive/provenance.csv) records the first and last saved Git dates for source documents and SHA-256 hashes for the public copies. [The date guide](archive/PROVENANCE.md) distinguishes those dates from the times we requested data and the dates of the observations. The [GitHub release](https://github.com/spliffrider/planets-at-home/releases/tag/v0.1.0) records public availability separately. These dates document the work. They cannot establish who first noticed a signal.

To cite this snapshot, use **Sensi (spliffrider), Planets@Home, v0.1.0**, link the specific report under the release tag and identify the target and data products. Cite prior detections and original surveys alongside it.

This public edition preserves the reports, target lists, negative and inconclusive results, query records, inventories and selected derived measurements. Inventories identify other inputs and intermediate files by name, size and digest. Private Git history, personal system details, credentials and third-party raw files are excluded. Historical commands describe earlier experiments. Use the [Gaia search](../gaia-benchmark/README.md) or [TESS follow-up kit](../starter-kit/README.md) to work on a source.

## Credits and reuse

The starter kit’s [MIT license](../starter-kit/LICENSE) covers that software. No separate blanket reuse license is granted here for research notes or third-party materials. Follow the terms and acknowledgement instructions for the data products you use.

- [ESA Gaia](https://www.cosmos.esa.int/gaia) and the [Gaia Data Processing and Analysis Consortium](https://www.cosmos.esa.int/web/gaia/dpac/consortium) for astrometry, photometry, velocities and catalogues.
- [NASA TESS and MAST](https://archive.stsci.edu/missions-and-data/tess), the TESS Input Catalog and [TESS–Gaia Light Curves](https://archive.stsci.edu/hlsp/tglc) for time series and source information.
- [Zwicky Transient Facility](https://www.ztf.caltech.edu/), [ASAS-SN](https://asas-sn.osu.edu/) and the [ESO Science Archive](https://archive.eso.org/) for ground observations, including HARPS spectroscopy.
- [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/), [ExoFOP](https://exofop.ipac.caltech.edu/tess/) and the original investigators identified in the reports for catalogue and prior-work checks.
