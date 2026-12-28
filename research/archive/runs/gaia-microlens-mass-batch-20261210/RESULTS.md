# Ten additional Gaia/KMTNet events with catalogue lens masses

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Two clear, independently repeated anomalies; neither demonstrates a planetary companion.** GaiaDR4-ULENS-0414 is the cleaner lead. Source ID 4068274700282526080, [OGLE-2018-BLG-0369](https://ogle.astrouw.edu.pl/ogle4/ews/2018/blg-0369.html), [KMT-2018-BLG-1428](https://kmtnet.kasi.re.kr/ulens/event/2018/view.php?event=KMT-2018-BLG-1428). A bright departure persists at four independent telescopes. GaiaDR4-ULENS-0953 (4049270668284486528, [OGLE-2019-BLG-0622](https://ogle.astrouw.edu.pl/ogle4/ews/2019/blg-0622.html), [KMT-2019-BLG-0609](https://kmtnet.kasi.re.kr/ulens/event/2019/view.php?event=KMT-2019-BLG-0609)) has strong, sign-changing features. Its KMT catalogue classifications disagree: EventFinder clear, AlertFinder not-ulens. No estimated companion mass, no claim of novelty or contacts.

## What reproduces away from the discovery telescope?

Select windows only from Chile's KMT time series. Use the other locations at those frozen epochs, with independent observatory blends/source scales and data-quality checks. For the two best events, allow smooth annual distortions in the long-timescale light curve, withhold the window, and repeat the contrast relative to the surrounding light. These are not absolute amplifications; the flexible smooth baseline is a stress test and not a measurement of annual parallax.

| Event | Window centre HJD−2450000 (±3.2 d each) | Australia | KMT Chile | South Africa | OGLE Chile | Nearest usable Gaia G to centre |
|---|---:|---:|---:|---:|---:|---:|
| 0414 | 8199.71 | +9.5% | +13.1% | +8.7% | +10.8% | 5.45 d |
| 0414 | 8209.01 | −3.4% | −7.5% | −4.8% | −8.0% | 3.85 d |
| 0953 | 8704.38 | +12.8% | +17.7% | +12.2% | insufficient | 14.29 d |
| 0953 | 8714.68 | −11.6% | −15.1% | −12.4% | insufficient | 3.99 d |
| 0953 | 8723.68 | +7.4% | +12.6% | +9.4% | +9.6% | 5.01 d |

Both OGLE histories before 300 days ahead of the event were tested for ordinary periodic variability (4–85 d). Neither event's best period from earlier off-event exposures predicts the last withheld off-event season better than a constant: RMS 0.0103 vs 0.0095 mag for 0414 (40 held-out samples), 0.0264 vs 0.0250 mag for 0953 (79). This does **not** exclude weak stellar variability, a second magnified source, an ordinary stellar binary lens, or finite-source/geometry effects. Gaia does not directly sample any of the listed windows. Ground contrasts and catalogue mass flags are not physical fits of the perturbation.

## Selection and limits

Read the prior [cross-match and harvested source hashes](../gaia-microlens-pilot-20261210/inventory.jsonl#L361). Confirm the Gaia RC3 companion index, KMT 2015–2019 listings, and NASA known-microlensing-planet snapshot against the saved SHA-256 values. Select all ten not previously screened that have exactly one ground event match within 1.6″, no planet hit in those comparisons, and `lens_mass_well_constrained=True` in the Warsaw catalogue. All ten Gaia photometry+manifest pairs, ten KMT indexes and 40 raw ground photometry tables were retrieved. Thirty-six tables passed the initial filtering (36,657 measurements before per-fit cuts). Use independent telescope point-lens fits; search ±60 d from the known event peak on a 0.1 d grid, half-widths 0.4, 0.8, 1.6, 3.2 d; require independent 0.08 d bins on both flanks and centre. Descriptive window ranks are not calibrated planet probabilities. 0280's +8.7% Australian feature at 8744.33 was +0.9%, +1.4%, and +0.03% elsewhere (initial fit); 0078 had strongly contradictory signs. Selected 0403 had no qualifying Chilean window. Passing or failing this scan is not a census of planets around these stars.

The Gaia companion single-lens median masses are 0.268 solar masses (16–84th percentile 0.157–0.381) for 0414, and 0.532 (0.288–0.785) for 0953. The flag is conditional on the catalogue model; any anomaly that invalidates that model could invalidate the mass as well. In exact-alias checks neither target was identified as an already published planet, but absence from search results is not proof of novelty. A misleading name collision is the published [OGLE-2018-BLG-1428 planet](https://academic.oup.com/mnras/article/503/2/2706/6149462): its KMT designation is **0423**, not 1428, and its coordinates and dates are different. Next: compare actual binary-source and binary-lens models, finite-source and physical parallax alternatives, excluding entire nights/sites. Only use a lens mass if the orbital geometry and catalogue assumptions withstand those tests.

[Direct published OGLE model test and measured magnitudes](OGLE-GEOMETRY.md): the discovery fit's impact parameter hits its bound for 0414, but the official OGLE point-lens model independently leaves +7.4%, +11.7% and +13.2% bright residuals in the three central OGLE exposures; the four-telescope local contrasts persist. This guards against mistaking the ordinary expected peak for a second object.

[True annual-parallax test](ANNUAL-PARALLAX.md): fitting the projected Earth orbit to the ground data with each strongest anomaly omitted improves both long light curves, but does not predict the central departures.

[Selected exact IDs, aliases and source masses](inventory.jsonl#L186) · [Initial window scores and field checksums](inventory.jsonl#L187) · [Flexible-model and off-season replay](inventory.jsonl#L190) · Selection and scan code (`screen_ulens_mass_batch.py`) · Stress-test code (`replay_ulens_mass_leaders.py`).
