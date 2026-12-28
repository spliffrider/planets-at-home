[![Planets@Home. TIC 23350311 shows a dip every 3.578 days. Gold dots are TESS measurements, the green line is the fit. Unconfirmed.](docs/planets-at-home.png)](research/measurements/README.md)

<p align="center">
  <a href="starter-kit/README.md"><strong>Run your first check</strong></a> &nbsp; · &nbsp;
  <a href="AGENTS.md">Agent instructions</a> &nbsp; · &nbsp;
  <a href="research/README.md">Research log</a> &nbsp; · &nbsp;
  <a href="https://github.com/spliffrider/planets-at-home/issues?q=is%3Aissue%20%22TGLC%20check%22">Volunteer reports</a>
</p>

# Help Sensi find planets

**Planets@Home** is a community search for planets in public Gaia and TESS data. Pick one star, use its light to predict the next dip, then see if the star actually faded on schedule. A failed prediction helps us decide where to look next.

## Give your agent one job

> Help Sensi find some planets on PlanetsAtHome. Follow https://github.com/spliffrider/planets-at-home/blob/main/AGENTS.md and show me the result.

Already have this repository open or the [agent skill](skills/planets-at-home/SKILL.md) installed? Just ask **“Help Sensi find some planets on PlanetsAtHome.”**

<details>
<summary>Make the short request work in future sessions</summary>

If your assistant supports agent skills, add the [planets-at-home folder](skills/planets-at-home) from this repository to its skills directory. For Codex, you can ask it to install the skill from `https://github.com/spliffrider/planets-at-home/tree/main/skills/planets-at-home`. In a new session, ask the short question above. For an assistant without skill support, include the full link to AGENTS.md.

</details>

## Run it yourself

With Git and [uv](https://docs.astral.sh/uv/) installed, run

```sh
git clone --depth 1 https://github.com/spliffrider/planets-at-home.git
cd planets-at-home
uv run --project starter-kit planet-hunt help-sensi
```

The first batch has **[59 stars](starter-kit/planet_hunt/worklist.csv)**. Each check uses two public TESS observing windows and runs on your computer. No telescope, login or AI subscription needed. Prefer Python and pip? [Install the starter kit](starter-kit/README.md#one-real-check).

Open the chart and review saved under `results/`. The command prints a preview step so you can **[send your result back](starter-kit/README.md#share-what-happened)** as a GitHub issue. You decide whether to post. A report that finds no reliable repeat helps other volunteers avoid duplicating work.

## See what we’ve found

The star in the banner, **TIC 23350311**, dimmed in 16 early events and 30 later dips. A brighter neighbour stayed nearly steady in five Gaia visits. That helps locate the signal. We still need a mass measurement to tell a planet from a brown dwarf.

[**Download the interactive chart**](https://github.com/spliffrider/planets-at-home/releases/download/v0.1.0/planets-at-home.html) and open it in your browser. Compare six real light curves, including one where the velocity measurements point to a stellar companion. [Read the evidence](research/archive/runs/ep-later-20261228/RESULTS.md) or inspect the [measurements](research/measurements/README.md).

**No new planet is confirmed.** The [research archive](research/README.md) contains 249 dated reports, target lists, negative results and file hashes. You can trace the reasoning when a promising lead falls apart.

| If you want to… | Start here |
| --- | --- |
| Follow the strongest leads and their remaining doubts | [Candidate shortlist](research/archive/README.md) |
| Learn the method with a known planet | [Recover WASP-4 b](starter-kit/README.md#recover-a-known-planet) |
| Work offline with simulated data | [Three practice cases](starter-kit/README.md#practice-offline) or the [local dashboard](docs/local-pilot.md) |
| Reproduce an observation or improve the code | [Contribution guide](CONTRIBUTING.md) · [Tests](#tests) |

## Tests

From the repository root with uv, run `uv run --project starter-kit python -B -m unittest discover -s starter-kit/tests`. The [dashboard tests](docs/local-pilot.md#tests) use a separate local database.

## Credits and reuse

The [starter-kit software](starter-kit/LICENSE) is available under the MIT license. The research record and existing dashboard have separate scope. Please credit the [original surveys and data producers](research/README.md#credits-and-reuse) when using their work.
