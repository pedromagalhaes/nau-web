# nau-web

[Explore the site](https://pedromagalhaes.github.io/nau-web/) · [Delivery architecture](https://github.com/pedromagalhaes/ai-delivery-sandbox/blob/main/docs/proposal.md)

This bilingual Vue 3 site explains the NAU delivery demo in English and
European Portuguese. The landing page explains the pipeline and security
limits. On Runs, visitors can filter the history and open real executions
in GitHub Actions. The requests are fictional. Deployment snapshots show actual runs.

## Explore the site

- [Home](https://pedromagalhaes.github.io/nau-web/#/) walks through the five stages from Jira approval to human review. Open each stage for a visual example.
- [Run history](https://pedromagalhaes.github.io/nau-web/#/runs) lets you filter and sort records. Links on real runs open the original GitHub Actions execution.

## Where changes belong

- This repository owns page layout, routing, [translations](src/i18n), locale selection
  and the [data model](src/data/types.ts).
- [nau-lib-ui](https://github.com/pedromagalhaes/nau-lib-ui) supplies components, design tokens and shared CSS.
- [nau-lib-core](https://github.com/pedromagalhaes/nau-lib-core) supplies shared logic and utilities.

## Shared packages

The site pins Core 0.2.0 and UI 0.4.0 in [package.json](package.json).
Both packages install from npm with the site's lockfile. UI supplies shared
controls and timelines. Core handles motion, sorting and formatting. The
site owns delivery diagrams, routing, translations and run filters.

After a library release, update the pinned version and lockfile together
and test the site in an isolated checkout.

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

The [sandbox](https://github.com/pedromagalhaes/ai-delivery-sandbox) checks
approved Jira transitions without starting an agent. The owner can separately
authorize one delivery. For example, [NAU-4](https://github.com/pedromagalhaes/nau-web/pull/4)
changed the homepage headline in both languages. Visitors can inspect outcomes
on the site. The site cannot submit a ticket or start a delivery.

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

The fixture exercises both record formats. Ticket counts use the source
and identifier. Pull request counts use the target repository and PR number.

## Planned work

The [delivery roadmap](https://github.com/pedromagalhaes/ai-delivery-sandbox/blob/main/docs/proposal.md#implementation-order)
covers target discovery and Jira status updates. Each delivery currently
writes to a single explicit target.

## Review and merge

Every change to `main` requires a pull request and passing CI. The
[owner check](.github/workflows/owner-review.yml) runs after PR checks and
review events. For changes from a contributor or the delivery App, the
repository owner must approve the latest commit. New commits require fresh
approval. Owner-authored changes still need passing checks.

Only administrators can merge through a PR. The owner is the sole
administrator. Revisit this restriction before adding another administrator.

## Public CI

Use fictional records only. CI runs browser tests without traces or uploaded
HTML reports. Reproduce failures locally. The snapshot accepts only reviewed
Jira model identifiers and matching run references. Update the allowlist and
its tests before rolling out another model.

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
