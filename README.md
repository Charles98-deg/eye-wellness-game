# The Resting World

A gentle world-building game that rewards screen-break habits. The world grows when the player steps away; the break itself is intentionally screen-free.

## Product principles

- Encourage regular breaks without guilt, streak pressure, or punitive mechanics.
- Keep break sessions low-attention: look away from the display, relax, and return when ready.
- This is a habit companion, not a medical treatment or diagnostic tool.
- No camera, eye tracking, blink quotas, or forced eye exercises.

## Current experience

- A restorative island world with seven discoverable landmarks, each with its own explorable place scene, short story and gentle off-screen invitation.
- One-, two-, and five-minute break sessions with pause/resume and early completion.
- Dew rewards and gentle progression.
- Local-first anonymous progress storage.
- Optional Convex cloud persistence when `NEXT_PUBLIC_CONVEX_URL` is configured. Progress uses an anonymous ID stored in this browser; there is no account or cross-device recovery.
- Optional Sentry error monitoring and performance tracing when `NEXT_PUBLIC_SENTRY_DSN` is configured.
- Responsive layout and reduced-motion support.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Convex

The schema and functions live in `convex/`. To configure a development deployment, run:

```bash
npx convex dev
```

Set the resulting public deployment URL as `NEXT_PUBLIC_CONVEX_URL` in your local environment. Without it, the game continues in local-only mode. Never commit real environment values.

## Sentry

Create a Sentry project for Next.js and set `NEXT_PUBLIC_SENTRY_DSN` in the deployment environment. The SDK is wired for client and server error capture, request-error instrumentation, and low-rate performance tracing. Personal-identifying data collection is disabled, and session replay is intentionally not enabled for this wellness experience.

For readable production source maps, configure `SENTRY_ORG`, `SENTRY_PROJECT`, and `SENTRY_AUTH_TOKEN` in CI/deployment secrets. Keep the auth token secret; the public DSN is safe to expose in the browser.

The production DSN has been configured in Vercel and the updated production deployment is live. Confirm actual event delivery in the matching Sentry project's Issues view before relying on alerts. Environments without a DSN continue without Sentry monitoring.

## Verification

```bash
npm run typecheck
npm run build
npm run test:e2e
```

The GitHub Actions workflow runs npm dependency auditing, ESLint, TypeScript checks, a production build, and Chromium end-to-end tests on pushes and pull requests.


## The playable world

The Resting World is a single-player, mobile-first island-building game. Players take a quiet break away from the display, return to earn dew for completed whole minutes, and grow a small illustrated island. Discovered places can be explored directly from the island or from the discovery list. New landmarks are previewed before dew is added to the world. The island changes through four visual seasons as cumulative progress grows.

The island is a hand-painted anime-fantasy floating island with a central Lantern Tree, Stillwater Pool and waterfall, a winding brook with a little bridge, a flowering meadow, a firefly hollow and a moonwell arch. The base paintings are original WebP illustrations in `public/art/` (four seasonal island paintings, seven destination paintings and four transparent keepsake overlays), produced by the deterministic painterly pipeline in `scripts/art/` (`python3 scripts/art/build_art.py`). Lightweight SVG ambient overlays (motes, ripples, wind, fireflies, lantern glow, petals) animate above the painted scenes, and discovery/growth keepsakes use the same painted layer system. Undiscovered places rest under a soft localized dreaming mist and wake when their dew threshold is reached. Each of the seven places opens its own painted scene with three details the player can notice up close, its story, what changed when it was discovered, and a small off-screen invitation. Locked places explain exactly what they need. Four keepsakes (Wind Chimes at 45 dew, Sky Garden at 60, Aurora Canopy at 80, Star Bridge at 100) keep the island growing after all seven places are found. See [docs/art-bible.md](docs/art-bible.md) for the art-direction contract and provenance notes.

Breaks can be 1, 2 or 5 minutes, chosen on the opening screen. The timer runs on a wall-clock deadline, survives tab suspension and page reloads (a finished break waits for collection instead of being lost), and can be paused without losing elapsed time. Earned dew can be collected immediately or later from a waiting banner; uncollected dew accumulates across later breaks and reloads, and any single reward can only be claimed once. On mobile, a bottom navigation bar keeps the island, discoveries, break action, keepsakes and settings one tap away. Collecting dew plays a short drop-flight animation toward the counter, with the counter bump and island growth pulse; reduced-motion users get the same accounting and state changes without the motion.

Progress is stored locally and can sync to Convex when the deployment URL is configured. Cloud saves retain cumulative progress and discovered landmarks and never overwrite newer local progress. The game has no punitive streaks, camera tracking, forced eye exercises or medical-treatment claims.

Screenshots of the current build live in [docs/screenshots](docs/screenshots): desktop island and blue-hour season, mobile opening, a place visit, a locked place, the break screen and the return ritual.

See [the gameplay contract](docs/gameplay-loop.md) and [game-development skill audit](docs/game-development-skill-audit.md) for mechanics, design constraints, skill references and release limitations.
