# How to organize a search

For the live Gaia search, [join Mission Control](../gaia-benchmark/README.md#join-mission-control). It reserves one source for 30 minutes and accepts reports from the Gaia command.

The design notes below cover the separate [local simulation](local-pilot.md). Its packets, keys and receipts stay local. The [TESS PH1 batch](../starter-kit/README.md) uses GitHub issue titles for coordination and has no central task reservations.

A star can be searched many times for good reasons. A short-period brightness search and an orbital-motion search answer different questions. Keep scope, activity and scientific conclusions separate.

## A review from start to finish

1. A campaign defines the release, measurement type, observation window and question. Each dataset ID identifies one packet version. The local demo uses the first two-thirds of elapsed time for searching. Visit counts vary with cadence.
2. The queue prefers outstanding follow-ups, then first searches. An archived offline search can satisfy initial coverage without creating a volunteer receipt. Only explicit repeat mode requests a rerun of an offline screen.
3. A client creates a fresh random UUIDv4 and posts it as `key`. Reusing the key retries the claim. The database atomically assigns an eligible slot and records the checkout. The client verifies the CSV against the supplied SHA-256. A digest checks that the bytes match the manifest. The server and its manifest must still be trusted.
4. The runner scans trial frequencies, testing narrow intervals of faint observations. It reports a possible period, no convincing repeat or insufficient data. The first check freezes the finding. Submission saves the same content and returns a receipt. A different finding under that key is refused.
5. The verifier fits a dimming profile with the proposed period fixed, then tests predictions on later data. It can reject a proposed period while still routing an unusual light curve to a second reviewer. A second unresolved pass remains visible for human review.

The method is self-reported. Two guest IDs may belong to the same person or run identical code. A second calculation using the same measurements does not supply independent observational evidence.

## Optional Gaia import

Use a separate fresh checkout if you want to explore real archive data. Before generating any demo files, run the following example from the root with Python 3.11 or later. This is the only optional research step that contacts the ESA archive.

```sh
python gaia-benchmark/seed_queue.py 120 -20
```

The arguments are sky coordinates in degrees. Each invocation requests up to eight sources within half a degree under the selection rules in [seed_queue.py](../gaia-benchmark/seed_queue.py). Repeating the command continues after the last source ID, including sources skipped for quality or duplication. The catalog records the query, requested and accepted IDs, skips and the archive digest. A completed selection means the filtered query ran out of rows. Search progress is tracked separately.

Once at least one source is accepted, follow the [local pilot setup](local-pilot.md) without `npm run demo`. Data remain in the local checkout. The test suite expects at least three eligible packets. Availability of the archive and its schema are external dependencies. The automated tests use mock archive responses.

## Before opening a shared queue

- **Measure search quality.** Run blinded positive and negative controls, inject artificial dips into quiet series, and measure recovery by depth, period and sampling. Audit a random sample of negative reports. A single no-candidate report can miss real signals.
- **Preserve provenance.** Give every changed data selection or method a new version. Keep old receipts addressable. Validate the full analysis recipe and track which campaigns need to run again after a correction.
- **Separate reviews.** Hide prior guesses and reserve independent measurements for follow-up. Vary methods where useful. Keep contradictory evidence visible and add a recorded human decision with reasons.
- **Control cost and abuse.** Bound each task, limit outstanding reservations, handle cancellation, and monitor unusually repetitive submissions. Protect assignment keys and make any persistent attribution opt-in.
- **Scale the register.** Move catalog selection and status queries into an indexed database. The pilot reads a small catalog and its history into memory. Plan backups, recovery tests and retention before accepting external work.
- **Investigate candidates.** Track checks for neighboring stars, known variables and eclipsing binaries, alternate periods and independent observations. A signal in a light curve is a lead. Confirmation requires scientific follow-up.

Use Git for reviewed changes to the code, tests and search definitions. Keep live leases, identities, findings and restricted measurements in the service's data store.
