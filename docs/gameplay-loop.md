# The Resting World — gameplay contract

## Player promise
Build a small restorative world by making room for real breaks away from the display. The game is a habit companion, not an eye treatment or a test of visual performance.

## Core loop
1. Choose a 1, 2, or 5-minute quiet break (on the opening screen or in settings).
2. The break screen removes the island/dashboard as a visual distraction and invites the player to look comfortably away from the device.
3. The timer uses a wall-clock deadline and reconciles when the tab regains focus. The session is persisted locally, so a reload mid-break restores the same deadline; a break that finished while the player was away waits as uncollected dew.
4. On return, the return ritual shows the dew earned from completed whole minutes (and any earlier uncollected dew) and previews any places or keepsakes it will wake, including what will change on the island.
5. The player adds earned dew to the world — immediately, or later from the waiting-dew banner. Uncollected dew stays pending across reloads and subsequent breaks, so starting a new break never discards it. Collection is claim-once and atomically clears the pending balance; refreshing never duplicates a reward.
6. Reaching landmark thresholds changes the island scene and reveals new places.
7. The player can return later; there are no streak penalties or lost-world mechanics.

## Reward rules
- One dew is earned for each fully completed minute.
- A completed 1-minute break earns 1 dew; 2 minutes earns 2; 5 minutes earns 5.
- Returning early earns only whole minutes actually completed. Less than one completed minute earns no dew.
- A break with no dew is still a valid pause; the game never shames the player.
- Dew and discoveries persist locally and sync to Convex when configured.

## World progression
| Landmark | Cumulative dew |
|---|---:|
| Fernlight Grove | Starting place |
| Stillwater Pool | 3 |
| The Lantern Tree | 7 |
| Cloudflower Meadow | 12 |
| Mosslight Brook | 18 |
| Firefly Hollow | 25 |
| The Moonwell | 35 |

Each discovery changes the island composition. Art is hand-painted in an original anime-fantasy style: a full painted island per season, a painted destination scene for each of the seven places, and transparent painted keepsake overlays on the island. Undiscovered places rest under a localized "dreaming mist" veil that lifts when they wake; discovering a place reveals it on the painted island and lets the player enter its full scene. Locked hotspots and tiles open a dialog that names the dew required, how many quiet minutes remain, and what will change when the place wakes. On return, newly earned landmarks are previewed — with their island change described — before the player adds dew to the world. Discovered landmarks can be entered from accessible map hotspots, the discovery list, or the selected-place card. Each destination opens a dedicated painted scene (its own composition, palette and lightweight ambient overlay) with its story, a "since you discovered it" note, three tappable details to notice, and an optional off-screen invitation. Returning from a place takes the player back to the island without spending dew or creating a pressure-based task. A short growth celebration marks the change.

After the seven places, four keepsakes keep the island growing: The Wind Chimes (45 dew), The Sky Garden (60), The Aurora Canopy (80) and The Star Bridge (100). They are listed in the Keepsakes section with their cost and effect before they are earned. Cumulative dew also shifts the island through four distinct visual seasons: First Light, Soft Morning, Golden Hour, and Blue Hour. Gentle cloud, flower and water motion adds life without demanding attention. Reduced-motion preferences disable these effects. The world is persistent and has no decay.

## Product guardrails
- No camera, gaze tracking, forced blinking, eye-movement exercises, or visual-acuity claims.
- No punitive streaks, FOMO, or competitive leaderboards.
- Break guidance is optional and non-medical. Users can simply look away, stand, stretch, or notice their surroundings.
- Reduced-motion preferences are respected.
- The experience should work on narrow mobile screens without horizontal overflow.

## Release verification
The Playwright suite covers completed rewards, early returns, 2- and 5-minute reward scaling, choosing break length on the opening screen, persistence, session restore after reload, claim-later pending dew, pause/resume, timer reconciliation, settings persistence, malformed local state, locked-place dialogs, place detail noticing, all seven place scenes, keepsakes, mobile navigation and narrow mobile layout. A dedicated `e2e/dew-accounting.spec.ts` suite verifies the accounting contract independently of animation: 59 s vs 65 s early-return thresholds, pending dew preserved across a new break and reloads, accumulated pending collection, claim-once double activation, a break finishing while away counted once, paused time excluded across reload, and reduced-motion accounting parity. CI must pass before calling this release-ready.
