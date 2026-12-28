# Data already checked

[Shortlist](README.md) · [Research diary](DIARY.md) · [All runs](RUNS.md) · [Archive requests](ARCHIVES.md)

Start with the exact Gaia source ID and release. A matching name can point to the wrong star. For example, HIP 64443 and HIP 64444 have similar orbital periods, and an exposure labelled NOI-106050 pointed about 12.6 arcminutes away. [HIP identification](runs/gaia-coralie-exact-20261210/RESULTS.md) · [HARPS pointing audit](runs/gaia-eumemic-doppler-20261211/RESULTS.md)

## Search by target

These lists cover selected large searches. Each link opens a searchable table. Other targets appear in the [full run log](RUNS.md) and individual reports. A target can occur in multiple tables and repeat as a control.

| Target list | What was checked | Coverage boundary |
|---|---|---|
| [HARPS](targets/HARPS.md) | 1,777 Gaia DR4 matches. The first orbit comparison covered 59 hosts. A separate [blind search](runs/harps-new-clocks-20261210/RESULTS.md) covered 93 stars. | The [wider search](runs/gaia-harps-wider-20261211/RESULTS.md) selected 534 targets plus six controls. Only 361 targets and five controls had usable tests. A [known-host search](runs/gaia-harps-additional-20261211/RESULTS.md) examined 32,135 records for 236 systems. |
| [CORALIE](targets/CORALIE.md) | Of 1,621 multi-epoch pointing groups, 1,342 passed the identity and position checks. | Six targets had detailed velocity tests in the [initial comparison](runs/gaia-coralie-exact-20261210/RESULTS.md). Follow-up studies use different cuts and overlapping spectra. |
| [CARMENES, California Legacy and velocity standards](targets/VELOCITIES.md) | [CARMENES](runs/carmenes-reverse-gaia-20261210/RESULTS.md) yielded 285 matches and nine testable fixed Gaia orbits. [California Legacy](runs/cls-blind-gaia-20261210/RESULTS.md) yielded 522 matches and 239 search results. | The [completed standards comparison](runs/gaia-standards-complete-20261210/RESULTS.md) includes 84 orbit fits on 50 stars. It supersedes the earlier 17-star pass. |
| [TESS and Gaia variability](targets/TESS.md) | Training and test sectors for the pilot, refined, expanded and longer-baseline screens. The [expanded sample](runs/gaia-ep-extended-20261210/RESULTS.md) included 750 light curves on 200 targets. | 191 had at least two usable sectors. The [longer replay](runs/gaia-ep-longbaseline-20261211/RESULTS.md) reused 185 sources and one prior lead. Individual follow-ups may add data. |
| [Gaia, KMTNet and OGLE microlensing](targets/MICROLENSING.md) | The [pilot](runs/gaia-microlens-pilot-20261210/RESULTS.md) compared 1,360 Gaia source IDs with 12,344 KMTNet records from 2015–2019. | Of 282 overlaps, 279 entered the screens. Two were outside the separation cut and one had ambiguous matches. The index includes one additional stellar control. [Final selection](runs/gaia-microlens-complete-20261211/RESULTS.md) |

## High exoplanet scores outside the winning Gaia class

The [TESS index](targets/TESS.md) covers the five groups. These stars have high Gaia exoplanet scores without an EP win. The first two groups covered 387 stars from the first six successful sky regions. Group 3 used the 196 lower-ranked entries in that original selection. Groups 4 and 5 came from four more regions. Regions 00 and 08 remain unavailable, four regions reached their query caps and 108 ranked entries in the new fields remain untested. A repeat is a signal that passed the last-sector checks before resolving neighbours and prior listings.

