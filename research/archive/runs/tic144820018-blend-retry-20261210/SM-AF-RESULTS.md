# TIC 144820018: a tentative Gaia Sky Mapper feature does not transfer

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **A weak feature around 0.20″ in Gaia’s Sky Mapper windows does not reproduce in the separate astrometric CCDs.** The instrument-to-instrument test weakens this specific blended-eclipse explanation. It neither places the eclipse uniquely on the target nor confirms a planet. No outreach.

## Search in the archival two-dimensional images

Use the [Gaia DR4 epoch_image tables](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_image.html), verifying the downloaded bytes against the exact-source receipt. Sky Mapper retains three samples across scan, each **707 mas**, with **236 mas** along-scan sampling; it is not a 0.1″ direct photograph. Fit a separate single image profile to **69 windows in 52 visit groups**, excluding the two known in-eclipse windows. Project out fitted flux, shape, centre and background terms; also cross-fit telescope/centering-linked detector residuals on alternate visit groups. Scan 10 separations from 100 to 700 mas and 24 position angles, including changes in orientation between visits. Compare a model that uses the positions of all three columns with a simpler model that keeps the column proportions fixed. Injections add a shifted copy of the modeled target response, not an arbitrary spectral-type or colour-dependent companion.

- The nominal two-axis fit peaks at **200 mas, PA 195° east of north**, with a secondary-to-primary profile ratio equivalent to **2.34%** under the same-response model. About **1.9%** of whole-visit sign replays produce an equally large grid maximum. The later visits or one alternating group pick the same grid vector and improve predictions in withheld visits, but the early-only grid picks a different position and predicts the later data worse than no companion. Sign replays preserve pixel correlations inside a visit but not all coherent detector effects; their tail fraction is not a calibrated probability of a companion.
- The fit not using across-scan shifts peaks at **100 mas, PA 225°**, with an implausibly larger fitted ratio (~15%), while other folds favour still other directions. The fit is not robust enough to treat any such peak as a star.
- At 300 mas, refitting raw windows with an injected **1.5%-of-primary** profile at PA 45° or 135° recovers the injection in all 1,200 conditional replays at each tested direction in both fit modes. At 250 mas and PA 45°, recovery is **98%** with both axes but **80%** without across-scan shifts. At 150 mas, even **3%** at PA 45° registers in only **29%** or **22%**, respectively. These are sensitivity measures at specified angles and model assumptions, not an all-angle contrast curve. [Sky Mapper grid, holdouts and full refits](inventory.jsonl#L41).

## Transfer the proposed position to a different detector

Freeze both Sky Mapper locations before testing them on Gaia’s astrometric-field (AF) CCDs. Their native along-scan samples are about 59 mas. Remove the two known eclipse transits, leaving **676 windows in 54 visit groups**, and fit detector-coordinate nuisance terms. An individual window contributes only where the projected offset falls within the useful sampled region. The detectors share mission geometry and often visit times, but not pixels. Conditional intervals group uncertainty by visit. Compare a known *pixel feature*, not a confirmed physical companion, at the preselected location on HATS755-013.

| Target and fixed vector | Signed AF secondary-to-primary profile ratio | Conditional 95% interval |
| --- | ---: | ---: |
| TIC 144820018, 200 mas / 195° | +0.184% | −0.063% to +0.431% |
| TIC 144820018, 100 mas / 225° | −0.234% | −1.054% to +0.594% |
| HATS755-013 comparison, 220 mas / 267° | +3.762% | +3.452% to +4.072% |

Neither Gaia telescope separately recovers the TIC 144820018 candidate feature. For 165 of the qualifying 200 mas windows (every third window before the sensitivity cut), adding a **1.5%** same-profile companion to the measured charge and refitting the primary recovers a median **99.9%** of the added linear response, with a central 80% response range **98.2–100.3%**. The shallowest possible eclipse of a source fainter than the measured total loss cannot cause that loss even at complete occultation. Under the assumed similar profiles and passbands, the putative AF companion at this exact location would be too faint to account for the **1.0–1.4%** Gaia dimming. The interval is on *profile amplitude*, not a calibrated integrated photometric contrast for an arbitrary spectrum. [AF transfer, telescope splits and injections](inventory.jsonl#L43).

**Decision:** do not add a detected companion to the record. The previously reported Sky Mapper signal at a fixed location is not an explanation for the 3.91-day dip. A companion only tens of milliarcseconds away, a different unresolved light distribution, or a low-mass star eclipsing the target itself is still possible. Keep TIC 144820018 as a candidate; no usable mass has been measured. Reproduce in new outputs with Sky Mapper code (`check_144820018_sm_companions.py`) and AF transfer code (`check_144820018_sm_af_transfer.py`).
