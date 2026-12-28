# Which star faded?

[Project home](../../README.md) · [Full analysis](../archive/runs/ep-later-20261228/RESULTS.md) · [TESS profiles](README.md)

![Five Gaia DR4 visits comparing TIC 23350311 with a brighter neighbour](../../docs/planets-at-home.png)

TESS recorded a dip about every 3.578 days. With two stars close enough to contribute light to the same aperture, the group needed to establish which one was dimming. Gaia measured them separately. Here are the paired observations behind the banner, in time order.

- **Gold** · TIC 23350311 · Gaia DR4 `5400854751187824896`
- **Mint** · brighter star 14.87 arcseconds away · Gaia DR4 `5400854755485067520`

| Visit | Time (BTJD) | Target flux change | Neighbour flux change |
| ---: | ---: | ---: | ---: |
| 1 | 440.23537 | -1.193% | +0.205% |
| 2 | 891.09873 | -0.898% | -0.103% |
| 3 | 1094.99111 | -0.269% | -0.047% |
| 4 | 1431.32726 | -0.604% | -0.007% |
| 5 | 1678.24706 | -1.125% | -0.066% |

Each vertical line joins two measurements taken less than a second apart. Visits are evenly spaced in the chart for clarity. Times are barycentric Julian dates on the TDB time scale minus 2,457,000 days. Brightness changes are relative to each star’s own baseline in the Gaia G band. A negative change means the star dimmed.

We matched crossings within 15 seconds, using Gaia visits with at least five G-band CCD observations. We kept the predicted timing fixed. These are selected in-window measurements. The earlier Gaia selection means they have limited independence as evidence of a period. The points help locate the fading source. They cannot exclude an unresolved closer star or measure companion mass.

[Gaia measurements and pairing method](../archive/runs/ep-later-20261228/RESULTS.md#evidence-and-reproducibility) · [Original table record](../archive/runs/ep-later-20261228/inventory.jsonl#L431) · [ESA Gaia and DPAC credits](../README.md#credits-and-reuse)