| Group | Targets requested | Light curves received | Usable early and last sectors | Predictions scored | Repeats |
|---|---:|---:|---:|---:|---:|
| [High EP 1](runs/gaia-ep-subthreshold-20261212/RESULTS.md) | 160 | 568 | 142 | 204 on 57 stars | 2 stars |
| [High EP 2](runs/gaia-ep-reserve-20261212/RESULTS.md) | 227 | 741 | 203 | 401 on 94 stars | 3 stars |
| [High EP 3](runs/gaia-ep-expansion-20261228/RESULTS.md) | 151 | 511 | 139 | 219 on 60 stars | 1 star |
| [High EP 4](runs/gaia-ep-faces-20261228/RESULTS.md) | 160 | 431 | 143 | 331 on 71 stars | 5 stars |
| [High EP 5](runs/gaia-ep-faces-rest-20261228/RESULTS.md) | 139 | 365 | 125 | 252 on 63 stars | 1 star |

The archive lacked 10 requested products in the first group and 17 in the second. The two TESS reductions use the same pixels. A [recovery test](runs/gaia-ep-edge-calibration-20261212/RESULTS.md) found the injected period and passed the last-sector test in 17 of 29 usable examples. A failed search leaves room for missed signals.

On 28 December we verified the 1,307 new light curves, recording 167 missing products and one sector filename collision. The two chronological searches on [345](runs/ep-extended-20261228/RESULTS.md) and [407](runs/ep-second-pass-20261228/RESULTS.md) stars use observations already counted above. They split the last sector in half. Do not count those as 752 additional stars. Consult the [resolved ground tests](runs/ep-extended-ground-20261228/RESULTS.md) and [images, sizes and velocities](runs/ep-later-20261228/RESULTS.md) before following any candidate. The same ZTF file for TIC 165891935 is present in both follow-ups.

## Other batches and exclusions

