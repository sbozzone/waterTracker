# Hydrate Better 💧

**Win your day early. Hydrate ahead.**

Hydrate Better is a React Native (bare CLI, TypeScript) mobile app that helps you
drink more of your daily water **earlier in the day**, so you can ease off
before an evening cutoff — fewer nighttime bathroom trips, less bloating, better
sleep. The core idea is a **front-loaded pace line**: instead of just showing a
daily total, the app shows where you *should* be right now. Being above the line
means you're winning the day early.

> Built without Expo. iOS-first, with Android support.

> **Web / Vercel:** a Next.js PWA version lives in [`web/`](./web), reusing this
> same `src/domain` logic. See [web/README.md](./web/README.md) for local dev and
> Vercel deployment (set the project's **Root Directory** to `web`).

---

## Highlights

- **One-minute setup** — daily goal, hydration cutoff time, and default vessel.
- **One-tap logging** — a big default-vessel button plus quick size chips.
- **Front-loaded pace line** — a concave target curve expects ~80% of your goal
  by midday, and the progress ring shows a pace tick so you instantly see
  *ahead / on track / behind*.
- **Adaptive reminders** — local notifications that start only after your first
  drink, recompute their spacing from how you're tracking, cluster earlier in
  the day, and stop at your cutoff.
- **Encouraging, never guilt-inducing** — warm copy and a calming, water-themed
  design. "Behind" is a gentle amber, never an alarming red.
- **Goal celebration** — confetti, a chime, and a positive message.
- **Streaks** — consecutive goal-met days (`src/domain/streak.ts`), shown as a
  flame badge on the web app's Home screen and as current/best stats in its
  History view.
- **Rotating hydration tips** — varied facts that avoid recent repeats.

---

## Architecture

All decision logic lives in **pure, dependency-free TypeScript** under
`src/domain/`, with `now` always injected (never read from the system clock
inside domain code). This makes the pace and reminder math fully deterministic
and unit-testable in plain Node — native modules are confined to thin adapters
in `src/services/`.

```
src/
  domain/      pure logic — types, time, units, progress, pace, reminders, goal, tips
  services/    native adapters — storage (AsyncStorage), notifications (Notifee), sound, permissions
  store/       zustand store (settings + today's log), persistence
  hooks/       useHydrationState, useReminderScheduler, useRotatingTip, useNow
  screens/     Splash, Onboarding, Home, Settings
  components/  WaterRing, PaceIndicator, QuickLogBar, TipCard, CelebrationOverlay, …
  data/        tips.json, vessels, messages, defaults
  theme/       calming design tokens
__tests__/     Jest suites for the domain logic
```

### Key libraries

| Concern | Library |
| --- | --- |
| Navigation | `@react-navigation/native` + `native-stack` |
| State | `zustand` |
| Persistence | `@react-native-async-storage/async-storage` |
| Local notifications | `@notifee/react-native` |
| Animation | `react-native-reanimated` (+ `react-native-worklets`) |
| Vector graphics | `react-native-svg` |
| Audio | `react-native-sound-player` |
| Confetti | `react-native-confetti-cannon` |
| Dates | `date-fns` |

---

## The algorithms

### Pace line (`src/domain/pace.ts`)

Let `f` be the fraction of the hydration window elapsed (from `startMinutes` to
`cutoffMinutes`). Rather than a linear target, the expected progress is shaped by
a concave curve:

```
paceShape(f, bias) = 1 - (1 - f)^(1 + 2 * bias)
```

With the default `bias = 0.65`, the exponent is ≈ 2.3, so at the window midpoint
(`f = 0.5`) the target is ≈ 0.80 of the goal. `expectedConsumedMl = goal *
paceShape(f, bias)`, and `paceStatus` compares actual vs. expected within a
tolerance of half a vessel (so a single drink of slack still counts as "on
track").

### Adaptive reminders (`src/domain/reminders.ts`)

Reminders are inactive until the first drink, after the cutoff, once the goal is
met, or when disabled. Otherwise the interval is:

1. `drinksNeeded = ceil(remaining / vessel)`
2. **Front-load compression:** `effectiveWindow = minutesLeft * (1 - bias *
   remainingFraction)` — squeezed hardest early in the day.
3. `raw = effectiveWindow / drinksNeeded`
4. **Pace correction:** behind → shorter, ahead → longer (`paceFactor = clamp(1
   + paceDelta / goal, 0.5, 1.5)`)
5. Clamp to `[minIntervalMin, maxIntervalMin]`.

The forward `schedule[]` recomputes the interval at each simulated step, so gaps
lengthen through the day — reminders naturally cluster in the morning and early
afternoon, then taper toward the cutoff.

---

## Getting started

> Requires Node ≥ 22 and the React Native environment set up per the
> [official guide](https://reactnative.dev/docs/environment-setup) (Xcode +
> CocoaPods for iOS, Android Studio + SDK for Android).

```bash
npm install

# iOS (primary target)
cd ios && pod install && cd ..
npm run ios

# Android
npm run android
```

### Sound asset

Goal-completion audio expects a `celebration.mp3`:

- **Android:** `android/app/src/main/res/raw/celebration.mp3`
- **iOS:** add `celebration.mp3` to the Xcode app target (bundled resource)

The app degrades gracefully if it's missing (confetti + message still show).

---

## Tests, types, lint

```bash
npm test            # Jest — pure domain logic (pace, reminders, progress, goal, tips, time)
npx tsc --noEmit    # TypeScript typecheck
npm run lint        # ESLint
```

The domain test suites are the core correctness proof and run anywhere, with no
device or native mocks required.

---

## Future enhancements

These are intentionally **not** in the first build, but the data model already
supports them (a 30-day `history` ring buffer is persisted):

- **History screen** — a past-days view (goal hit ✓/✗, daily total, completion
  time) backed by the stored daily snapshots.
- **Streaks in the native app** — the domain logic (`src/domain/streak.ts`) and
  the web UI ship today; surfacing the flame badge in the native Home/History
  screens is the remaining piece.
