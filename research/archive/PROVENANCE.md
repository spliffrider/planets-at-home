# Research dates and file hashes

[Shortlist](README.md) · [Research diary](DIARY.md) · [Run log](RUNS.md) · [File manifest](provenance.csv)

The research record covers **7–28 December 2026**. It contains 249 reports, including negative and inconclusive results. Of the 280 runs in the log, 235 have reports, 44 have inventory records only and one was empty. Five [target lists](COVERAGE.md#search-by-target) contain 5,614 rows. A star can appear in more than one search.

No new planet was confirmed. The dates show how the project recorded its work. Establishing who first identified a signal would require independent evidence and a review of prior work.

## Three kinds of date

| Record | Meaning |
| --- | --- |
| [Diary](DIARY.md) and [run log](RUNS.md) | The diary follows research milestones in Central European Time (UTC+01:00). Each run date comes from its original directory name. A run can cross midnight, and a report can be written later. |
| [Archive requests](ARCHIVES.md) | There are 11,937 recorded requests. The 11,782 with a `utc` field span 7 December 2026 at 20:26:26 UTC through 28 December 2026 at 03:10:38 UTC, shown here to the second. Inventories preserve the recorded precision. These times concern archive access. They can include retries and failures. The observations themselves may be years older. |
| [File manifest](provenance.csv) | Nine commits to the source log span 12 December 2026 at 00:26:43 CET through 28 December 2026 at 04:13:13 CET. The initial import included earlier work. Each source file has its own first and last recorded change. |

Git dates come from the committer timestamp on the original project record. They can be set by the author of the commit. They do not independently verify discovery, completion or publication times. The public repository records the publication of this snapshot separately.

## Check a released file

The [CSV manifest](provenance.csv) covers every file in this directory tree except the manifest itself. To check a file, calculate its SHA-256 digest and compare it with the `sha256` column. For example, in `research/archive` run `shasum -a 256 DIARY.md`. Use the released bytes with LF line endings. Changing even a single line ending changes the digest.

| Field | Meaning |
| --- | --- |
| `path` | File path relative to this directory. |
| `first_commit_iso` | Earliest source commit that added this path, in ISO 8601 with its original UTC offset. |
| `last_commit_iso` | Latest source commit that added or modified this path. Equal dates indicate a single recorded version. |
| `bytes` | Public file size in bytes. |
| `sha256` | SHA-256 digest of the public file after editing and navigation changes. |

The two commit fields are empty for this guide, which was written for the public release. The dates for edited reports refer to the underlying source documents. They exclude the later editorial work. The manifest uses Git history throughout and ignores filesystem creation and modification times.

## Follow the evidence

Each `inventory.jsonl` contains one JSON object per line. A link ending in `#L42` points to line 42 of that run’s inventory. The 279 inventories hold 36,752 entries for source files, including original reports, measurements, query receipts, inputs and intermediate products. A report’s inventory hash covers its original bytes, before the research log added links. Use the public manifest for the version you are reading.

References to scripts, figures and raw observations identify the materials used in the original research. The inventories preserve their relative filenames, sizes and hashes. The files themselves may be outside this archive. Historical methods and command options describe the original workflow. They require the original inputs and software. Survey data and third-party work retain their source attribution and terms.

The public edition omits hardware and personal profile details, source repository identities and maintenance instructions. It also replaces local launcher commands with references to the relevant inventory records and converts figure embeds into links. The [coverage guide](COVERAGE.md#reading-the-evidence) explains how to use the reports and distinguish failed requests from empty results.