| Dataset | Result and reason to revisit |
|---|---|
| 28 December velocity search | [HARPS and California Legacy](runs/rv-followups-20261228/RESULTS.md) compared 116 cross-identifications, with 84 stars in the primary screen and 13 more after a quality check. All three primary passes match known planets. No new promotion. |
| TIC 357497707, six trajectories and age, 26 December | [Six-path comparison](runs/tic357497707-six-20261226/RESULTS.md) adds DR4 records for 48 comparison stars and uses the previously omitted AF1 windows. The [mean XP comparison](runs/tic357497707-six-xp-20261226/RESULTS.md) added DR3 and DR4 mean spectra of the same star after two failed requests. The [rotation](runs/tic357497707-rotation-20261226/RESULTS.md) and [age](runs/tic357497707-host-age-20261226/RESULTS.md) tests reuse the existing six TESS sectors. Imaging sensitive to the predicted 13–16 mas separations in June 2027 could test the closer examples. |
| TIC 357497707, LAMOST spectra, 26 December | [Youth](runs/tic357497707-youth-20261226/RESULTS.md) and [line profiles](runs/tic357497707-double-lines-20261226/RESULTS.md) use archived spectra from the same two 2020 visits as the catalogue velocities. The inventories count 31 retrieval attempts, including two initial failures, two successful target downloads (820316043 and 826208222) and 27 comparison spectra. Reuse these files. The June coadd and its three exposures count as one visit. Seek precise spectra at [other orbital phases](runs/tic357497707-bd-velocity-20261226/RESULTS.md) to check for motion and a second set of lines. |
| TIC 357497707, 26 December follow-up | [Gaia detector controls](runs/tic357497707-af-controls-20261226/RESULTS.md) added DR4 epoch images and fluxes for 24 field stars, retaining 23. The batch flux query timed out, then individual requests succeeded. Reuse these comparisons, all 35 original paths, the same ZTF and six TESS sectors, 62 Gaia RVS crossings and two LAMOST nights. [Radius fits](runs/tic357497707-bd-phot-20261226/RESULTS.md) use the cached BHAC15 grid and the new Sonora Bobcat evolution archive. Revisit with new velocities, resolved imaging or independently calibrated transit depths. |
| TIC 357497707, 26 December | [Velocity calibration and tides](runs/tic357497707-plate-rv-20261226/RESULTS.md) used 98 LAMOST LRS and 162 MRS comparison stars with Gaia DR3 and DR4 matches. No new target spectra. Reuse 820316043 and 826208222 as two nights. Both first retry XML files contain service errors despite HTTP 200. The second retries succeeded. The [joint motion study](runs/tic357497707-motion-20261226/RESULTS.md) completed the December 12 field test with the existing Gaia annulus, three eclipses and 714 image windows. |
| TIC 357497707 public archives, 23 December | [Metadata searches](runs/tic357497707-public-rv-20261223/RESULTS.md#public-archive-coverage) found no matching spectra in Keck HIRES or KPF, NEID L2, ESO ObsCore, CFHT, HERMES or PolarBase SSA. Neither cached NOT/FIES list had a pointing within 60″. Those lists cover only parts of 2006–2024. The NASA planet and TOI tables and public ExoFOP records yielded no planet listing. Retry SOPHIE, SIMBAD and the ESO raw archive when accessible. |
| Additional Kepler transits | The [short-period search](runs/gaia-kepler-extra-20261212/RESULTS.md) covered 0.6–30 days. The [longer search](runs/gaia-kepler-long-20261212/RESULTS.md) extended coverage to 180 days using the same 313 files for 19 stars. The short-period repeat tracked Kepler-2 b. The Kepler-125 feature depended on the reduction and transit duration. |
| Velocity predictions between surveys | [NEID to California Legacy](runs/gaia-neid-cls-transfer-20261212/RESULTS.md) tested 25 stars plus a known control using existing data. [HADES to CARMENES](runs/gaia-hades-carm-transfer-20261212/RESULTS.md) matched 20 stars and tested nine primary predictions. The [HD 127334 audit](runs/hd127334-independent-20261212/RESULTS.md) found no extra nights in DACE. The HARPS-N archive timed out. |
| Gaia candidate transits, TESS, ZTF and Kepler | [84 additional TESS targets](runs/troi-tess-expanded-20261208-oRtkTD/RESULTS.md), [81 resolved ZTF checks](runs/troi-ztf-enlarged-20261208-_bjpp9p3/RESULTS.md) and [21 Kepler matches](runs/troi-kepler-overlap-20261208-kohd7nvs/RESULTS.md). Gaia-TROI-00976 has a repeated dip. Gaia-ASOI-00976 is a different object. |
| Eumemic candidate list | [740 transit predictions on 725 TICs](runs/gaia-eumemic-doppler-20261211/RESULTS.md) compared with nine spectroscopy inventories. Five stars matched HARPS or ESPRESSO. Offset CHIRON matches need identity checks. |
| CHEOPS | [5,641 distinct public visits](runs/gaia-cheops-overlap-20261211/RESULTS.md). A nearby star accounted for the apparent TOI-815 match. Revisit when the archive adds relevant pointings. |
| FEROS, NIRPS and three published Doppler surveys | [FEROS phase tests](runs/feros-phase-batch-20261210/RESULTS.md), [118 NIRPS spectra](runs/gaia-nirps-20261210/RESULTS.md) and [57 orbit rows across 36 hosts](runs/gaia-survey-holdouts-20261210/RESULTS.md). Check the reports for activity, aliases and which orbital phases were sampled. |

## Remaining gaps

- **TIC 357497707.** TESS sectors 24, 25, 51 and 52 supplied the predictions for 78 and 79. The [23 December mass test](runs/tic357497707-public-rv-20261223/RESULTS.md) reused all 26 TESS events and the same 62 Gaia spectra as earlier tests. Count each observation once. The two LAMOST nights used different resolutions. Seek precise velocities from one instrument near both predicted velocity extrema and check line profiles for contamination. [Spectra](runs/tic357497707-lines-20261212/RESULTS.md) · [LAMOST](runs/gaia-ep-reserve-external-20261212/RESULTS.md) · [Position constraints](runs/tic357497707-astrometry-20261212/RESULTS.md)
- **TIC 441636652.** TESS sectors 20, 26, 40 and 47 supplied the predictions for 53, 73 and 74. Sectors 119 and 125 are only projected visits. The 57 Gaia spectra are shared across reductions. Neither the timing nor the infrared pixels settled whether another pair of stars eclipses. [Future coverage](runs/tic441636652-newtess-20261212/RESULTS.md) · [Spectra](runs/tic441636652-motion-20261212/RESULTS.md) · [Timing](runs/tic441636652-timing-20261212/RESULTS.md) · [Infrared](runs/tic441636652-irpixels-20261212/RESULTS.md)
- **TIC 144820018 spectroscopy.** The [raw FLAMES search](runs/tic144820018-rawflames-20261212/RESULTS.md) found no usable pointing. The FEROS exposure in the wider search belonged to another star.
- **HD 153950.** The 109 optical nights include 62 earlier HARPS, 26 ESPRESSO and 21 newer HARPS nights. Most of the 15 NIRPS spectra overlap HARPS observations. A later season beyond the 180–365 day stellar variability timescale tested would help distinguish the signal from activity. [Timing and independent checks](runs/hd153950-joint-20261212/RESULTS.md)
- **TIC 144820018.** Six TESS sectors (8, 9, 35, 36, 62 and 63) and two Gaia events establish the timing. The 12 usable Gaia spectra miss phases 0.44–0.48 and 0.89–0.93, where the six specific stellar models tested predict very different velocities from a circular planet. [Phase comparison](runs/tic144820018-tidal-20261211/RESULTS.md) · [Spectra](runs/tic144820018-full-rvs-20261211/RESULTS.md)
- **TIC 144820018 archive gaps.** SPHEREx covered five predicted cycles but lacked the necessary precision. None of 648 original Spitzer pointings or 88 AAOmega science files measured the target. A footprint overlap alone cannot establish coverage. [SPHEREx](runs/tic144820018-archives-ir-20261210/RESULTS.md) · [Spitzer and AAT](runs/tic144820018-spitzer-20261211/RESULTS.md)
- **TIC 297211249.** The pipeline and direct spectrum fits reuse the same 12 HARPS exposures. A second observing season with simultaneous brightness measurements would test the velocity pattern against changing starspots. [Overlap](runs/noi106050-direct-20261211/RESULTS.md) · [Activity](runs/noi106050-rotation-20261211/RESULTS.md)
- **TIC 262957667.** Six FEROS spectra were listed for release on 18 and 20 March, 11 and 13 September, and 29 and 30 October 2027 UTC. Check the actual fibre positions when available. [Release records](runs/gaia-archive-decisive-20261209/RESULTS.md)
- **LP 768-113.** SPIRou data listed for 28 February 2027 cover nearly identical predicted velocities. The 11 dates listed for release on 29 February 2028 span more of the orbit. Verify availability and calibration before combining them. [Release and phase checks](runs/gaia-independent-nss-20261209/RESULTS.md)

## Reading the evidence

The reports describe each analysis as it stood at the time. External citations point to the original sources. An inventory link opens the row for the named file in `inventory.jsonl`. Script names and historical replay details document the methods used. The archive contains reports and file records. The original software environment, raw frames and spectra are outside its scope. See [dates and hashes](PROVENANCE.md) for a guide to the release.

Each inventory line gives a relative filename, size in bytes and SHA-256 digest of the original local file. For a report, the digest covers the original before navigation and evidence links were added. Two identical digests identify identical bytes. Different reductions can still share exposures, so compare observation IDs and dates as well.

The [archive table](ARCHIVES.md) counts recognized retrieval records, including retries. Inventories extract the archive host, UTC time, HTTP status, outcome and row count when available from top-level JSON records up to 2 MB. Some downloads use other formats or contain multiple nested requests. The totals therefore describe recorded requests, with no inference about the number of unique observations. A failed query leaves coverage unresolved. A successful empty result applies only to its selection and release.

To find a star, archive table or failed retrieval, run these searches from the `research/archive` directory of a Git checkout.

```sh
git grep -n -F '5329091830578000512' -- targets runs
git grep -n -F 'gaiadr4.nss_two_body_orbit' -- 'runs/*/inventory.jsonl'
git grep -n -F '"outcome": "error"' -- 'runs/*/inventory.jsonl'
```
