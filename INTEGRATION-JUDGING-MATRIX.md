# Integration Judging Matrix — The Resting World

Assessment date: 2026-12-27 · Repo HEAD: `0b40efb` (plus local uncommitted changes) · Mode: Read-only audit

> [!NOTE]
> **Scope limitation:** Build Break (`buildbreak.sh`) publishes submission eligibility rules and a partner verification model, **not** a publicly weighted numeric rubric. Rows below separate **verified official Build Break requirements** from **labelled engineering evaluation criteria** used for this assessment. No dashboard access to Convex (`stoic-dinosaur-116`), Sentry, or Vercel was available in this session; service-side claims are marked unverified.

## 1. Official Build Break Eligibility & Partner Requirements

Sources checked this session: `buildbreak.sh` / `waynesutton/buildbreak` public references, Luma event rules, and local [.agents/skills/buildbreak/SKILL.md](.agents/skills/buildbreak/SKILL.md) + [references/partners.md](.agents/skills/buildbreak/references/partners.md).

| Official requirement | Evidence in repo / verified state | Status |
|---|---|---|
| **Required stack:** Convex + ≥ 1 Build Break partner | `convex` (`1.52.0` installed, `convex/schema.ts`, `convex/game.ts`) and `@sentry/nextjs` (`11.29.0` installed, `src/instrumentation*.ts`, `src/sentry.server.config.ts`, `src/app/error.tsx`, `src/app/global-error.tsx`, `next.config.ts`) | ✅ Satisfied in source |
| **New app (≥ 2026-12-14)** | Earliest git commit `27af414` is `2026-12-26 12:27:04 +0000` | ✅ Satisfied |
| **Public GitHub repo** | Remote `origin` is `https://github.com/Charles98-deg/eye-wellness-game.git` (public visibility not re-checked over network) | ⚠️ Confirm visibility manually |
| **Live deployed URL** | `hackathon.md` records `https://eye-game-eta.vercel.app` (from older commit `5933147a`; local uncommitted work is **not** deployed) | ⚠️ Stale vs local tree |
| **Root `hackathon.md` build log** | Present and tracked at [hackathon.md](hackathon.md), but **stale**: last updated `2026-12-26T19:30:00Z`; omits `0b40efb` island rebuild, keepsakes, anime art pipeline, and `sessionCompletedRef` fix | ⚠️ Needs refresh before submission |
| **Genuine partner usage (not bare dependency)** | Both `convex` and `@sentry/nextjs` have real runtime imports and initialization, though **depth** is shallow (see §2–§3) | 🟡 Shallow integration |

## 2. Engineering Evaluation Criteria Matrix

*(Labelled engineering criteria — not official Build Break weights.)*

| Criterion | Expected evidence for strong judging | Convex actual state | Sentry actual state |
|---|---|---|---|
| **Installation** | Official SDK in `package.json`, installed and compiling | `convex` `1.52.0` (`^1.31.6`) installed; `tsc --noEmit` exits 0 | `@sentry/nextjs` `11.29.0` installed; `tsc --noEmit` exits 0 |
| **Connectivity** | Active prod/dev connection proven by code + live record/event | `hackathon.md` logs prior `Cloud connected` smoke check on `stoic-dinosaur-116`, **no dashboard/reload proof this session** | `hackathon.md` logs builder says DSN is in Vercel; **no captured event verified** |
| **Actual product usage** | Integration owns or observes core player flows | Optional mirror behind `NEXT_PUBLIC_CONVEX_URL`; `localStorage` owns gameplay (`src/app/page.tsx`) | Only `error.tsx`, `global-error.tsx`, and `onRequestError` call Sentry; **zero** manual capture on Convex sync failures |
| **Platform capability usage** | Proper idiomatic APIs (codegen, reactivity, transactions, tags, source maps) | Uses `anyApi` stub (`convex/_generated/api.ts`), one-shot `client.query` (no `useQuery`), client-trusted `saveState` | Missing `release`, `environment`, `beforeSend`, custom tags, `sentry.edge.config.ts`, and CI source-map env vars |
| **Security & privacy** | Least-privilege access, server validation, PII minimization | No auth; anyone with a `playerId` can read/inflate state; `Math.random()` IDs; allows `dew: 99999` with `sessions: 0` | `dataCollection.userInfo: false` set, **but** `cookies`/`httpHeaders`/`httpBodies`/`urlQueryParams` default to on in v11 |
| **Failure handling** | Retries, clear degraded states, noise filtering | `saveState` catch permanently sets `cloudConnected = false` with no retry and no Sentry capture | No `beforeSend`/`ignoreErrors` separation of offline/expected vs unexpected errors |
| **Observability** | Correlated browser + server + backend telemetry | No Convex Sentry integration or log streams | Client + Node SDK wired, **zero** Convex backend visibility |
| **Production verification** | Verified live via dashboard / real reload / real event | **Unverified this session** (no Convex MCP/dashboard access) | **Unverified** (event delivery explicitly flagged pending in `hackathon.md` and `docs/sentry-setup.md`) |
| **Demonstrability to judges** | Reproducible flow showing backend + monitoring value | Can show schema + functions locally, **cannot** prove anti-cheat or reactive sync or live DB record without dashboard | **Cannot** show a verified Sentry issue, release tag, or de-minified stack trace yet |

