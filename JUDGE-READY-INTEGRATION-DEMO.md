# Judge-Ready Integration Demo — The Resting World

> [!IMPORTANT]
> **Status notice:** The scripts below separate **what works today** from **what must be configured/verified before demoing live to judges**. Do **not** crash production (`eye-game-eta.vercel.app`) during demos — use a dedicated dev/preview deployment and a throwaway test `playerId`.

## Part A — Convex Demonstration (Dev / Test Deployment)

### What you can demonstrate today (current code)

1. **Setup:** Start a dev Convex deployment (`npx convex dev`), set `NEXT_PUBLIC_CONVEX_URL` in `.env.local`, and run `npm run dev`.
2. **Real player record created & queried:**
   - Open the app in a browser with fresh storage.
   - Verify the status line reads `Cloud connected`.
   - Open DevTools → Network (or Convex Dashboard → Data → `players`) and observe `api.game.getState` returning `null` followed by `api.game.saveState` creating a document for the anonymous `playerId`.
3. **Completed break produces dew & updates DB:**
   - Take a 1-minute quiet break (do not rely on client clock spoofing in front of judges — explain the wall-clock deadline).
   - Click **Grow my world**.
   - Show `players` row updating: `dew: 1`, `sessions: 1`, `days: 1`, `lastDay: YYYY-MM-DD`, `discovered: ["fern"]`.
4. **Refresh restores progress:**
   - Reload the page (or clear only `resting-world-v1` while keeping the same `playerId` in test state — do **not** clear `playerId`).
   - Show `api.game.getState` fetching the persisted record and the UI displaying `1 dew`.
5. **Monotonic protection demo (honest scope):**
   - In Convex Dashboard → Functions → `game:saveState`, submit `{ playerId: "<demo-id>", dew: 0, sessions: 0, days: 0, lastDay: "2020-01-01", discovered: ["invalid-id"] }`.
   - Show the record stays at `dew: 1`, `sessions: 1`, `days: 1`, `discovered: ["fern"]`.
   - **Be candid:** do **not** claim today's `saveState` prevents inflated client values (`dew: 99999`) or validates `cost <= dew`. To demo rejection of duplicate/invalid **claims**, first implement the server-authoritative `breakSessions` + `claimReward` mutations from [INTEGRATION-IMPROVEMENT-ROADMAP.md](INTEGRATION-IMPROVEMENT-ROADMAP.md).

## Part B — Sentry Demonstration (Non-Production Only)

### Pre-requisites before this demo works

1. Set `NEXT_PUBLIC_SENTRY_DSN` in a **non-production** preview/local environment (never crash prod).
2. Add explicit `environment`, `release`, and full `dataCollection` lockdown in `src/instrumentation-client.ts` and `src/sentry.server.config.ts`.
3. Optionally configure `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` in Vercel/CI so stack traces resolve to original TypeScript lines.

### Reproducible demo flow (once configured)

1. **Browser exception:** Trigger a controlled test error inside a local/preview-only debug action or React error boundary (remove before merging to prod). Confirm [src/app/error.tsx](src/app/error.tsx) renders its recovery screen (`"We lost our place for a moment."`) while preserving local world state.
2. **Server / request exception:** Hit a temporary preview-only failing route handler and confirm `onRequestError` in [src/instrumentation.ts](src/instrumentation.ts) sends the server event separately.
3. **Inspect in Sentry Issues:**
   - Correct project, `environment` (`preview` or `development`), and `release` commit SHA.
   - Confirm privacy compliance: **no** IP/user info, **no** cookies, **no** request bodies, **no** personal data.
   - Show non-PII diagnostic tags (`app.phase`, `sync.op`, `cloud.status`, `world.season`) once added.
   - Show readable TypeScript stack frames (if source maps uploaded) and walk through how a developer traces a Convex sync failure vs an ignored offline error.

## Checklist Before Presenting to Judges

- [ ] Re-run `npx convex codegen` so real generated types are committed.
- [ ] Verify live `stoic-dinosaur-116` row reload-and-retrieve in Convex Dashboard.
- [ ] Capture ≥ 1 browser and ≥ 1 server event in Sentry Issues (non-prod) and record event URLs/screenshots (redacted).
- [ ] Refresh [hackathon.md](hackathon.md) with latest commits (`0b40efb` + current visual/dew fixes) and redeploy Vercel only after explicit approval.
- [ ] Confirm GitHub repository `Charles98-deg/eye-wellness-game` is public.
