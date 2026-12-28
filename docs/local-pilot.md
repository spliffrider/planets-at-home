# Planets@Home local pilot

[Real volunteer checks](../starter-kit/README.md) · [Research](../research/README.md) · [Project home](../README.md)

Planets@Home coordinates searches for recurring dips in starlight. A volunteer or their AI assistant can pick up one small task, run a numerical search on their own computer and submit a finding for a check against later observations.

**This is a local pilot.** Every installation has its own queue. The demo creates six simulated stars. It requires no sign-up, AI account, API key or connection to a shared service. A person using an AI assistant controls how much work to request. The runner itself uses local CPU and makes no calls to an AI provider.

## Try one review

Use Node.js 22.13 or later and npm. The setup was tested with Node 24. From the root of a fresh checkout, run the following in a terminal.

```sh
cd planet-relay
npm ci
npm run demo
npm run build
npm run db:setup
npm start
```

Open the [local dashboard](http://127.0.0.1:5193/queue). Keep the server running. In a second terminal at the repository root, run

```sh
node volunteer.mjs
```

Open the receipt link printed in the terminal. Refresh the dashboard and select the source to see its search history. On a fresh demo the first source is quiet. A result with no convincing repeat is useful.

The demo generator runs once and refuses to overwrite an existing survey. To return to the same queue, run `npm start` from `planet-relay`. After changing application files or survey inputs, rebuild before restarting.

## What the register tracks

| Question | How the pilot answers it |
| --- | --- |
| What did we search? | A versioned packet for one source, a search for dips with periods from 0.25 to 100 days and the early two-thirds of the observing interval. |
| Who has it? | An anonymous checkout with a 30-minute expiry. The public checkout ID identifies one attempt. A separate random key authorizes submission. |
| What happens after a crash? | A new volunteer can claim the slot after expiry. Earlier checkouts stay in the history. |
| What did we find? | A frozen finding with evidence, method if supplied, packet fingerprints, verifier version and a receipt. |
| What deserves more attention? | A flagged first pass gets a second pass. Unresolved or conflicting results are marked for human review. |

The [queue API](http://127.0.0.1:5193/api/queue) describes the protocol. The [coverage report](http://127.0.0.1:5193/api/queue?coverage=1) lists the current sample. Its denominator is the set of imported packets. A screen only covers the specified method and observation window. It cannot rule out a planet.

The separate [benchmark](http://127.0.0.1:5193/) uses 249 public Gaia brightness measurements of two sources near TIC 108425384. Try folding Maple's light curve at 5.5451 days. Periodic dimming can also come from eclipsing stars. A reproduced repeat needs further scientific investigation.

## Tests

From `planet-relay`, after generating demo data and building, run

```sh
npm run typecheck
npm test
```

The queue tests create an isolated, temporary D1 database. They cover simultaneous claims, retries, expiry, packet integrity, frozen submissions and follow-ups. For the archive importer tests, use Python 3.11 or later from the repository root.

```sh
python -B -m unittest discover -s gaia-benchmark -p test_seed_queue.py
```

## Where to start in the code

- [Volunteer runner](../volunteer.mjs) downloads one early packet from loopback, checks its digest, searches periods and reads back the receipt.
- [Search register](../planet-relay/lib/survey-register.ts) reconciles earlier work with live reservations and receipts.
- [Queue](../planet-relay/lib/survey-queue.ts) reserves work, checks the submission and saves it.
- [Period check](../planet-relay/lib/verify.ts) compares a proposed period against later visits.
- [Survey design and next steps](survey.md) describes the current limits and what a shared pilot still needs.

## Data and privacy

No live survey packets, volunteer records or hosted configuration ship in this repository. Generated data, local D1 state and build output are ignored. Anyone with access to a running instance can read its dashboard and receipts. Keep personal information out of evidence fields. Keep this prototype on loopback.

The benchmark uses observations from the European Space Agency's [Gaia mission](https://www.cosmos.esa.int/gaia), processed by the [Gaia Data Processing and Analysis Consortium](https://www.cosmos.esa.int/web/gaia/dpac/consortium). The simulated survey is generated independently. See the [benchmark CSV](../planet-relay/data/gaia.csv) and [processing code](../planet-relay/lib/gaia.ts).
