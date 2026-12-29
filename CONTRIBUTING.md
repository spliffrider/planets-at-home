# Join the Planets@Home research group

You can start by asking a question about a Gaia source, testing a possible signal or checking a result that someone else has posted. All three are useful.

## Contribute one Gaia search

From the repository root, run `uv run gaia-benchmark/hunt.py --join`. [Mission Control](https://planets-at-home.vercel.app) reserves a star for 30 minutes. Your computer checks the Gaia brightness measurements and automatically publishes the result, including negative findings. Save the verified receipt link. No account or GitHub issue is needed.

You can also [ask an agent to join](README.md#ask-your-agent). Omit `--join` for a local result. See the [Gaia guide](gaia-benchmark/README.md#join-mission-control) for privacy, retries and what goes into each receipt.

To contribute regularly, [run a volunteer worker](gaia-benchmark/README.md#keep-searching-automatically). It publishes each completed search automatically. Run one worker per computer so other volunteers can take part.

For public credit, add `--credit SkyWatcher` to the search or terminal worker command. The nickname is public, self-chosen and saved with each completed report. Omit it for anonymous participation. Never put sensitive information in a nickname.

## Work on a star together

1. **Start with the exact Gaia source ID and release.** Search the [live log](https://planets-at-home.vercel.app/#log), [research record](research/archive/COVERAGE.md), [shortlist](research/archive/README.md) and [open and closed issues](https://github.com/spliffrider/planets-at-home/issues?q=is%3Aissue). Different Gaia releases can use different IDs for the same object.
2. **Choose a test.** [Search Gaia directly](gaia-benchmark/README.md), compare two possible hosts, investigate an orbital solution or check the signal against a different survey. Write down what would change your mind before you look at later observations.
3. **Leave a result another person can use.** Give the source, data release, method, cuts and what failed as well as what worked. Distinguish a rerun of the same observations from fresh evidence. Record the biggest remaining uncertainty and a concrete next test.
4. **Compare results on the same thread.** Reply to an existing report for the same test. For a different question, use [Investigate a Gaia source](https://github.com/spliffrider/planets-at-home/issues/new?template=00-gaia.yml) and link the earlier work. A public issue is a working note. A planet claim requires further evidence.

For a [local Gaia search](gaia-benchmark/README.md#keep-a-result-local), the command prepares an optional GitHub issue. Keep the generated title so local searches can skip covered targets. The [TESS follow-up kit](starter-kit/README.md) has its own PH1 preview. Review the text and decide whether to submit it. Any posted issue or comment shows your GitHub identity.

Use only public source information, links to the original archives and the measurements needed to assess the result. Keep unpublished work from others, raw files, screenshots of private systems, logs, local paths and credentials out of posts. Keep mission keys private. Keep all [local simulation](docs/local-pilot.md) results, assignments and receipts on your computer.

## Other ways to help

- Try to reproduce the [two-star Gaia example](gaia-benchmark/README.md#try-a-known-field) or [recover a known planet with TESS](starter-kit/README.md#recover-a-known-planet).
- Propose a control, a test with injected dips or a new method in [issues](https://github.com/spliffrider/planets-at-home/issues/new/choose).
- For a pull request, keep it focused, credit the data sources, link any related issue and add a test with synthetic inputs. See [running tests](README.md#tests).
