# Integration Failure & Security Tests — The Resting World

Test date: 2026-12-27 · Environment: Local sandbox/Node (`bun`) + local Next.js `15.5.31` production server (`next start` on `127.0.0.1:3000`) · Production Convex/Sentry **not** modified.

## 1. Convex Scenario Matrix

Scenarios 1–7 were **actually executed locally** via `bun -e` mirroring the exact handler logic in [convex/game.ts:16-51](convex/game.ts#L16-L51). Client/persistence scenarios were verified via **Playwright E2E tests** run this session (`36/36` passing locally across `game.spec.ts`, `dew-accounting.spec.ts`, and `art-assets.spec.ts`).

| Scenario | Method | Observed actual result | Verdict |
|---|---|---|---|
| **Manipulated `dew = 99999` with `sessions = 0`** | Local simulation of `saveState` | Accepted: `{"playerId":"attacker1","dew":99999,"sessions":0,"days":0,"lastDay":"2026-12-27","discovered":["fern","moonwell"]}` | 🔴 **Confirmed integrity defect** (client is authority) |
| **Incoherent unlock (`dew = 0`, all 7 landmarks)** | Local simulation of `saveState` | Accepted: persisted all 7 landmarks including `moonwell` (`cost: 35`) at `dew: 0` | 🔴 **Confirmed integrity defect** (`cost <= dew` unchecked server-side) |
| **Dew above cap (`150000`)** | Local simulation of `saveState` | Clamped to `100000` | 🟡 Bounded only, not validated against earned breaks |
| **Rollback attempt (`dew: 50 → 5`, `days: 3 → 1`, earlier date)** | Local simulation of `saveState` | Kept `dew: 50`, `sessions: 10`, `days: 3`, `lastDay: "2026-12-27"` | ✅ Monotonic protection works |
| **Invalid `playerId` (`"abc"`, length < 8)** | Local simulation of `saveState` | Rejected: `Invalid anonymous player identifier.` (`getState` has **no** matching length check) | 🟡 Asymmetric validation |
| **`NaN` / negative / `Infinity` / bad date / fake landmark** | Local simulation of `saveState` | Sanitized to `dew: 0`, `sessions: 0`, `days: 0`, `lastDay: ""`, `discovered: ["fern", "pond"]` | ✅ Safe clamping/filtering |
| **Duplicate / repeated `saveState` (same totals)** | Local simulation of `saveState` | Idempotent: `dew` stayed `5`, `sessions` stayed `2` | ✅ Safe for exact repeats (not true claim-receipt idempotency) |
| **Unauthorized read/write by another player's `playerId`** | Code inspection (`convex/game.ts:9-51`) | No auth check: any caller with a valid `playerId` string can read via `getState` and inflate via `saveState`; client generates IDs with non-CSPRNG `Math.random()` (`src/app/page.tsx:67`) | 🔴 **Confirmed security gap** (inherent to unauthenticated anonymous IDs; exacerbated by weak RNG) |
| **Duplicate UI reward claim (same-tick double click)** | Playwright `dew-accounting.spec.ts:67` | Passed: `dew` increased by `1` only; `PENDING_KEY` & `SESSION_KEY` cleared | ✅ Verified locally |
| **Duplicate early return (same-tick double click at 65 s)** | Playwright `dew-accounting.spec.ts` (new regression test) | **Bug caught in audit**, fixed with `sessionCompletedRef`; test passed (`+1 dew`, not `+3`) | ✅ Fixed & verified locally |
| **59 s vs 65 s early return boundary** | Playwright `dew-accounting.spec.ts:90` | Passed with frozen clock (`pauseAt` + `runFor`): `59 s → 0 dew`, `65 s → 1 dew` | ✅ Verified locally |
| **Deferred dew across reload & later break** | Playwright `dew-accounting.spec.ts:42` | Passed (`2 dew` preserved across reloads, collected once, gone after reload) | ✅ Verified locally |
| **Paused time across reload** | Playwright `dew-accounting.spec.ts:146` | Passed (`00:30` preserved across `120 s` paused wait + reload; earned `1 dew`) | ✅ Verified locally |
| **Completion while tab away** | Playwright `dew-accounting.spec.ts:162` | Passed (expired deadline converts to pending `1 dew` once across repeated reloads) | ✅ Verified locally |
| **Failed `saveState` mutation / lost response** | Code inspection (`src/app/page.tsx:287-294`) | `.catch()` permanently sets `cloudConnected = false`, shows toast, **never retries**, **never logs to Sentry**. Lost-response retry is safe because `saveState` is monotonic | 🟡 Needs retry + Sentry capture |
| **Offline operation (`NEXT_PUBLIC_CONVEX_URL` unset)** | Playwright full suite (no `.env.local`) | Passed: app runs fully local with `Saved on this device` | ✅ Verified locally |
| **Concurrent browser tabs (same `playerId`)** | Code inspection (`src/app/page.tsx:258`) | One-shot `client.query` on load only — no reactive subscription; `localStorage` changes are not synced via `storage` event either | 🟡 Eventual merge only on reload |

## 2. Sentry Scenario Matrix

No live Sentry DSN or dashboard access was available in this session, so **ingestion could not be tested against Sentry cloud**. Results below reflect executed local inspection + SDK type verification.

| Scenario | Method | Observed actual result | Verdict |
|---|---|---|---|
| **Browser exception capture** | Code inspection + `next build` | `Sentry.init` enabled only when `NEXT_PUBLIC_SENTRY_DSN` is truthy; **not activated locally** | ⚠️ Unverified in live project |
| **Server exception / `onRequestError`** | Code inspection + `next build` | Registered in [src/instrumentation.ts](src/instrumentation.ts) (`register()` + `captureRequestError`) | ⚠️ Unverified in live project |
| **React error-boundary capture** | Code inspection | Both `error.tsx` and `global-error.tsx` invoke `Sentry.captureException(error)` | ⚠️ Unverified (not triggered against DSN) |
| **Convex sync failure capture** | Code inspection (`src/app/page.tsx:279,291`) | **Not reported to Sentry at all** — swallowed in `.catch()` | 🔴 **Confirmed observability defect** |
| **Missing production source maps** | Code inspection (`next.config.ts`, `.github/workflows/ci.yml`) | `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` absent in CI workflow; Vercel presence unverified | ⚠️ Likely minified stack traces |
| **Incorrect environment / release attribution** | Code inspection (`src/instrumentation-client.ts`, `src/sentry.server.config.ts`) | Neither `environment` nor `release` is set explicitly | 🟡 Events lack explicit env/release tags |
| **Expected network / offline errors** | Code inspection | No `beforeSend` or `ignoreErrors` filter exists | 🟡 Noise risk once sync reporting is added |
| **Sentry v11 privacy defaults** | Installed `.d.ts` inspection (`@sentry/core` `datacollection.d.ts`) | `userInfo: false` set; `cookies`, `httpHeaders`, `httpBodies`, `urlQueryParams`, `databaseQueryData`, `queues` remain at permissive defaults | 🔴 **Confirmed privacy-doc mismatch** |
| **Sentry ingestion failure** | Code inspection | SDK fails open; game keeps running without blocking UI | ✅ Safe fail-open design |

## 3. Verification Commands Executed This Session

- `bun run typecheck` → exit `0`
- `bun run lint` → exit `0` (0 errors, 8 warnings)
- `bun run build` → exit `0` (`/` `40.8 kB`, `211 kB` First Load JS, `4/4` static pages)
- `bunx playwright test --workers=2` against `next start` (`127.0.0.1:3000`):
  - `e2e/game.spec.ts`: `23/23` passed
  - `e2e/dew-accounting.spec.ts` (re-run after test + `sessionCompletedRef` fix): `9/9` passed
  - `e2e/art-assets.spec.ts` (re-run after `seed()` race fix): `4/4` passed
- Local `bun -e` simulation of `convex/game.ts` `saveState` edge cases (7 cases above)
