# Convex Integration Assessment — The Resting World

Installed version: `convex` `1.52.0` (`package.json`: `^1.31.6`) · Backend files: [convex/schema.ts](convex/schema.ts), [convex/game.ts](convex/game.ts), [convex.json](convex.json) · Stubs: [convex/_generated/api.ts](convex/_generated/api.ts), [convex/_generated/server.ts](convex/_generated/server.ts) · Client caller: [src/app/page.tsx](src/app/page.tsx)

## 1. Reconstructed Architecture & State Ownership

| Product operation | Actual execution path | Source of truth today | Status |
|---|---|---|---|
| Player creation & identity | `freshWorld()` generates `Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 6)` stored in `localStorage["resting-world-v1"]` | Browser (`localStorage`) | Implemented (non-CSPRNG ID, no auth) |
| Quiet-break session start/pause/resume | `sessionRef.current` + `localStorage["resting-world-session-v1"]`; never calls Convex | Browser only | Implemented locally; missing in Convex |
| Break completion & dew calculation | `tick()` / `returnEarly()` → `dewForElapsed(elapsedMs, plannedMin)` ([src/game/world.ts](src/game/world.ts)) → `completeWithReward()` | Browser only | Implemented locally (`sessionCompletedRef` added) |
| Pending reward receipt & claiming | `localStorage["resting-world-pending-v1"]`; `collectReward()` commits `STORAGE_KEY`, then clears `PENDING_KEY` and `SESSION_KEY` | Browser only | Implemented locally; missing in Convex |
| Landmark discovery | Client computes `cost <= dew` in `readWorld()` & `collectReward()`, sends `discovered[]` to `saveState` | Browser (Convex only filters allowlist) | Partially validated |
| Keepsake progression | Derived purely client-side (`dew >= 45 / 60 / 80 / 100`) in `page.tsx` and `IslandScene.tsx` | Browser only | Not modelled in Convex (appropriate as derived state) |
| Player settings (length, reminders) | `localStorage["resting-world-settings-v1"]` | Browser only | Intentionally local |
| Cloud persistence | `useEffect` in [src/app/page.tsx:248-295](src/app/page.tsx#L248-L295) instantiates `new ConvexReactClient(url)`, calls `client.query(api.game.getState)` once, then `client.mutation(api.game.saveState)` on every `world` state change | Convex mirrors client snapshots | Optional / secondary mirror |

### Critical execution-flow finding

When a player completes a quiet break and clicks **Grow my world**:

1. `collectReward()` updates `localStorage["resting-world-v1"]` and React state `world`, clears `PENDING_KEY` and `SESSION_KEY`.
2. The `useEffect([world, ready, cloudReady, cloudConnected])` ([page.tsx:284-295](src/app/page.tsx#L284-L295)) runs `convexRef.current.mutation(api.game.saveState, { playerId, dew, sessions, days, lastDay, discovered })`.
3. `saveState` ([convex/game.ts:16-51](convex/game.ts#L16-L51)) checks `playerId` trimmed length `8..64`, filters `discovered` against `LANDMARK_IDS`, forces `"fern"`, clamps numbers to `0..100000` monotonically (`Math.max(previous, ...)`), regex-checks `lastDay`, and patches/inserts `players`.
4. `saveState` returns **`void`** — the client never receives or reconciles the server-merged document.
5. **On mutation failure:** `.catch()` sets `cloudConnected = false` and shows a toast. There is **no retry**, **no queue**, **no Sentry report**, and cloud sync stays dead until page reload.
6. **On initial mount:** `setCloudConnected(true)` triggers the save `useEffect` **immediately even when `dew: 0, sessions: 0`** and nothing changed, inserting a phantom `players` row for every passive visitor.
7. **On repeat/duplicate `saveState`:** safe/monotonic (does not double-add dew), because it takes absolute totals rather than deltas — **but** it accepts any inflated total up to `100,000`.

### Destination unlocking & keepsake progression trace

- Destination unlocks happen purely client-side via `landmarksCrossed()` and `item.cost <= dew`. Convex stores `discovered[]` but **does not check `landmark.cost <= dew`**. A client can submit `{ dew: 0, discovered: ["moonwell"] }` and Convex persists it verbatim (confirmed in [INTEGRATION-FAILURE-AND-SECURITY-TESTS.md](INTEGRATION-FAILURE-AND-SECURITY-TESTS.md)).
- Keepsakes (`chimes: 45`, `sky-garden: 60`, `aurora: 80`, `star-bridge: 100`) are **not** stored in Convex — correctly derived from `dew` — so securing `dew` secures keepsakes automatically.

## 2. Domain Modelling Assessment

Current schema ([convex/schema.ts](convex/schema.ts)): **1 table (`players`)** with `playerId`, `dew`, `sessions`, `days`, `lastDay`, `discovered`, `updatedAt`, and `.index("by_player", ["playerId"])`.

| Domain entity | Modelled in Convex? | Verdict |
|---|---|---|
| Player | `players` | Present, lacks `createdAt` and server-issued/verified identity |
| Break session | No | **Gap** — needed if Convex owns break timing (`startedAt`, `plannedMin`, `pausedMs`, `status`) |
| Reward claim receipt | No | **Gap** — needed for true server-side idempotency (`claimKey`, `sessionId`, `dewAwarded`, `claimedAt`) |
| Dew balance | `players.dew` | Present, client-writable up to `100,000` |
| Discoveries | `players.discovered` | Present, allowlisted but not cost-validated |
| Keepsakes | Derived from `dew` | **Correctly omitted** — no extra table needed |
| Player settings | Local only | **Correctly omitted** unless cross-device sync is wanted |

## 3. Convex Platform Capabilities Audit

| Capability | What it does | Used here? | Where | Assessment & recommended change |
|---|---|---|---|---|
| **Queries** | Read-only cached reactive functions | Yes (one-shot) | `convex/game.ts:9` (`getState`), called via `client.query(...)` | `getState` lacks `playerId` format validation and returns the raw doc (including `_id`/`_creationTime`). |
| **Mutations** | Atomic transactional writes | Yes | `convex/game.ts:16` (`saveState`) | Acts as a dumb upsert. Should return the merged state and move break/reward transitions server-side. |
| **Schema validation** | Runtime `v.*` table contract | Yes | `convex/schema.ts:4-13` | Clean, minimal. Note: `discovered` uses `v.array(v.string())` rather than a `v.union(...)` of the 7 literal landmark IDs. |
| **Indexes** | Fast lookup without full scan | Yes | `by_player` on `["playerId"]` | Properly used with `.withIndex("by_player", ...).unique()`. Note Convex indexes do **not** enforce DB uniqueness constraints. |
| **Transactions (OCC)** | Serializable read-modify-write | Implicit | `saveState` read + patch/insert | Good for monotonic single-doc updates, not yet leveraged to atomically close a session + record a claim receipt + credit dew + unlock places. |
| **Reactive queries** | Live push updates via `useQuery` / `onUpdate` | **No** | Uses one-shot `client.query` promise | **Major missed Convex value:** two tabs or devices using the same `playerId` never receive live updates. |
| **Codegen (`_generated/api.ts`)** | End-to-end typed RPC contract | **No (stub)** | `convex/_generated/api.ts` exports `anyApi` | **Real defect:** client calls have zero TypeScript checking on args/returns (`remote.lastDay` is `any`). Run `npx convex dev`/`codegen` and commit generated types. |
| **Backend business logic** | Server-enforced game rules | Partial | `LANDMARK_IDS` filter, monotonic clamp, ISO date check | Missing `dewForElapsed`, `cost <= dew` unlock check, and claim-once idempotency. |
| **Authentication / Authorization** | Caller identity & row ownership | **No** | None (`playerId` supplied by caller) | Acceptable only for explicitly anonymous local-mirror MVP — **must be disclosed** honestly to judges. Any caller knowing a `playerId` can read/mutate it. |

## 4. Production Verification Gap

- `hackathon.md` states Convex production `stoic-dinosaur-116` was deployed via GitHub Actions run `51985759539` ([.github/workflows/convex-production-deploy.yml](.github/workflows/convex-production-deploy.yml)) and passed a `Cloud connected` smoke check.
- **Not verified this session:** no `.env.local`, no `CONVEX_DEPLOY_KEY`, no Convex MCP/dashboard access. Reload-and-retrieve persistence in production remains unverified even inside `hackathon.md`.
- `.github/workflows/ci.yml` never runs `npx convex codegen` or `convex-test` tests.

## 5. Smallest Defensible Convex Upgrade

Keep the product minimal and anonymous-friendly (no forced login):

1. **Generate real typed Convex API files** (`npx convex codegen`) replacing `anyApi` stub.
2. **Add `breakSessions` table + 3 server-authoritative mutations** (`startBreak`, `completeBreak`, `claimReward` with idempotency key): Convex records `startedAt`/`plannedMin`, computes `dewForElapsed` on completion, atomically inserts a claim receipt, increments `dew`, and derives `discovered` (`cost <= dew`) inside one transaction. Keep `localStorage` as offline fallback queue with replay.
3. **Switch `page.tsx` to `ConvexProvider` + `useQuery`** (or `client.onUpdate`) when `NEXT_PUBLIC_CONVEX_URL` is set, so two tabs sharing the same `playerId` reflect changes live.
4. **Upgrade `playerId` generation** from `Math.random()` to `crypto.randomUUID()`, and avoid calling `saveState` for unchanged zero-state initial loads.
5. **Retry transient sync failures** with exponential backoff instead of permanently disabling `cloudConnected`.
