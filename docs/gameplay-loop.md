# The Resting World — gameplay contract

## Player promise
Build a small restorative world by making room for real breaks away from the display. The game is a habit companion, not an eye treatment or a test of visual performance.

## Core loop
1. Choose a 1, 2, or 5-minute quiet break.
2. The break screen removes the island/dashboard as a visual distraction and invites the player to look comfortably away from the device.
3. The timer uses a wall-clock deadline and reconciles when the tab regains focus.
4. On return, the player sees the reward earned from completed whole minutes.
5. The player adds earned dew to the world.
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

Each discovery changes the island composition. On return, newly earned landmarks are previewed before the player adds dew to the world. Discovered landmarks can be entered from accessible map hotspots, the discovery list, or the selected-place card. Each destination opens a dedicated mobile-friendly scene with its own atmosphere, place story and optional off-screen invitation. Returning from a place takes the player back to the island without spending dew or creating a pressure-based task. A short growth celebration marks the change. Cumulative dew also shifts the island through four distinct visual seasons: First Light, Soft Morning, Golden Hour, and Blue Hour. Gentle cloud, flower and water motion adds life without demanding attention. Reduced-motion preferences disable these effects. The island continues to gain visible keepsakes after all seven landmarks are found: The Wind Chimes at 45 dew, The Sky Garden at 60, The Aurora Canopy at 80, and The Star Bridge at 100. These are derived from cumulative dew, so they persist without a second save field and can be previewed in the return ritual before collection. The four visual seasons remain an atmospheric layer over this progression. The world is persistent and has no decay.

## Product guardrails
- No camera, gaze tracking, forced blinking, eye-movement exercises, or visual-acuity claims.
- No punitive streaks, FOMO, or competitive leaderboards.
- Break guidance is optional and non-medical. Users can simply look away, stand, stretch, or notice their surroundings.
- Reduced-motion preferences are respected.
- The experience should work on narrow mobile screens without horizontal overflow.

## Release verification
The Playwright suite covers completed rewards, early returns, 5-minute reward scaling, persistence, pause/resume, timer reconciliation, settings persistence, malformed local state, and mobile layout. CI must pass before calling this release-ready.
