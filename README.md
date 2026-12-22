# nau-web

[Explore the site](https://pedromagalhaes.github.io/nau-web/) · [Delivery architecture](https://github.com/pedromagalhaes/ai-delivery-sandbox/blob/main/docs/proposal.md)

This bilingual Vue 3 site explains the NAU delivery demo in English and
European Portuguese. The landing page explains the pipeline and security
limits. On Runs, visitors can filter the history and open real executions
in GitHub Actions. The requests are fictional. Deployment snapshots show actual runs.

## Where changes belong

- This repository owns page layout, routing, [translations](src/i18n), formatting
  and the [data model](src/data/types.ts).
- [nau-lib-ui](https://github.com/pedromagalhaes/nau-lib-ui) supplies components, design tokens and shared CSS.
- [nau-lib-core](https://github.com/pedromagalhaes/nau-lib-core) supplies shared logic and utilities.

The site uses published versions pinned in [package.json](package.json).
A library change needs a release and a separate dependency update here.

## How data reaches the site

The [Pages workflow](.github/workflows/deploy-pages.yml) runs on pushes to
main, manual dispatch and a daily schedule. During deployment the
[snapshot script](scripts/snapshot.ts) reads the sandbox run log, GitHub
issues and PRs, and npm package versions. It [validates the snapshot](src/data/validate.ts)
before writing the generated `src/data/data.json`. A failed snapshot stops
deployment and leaves the previous site available.

The browser reads bundled data. Local development and tests fall back to
[fictional runs](src/data/fixture.json) when the generated file is absent.
The Runs page includes dry runs. [Home metrics](src/data/stats.ts) count only
the configured production model, with distinct tickets, average reported
cost per run and the share of distinct PRs merged.

## Tickets and target repositories

The [sandbox](https://github.com/pedromagalhaes/ai-delivery-sandbox) has validated
a Jira homepage request targeting this repository. That read-only check
creates no PR or delivery record. The site does not submit tickets or start
the agent.

The reader supports mixed run logs. Historical records without `source` and
`targetRepo` default to `github-issue` and `ai-delivery-sandbox`. GitHub issue
numbers and Actions links always belong to the sandbox. New records include
both fields. For example, these fields identify a fictional Jira delivery:

```json
{ "source": "jira", "ticket": "NAU-40", "targetRepo": "nau-web", "prNumber": 37 }
```

Jira targets are `nau-web`, `nau-lib-ui` and `nau-lib-core`. The site shows
the key without a Jira link or free-text ticket content. The build looks up
the PR in the target repository and checks any supplied `prUrl` against it.
Use a null PR number for a run without a PR. Keep Jira content out of the
public run log itself, including reasons and check names.

Runs and run details identify the source and repository. Headline statistics
count tickets by source and ID and PRs by target and number. The fixture
exercises both formats. The Jira workflow currently checks the baseline only.

## Development

Use the pinned Node and pnpm versions. A local preview needs no Jira access.

```sh
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

Install Chromium once with `pnpm exec playwright install chromium` for the
desktop and mobile tests. Run each check separately.

```sh
pnpm lint
pnpm format:check
pnpm type-check
pnpm test
pnpm build-only
pnpm test:e2e
```
