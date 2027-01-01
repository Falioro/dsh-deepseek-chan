# Contributing

Thanks for helping improve DeepSeek Chan!

## Requirements

- Node.js **20+** (zero external npm dependencies)

## Workflow

1. Edit source modules in `src/` (never edit generated `client.js` by hand).
2. Regenerate the classic-script bundle:
   ```bash
   npm run build
   ```
3. Run all checks before opening a pull request:
   ```bash
   npm run check
   ```
   This runs `node --check index.js`, `node --check client.js`, `npm run build:check`, and `npm test`.
4. Keep `EN` / `FR` dictionaries in `src/constants.js` and `README.md` / `README.fr.md` in sync.
5. Keep the plugin strictly **client-only**, **zero-dependency**, **no network calls**, and **inline SVG + CSS keyframes** (`translate`-only animations inside `viewBox="0 0 120 120"`).
6. Smoke-test visually in DSH on both dark and light themes (and narrow width `<= 520px`).

## Commit convention

Use concise conventional commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore(ci):`).
