# Contributing

Thanks for helping improve Kohli Analytics. This project is data-first: most numbers on the site are derived artifacts, so changes to data or derivation need extra care.

## Local setup

Node 22 (see `.nvmrc`, matching CI).

```bash
npm ci
npm run dev
```

Copy `.env.example` to `.env.local` only if you need the optional live-fixtures key; the site works without it.

## Before opening a pull request

```bash
npm test                      # analytics unit/regression tests
npm run test:data-integration
npm run test:experience       # dashboard, discovery, quiz and archive model tests
npm run lint
npm run build
```

## Data changes

- Never hand-edit files under `data/derived/` or `public/data-dictionary.json`. Change the source data or the derivation script, then regenerate:

  ```bash
  npm run analytics:derive
  npm run data:verify
  npm run validate:data
  ```

- If you add or correct a match, cite the scorecard source in the pull request and include the regenerated artifacts in the same pull request so CI verification passes.
- Clutch-model changes must re-run `npm run clutch:calibrate` and explain the calibration impact; do not tune constants to make a single innings look better.

## Style

Match the existing code style (`.editorconfig` covers indentation and line endings) and keep each pull request to one concern.
