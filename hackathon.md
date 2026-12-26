# Hackathon log

- **Project:** The Resting World
- **Event:** Build Break
- **What it does:** A restorative world-building game that rewards screen-break habits with gentle island progression.
- **Live app:** https://eye-game-eta.vercel.app (production deployment updated from merged main commit `5933147a`)
- **Repo:** https://github.com/Charles98-deg/eye-wellness-game
- **Frontend:** Vercel
- **Convex deployment:** production `stoic-dinosaur-116` (US East, N. Virginia); production deploy completed successfully via GitHub Actions run 51985759539
- **Components:** none
- **Partner stack:** convex, sentry
- **Convex features:** schema, indexed table, query, mutation
- **Auth:** none
- **AI models:** none
- **Started:** 2026-12-26T12:27:04Z
- **Last updated:** 2026-12-26T19:30:00Z

## Partner evidence

- **Convex:** anonymous player progress schema, indexed lookup, state query, and persistence mutation are implemented (`convex/schema.ts`, `convex/game.ts`). The production deployment was created and the backend was deployed successfully through GitHub Actions. The builder configured `NEXT_PUBLIC_CONVEX_URL` in Vercel and redeployed. A live browser check observed the green `Cloud connected` indicator, completed a break, saved the reward, and saw the dew/break/day counters update. A separate reload-and-retrieve verification remains desirable.
- **Sentry:** official Next.js SDK initialized for browser and Node.js runtime, request-error capture, route-transition tracing, and React error boundaries; user-info collection is disabled and session replay is off (`src/instrumentation-client.ts`, `src/sentry.server.config.ts`, `src/instrumentation.ts`, `src/app/error.tsx`, `src/app/global-error.tsx`, `next.config.ts`). The builder reports that the project's DSN is configured in Vercel and the app was redeployed; event ingestion has not yet been independently verified.

## Log

### 2026-12-26 - 27af414
Initialized the Next.js, React, TypeScript, and Convex application foundation. Added the initial dependency manifest and development scripts (`package.json`).

### 2026-12-26 - da28ac6
Built the first playable Resting World interface: island setting, landmark discovery, dew progression, break settings, a low-attention timer flow, and local progress storage. Added the Convex player schema and state functions (`src/app/page.tsx`, `src/app/globals.css`, `convex/schema.ts`, `convex/game.ts`).

### 2026-12-26 - 8d1af90
Connected optional anonymous progress synchronization to Convex and added pause/resume handling for break sessions. Local storage remains the fallback when no Convex URL is configured (`src/app/page.tsx`).

### 2026-12-26 - working tree
Added project setup documentation and a GitHub Actions workflow for automated TypeScript and production-build verification. Completed the optional reminder flow with in-page nudges and permission-based browser notifications (`.github/workflows/ci.yml`, `src/app/page.tsx`).

### 2026-12-26 - working tree
Added Chromium end-to-end coverage for the core player journey: taking a break, earning dew, persisting progress after reload, pausing/resuming, and unlocking the first landmark. CI now runs browser tests after the production build (`e2e/game.spec.ts`, `playwright.config.ts`, `.github/workflows/ci.yml`).

### 2026-12-26 - working tree
Fixed the strict Playwright locator found during the first browser run and moved the theme color to Next.js viewport metadata to remove a build warning (`e2e/game.spec.ts`, `src/app/layout.tsx`).

### 2026-12-26 - working tree
Verified the app in GitHub Actions: dependency installation, TypeScript checks, production build, and all three Chromium end-to-end tests passed (`.github/workflows/ci.yml`, `e2e/game.spec.ts`).

### 2026-12-26 - Sentry integration
Added Sentry's Next.js SDK for client/server error monitoring, request-error capture, route-transition tracing, and user-facing error boundaries. Disabled user-info collection and left session replay off; monitoring is enabled in production after the builder configured the project DSN in Vercel and redeployed (`src/instrumentation-client.ts`, `src/sentry.server.config.ts`, `src/instrumentation.ts`, `src/app/error.tsx`, `src/app/global-error.tsx`, `next.config.ts`, `.env.example`, `docs/sentry-setup.md`).

### 2026-12-26 - release hardening (6a5a346)
Hardened break timing with an elapsed-time deadline and focus/visibility reconciliation; persisted break and reminder preferences; validated and recovered malformed local progress; made Convex status explicit with local-first fallback; improved accessible dialog and progress semantics; validated anonymous Convex state; and expanded Chromium coverage to eight end-to-end tests. Added lint to CI and corrected Next.js ESLint flat/legacy preset compatibility. GitHub Actions passed lint, TypeScript checks, production build, Chromium installation, and all eight end-to-end tests (run 51978814907). Release hardening was merged through pull request #1 and deployed to production.

### 2026-12-26 - dependency hardening (dab791f)
Updated the vulnerable transitive PostCSS dependency to the patched 8.5.23+ line using a scoped npm override without migrating the app from Next.js 15.5.9. Verified the dependency graph with npm audit: zero vulnerabilities. CI now enforces `npm audit --audit-level=high` as a release gate, in addition to lint, type-check, production build, and eight Chromium end-to-end tests (successful verification run 51979482078).

### 2026-12-26 - production release (5933147)
Merged the hardened release to `main` through PR #1. GitHub Actions passed the enforced dependency audit, lint, TypeScript checks, production build, and all eight Chromium end-to-end tests (run 51980043133). Vercel reported the production deployment successful, and the public app was inspected after deployment; it renders the updated `Saved on this device` status. Convex cloud persistence remains optional and inactive until a production deployment URL is configured. Sentry DSN is configured in Vercel per builder confirmation; event ingestion still needs to be checked in the Sentry project.


### 2026-12-26 - Convex production deployment
Created the production Convex deployment `stoic-dinosaur-116` in US East (N. Virginia). Added a manually triggered GitHub Actions deployment workflow using the repository secret `CONVEX_DEPLOY_KEY`; the successful run deployed the production schema and functions (run 51985759539). The builder configured `NEXT_PUBLIC_CONVEX_URL` in Vercel and redeployed. A live smoke test observed the app's green `Cloud connected` indicator, completed a short break, saved the reward, and saw the dew, break, and day counters update. A reload-and-retrieve check remains desirable.


### 2026-12-26 - playable progression release
Extended the island from four to seven discoverable landmarks, with new brook, firefly, and moonwell scene elements. Added reduced-motion-aware environmental animation and mobile scene sizing. Corrected the reward economy: players earn one dew per completed whole minute, early returns receive only fully completed minutes, and incomplete pauses never grant a full reward. Added discovery-specific return feedback and Playwright coverage for early returns and five-minute reward scaling. Gameplay rules and product guardrails are documented in `docs/gameplay-loop.md`. Verification is running in GitHub Actions.


### 2026-12-26 - playable world progression verification
The expanded reward and progression release passed GitHub Actions run 51994616692: dependency audit, lint, TypeScript, production build, Chromium setup, and all 11 Playwright end-to-end tests. Coverage includes earned rewards, early return fairness, 5-minute scaling, all seven landmark progression, seasonal transition at 20 dew, pause/resume, persistence, timer reconciliation, preferences, malformed state recovery, and mobile overflow.
