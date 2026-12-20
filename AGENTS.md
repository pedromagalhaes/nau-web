# nau-web

The project site: a Vue 3 app in English and Portuguese, built on `@pedromagalhaes/nau-lib-ui` and `@pedromagalhaes/nau-lib-core`, deployed to GitHub Pages.

During local development, also read the shared workspace rules in `../AGENTS.md` when present.

## Rules

- Every visible string lives in `src/i18n/en.json` and `src/i18n/pt.json`, with the same keys in both.
- Data comes only from the build-time snapshot through `src/data/`; components never fetch anything at runtime. Use `fixture.json` in tests.
- Numbers, currency and dates go through the formatters in `src/data/format.ts`.
- No form, button or link that opens an issue or starts the agent.
- Colours, spacing and type come from the library tokens; do not hardcode values.
- Every change comes with a test next to the code, in `__tests__/`.

## Checks

`pnpm lint`, `pnpm format:check`, `pnpm type-check`, `pnpm test`, `pnpm build-only`, `pnpm test:e2e`.
