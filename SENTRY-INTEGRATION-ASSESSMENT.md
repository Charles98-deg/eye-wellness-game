# Sentry Integration Assessment — The Resting World

Installed version: `@sentry/nextjs` `11.29.0` (`package.json`: `^11.29.0`) · Config files: [src/instrumentation-client.ts](src/instrumentation-client.ts), [src/sentry.server.config.ts](src/sentry.server.config.ts), [src/instrumentation.ts](src/instrumentation.ts), [next.config.ts](next.config.ts), [src/app/error.tsx](src/app/error.tsx), [src/app/global-error.tsx](src/app/global-error.tsx)

## 1. Capability Inventory & Activation Matrix

| Capability | Implemented? | Configured? | Activated locally? | Verified in target env? | Evidence / gap |
|---|---|---|---|---|---|
| **Browser exception capture** | Yes | Conditional (`NEXT_PUBLIC_SENTRY_DSN`) | No (DSN unset locally) | **Unverified** in prod | `src/instrumentation-client.ts:5-10` |
| **Server (Node.js) exception capture** | Yes | Conditional (`NEXT_PUBLIC_SENTRY_DSN`) | No | **Unverified** in prod | `src/sentry.server.config.ts:3-8` |
| **Edge runtime capture** | **No** | No | No | No | No `sentry.edge.config.ts` (low priority unless Edge routes/middleware are added) |
| **React error boundaries** | Yes | Yes | Yes (code wired) | **Unverified** in prod | `src/app/error.tsx` & `src/app/global-error.tsx` call `Sentry.captureException(error)` |
| **Next.js instrumentation hook** | Yes | Yes | Yes | **Unverified** | `src/instrumentation.ts` registers Node config and exports `onRequestError = Sentry.captureRequestError` |
| **Route-transition tracing** | Yes | Yes | No (DSN unset) | **Unverified** | `src/instrumentation-client.ts:12` exports `onRouterTransitionStart = Sentry.captureRouterTransitionStart` |
| **Performance tracing & sampling** | Yes | Yes (`1` dev / `0.1` prod) | No (DSN unset) | **Unverified** | Hardcoded in both init files; dev `1.0` produced `[Client Instrumentation Hook] Slow execution detected: 678–1450ms` logs in Playwright traces |
| **Release tracking** | **No** | No | No | No | No `release` option in `Sentry.init(...)` and no `SENTRY_RELEASE` / Vercel SHA passed in `next.config.ts` or `.github/workflows/ci.yml` |
| **Environment tracking** | **No** | Implicit SDK default only | No | No | No explicit `environment` (`VERCEL_ENV` / `NEXT_PUBLIC_VERCEL_ENV`), risking preview/dev/prod mixing if DSN is reused |
| **Source maps upload** | Partial | Optional env vars in `next.config.ts` | **No** | **Unverified** | `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` referenced in `next.config.ts:9-14`, **not** wired in `.github/workflows/ci.yml` |
| **Error filtering (`beforeSend` / `ignoreErrors`)** | **No** | No | No | No | Cannot drop expected offline errors, extension noise, or aborted fetches |
| **Custom diagnostic context (`setTag` / `setContext` / breadcrumbs)** | **No** | No | No | No | Zero domain context (`phase`, `plannedMin`, `cloudConnected`, `season`, `syncOp`) attached to exceptions |
| **Convex sync failure reporting** | **No** | No | No | No | Both `.catch()` handlers in [src/app/page.tsx:279](src/app/page.tsx#L279) and [page.tsx:291](src/app/page.tsx#L291) swallow errors silently into a toast |
| **Convex backend Sentry integration** | **No** | No | No | No | Neither Convex Dashboard Sentry integration (Pro) nor `convex-sentry` component installed |
| **Alerts & ownership rules** | **Unknown** | Dashboard-only | No | **Unverified** | No Sentry MCP/dashboard access this session |
| **Privacy controls (`dataCollection`)** | **Partial** | `userInfo: false` only | Yes | Type-verified | See §2 — major v11 default gap discovered |

## 2. Verified SDK Privacy Finding (`@sentry/nextjs@11.29.0`)

Inspected directly in `node_modules/@sentry/core/build/types/types/datacollection.d.ts`:

- `dataCollection.userInfo: false` **is** valid in Sentry v11 (replaces deprecated `sendDefaultPii`) and suppresses automatic IP/user fields.
- **However**, leaving the remaining fields unset in `DataCollection` keeps their **permissive defaults active**:
  - `cookies`: default `true`
  - `httpHeaders`: default `{ request: true, response: true }`
  - `httpBodies`: default `['incomingRequest', 'outgoingRequest', 'incomingResponse', 'outgoingResponse']`
  - `urlQueryParams`: default `true`
  - `databaseQueryData`: default `true`
  - `queues`: default `true`
- **Impact:** [docs/sentry-setup.md](docs/sentry-setup.md) claims personal-identifying data collection is disabled, and the product targets calm privacy-first wellness. Setting only `userInfo: false` leaves headers/cookies/bodies/query params enabled by default whenever a DSN is active. Fix explicitly: set `cookies: false`, `httpBodies: []`, `urlQueryParams: false` (and restrict `httpHeaders` as needed).

## 3. Visibility Gap: Can a Developer Debug Real Game Failures?

**Not effectively today.**

- **Convex sync failures are invisible:** If `saveState` throws a schema mismatch, validation error, or persistent 5xx in production, the player sees `"Cloud sync paused."` and **Sentry receives zero events**.
- **Offline vs unexpected failures are not separated:** Because there is no `beforeSend` or error classifier, enabling capture on network errors without separating `TypeError: Failed to fetch` / offline (`!navigator.onLine`) / `AbortError` would flood Sentry with harmless offline noise.
- **Stack traces & triage context are weak:** Without `release`, `environment`, confirmed CI/Vercel source maps, and lightweight non-PII tags (`app.phase`, `sync.op`, `cloud.status`, `world.season`), a real production event lacks the metadata needed to pinpoint which deploy, break state, or sync call failed.
- **No backend visibility:** Unhandled Convex mutation/query exceptions are invisible in Sentry unless Convex native Sentry integration (Pro) or `convex-sentry` is enabled.

## 4. What Is Missing to Claim Production Verification

No Sentry Dashboard or Vercel env access was available in this session. Even `hackathon.md` explicitly records: *"event ingestion has not yet been independently verified."* To verify Sentry properly, you need:

1. Confirmation that `NEXT_PUBLIC_SENTRY_DSN` is scoped intentionally (`production` vs `preview` with explicit `environment`).
2. One controlled non-production browser exception **and** one server/request exception appearing in Sentry Issues with expected `environment`, `release`, and privacy-scrubbed payloads (no cookies/IP/playerId).
3. Readable (unminified) stack trace if `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` are set in Vercel/CI.