## 3. Integration Scorecard (Evidence-Based Ratings)

Scale: `Not implemented` · `Implemented but unverified` · `Verified in development` · `Verified in production`

| Dimension | Convex | Sentry | Basis |
|---|---|---|---|
| 1. Installation | Verified in development | Verified in development | Installed in `node_modules`; `typecheck`, `lint`, `next build` exit 0 |
| 2. Connectivity | Implemented but unverified | Implemented but unverified | Local `.env` absent; prod claims come only from `hackathon.md`, not verified this session |
| 3. Actual product usage | Verified in development (optional mirror) | Implemented but unverified | `src/app/page.tsx` syncs `world` when URL set; Sentry fires only on uncaught boundary/request errors |
| 4. Correct use of platform capabilities | Implemented but unverified | Implemented but unverified | `anyApi` stub, no reactivity, client-trusted mutation; missing Sentry release/env/source-map CI wiring |
| 5. Security | Implemented but unverified (gaps confirmed) | Implemented but unverified (gaps confirmed) | Local simulation confirmed `dew: 99999` and `moonwell` at `dew: 0` accepted; v11 `dataCollection` defaults leave cookies/headers/bodies enabled |
| 6. Failure handling | Implemented but unverified (gaps confirmed) | Implemented but unverified (gaps confirmed) | Sync error swallowed & permanently disconnects; no offline/expected filtering in Sentry |
| 7. Observability | Not implemented | Implemented but unverified | No Convex backend Sentry/log stream; zero custom tags/context on Next.js app |
| 8. Production verification | Implemented but unverified | Implemented but unverified | No dashboard access to `stoic-dinosaur-116`, Sentry Issues, or Vercel runtime logs |
| 9. Demonstrability to technical judges | Implemented but unverified | Implemented but unverified | Needs live DB proof + server-validated reward claim + verified non-prod Sentry event |

## 4. Direct Answer to the Central Judging Question

**No — not yet at technical-judging standard.** Both Convex and Sentry are genuinely installed and wired into valid code paths, so eligibility is close (pending `hackathon.md` refresh and fresh prod deploy/URL check). However, **neither integration currently solves its hard engineering problem end-to-end**: Convex acts as an untrusted backup mirror rather than the authoritative backend for breaks/rewards, and Sentry has zero verified event delivery, zero Convex sync visibility, and incomplete v11 privacy/release/source-map configuration.

---

*See [CONVEX-INTEGRATION-ASSESSMENT.md](CONVEX-INTEGRATION-ASSESSMENT.md), [SENTRY-INTEGRATION-ASSESSMENT.md](SENTRY-INTEGRATION-ASSESSMENT.md), [INTEGRATION-FAILURE-AND-SECURITY-TESTS.md](INTEGRATION-FAILURE-AND-SECURITY-TESTS.md), [JUDGE-READY-INTEGRATION-DEMO.md](JUDGE-READY-INTEGRATION-DEMO.md), and [INTEGRATION-IMPROVEMENT-ROADMAP.md](INTEGRATION-IMPROVEMENT-ROADMAP.md).*
