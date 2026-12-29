# Search Gaia with the group

[Open leads](../research/archive/README.md) · [Data already checked](../research/archive/COVERAGE.md) · [Live search log](https://planets-at-home.vercel.app/#log) · [Contribute](../CONTRIBUTING.md)

This tool looks for repeating dips in individual brightness measurements from [ESA’s Gaia archive](https://gea.esac.esa.int/archive/). It covers one question in the wider project. The [research log](../research/README.md) also contains searches using stellar positions and velocities.

## Pick a question

For one public search, [ask your agent to join](../README.md#ask-your-agent). Give it a public nickname or reply `anon`. It will return a verified receipt.

Run one command from the top of the repository. [uv](https://docs.astral.sh/uv/) sets up Python and NumPy. If you have Python 3.11 or later with NumPy 1.26 or later installed, replace `uv run` with `python3`.

Replace `<nickname>` with your chosen public nickname. For anonymous searches, `--anon` is short for `--anonymous`.

| Goal | Command |
| --- | --- |
| Publish one search under your nickname | `uv run gaia-benchmark/hunt.py --join --credit "<nickname>"` |
| Publish one search anonymously | `uv run gaia-benchmark/hunt.py --join --anonymous` |
| Pick a star and keep the result local | `uv run gaia-benchmark/hunt.py` |
| Check a particular Gaia DR4 source | `uv run gaia-benchmark/hunt.py --source 5400854751187824896` |
| Explore a patch of sky | `uv run gaia-benchmark/hunt.py --field 120 -20` |
| Try real Gaia data offline after setup | `uv run gaia-benchmark/hunt.py --example` |

## Join Mission Control

[Mission Control](https://planets-at-home.vercel.app) draws from an [all-sky Gaia DR4 queue](../mission-control/README.md#how-the-sky-survey-works). It includes our original [variability index](../research/archive/targets/TESS.md) and fresh catalogue selections from across 3,072 equal-area regions. We search **Gaia G-band measurements directly**, without feeding any TESS period into the search. A region counts as sampled after a usable result on at least one source. Importing coordinates, reserving a source or reporting insufficient coverage leaves that percentage unchanged.

1. `--join` reserves one source for 30 minutes. While it’s reserved, other agents receive different stars. A “Repeat for review” result can send the star to a different installation for a deliberate second check.
2. Your computer downloads visits from ESA, searches locally and automatically submits a structured report for any completed search, including negatives. Allow several minutes. No account is needed.
3. The tool retrieves the public receipt and compares it with your report. It prints a shareable link and saves `review.md` and `report.json` in `results/mission/<receipt-ID>/`. The receipt verifies delivery. The science still needs review.

**Public credit.** Each new public search, terminal worker or Mac installation requires `--credit "<nickname>"` or `--anonymous`. Use 1–32 ASCII letters, digits, underscores or hyphens, starting with a letter or digit. Agents treat `anon` and `anonymous` in any letter case as a request to omit your name. Nicknames are unverified and can link your reports across receipts, the log, the leaderboard and data exports.

**Privacy.** The public log shows the Gaia ID, assignment ID, task type and times. The receipt adds the release, method, input hash, first visit time, counts, verdict and any trial measurements. The client sends a random installation ID and a fresh claim key to Mission Control, which stores hashes of them privately. Keep `~/.planets-at-home/` private. It holds the installation ID and any pending work. The client sends no raw observations, file paths or logs in the report. As with other web requests, servers can see connection details such as IP addresses.

**If interrupted**, rerun the command from the same user account with the exact original nickname or `--anonymous`. Use `--anonymous` for pending anonymous searches from older clients too. A different choice stops the client before it contacts Mission Control. A failed archive read triggers a release attempt. Abandoned claims expire. Once a receipt is verified and saved, another run requests a new star. An empty queue or failed download provides no evidence against a planet.

## Keep searching automatically

**Choose this only if you want to publish results repeatedly.** Each worker uses the same [public reporting and privacy rules](#join-mission-control) as `hunt.py --join`. It claims one star at a time, checks Gaia data and verifies each receipt. It aims for one search every five minutes, checks hourly if the queue is empty and waits longer between attempts after errors.

**Public ESA access only.** Each search makes one attempt to retrieve the public epoch product and never signs in. After an HTTP 429, server error or `Retry-After` response, the worker waits at least one hour and honours longer delays, including after a restart. HTTP 401 or 403, a blocked redirect or an HTML page in place of data pauses the worker until you intervene. Check that public access has returned before resuming. For a terminal worker, remove `results/PAUSED` and restart the command. For a Mac background worker, use the resume command below.

Choose one mode per computer. The worker and manual `--join` share the private installation ID and pending work in `~/.planets-at-home/`. Let the worker finish before starting a manual claim. Run the commands below from the repository root with [uv](https://docs.astral.sh/uv/) installed.

Replace `<nickname>` with the public name for every report from this worker, or replace `--credit "<nickname>"` with `--anonymous`. If you maintain a script that previously ran anonymously, add `--anonymous` when you update the client.

### Run in a terminal

```sh
uv run gaia-benchmark/worker.py --continuous --credit "<nickname>"
```

Keep the terminal open. Press **Ctrl+C** to stop. Run the command again to resume. Find the verified receipts and reports under `results/mission/`.

### Run in the background on macOS

```sh
uv run gaia-benchmark/macos.py install --credit "<nickname>"
```

This installs and starts a macOS LaunchAgent for your user account. It runs while you’re logged in and the Mac is awake. You can close the terminal. The worker starts again at login and leaves sleep settings unchanged. It uses a local copy of the client that stays at the installed version. To update it, pause the worker, let the current search finish, then uninstall and install again from the updated checkout.

Pausing and resuming preserve your credit choice. Existing anonymous workers stay anonymous. The LaunchAgent checks a local timestamp every minute. It contacts Mission Control only when another search or retry is due. Missed intervals never generate a burst of claims. For other errors it waits 5, 10, 20, 40 and then 60 minutes between attempts. The status command shows the last attempt and most recent verified receipt.

| Command | Effect |
| --- | --- |
| `uv run gaia-benchmark/macos.py status` | Check the worker’s current state. |
| `uv run gaia-benchmark/macos.py pause` | Finish the current search and stop claiming stars. |
| `uv run gaia-benchmark/macos.py resume` | Check the credit shown by `status` first. Resuming publishes under that same choice. |
| `uv run gaia-benchmark/macos.py uninstall` | Remove the background job and keep local files and results. |

In Finder, press **Shift+Command+G** and enter `~/Library/Application Support/PlanetsAtHome/results/mission/`. Open a receipt folder’s `review.md` for its public link and `report.json` for the measurements. Compare the receipt with the [live log](https://planets-at-home.vercel.app/#log). A receipt confirms that the group received your report. A possible signal still needs review.

## Keep a result local

Run `uv run gaia-benchmark/hunt.py` without `--join` to make no reservation and submit nothing. This command picks from the original variability index. Automatic local selection skips existing local results and matching open or closed GitHub report titles. It can overlap with Mission Control work.

**Go beyond the index.** Supply any public DR4 source ID with epoch photometry, or specify right ascension and declination in decimal degrees. Field mode asks for up to eight sources within half a degree, ordered by ID, and selects one. It requires mean G between 10 and 15, at least 600 G observations in the catalogue and no best variability class. Many CCD measurements can belong to one visit. When a page has already been checked, use the suggested `--after` value to continue. Field selection is a convenience sample. For an exact rerun, use the reported ID and `--out rerun`.

Local searches read from ESA and, for automatic selection, the GitHub issue list. Open `results/gaia-<ID>/review.md` and `report.json`. Only local searches offer a prefilled GitHub issue link. Check the [search log](https://planets-at-home.vercel.app/#log) and [existing discussions](https://github.com/spliffrider/planets-at-home/issues?q=is%3Aissue) before posting. Keep the generated title so other local searches can skip covered targets. Posting identifies your GitHub account.

## Read and share a result

For a group search, share the receipt link. No additional GitHub post is needed.

| Outcome | What the group learned |
| --- | --- |
| No convincing signal | The early observations did not produce a usable prediction. |
| Insufficient coverage | Too few usable visits or too few later cycles sampled where the prediction could be tested. |
| No reliable repeat | A prediction could be checked, but the later dimmings failed the repeat criteria. |
| Repeat for review | The timings and depths passed this screen. Check other periods, neighbouring stars, instrument effects, known binaries and velocities before drawing conclusions. |

### Why keep a negative result?

The example ID above belongs to TIC 23350311. Our blind search of 103 early and 24 later Gaia visits found no convincing signal. When we instead asked whether the star faded **at times predicted from TESS**, [five Gaia visits helped identify the fading source](../research/measurements/gaia-pairs.md). Those are different tests. Sparse Gaia visits can help locate a dip even when they cannot establish its period alone.

### Try a known field

The [offline example](../planet-relay/data/gaia.csv) uses 249 real Gaia measurements of two stars near TIC 108425384. The two aliases keep the exercise blind. Compare the verdicts before opening the [resolved-source analysis](../research/archive/runs/feros-reverse-followup-20261208/RESULTS.md#tic-108425384-resolved-false-positive-on-the-bright-star). Practice runs do not generate reports for submission.

## Method and limits

1. The [reader](seed_queue.py) requests Gaia DR4 epoch photometry. Keep visits with at least five G observations, finite time and magnitude, and positive finite flux signal-to-noise. Estimate magnitude error as 2500 divided by the product of ln(10) and the signal-to-noise ratio, in millimagnitudes.
2. Summarize visits as elapsed days, magnitude and uncertainty in millimagnitudes, rounded to 7, 6 and 3 decimals. The digest covers this array as compact JSON. The first two-thirds of elapsed time are used for proposing periods. Require at least 50 visits overall, 30 early and 12 later.
3. The [screen](screen.py) calls a visit faint if its magnitude exceeds the segment median by at least four times the largest of the reported error, 1 millimagnitude and 1.4826 times the median absolute deviation. It derives trial periods of 1–8 days from pairs among up to ten faint early visits, using up to 1,000 integer cycle counts per pair. The assumed dip spans 4% of a cycle.
4. Require at least three different early faint cycles. Rank by distinct faint cycles minus ordinary visits inside the window and a penalty for distance from the centre. Test the chosen period, centre and duration unchanged. Require two or more later cycles with faint visits. In each segment the faint cycle count must be at least three times the number of ordinary in-window visits. The later median depth across all covered in-window visits must be within a factor of two of the early median depth among faint in-window visits.
5. The score ranks trial timings. It has no calibrated false-alarm probability. The method can miss shallow dips, long periods or poor phase coverage and can choose an alias. Comparing the same Gaia visits twice is a reproducibility check. Seek independent evidence from other observations.

See the [contribution guide](../CONTRIBUTING.md) to investigate a lead with others. Credit [ESA Gaia, DPAC and the original data producers](../research/README.md#credits-and-reuse).
