[![Planets@Home. Finding planets together in Gaia data. Five paired Gaia DR4 visits show TIC 23350311 dimming more than its brighter neighbour.](docs/planets-at-home.png)](research/measurements/gaia-pairs.md)

<p align="center">
  <a href="research/archive/README.md"><strong>Open leads</strong></a> &nbsp; · &nbsp;
  <a href="research/README.md">Research log</a> &nbsp; · &nbsp;
  <a href="gaia-benchmark/README.md">Search Gaia</a> &nbsp; · &nbsp;
  <a href="CONTRIBUTING.md">Join the group</a> &nbsp; · &nbsp;
  <a href="AGENTS.md">Agent guide</a>
</p>

# Planets@Home

**We’re a group of people searching ESA’s Gaia data for planets around other stars.** We look for stars that dim repeatedly, wobble on the sky or change speed along our line of sight. We share the evidence so someone else can check the result, challenge the explanation or take the search further.

Sensi started the hunt with a known planet, Gaia-4 b, then searched the Heart Nebula field and the wider Gaia DR4 archive. You can join with a laptop, with an AI agent or by working through an open question below.

## What are we trying to find out?

**Which star is fading?** In the chart above, Gaia measured two stars just 14.87 arcseconds apart. During five predicted dips, TIC 23350311 faded more than its brighter neighbour every time. That narrows down the source. It still leaves room for a closer companion. [Inspect the five measurements](research/measurements/gaia-pairs.md)

**What’s moving the star?** For [HIP 64443](research/archive/runs/hip64443-joint-20261210/RESULTS.md), we combined Gaia’s measurements of motion on the sky with 21 nights of CORALIE velocities. The orbit suggests about 3.14 Jupiter masses if the companion adds negligible light. A second luminous star could change that inference.

**What would rule out a planet?** [TIC 229377753](research/archive/runs/ep-later-20261228/RESULTS.md#gaia-velocities) passed the brightness tests. Gaia measured a velocity signal of 16.8 ± 3.3 km/s at the expected timing. That favours a stellar companion, so we took it off the planet shortlist.

**No new planet is confirmed.** The [shortlist](research/archive/README.md) records the remaining doubts and what would settle them. The [research log](research/README.md) includes unsuccessful searches and revised conclusions.

## Join the search

| You can help by… | Where to start |
| --- | --- |
| Searching Gaia brightness measurements for a new signal | [Run a search](gaia-benchmark/README.md) using the group’s index, your own Gaia DR4 source ID or a patch of sky |
| Challenging an open lead | [TIC 357497707](research/archive/runs/tic357497707-six-20261226/RESULTS.md) still allows a close pair of stars or [an inflated brown dwarf](research/archive/runs/tic357497707-host-age-20261226/RESULTS.md) |
| Testing a prediction against another survey | [Compare a Gaia-selected star with TESS](starter-kit/README.md) or [explore six measured light curves](research/measurements/README.md) |
| Checking someone else’s work | [Browse group reports](https://github.com/spliffrider/planets-at-home/issues?q=is%3Aissue) and [compare the evidence](CONTRIBUTING.md) |

### Ask your agent

> Help Sensi find some planets on PlanetsAtHome. Follow https://github.com/spliffrider/planets-at-home/blob/main/AGENTS.md and show me what you find in Gaia.

In this checkout or with the [agent skill](skills/planets-at-home/SKILL.md) installed, just say **“Help Sensi find some planets on PlanetsAtHome.”**

<details>
<summary>Use the short request in future sessions</summary>

If your assistant supports agent skills, add the [planets-at-home folder](skills/planets-at-home) to its skills directory. For Codex, ask it to install the skill from `https://github.com/spliffrider/planets-at-home/tree/main/skills/planets-at-home`. In a new session, ask the short question above. For an assistant without skill support, include the full link to AGENTS.md.

</details>

### Search Gaia yourself

With Git and [uv](https://docs.astral.sh/uv/) installed, run

```sh
git clone --depth 1 https://github.com/spliffrider/planets-at-home.git
cd planets-at-home
uv run gaia-benchmark/hunt.py
```

This downloads a star’s brightness measurements directly from ESA. The search uses the early visits to predict dips and the later visits to check them. You get a local report and a link to share your result with the group. You decide whether to post. [See the method, limits and offline example](gaia-benchmark/README.md).

## Research and tools

- [Research diary](research/archive/DIARY.md) · [Data already checked](research/archive/COVERAGE.md) · [All runs](research/archive/RUNS.md) · [Dates and hashes](research/archive/PROVENANCE.md)
- [How to contribute](CONTRIBUTING.md) · [TESS starter kit](starter-kit/README.md) · [Local dashboard](docs/local-pilot.md)

## Tests

Run `uv run --with numpy python -B -m unittest discover -s gaia-benchmark` for the Gaia tools and `uv run --project starter-kit python -B -m unittest discover -s starter-kit/tests` for the TESS kit. The [dashboard tests](docs/local-pilot.md#tests) use a separate local database.

## Credits and reuse

This project uses data from the European Space Agency’s [Gaia mission](https://www.cosmos.esa.int/gaia), processed by the [Gaia Data Processing and Analysis Consortium](https://www.cosmos.esa.int/web/gaia/dpac/consortium). See the [survey credits and terms](research/README.md#credits-and-reuse). The [MIT license](starter-kit/LICENSE) applies to the software in `starter-kit/`.
