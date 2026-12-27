# Integration Improvement Roadmap — The Resting World

Prioritized strictly by real product integrity, privacy accuracy, and technical-judging impact. No integration theatre.

## Classification

### Essential (do before submitting to technical judges)

| # | Product / engineering problem | Current state | Minimal change | Complexity | Proof required |
|---|---|---|---|---|---|
| **E1** | **Broken RPC type safety** (`convex/_generated/api.ts` uses `anyApi`) | Zero compile-time check between `page.tsx` and `convex/game.ts` | Run `npx convex codegen` (via `convex dev`) and commit real generated types | Small | `convex/_generated/api.d.ts` uses `ApiFromModules`; `tsc --noEmit` passes |
| **E2** | **Sentry privacy defaults mismatch docs** | `userInfo: false` only; v11 defaults keep `cookies`, `httpHeaders`, `httpBodies`, `urlQueryParams` enabled | Explicitly set `cookies: false`, `httpBodies: []`, `urlQueryParams: false`, and strict `httpHeaders` in both Sentry init files | Small | Config diff + inspected Sentry test event payload |
| **E3** | **Invisible Convex sync failures** | `.catch()` in [src/app/page.tsx:279,291](src/app/page.tsx#L279) swallows errors and permanently disconnects sync | Classify expected offline (`!navigator.onLine` / abort / network) vs unexpected errors; send unexpected failures to `Sentry.captureException` with non-PII tags (`sync.op`, `cloud.connected`, `world.season`); add bounded retry | Small | Simulated server error creates Sentry issue; offline error does not |
| **E4** | **Unverified live Sentry & Convex prod state** | Both flagged unverified in `hackathon.md` | Verify reload-and-retrieve on `stoic-dinosaur-116`; capture 1 non-prod browser + 1 server Sentry event; configure `release` + `environment` | Small | Redacted dashboard screenshots + event IDs |
| **E5** | **Stale `hackathon.md` & live deployment** | `hackathon.md` stops before `0b40efb`; live Vercel build lags local tree | Refresh `hackathon.md` via `/buildbreak` workflow and redeploy Vercel only after explicit approval | Small | Matching SHA across `hackathon.md`, GitHub, and live URL |

### High-Value (turns Convex from a mirror into a trustworthy backend)

| # | Product / engineering problem | Current state | Minimal change | Complexity | Proof required |
|---|---|---|---|---|---|
| **H1** | **Client-trusted dew & unlocks** (`dew: 99999`, `moonwell` at `dew: 0`) | `saveState` accepts absolute client totals without verifying breaks or unlock costs | Add minimal `breakSessions` + `rewardClaims` tables and server mutations (`startBreak`, `completeBreak`, `claimReward` with idempotency key); derive `discovered` from `cost <= dew` inside the transaction; keep `localStorage` as offline fallback | Medium | `convex-test` proving duplicate claim rejected, early return (<60 s) yields 0, fake unlock impossible |
| **H2** | **No reactive Convex updates** | One-shot `client.query` in `useEffect` | Wrap app in `ConvexProvider` when URL is configured and use `useQuery` (or `client.onUpdate`) for live multi-tab / shared-ID updates | Small–Medium | Two tabs sharing one test `playerId` update live without reload |
| **H3** | **Phantom empty `players` rows & weak IDs** | Initial mount triggers `saveState` at `dew: 0`; `Math.random()` creates `playerId` | Skip initial no-op `saveState`; use `crypto.randomUUID()` for new anonymous IDs; add matching `playerId` check in `getState` | Small | Fresh passive visit creates 0 rows; valid UUID generated |
| **H4** | **Production source maps** | Optional vars in `next.config.ts`, absent from `.github/workflows/ci.yml` | Configure `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` in Vercel/CI and pass `release` SHA | Small | Unminified TypeScript frame in a preview Sentry event |
| **H5** | **Automated Convex tests in CI** | Zero unit/integration tests execute `convex/game.ts` directly | Add `convex-test` suite covering monotonic merge, validation, and (after H1) server-enforced claims | Small–Medium | Green CI step running `convex-test` |

### Optional (only if product scope expands)

- **Auth & cross-device recovery** (e.g., optional WorkOS or Convex Auth): only add if the builder wants login/account recovery. Current MVP explicitly documents anonymous per-browser identity.
- **Convex native Sentry integration / `convex-sentry` component**: high value **after** H1 puts meaningful server logic in Convex; Convex native Sentry requires Pro plan, while `convex-sentry` works on any tier for caught errors in actions/mutations.
- **Sentry `beforeSend` + `ignoreErrors` fine-tuning**: start with the minimal offline/abort filter in E3 and tune once real events arrive.

### Unnecessary (explicitly skip)

- **Session Replay:** conflicts with privacy-first low-attention wellness design (already correctly off).
- **`sentry.edge.config.ts`:** no Edge routes or middleware exist in this repo.
- **Heavy tables for keepsakes/seasons/settings:** keepsakes and seasons are pure deterministic functions of `dew`, and reminder preferences are intentionally device-local.
- **Full multiplayer / leaderboard / streak tables:** contradicts core product guardrails in `AGENTS.md` and `docs/gameplay-loop.md`.

## Recommended Execution Order

1. **E1 + E2 + E3 + H3** (one clean, small PR — real codegen, explicit v11 privacy lockdown, Sentry sync failure reporting + bounded retry, `crypto.randomUUID()`, skip phantom writes).
2. **H4 + E4** (wire `release`/`environment` + verify 1 non-prod browser & server Sentry event + verify live Convex reload-and-retrieve).
3. **H1 + H2 + H5** (server-authoritative `breakSessions` / `rewardClaims` + reactive `useQuery` + `convex-test` suite — this is the single biggest technical-judging leap).
4. **E5** (refresh `hackathon.md` and redeploy only with explicit go-ahead).
