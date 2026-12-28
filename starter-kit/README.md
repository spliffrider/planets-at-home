# TESS follow-up for Planets@Home

[Search Gaia directly](../gaia-benchmark/README.md) · [Research questions](../research/archive/README.md) · [Group contributions](../CONTRIBUTING.md)

This kit checks Gaia-selected targets against TESS. PH1 is one follow-up campaign in the group’s wider search for planets in Gaia data.

Pick a real star, predict when it should dim again and check the prediction against later TESS observations. The first volunteer batch, **PH1**, has [59 targets](planet_hunt/worklist.csv). A check that fails to repeat is worth reporting too.

## One real check

From the repository root with [uv](https://docs.astral.sh/uv/) installed, run

```sh
uv run --project starter-kit planet-hunt help-sensi
```

Or install once with Python 3.11 or later. These shell commands work on macOS and Linux. For Windows PowerShell, activate with `.venv\Scripts\Activate.ps1`.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install ./starter-kit
planet-hunt help-sensi
```

After installation, run the examples below as written. With uv, replace `planet-hunt` in each command with `uv run --project starter-kit planet-hunt`.

1. The command checks open and closed [GitHub issues](https://github.com/spliffrider/planets-at-home/issues?q=is%3Aissue%20%22TGLC%20check%22) for previously reported PH1 IDs. It chooses one other target, preferring nearby sectors and skipping existing result folders.
2. It downloads an early public [TESS–Gaia Light Curve](https://archive.stsci.edu/hlsp/tglc) from the MAST public bucket, searches it and writes `results/PH1-…/plan.json`.
3. Only then does it read the second sector and check the saved prediction. Open `review/review.md` and `review/comparison.png` inside the result folder. The JSON file records the evidence, including input hashes. No telescope, login, paid API or AI service is required.

### Share what happened

Run the preview command printed at the end of your check. For example, for TIC 316637671 use

```sh
planet-hunt share results/PH1-316637671
```

This prints the proposed title, summary and a prefilled issue link. Check the [issue list](https://github.com/spliffrider/planets-at-home/issues?q=is%3Aissue%20PH1-316637671) for your ID before posting. Keep the generated title exactly as printed. Open the link and submit if you want to contribute publicly. You can also use `--publish` with a signed-in GitHub CLI to create the issue directly. **Both routes publish under your GitHub identity.** Share just the generated summary. No FITS files, private notes or machine details are needed.

Issue titles help distribute work. Two volunteers can pick the same star at once. If someone else has already reported it, compare your result with theirs and avoid a duplicate issue. A report remains provisional until checked. The project does not automatically validate submissions.

To reproduce one check without querying GitHub, use `planet-hunt help-sensi --task PH1-316637671 --out rerun`. This still downloads public observations. Use a fresh destination after an interrupted run. Automatic selection stops on GitHub errors or an exhausted batch.

## Practice offline

After installation these exercises use generated data only. Try guessing which light curve has alternating depths before reading the reports.

```sh
planet-hunt demo
planet-hunt demo --case binary
planet-hunt demo --case noise
```

Open `results/demo-transit/review.md`. Output folders must be new. Specify `--out another-folder` to repeat an exercise.

## Recover a known planet

The [WASP-4 system](https://exoplanetarchive.ipac.caltech.edu/overview/wasp-4) is a useful control. Try to recover the period before looking it up. Here we use two 120-second [SPOC light curves](https://heasarc.gsfc.nasa.gov/docs/tess/data-products.html), a different reduction from the PH1 data.

```sh
planet-hunt fetch 402026209 28
planet-hunt search data/tic-402026209-s0028.fits --plan work/wasp4.json
planet-hunt fetch 402026209 29
planet-hunt check work/wasp4.json data/tic-402026209-s0029.fits --out results/wasp4
```

Both tutorial downloads have pinned file hashes. Our test gave a period near **1.3383 days** and positive depths in **15 of 15** covered windows in sector 29. Read the local review alongside the folded light curves. A folded plot stacks observations at the same point in each cycle. Look at individual events too, since a few bad measurements can distort the stack.

For your own control, choose a TIC identifier with two available SPOC sectors. `fetch` requires one matching file per sector. If there are multiple products, consult [MAST](https://archive.stsci.edu/missions-and-data/tess) and select the 120-second light curve manually. Keep these exploratory results local.

## What counts as a repeat?

- [Preparation](planet_hunt/curves.py) keeps valid, good-quality measurements and divides by a roughly one-day moving median, splitting at gaps longer than 0.2 days. PH1 uses calibrated aperture flux with both quality flags clear.
- [Search](planet_hunt/analysis.py) uses Astropy’s [Box Least Squares](https://docs.astropy.org/en/stable/timeseries/bls.html) to select one period between 0.8 days and the shorter of 8 days or a third of the usable span. Trial durations range from 1.2 to 4.2 hours. Even noise has a best period.
- **Check** keeps period, midpoint and duration fixed. It compares each predicted window with the surrounding brightness. A depth of 10 parts per thousand (ppt) means 1% dimming. BTJD is barycentric Julian date on the TDB time scale minus 2,457,000 days.
- Each sector needs at least three covered events, at least 75% positive depths and a median depth greater than three times the event standard deviation divided by the square root of the count. The later depth must be between half and twice the early depth and above the 95th percentile of at least five usable shifted-phase controls. These are screening rules without a calibrated false-alarm probability.
- A warning flags differing odd/even depths or a possible second eclipse. Check for nearby stars with the generated Gaia query where available. Crowding, stellar activity, instrument effects, gaps and timing drift can all change the result. A repeat cannot identify the host or measure companion mass. A miss cannot exclude a planet.

### Where PH1 came from

The project retained 108 stars beyond the first 550 ranked sources in a Gaia search. We screened for a unique probable DR3 match within 1.5 arcseconds, G ≤ 15.6, RUWE ≤ 1.55 and a multi-peak fraction ≤ 4% where reported. We excluded top-class EP objects, matches to the Gaia candidate, transit or eclipsing-binary tables and matches to prior lists checked by the project. Catalogue coverage is incomplete. We then checked the available TGLC products in sectors 1–55 and selected a close pair of sectors with consistent TIC and Gaia DR3 identifiers for each of 59 stars. The worklist records both Gaia releases separately. Read long IDs as text.

The batch is selected for follow-up. It cannot measure planet occurrence. The [research log](../research/README.md) records earlier searches, including unsuccessful ones.

## Development and credits

From `starter-kit/` in an environment with the package dependencies installed, run `python -B -m unittest discover -s tests`. The tests use synthetic or mocked inputs. See [contribution guidance](../CONTRIBUTING.md).

The new software in this directory is [MIT licensed](LICENSE). Please credit [NASA TESS](https://archive.stsci.edu/missions-and-data/tess), [TGLC](https://archive.stsci.edu/hlsp/tglc), MAST, [ESA Gaia and DPAC](https://www.cosmos.esa.int/web/gaia/credits) and the original catalogue authors when using their work. Survey products keep their own terms.
