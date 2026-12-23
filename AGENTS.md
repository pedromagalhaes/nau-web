# nau-web

The project site: a Vue 3 app in English and Portuguese, built on `@pedromagalhaes/nau-lib-ui` and `@pedromagalhaes/nau-lib-core`, deployed to GitHub Pages.

## Rules

- Every visible string lives in `src/i18n/en.json` and `src/i18n/pt.json`, with the same keys in both.
- Data comes only from the build-time snapshot through `src/data/`; components never fetch anything at runtime. Use `fixture.json` in tests.
- Numbers, currency and dates go through the formatters in `src/data/format.ts`.
- No form, button or link that opens an issue or starts the agent.
- Colours, spacing and type come from the library tokens; do not hardcode values.
- Every change comes with a test next to the code, in `__tests__/`.
  For R0 copy-only edits to existing strings in `src/i18n/en.json` and `src/i18n/pt.json`, existing tests suffice if they exercise the affected UI state and assert each changed translation key.
  Verify both locales and preserve keys, placeholders, markup, links and behaviour.
  If coverage is insufficient, add or update a focused test or request clarification if the ticket forbids it.
  All required checks still apply.

## Checks

`pnpm lint`, `pnpm format:check`, `pnpm type-check`, `pnpm test`, `pnpm build-only`, `pnpm test:e2e`.
