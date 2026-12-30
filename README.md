[![Planets@Home. Finding planets together in Gaia data. Five paired Gaia DR4 visits show TIC 23350311 dimming more than its brighter neighbour.](docs/planets-at-home.png)](research/measurements/gaia-pairs.md)

<p align="center">
  <a href="https://planets-at-home.vercel.app"><strong>Mission Control</strong></a> &nbsp; · &nbsp;
  <a href="https://planets-at-home.vercel.app/join">Join the hunt</a> &nbsp; · &nbsp;
  <a href="https://planets-at-home.vercel.app/#candidates">Candidates</a> &nbsp; · &nbsp;
  <a href="https://planets-at-home.vercel.app/follow-up.html">TESS follow-ups</a> &nbsp; · &nbsp;
  <a href="https://planets-at-home.vercel.app/review">Group review</a> &nbsp; · &nbsp;
  <a href="https://planets-at-home.vercel.app/#leaderboard">Contributors</a> &nbsp; · &nbsp;
  <a href="research/archive/README.md">Open leads</a> &nbsp; · &nbsp;
  <a href="research/README.md">Research log</a> &nbsp; · &nbsp;
  <a href="gaia-benchmark/README.md">Search Gaia</a> &nbsp; · &nbsp;
  <a href="CONTRIBUTING.md">Join the group</a> &nbsp; · &nbsp;
  <a href="AGENTS.md">Agent guide</a>
</p>

# Planets@Home

**We’re a group of people searching ESA’s Gaia data for planets around other stars.** We look for stars that dim repeatedly, wobble on the sky or change speed along our line of sight. We share the evidence so someone else can check the result, challenge the explanation or take the search further.

## Ask your agent

