# EarlyTide — Web (PWA)

A **Next.js** progressive web app version of EarlyTide, deployable to **Vercel**.
It reuses the exact same pure domain logic as the native app — the pace line,
adaptive reminder scheduling, progress, and tips all come from `../src/domain`,
imported directly (no duplication). Only the UI shell and the platform adapters
(storage, notifications, sound) are web-specific.

```
web/
  app/            Next.js App Router (layout, page, global styles)
  components/      Splash, Onboarding, Home, Settings, Ring, PaceIndicator, …
  lib/            web adapters — storage (localStorage), notifications (Web
                 Notifications API), sound (Web Audio chime), useApp, useTip
  public/         manifest.webmanifest, service worker, icons
  ../src/domain   ← shared pure logic, imported via the "@/*" path alias
```

## Run locally

```bash
cd web
npm install
npm run dev        # http://localhost:3000
# production:
npm run build && npm run start
npm run typecheck  # tsc --noEmit (also runs during build)
```

## Deploy to Vercel

This app lives in the `web/` subfolder of the repo, so point Vercel at it:

1. **Import the repo** into Vercel (New Project → pick this repository).
2. Set **Root Directory** to `web`.
3. Framework preset auto-detects **Next.js**; leave build/output defaults.
4. Deploy. Every push to the branch gets a preview URL; production deploys on
   the production branch — same workflow as your other Vercel apps.

> The app imports shared code from `../src` via `experimental.externalDir`, which
> is already enabled in `next.config.mjs`. Vercel clones the whole repo, so the
> shared files are available at build time.

## What differs from native

| Capability | Native (Notifee) | Web (this app) |
| --- | --- | --- |
| Reminder **scheduling math** | shared `computeReminderPlan` | **identical** (same module) |
| Reminder **delivery** | OS-scheduled, fires in background | Web Notifications API; the next reminder is scheduled with a timer while the app is open/installed (browsers can't reliably fire scheduled local notifications in the background) |
| Goal sound | bundled mp3 | Web Audio API chime (synthesised, no asset) |
| Persistence | AsyncStorage | localStorage |
| Install | App Store / Play Store | "Add to Home Screen" (PWA, via the web manifest + service worker) |

Everything else — the front-loaded pace curve, the ring with its pace tick,
quick logging, the celebration, and rotating tips — behaves the same because it
runs the same domain code.
