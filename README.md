# nau-web

The public site of the AI Delivery Sandbox: what the pipeline does, how it is kept safe, the packages it is built on, and real results from its runs. Live at https://pedromagalhaes.github.io/nau-web/.

Built with [`@pedromagalhaes/nau-lib-ui`](https://www.npmjs.com/package/@pedromagalhaes/nau-lib-ui) and [`@pedromagalhaes/nau-lib-core`](https://www.npmjs.com/package/@pedromagalhaes/nau-lib-core). The AI pipeline lives in [ai-delivery-sandbox](https://github.com/pedromagalhaes/ai-delivery-sandbox); pointing it at this repo is the next step, so for now changes here are made by hand.

## Data

Run data is captured at build time: `pnpm snapshot` reads the sandbox's `run-log` branch, its PRs and issues, and the npm registry, validates the result and writes `src/data/data.json` (not committed). Without it, the site and the tests use `src/data/fixture.json`, which has made-up runs of the same shape. The deploy runs on every merge to `main` and once a day.

## Development

```sh
pnpm install
pnpm dev
pnpm lint && pnpm format:check && pnpm type-check && pnpm test
pnpm build-only && pnpm test:e2e
```
