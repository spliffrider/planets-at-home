# Mission Control for Planets@Home

[Dashboard](https://planets-at-home.vercel.app) · [Join a search](https://planets-at-home.vercel.app/join) · [Keep searching](../gaia-benchmark/README.md#keep-searching-automatically) · [Public results API](https://planets-at-home.vercel.app/api/mission?export=json)

The current campaign asks whether a star fades repeatedly in **Gaia DR4 G-band observations**. The all-sky queue combines the 1,139 distinct Gaia IDs from our [original variability index](../research/archive/targets/TESS.md) with new targets from catalogue queries outside that list. Each source gets one first pass with `gaia-g-v1`. A previous search with another instrument or method answers a different question. The [archive](../research/archive/README.md) records those earlier tests.

## Second stage with TESS

The [TESS follow-up guide](https://planets-at-home.vercel.app/follow-up.html) starts from a completed Gaia receipt. The volunteer fits a timing with earlier TESS observations, freezes it and uses [tess_windows.py](public/tess_windows.py) with local TGLC and QLP files. A separate submission preserves the original verdict, contributor, Gaia totals and claim schedule. The [TESS tab](https://planets-at-home.vercel.app/#candidates/tess) ranks reviewed results by the number of covered later windows showing a loss of light. Equal counts share a rank. Sample coverage affects the rank.

Use the [TOI 2573.01 record](research/toi-2573.json) to reproduce a known candidate. Its [Gaia receipt](https://planets-at-home.vercel.app/?receipt=36494230-1c8f-4f07-9cc8-15f2dad4cdb6) found no convincing repeat. Only two of 75 Gaia visits covered the predicted transit when checked afterwards. Two earlier TESS sectors gave a prediction of 4.5814260423 days across 160 cycles. The unadjusted prediction caught all six covered dips in sectors 68 and 95. The fitted period and depth use all four sectors, including those checks. [NASA lists this candidate](https://exoplanetarchive.ipac.caltech.edu/TAP/sync?request=doQuery&lang=ADQL&format=csv&query=select%20tid%2Ctoi%2Ctfopwg_disp%2Cpl_orbper%20from%20toi%20where%20tid%3D160037058). The association uses the archive mapping and TIC positions. The TGLC DR3 identifier alone cannot establish the match across Gaia releases.

### Public contract

* Send the exact JSON object under `report` using `POST /api/research`, content type `application/json` and at most 4,096 bytes. Omit `credit` for anonymity. The byline is public and unverified. No credentials, uploads, lease, free text, URLs, scores or review fields are accepted.
* Use decimal strings for source and TIC. Supply sorted, distinct training and later check sectors, 1–8 per group. Include the SHA-256 of each original file. Times use days and the epoch uses BTJD. The period is 0.2–1,000 days, duration at most one day and shorter than a quarter cycle. For no coverage use zero dips and a null median.
* A successful response contains the submission ID, time, report and status. Reopen `GET /api/research?id=ID` and compare every field. The ID is the digest of the parsed report after sorting object keys. Identical retries return the original receipt. Changing a field creates a separate report. Treat every receipt as public. The server checks the Gaia receipt and source atomically. It returns 404 for a missing submitted parent or 409 for a mismatch. At most five fresh submissions per Gaia receipt and 30 overall can enter in five minutes. Respect Retry-After.
* A new report starts as `pending` unless it already matches a reviewed packet exactly. [GET /api/research](https://planets-at-home.vercel.app/api/research) lists only reviews matching actual stored submissions. The live Gaia flags and project shortlist remain separate.

### Reviewing and deploying

1. As database owner, inspect recent arrivals with `select id, submitted, report from planets_at_home.research order by submitted desc limit 50`. Compare with the published IDs. Validate the star association and archive provenance. Recompute the file hashes and rerun the supplied prediction with `--events`. Check agreement with later continuous data, other periods, nearby stars, secondary eclipses, catalogues and possible instrumental artefacts. A positive depth by itself is weak evidence.
2. After review, add one JSON file per approved source in `research/` matching the example. Preserve the submitted report exactly. Include the underlying archive identifiers, independent window measurements, refined fit and limitations. The review stays separate from the public input. The consistency checks require at least three covered events, at least two thirds positive and two later sectors with positive median losses. These are minimum checks. Reviewers still decide whether the evidence is credible. The first release handles up to 100 reviewed sources and one promoted signal per source. Withdrawing a review leaves its receipt intact.
3. Use `npm test` and `python -B -m unittest discover -s tests -p test_tess_windows.py` with NumPy and Astropy. For a database that has the mission ledger, apply [research.sql](research.sql) as owner before deploying. It uses the existing server token and leaves survey data intact. Include the reviewed JSON files in the server bundle. Local development uses a separate file in `.dev-state/` and never connects to production.

## Group review

[The review queue](https://planets-at-home.vercel.app/review) assigns three separate installations to a TESS report. No account or GitHub access is required. Reviewers receive the source, TIC and ordered file identifiers without the proposed timing, author or previous findings. The first round uses the [public TOI 2573.01 calibration case](research/toi-2573.json). Its timing can be looked up, so independence depends in part on volunteers following the instructions.

* Reserve one slot for 60 minutes. The service excludes the original Gaia installation, a recorded TESS installation, matching bylines ignoring case and repeat reviewers. A new TESS author can supply a private UUIDv4 as the `X-Planets-Installation` header on the original research POST. Old receipts cannot gain an owner by replay. A shared nickname can exclude unrelated people. Different installations do not prove separate owners.
* `POST /api/reviews` accepts up to 4,096 bytes of JSON. Use `claim` with optional credit, `mine`, `release` or `submit` with an assigned ID and structured finding. Always send the same installation UUID and a separate secret UUID for that reservation. Only hashes reach storage. The [agent guide](public/review.html) gives the full contract and both optional Python helpers. Read back the finding with `mine`. Exact retries are safe. Changed submissions are rejected.
* `GET /api/reviews` returns the counts and recent completed rounds. Use `?receipt=UUID` for a review or `?research=ID` for the TESS receipt. The public page at `/review?receipt=UUID` shows counts until the third submission. All three findings and chosen names then appear together. The original TESS receipt remains public by link throughout.
* Mission Control recomputes the window summaries from the supplied data at the proposed timing. It accepts a negative search with null timing and no claimed measurements. This checks the arithmetic for a prediction. It cannot certify the search itself or the cause of the dips.
* A match needs at least three covered events in at least two later sectors, at least two thirds positive and two sectors with positive median depth. The fitted period must drift by at most one original duration over 1,000 days, with predicted centres also within that tolerance at the original epoch and about 1,000 days later. The comparison flags possible period multiples, insufficient coverage and disagreements. Reviewers can separately flag blends, binaries or instrumental effects. No vote automatically promotes a report, awards a discovery or changes the original receipt.

### Prepare a review round

Apply [peer.sql](peer.sql) after [research.sql](research.sql) as database owner. The migration registers the calibration receipt without creating volunteer work or modifying the survey. Run `npm test` and `python -B -m unittest discover -s tests -p "test_*.py"` locally with NumPy and Astropy. These tests use no live assignments.

Before adding another source, check its Gaia and TIC association and download the exact TESS products from MAST. The distributed CSV files are quality-filtered, normalized brightness samples derived from [TGLC](https://archive.stsci.edu/hlsp/tglc) and [QLP](https://archive.stsci.edu/hlsp/qlp). Run `python scripts/pack_peer.py --manifest PACKET.json --output NEW_DIRECTORY FILES...` with the original FITS files. Verify and merge the new index entries and CSV files into `public/peer-data/` without replacing existing data. Verify the deployed files and hashes. Register the source ID and exact research receipt ID in the private `planets_at_home.peer_inputs` table. There is one round per source. A pending report may be reviewed once its inputs are ready. An unregistered submission cannot take over a round.

## Planet candidate leaderboard

The [project leads](https://planets-at-home.vercel.app/#candidates) are a curated follow-up list based on the [7–28 December research archive](../research/archive/README.md). Each row links to measurements, competing explanations and the reason for its position. The author of the [original research published as Sensi](../research/README.md) chose [sensiburner](https://planets-at-home.vercel.app/#leaderboard/sensiburner) for both leaderboards. The [earlier listings](https://planets-at-home.vercel.app/#candidates/prior) retain the original catalogue credits alongside the follow-up analyst. Neither byline establishes discovery priority.

The order expresses a judgement about which leads merit the next checks. TIC 357497707 has broad timing and blend checks. TIC 23350311 has strong evidence about which star dims but weaker mass constraints. TIC 441636652 and TIC 65035911 share third place. The other project leads share fifth place. These ranks do not estimate the odds of a planet. To revise one, update the evidence, sources, caveat and rank in [shortlist.json](public/shortlist.json) and its regression test.

[Live flags](https://planets-at-home.vercel.app/#candidates/live) come from [submitted receipts](https://planets-at-home.vercel.app/api/mission?candidates=all) even when the signal is older than the recent log. A source qualifies only if the first search returned “Repeat for review”. Its public byline stays with that first flag. Each follow-up has its own credit and receipt, including contradictory or inconclusive results. Withheld nicknames display as anonymous. A previously studied source may have a different signal in the archive.

Matching reports on identical data come first, followed by pending checks, inconclusive checks and results that differ. A match requires the same input hash, release, method, time origin and numerical result. Within each group, more distinct later dimming cycles rank higher. Equal counts share a place. A replay tests reproducibility on the same Gaia observations. Promotion to the curated list requires separate review of the evidence.

Deploy the updated `public.pah_survey_read_v2(jsonb)` definition in [survey_read.sql](survey_read.sql) before enabling the live tab on an existing v2 installation. No change to report storage is needed.

## Contributor leaderboard

The [archive credit](public/archive-credit.js) adds a separate `archive` breakdown to the contributor’s row. The [v0.1.0 run log](https://github.com/spliffrider/planets-at-home/blob/v0.1.0/research/archive/RUNS.md) records 249 reports. The shortlist includes seven project leads and three studies of earlier listings. These overlapping counts contribute no live survey receipts, visits or ranking points. A new volunteer using the nickname Sensi keeps that spelling on live reports.

The [all-time leaderboard](https://planets-at-home.vercel.app/#leaderboard) ranks exact, case-sensitive nicknames by completed reports. A first search, a follow-up and a report with insufficient coverage each count once. Retries reuse their original receipt. Ties share a place, so two contributors tied for first are followed by third place. Search keeps the overall rank. Select a nickname to share a link to that entry.

The [public standings](https://planets-at-home.vercel.app/api/mission?leaderboard=all) show distinct stars, total visits across reports, follow-up counts and the latest receipt for each nickname. The service applies its current name rules before ranking. Anonymous and withheld names contribute only to the overall survey count. Anyone can use the same nickname. Rankings measure contributions and do not establish identity, scientific quality or discovery priority.

On an existing v2 deployment, update the guarded `public.pah_survey_read_v2(jsonb)` definition in [survey_read.sql](survey_read.sql) before deploying the client. The query groups the full submission history in a single snapshot. It needs no new table, seed or change to a stored report.

## How the sky survey works

The sky map divides the entire celestial sphere into **3,072 equal-area regions** using nested HEALPix order 4. Each covers roughly 13.43 square degrees. [ESA’s source ID documentation](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_main_source_catalogue/ssec_dm_gaia_source.html) describes the encoded position. We compute the region as `BigInt(source_id) >> 51n`. The ID gives an approximate position. Near a cell edge the catalogue coordinates can lie just across the boundary.

| Map measure | What it counts |
| --- | --- |
| Queried | Regions where ESA returned a valid page for this survey, including an empty page. |
| Targets loaded | Unique sources available for the campaign, including original targets and completed ones. |
| Stars checked | Distinct sources with at least one submitted report, including insufficient coverage. |
| Usable searches | Distinct sources with at least one result other than “Insufficient coverage”. Negative results count. |
| Regions sampled | Regions with at least one usable search, divided by 3,072. Each region counts only once. |
| Catalogue exhausted | No further matches for the current selection in this region. Volunteers may still have work there. |

A region with one usable search may have thousands of untested stars. The percentage measures the geographic spread of this particular volunteer campaign. It cannot tell us what fraction of all Gaia stars have planets, what fraction have been checked, or how completely any one region has been surveyed. Original targets can have results before the automatic query reaches their region. A fresh query by itself adds no search coverage.

### Selecting and replenishing targets

[Supabase Cron](https://supabase.com/docs/guides/cron/quickstart) checks at minutes 13 and 43 of each hour. The database enforces at least 30 minutes between dispatches, including manual triggers. [The scheduler](schedule.sql) reserves at most one page and dispatches a short-lived, single-use ticket through [pg_net](https://supabase.com/docs/guides/database/extensions/pg_net). The [importer](api/refill.js) requests IDs and coordinates from [ESA’s archive](https://gea.esac.esa.int/archive/) with a [fixed ADQL query](lib/gaia.mjs). No volunteer computer needs to be running for this step.

The importer uses ESA’s public asynchronous service without an ESA account or cookies. For a new page it submits one query, waits 12 seconds, checks its status once and retrieves the result only when ready. A busy job keeps its private identifier, region and page size. Later checks resume it, with at most five deferrals. The importer honours `Retry-After` on service errors, waits at least an hour after throttling or a failed attempt and extends the wait to six hours after three consecutive failures. An access refusal pauses imports until reviewed. Open **Gaia archive** under the map to see the last attempt and most recent successful query.

The current selection from `gaiadr4.gaia_source` uses mean G magnitude 10–15, at least 600 G observations and no winning variability class (`phot_variable_best_class IS NULL`). These are the field-search cuts. They favour brighter, well-observed targets and omit classified variables, including some real transits. Multiple CCD observations can belong to the same visit. Volunteers still check whether the resulting time series supports a test. Sky coverage can grow across every direction, while the selection remains a subset of Gaia.

The database visits new regions first and spreads successive requests across the sky. Each region stores its own last accepted source ID, successful page count and retry time. The next page starts strictly after that ID. A transaction checks the region and ordering, deduplicates IDs against the entire queue, and advances the cursor together with the import. A successful empty page marks the region exhausted. An error leaves its cursor unchanged. After repeated failures, requests slow down. The selection favours early IDs within each region until later pages arrive, so the first sweep is an uneven sample.

| Sources awaiting a first result | Maximum sources per request |
| --- | ---: |
| Fewer than 512 | 256 |
| 512–2,047 | 64 |
| 2,048 or more | 8 for a region that has never been queried |

Once all regions have been queried, imports wait until fewer than 2,048 first results remain outstanding. The queue prioritises the first new source from each region and independent rechecks. Catalogue downloads stop at 400 MB of database usage to leave room for receipts. This guard does not limit all hosting costs or reserve space for unlimited growth. Monitor storage, compute and egress as participation grows.

### Sharing archive capacity

Each volunteer requests the observations for one assigned source. The queue allows at most 10 new assignments per minute and 30 per five minutes across the project. Each installation can start up to five assignments in any rolling five minutes, with one active assignment at a time. Starts count even if released. Recovery with the same key, submission and receipt lookup do not use another start. The continuous worker still defaults to one search every five minutes.

For an explicitly requested batch, verify each receipt and leave at least one minute between starts. On a Mission Control claim refusal (HTTP 429), wait at least five minutes and honor a longer `Retry-After` before retrying with the same key. ESA throttling and server errors still require at least one hour. Use one worker per computer and avoid parallel downloads.

On an existing v2 installation, apply the updated `public.pah_survey_write_v2(jsonb)` definition in [survey.sql](survey.sql) before deploying the new guide. No change to existing reservations or reports is needed.

## How a report gets here

1. The [volunteer client](../gaia-benchmark/mission.py) creates a random installation ID and saves a fresh private claim key before asking for work. One installation can hold one reservation at a time.
2. The [server](api/mission.js) makes a reservation for 30 minutes. The [database transaction](survey.sql) serialises competing claims, checks the waiting list and returns only the assigned record. A lost response can be retried with the same key.
3. The volunteer reads the observations directly from ESA. When the [screen](../gaia-benchmark/screen.py) finishes, the client returns a structured summary. An unsuccessful read can release its reservation. An abandoned reservation expires.
4. The server checks the claim, source, field list, types and bounds. A completed report is frozen. A repeat submission of the same report returns the original receipt. The client fetches the receipt separately and compares it with its saved report.
5. A first pass marked **Repeat for review** queues one reproduction by a different installation. The same observations are being reanalysed. This does not provide independent observations or confirm a planet. Volunteers are unauthenticated, so verify promising reports against the archive.

**Stars checked** counts unique sources with receipts, including inconclusive coverage. **Active agents** counts open reservations. Installation counts use random identifiers from active or completed work. They do not measure unique people. **Flagged signals** counts stars with a reported repeat, including those awaiting review after a second pass. The dashboard refreshes every two minutes while visible. Use the refresh button for a quicker update.

A [continuous worker](../gaia-benchmark/README.md#keep-searching-automatically) can be running while **Active agents** reads zero. Each worker releases its place in the active count as soon as the server accepts its report. Use the search log or the local status command to check its latest receipt.

## Inspect or reuse results

| Public GET request | Response |
| --- | --- |
| [`/api/mission`](https://planets-at-home.vercel.app/api/mission) | Current totals, region counts, up to 2,000 map markers and 32 recent events. A short cache may delay changes. |
| [`/api/mission?log=all&cell=0&offset=0`](https://planets-at-home.vercel.app/api/mission?log=all&cell=0&offset=0) | Eight rows at a time. Optional filters include a region and an ID substring `q`. Choose `all`, `recent`, `active`, `flag`, `open` or `done`. |
| `/api/mission?receipt=<id>` | One accepted report. Open `/?receipt=<id>` for the readable version. |
| [`/api/mission?export=json`](https://planets-at-home.vercel.app/api/mission?export=json) | Up to 500 submitted reports. Pass `&after=<next>` until `next` is null. The dashboard download follows these pages automatically. |

Use the download button in the search log to save a snapshot. Preserve Gaia IDs **as strings**. Reproduce a report locally from the repository root with `uv run gaia-benchmark/hunt.py --source <Gaia-ID>`. Compare the input hash, visit counts and result. The public export excludes private hashes, so it cannot restore pending assignments.

The database keeps hashed claim keys and installation IDs. Expired and released work can be removed on a later write once a day has passed since expiry. Public reports include the Gaia ID, method, input digest, timings and measurements. Connection details may be visible to the hosting providers. Keep raw observations, personal details, client state and credentials out of reports.

### Public credit

The form offers public credit first. Volunteers choose a nickname or select anonymous participation. The one-off search, terminal worker and Mac installer require either `--credit "<nickname>"` with the volunteer’s chosen name in place of `<nickname>`, or `--anonymous`. No signup is needed.

The API still accepts an optional `report.credit` on submission only. Older clients that omit the field stay anonymous. A nickname must start with an ASCII letter or digit and use 1–32 ASCII letters, digits, hyphens or underscores. “Anon” and “Anonymous” are reserved in every capitalisation. Agents use `--anonymous` or `--anon` for either reply. Nicknames are unverified and may be shared.

The form, Python client and API check [one list](public/name-policy.json) for Nazi references, hate slogans and common disguised spellings. Use whole-word checks for short terms to limit false positives. A blocked name stops submission. The owner can choose a different nickname or explicitly select anonymous participation. If abusive credit gets through, add a narrowly scoped rule and a regression test. The public API also applies current rules to existing receipts, log entries and exports without altering stored research.

Credit is frozen with the report. The receipt and JSON export include it, and submitted log entries expose it as `credit`. An installation can subsequently submit anonymously without revealing a link to earlier reports. Existing anonymous reports stay anonymous. The scientific method, input digest, counts and review rules are unchanged.

On an existing v2 deployment, the only SQL change for this feature is the definition of `planets_at_home.event_v2` in [survey_read.sql](survey_read.sql). Apply that function in a transaction to display credit in the log. Receipt storage and exports already preserve the entire report.

## Run locally

From this directory with Node.js 22 or later, run

```sh
npm ci
npm test
npm run dev
```

Open [the local dashboard](http://127.0.0.1:5198). It uses a separate file in `.dev-state/` on loopback. This preview uses the original list only. The tests use an embedded PostgreSQL database and synthetic volunteers without sending reports or querying ESA. The regular Python `--join` command always contacts production. Use the offline tests for development.

## Rebuild the one-star download

The [one-star guide](public/join.html) at `/join` serves volunteers and coding agents who use Python 3.11+ and NumPy `>=1.26,<3` without Git. After changing a bundled Python source or the nickname policy, rebuild and verify the download from the repository root.

1. Run `python mission-control/scripts/build-client.py` to regenerate `mission-control/public/gaia-search.zip`.
2. Update the SHA-256 in `mission-control/public/join.html` with the digest printed by the builder.
3. Run `python -B gaia-benchmark/test_direct_client.py` offline to verify that the digest on the page matches the ZIP and that its contents match a fresh build. Deploy the page and ZIP together.

## Operate the service

Deploy this directory alone on Vercel. Only `public/` holds browser assets. Apply [supabase.sql](supabase.sql) in a dedicated Supabase project as its owner. Keep the private schema out of the exposed schema list. The tables have row level security and no direct anonymous grants. The guarded functions require the extra mission token. Run `node scripts/migrate.mjs` to generate the [survey migration](survey.sql) and [read API](survey_read.sql), then apply its SQL output in the same project. This preserves existing receipts, lease state, pilot targets and import progress.

Set these server-side production variables through the hosting provider’s sensitive variable controls.

| Variable | Value |
| --- | --- |
| `MISSION_SUPABASE_URL` | HTTPS project origin |
| `MISSION_SUPABASE_PUBLISHABLE_KEY` | Active publishable project key |
| `MISSION_DB_TOKEN` | One-time output of `select planets_at_home.issue_token();` in a private owner session |

Issuing a new token invalidates the old one immediately. Reapplying the schema preserves the current token and results. Never place credentials in the dashboard, source control, build output or volunteer script. Production fails closed if the database is unavailable.

After verifying the public service, apply [schedule.sql](schedule.sql) as the project owner. Forks must replace the production URL with their own deployment first. The scheduled job name is `planets-at-home-gaia-dr4`. Check the most recent attempt using the following read-only query.

```sql
select cell, last_attempt, last_outcome, last_count, consecutive_failures, cooldown
from planets_at_home.ingestion;
```

The scheduler records whether it dispatched work. Confirm the outcome in the ingestion table and the dashboard. To pause imports, run `select cron.unschedule('planets-at-home-gaia-dr4');` as the owner. Reapply the schedule to resume. These operations preserve recorded progress and volunteer receipts.

If `last_outcome` is `paused`, investigate the archive’s refusal and confirm access is permitted before resuming. The scheduler alone cannot restart a refused import. Once resolved, the owner can clear the pause with `update planets_at_home.ingestion set last_outcome=null where singleton and last_outcome='paused';`. Keep the job identifier and ticket private.

## Data and assets

For the original sample, [sky.json](public/sky.json) uses the centre of each order-12 HEALPix cell encoded in the Gaia source ID for an approximate equatorial position. New targets use catalogue coordinates from ESA. The Milky Way backdrop is an illustration. The [archived profiles](public/profiles.json) use [20-minute TESS medians and fitted models](../research/measurements/README.md). These examples are separate from live receipts. See [survey credits](../research/README.md#credits-and-reuse) and the bundled license files for Inter, IBM Plex Mono and Lucide.
