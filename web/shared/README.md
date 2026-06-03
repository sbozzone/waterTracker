# Vendored shared logic

These folders (`domain/`, `data/`, `theme/`) are a **copy of the repo's
`../../src/{domain,data,theme}`** — the pure, framework-agnostic logic shared
with the native app (pace line, adaptive reminders, progress, tips, units).

They're vendored here (rather than imported from `../src`) so the web app is
fully self-contained and deploys to Vercel with no dependency on files outside
the `web/` root directory.

**This is the single source of truth's mirror — don't edit these files directly.**
Change the originals under `src/` (which the Jest suite tests), then re-sync:

```bash
cd web
npm run sync:shared
```
