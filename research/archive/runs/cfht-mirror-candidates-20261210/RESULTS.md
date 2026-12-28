# CFHT CANFAR mirror: archive coverage was not verified

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

The [alternate CANFAR TAP service](https://sc2.canfar.net/sc2tap/) returned valid CSVs and a public SPIRou metadata series for Gl 617 B (12 entries in a 14-day span); the primary [CADC TAP](https://www.cadc.hia-iha.nrc.gc.ca/en/doc/tap/) returned service errors during this test. The mirror returned zero spectra in 30″ footprint queries for TIC 144820018 and HIP 64443, but also zero for LP 768-113, for which the primary archive previously returned [123 metadata rows](../gaia-independent-nss-20261209/inventory.jsonl#L277), mostly listing future release dates. The tested mirror coverage is not equivalent to the primary archive and cannot establish absence of public spectra at the two lead targets. It adds no usable mass or orbit measurement. No proprietary products were downloaded or requested.

[Query and result receipts](inventory.jsonl#L2) · [Public SPIRou metadata sample](inventory.jsonl#L10) · retrieval code (`query_cfht_mirror_candidates.py`).
