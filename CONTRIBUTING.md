# Contribute to Planets@Home

## Check one real star

Run [one PH1 task](starter-kit/README.md#one-real-check) or ask your agent to [help Sensi](AGENTS.md). Read the local review, then use the [summary preview](starter-kit/README.md#share-what-happened). If you wish to share, check open and closed issues for the PH1 ID and submit the generated report once. Keep its title unchanged. Each report includes instructions for reproducing it. A negative result is welcome.

GitHub issues are public, including your account name. Please share only the generated PH1 fields in a result issue. Leave out personal details, other unpublished research, raw observations, FITS files, private links, logs, screenshots and credentials. Avoid discovery claims.

## Check someone else’s work

Choose a [volunteer report](https://github.com/spliffrider/planets-at-home/issues?q=is%3Aissue%20%22TGLC%20check%22). Compare the kit version, sector numbers, file hashes, period and covered-event counts. A rerun on identical data checks reproducibility. Independent evidence requires other observations. If the results disagree, describe the discrepancy in the existing issue with the same limited fields.

## Try a control or simulation

- [Recover a known planet](starter-kit/README.md#recover-a-known-planet) or try the [offline exercises](starter-kit/README.md#practice-offline).
- For a simulated volunteer queue, start the [local dashboard](docs/local-pilot.md) on loopback and run `node volunteer.mjs` once. Each installation has its own queue. Keep all pilot results, keys and receipts local.
- Search for existing plans before opening **Plan a control or method**. Give a published control or synthetic test, the proposed method and how you would measure success. Plans are optional and do not reserve stars.

## Improve the tools

Choose **Offer help** or **Report a setup problem** in [new issue](https://github.com/spliffrider/planets-at-home/issues/new/choose). A good first task is to check installation on another operating system. Describe setup failures in your own words.

For a pull request, keep the change focused, credit public sources, link any relevant issue and use synthetic test inputs. See the [starter kit tests](README.md#tests), [pilot tests](docs/local-pilot.md#tests) and [local queue design](docs/survey.md).
