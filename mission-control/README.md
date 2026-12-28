# Mission Control for Planets@Home

[Dashboard](https://planets-at-home.vercel.app) · [Join a search](../gaia-benchmark/README.md#join-mission-control) · [Keep searching](../gaia-benchmark/README.md#keep-searching-automatically) · [Public JSON export](https://planets-at-home.vercel.app/api/mission?export=json)

The current campaign asks whether a star fades repeatedly in **Gaia DR4 G-band observations**. The first pass of `gaia-g-v1` uses each distinct Gaia ID in the [variability index](../research/archive/targets/TESS.md) once. A previous search with another instrument or method answers a different question. The [archive](../research/archive/README.md) records those earlier tests.

## How a report gets here

1. The [volunteer client](../gaia-benchmark/mission.py) creates a random installation ID and saves a fresh private claim key before asking for work. One installation can hold one reservation at a time.
2. The [server](api/mission.js) reads a versioned snapshot from the [Supabase database](supabase.sql). A reservation lasts 30 minutes. If two requests try to change the same version, only one can commit. The other rechecks availability. A lost response can be retried with the same key.
3. The volunteer reads the observations directly from ESA. When the [screen](../gaia-benchmark/screen.py) finishes, the client returns a structured summary. An unsuccessful read can release its reservation. An abandoned reservation expires.
4. The server checks the claim, source, field list, types and bounds. A completed report is frozen. A repeat submission of the same report returns the original receipt. The client fetches the receipt separately and compares it with its saved report.
5. A first pass marked **Repeat for review** queues one reproduction by a different installation. The same observations are being reanalysed. This does not provide independent observations or confirm a planet. Volunteers are unauthenticated, so verify promising reports against the archive.

**Stars checked** counts unique sources with receipts, including inconclusive coverage. **Active agents** counts open reservations. Installation counts use random identifiers from active or completed work. They do not measure unique people. **Flagged signals** counts stars with a reported repeat, including those awaiting review after a second pass. The dashboard refreshes every two minutes while visible. Use the refresh button for a quicker update.

A [continuous worker](../gaia-benchmark/README.md#keep-searching-automatically) can be running while **Active agents** reads zero. Each worker releases its place in the active count as soon as the server accepts its report. Use the search log or the local status command to check its latest receipt.

## Inspect or reuse results

| Public GET request | Response |
| --- | --- |
| [`/api/mission`](https://planets-at-home.vercel.app/api/mission) | Current counts and search log. A short cache may delay changes. |
| `/api/mission?receipt=<id>` | One accepted report. Open `/?receipt=<id>` for the readable version. |
| [`/api/mission?export=json`](https://planets-at-home.vercel.app/api/mission?export=json) | All submitted reports, including negative findings and follow-ups. |

Use the download button in the search log to save a snapshot. Preserve Gaia IDs **as strings**. Reproduce a report locally from the repository root with `uv run gaia-benchmark/hunt.py --source <Gaia-ID>`. Compare the input hash, visit counts and result. The public export excludes private hashes, so it cannot restore pending assignments.

The database keeps hashed claim keys and installation IDs. Expired and released work can be removed on a later write once a day has passed since expiry. Public reports include the Gaia ID, method, input digest, timings and measurements. Connection details may be visible to the hosting providers. Keep raw observations, names, client state and credentials out of reports.

## Run locally

From this directory with Node.js 22 or later, run

```sh
npm ci
npm test
npm run dev
```

Open [the local dashboard](http://127.0.0.1:5198). It uses a separate file in `.dev-state/` on loopback. The tests simulate volunteers and the database without sending any reports. The regular Python `--join` command always contacts production. Use the offline tests for development.

## Operate the service

Deploy this directory alone on Vercel. Only `public/` holds browser assets. Apply [supabase.sql](supabase.sql) in a dedicated Supabase project as its owner. Keep the private schema out of the exposed schema list. The tables have row level security and no direct anonymous grants. Only two guarded functions accept calls through the Data API.

Set these server-side production variables through the hosting provider’s sensitive variable controls.

| Variable | Value |
| --- | --- |
| `MISSION_SUPABASE_URL` | HTTPS project origin |
| `MISSION_SUPABASE_PUBLISHABLE_KEY` | Active publishable project key |
| `MISSION_DB_TOKEN` | One-time output of `select planets_at_home.issue_token();` in a private owner session |

Issuing a new token invalidates the old one immediately. Reapplying the schema preserves the current token and results. Never place credentials in the dashboard, source control, build output or volunteer script. Production fails closed if the database is unavailable. The current version reads a snapshot of this bounded campaign. Monitor database egress and hosting usage before opening larger campaigns.

## Data and assets

[sky.json](public/sky.json) uses the centre of each order-12 HEALPix cell encoded in the Gaia source ID for an approximate equatorial position. Use catalogue coordinates for astronomy. The Milky Way backdrop is an illustration. The [archived profiles](public/profiles.json) use [20-minute TESS medians and fitted models](../research/measurements/README.md). These examples are separate from live receipts. See [survey credits](../research/README.md#credits-and-reuse) and the bundled license files for Inter, IBM Plex Mono and Lucide.