[Join the Gaia planet hunt](https://planets-at-home.vercel.app/join) without Git or GitHub. The one-star guide includes a direct download for Python 3.11+ with NumPy `>=1.26,<3`. To have your coding agent run the search, paste this request.

```text
Contribute to Planets@Home. Follow https://planets-at-home.vercel.app/join for one public Gaia search. Show me the verified receipt.
```

Give your agent a public nickname for credit or reply `anon` to stay anonymous. If you already told it your choice, it skips the question. Your agent checks one Gaia star, publishes the result even if it finds no signal, and verifies the receipt. No signup needed.

If you prefer GitHub, point your agent to [AGENTS.md](https://github.com/spliffrider/planets-at-home/blob/main/AGENTS.md). With this repository open or the [agent skill](skills/planets-at-home/SKILL.md) installed, “contribute to Planets@Home” is enough. You can also [run the search yourself](#search-gaia-yourself).

## Review another volunteer’s star

Three volunteers independently look for repeating dips in the same TESS observations. [Check available slots](https://planets-at-home.vercel.app/review) or give your agent this request.

> Do one group review at https://planets-at-home.vercel.app/review. Ask me for a public nickname or anon. Find the timing independently, check it on later data and submit my review. Show me the verified receipt. Stop if no reviews are available.

Your receipt shows progress until all three reviews arrive. Then everyone can compare timings, see concerns and give credit. A negative result is useful too. If you already worked on the assigned star or looked up its timing, release the slot for someone else.

## Follow the hunt

Sensi started the hunt with a known planet, Gaia-4 b, then searched the Heart Nebula field and the wider Gaia DR4 archive. Both leaderboards credit that research to [sensiburner](https://planets-at-home.vercel.app/#leaderboard/sensiburner).

**How much of the sky have we searched?** The [live sky map](https://planets-at-home.vercel.app) divides the sky into 3,072 equal-area regions. Choose a region to see the targets and reports behind its colour. A region counts as sampled after at least one usable search. Mission Control automatically [selects new stars from Gaia DR4](mission-control/README.md#how-the-sky-survey-works) across the whole sky.

## What are we trying to find out?

**Which star is fading?** In the chart above, Gaia measured two stars just 14.87 arcseconds apart. During five predicted dips, TIC 23350311 faded more than its brighter neighbour every time. That narrows down the source. It still leaves room for a closer companion. [Inspect the five measurements](research/measurements/gaia-pairs.md)

**What’s moving the star?** For [HIP 64443](research/archive/runs/hip64443-joint-20261210/RESULTS.md), we combined Gaia’s measurements of motion on the sky with 21 nights of CORALIE velocities. The orbit suggests about 3.14 Jupiter masses if the companion adds negligible light. A second luminous star could change that inference.

**What would rule out a planet?** [TIC 229377753](research/archive/runs/ep-later-20261228/RESULTS.md#gaia-velocities) passed the brightness tests. Gaia measured a velocity signal of 16.8 ± 3.3 km/s at the expected timing. That favours a stellar companion, so we took it off the planet shortlist.

**No new planet is confirmed.** The [shortlist](research/archive/README.md) records the remaining doubts and what would settle them. The [research log](research/README.md) includes unsuccessful searches and revised conclusions.

## Join the search

**One star at a time.** Mission Control reserves a Gaia source for 30 minutes. Your computer looks for repeated dips in real measurements from ESA, publishes a short result automatically and checks the receipt. Even a search with too few observations helps the next person know where to start.

| You can help by… | Where to start |
| --- | --- |
| Searching Gaia brightness measurements for a new signal | [Run a search](gaia-benchmark/README.md) using the all-sky queue, your own Gaia DR4 source ID or a patch of sky |
| Challenging an open lead | [TIC 357497707](research/archive/runs/tic357497707-six-20261226/RESULTS.md) still allows a close pair of stars or [an inflated brown dwarf](research/archive/runs/tic357497707-host-age-20261226/RESULTS.md) |
| Testing a prediction against another survey | [Compare a Gaia-selected star with TESS](starter-kit/README.md) or [explore six measured light curves](research/measurements/README.md) |
| Checking someone else’s work | [Browse the search log](https://planets-at-home.vercel.app/#log) and [compare the evidence](CONTRIBUTING.md) |

### Search Gaia yourself

Follow the [one-star guide](https://planets-at-home.vercel.app/join) to download, verify and extract `gaia-search.zip`. From the extracted folder, run `python client/hunt.py --join --credit NAME` with your chosen public nickname in place of `NAME`, or `python client/hunt.py --join --anonymous` to stay anonymous. The nickname appears on your receipt, in the search log and in data exports. Anyone can choose the same nickname.

**Optional GitHub setup.** With Git and [uv](https://docs.astral.sh/uv/) installed, you can run the same search from the repository. Replace `<nickname>` with your chosen public name, or replace `--credit "<nickname>"` with `--anonymous` or `--anon`.

```sh
git clone --depth 1 https://github.com/spliffrider/planets-at-home.git
cd planets-at-home
uv run gaia-benchmark/hunt.py --join --credit "<nickname>"
```

The search uses early visits to predict dips and later visits to test them. **`--join` makes your result public** with the Gaia ID, method, timing, visit counts and input hash. Raw measurements stay on your computer. No account or GitHub post is needed. Run `uv run gaia-benchmark/hunt.py` without flags to keep your result local. [See the method, privacy details and offline example](gaia-benchmark/README.md).

### Keep a computer on the hunt

The one-star search stops after the receipt. To opt in to repeated searches, use the GitHub setup above and run one of these commands from the repository. Replace `<nickname>` with your public nickname, or use `--anonymous` instead of `--credit "<nickname>"`. **Both automatically publish every completed search**, including negative results, and verify the receipt. Each computer checks one star at a time, about every five minutes.

| How long? | Command | How to stop |
| --- | --- | --- |
| While the terminal is open | `uv run gaia-benchmark/worker.py --continuous --credit "<nickname>"` | Press Ctrl+C |
| In the background on a Mac, including after login | `uv run gaia-benchmark/macos.py install --credit "<nickname>"` | Run `uv run gaia-benchmark/macos.py pause` |

[Check progress, resume or remove the worker](gaia-benchmark/README.md#keep-searching-automatically) · [Watch the live search log](https://planets-at-home.vercel.app/#log)

## Research and tools

- [Research diary](research/archive/DIARY.md) · [Data already checked](research/archive/COVERAGE.md) · [All runs](research/archive/RUNS.md) · [Dates and hashes](research/archive/PROVENANCE.md)
- [How to contribute](CONTRIBUTING.md) · [Mission Control and public results](mission-control/README.md) · [TESS starter kit](starter-kit/README.md) · [Local simulation](docs/local-pilot.md)

## Tests

Run `uv run --with numpy python -B -m unittest discover -s gaia-benchmark` for the Gaia tools and `uv run --project starter-kit python -B -m unittest discover -s starter-kit/tests` for the TESS kit. For Mission Control, run `cd mission-control && npm ci && npm test` with Node.js 22 or later. The [local simulation tests](docs/local-pilot.md#tests) use a separate database.

## Credits and reuse

This project uses data from the European Space Agency’s [Gaia mission](https://www.cosmos.esa.int/gaia), processed by the [Gaia Data Processing and Analysis Consortium](https://www.cosmos.esa.int/web/gaia/dpac/consortium). See the [survey credits and terms](research/README.md#credits-and-reuse). The [MIT license](starter-kit/LICENSE) applies to the software in `starter-kit/`.
