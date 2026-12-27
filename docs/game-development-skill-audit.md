# Game-development skill audit

Reviewed on 2026-12-26 for The Resting World.

## Source set and provenance

The project owner supplied a 52-repository research set. The relevant game-development references include:

- [mrdoob/three.js](https://github.com/mrdoob/three.js) — 3D rendering and scene composition.
- [dimforge/rapier.js](https://github.com/dimforge/rapier.js) — browser physics; its README states that this repository has been merged into [dimforge/rapier](https://github.com/dimforge/rapier), under `typescript/`.
- [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) — Blender workflow integration.
- [colyseus/colyseus](https://github.com/colyseus/colyseus) — authoritative multiplayer state and matchmaking.
- [jrouwe/JoltPhysics](https://github.com/jrouwe/JoltPhysics) — rigid-body physics and collision detection.
- [TokisanGames/Terrain3D](https://github.com/TokisanGames/Terrain3D) — editable Godot terrain and foliage.
- [effekseer/Effekseer](https://github.com/effekseer/Effekseer) — authored particle effects and runtimes.
- [recastnavigation/recastnavigation](https://github.com/recastnavigation/recastnavigation) — navigation meshes and pathfinding.
- [microsoft/playwright](https://github.com/microsoft/playwright) — real browser interaction and end-to-end verification.
- [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) — router and discipline skills for game design, feel, visuals, UI, asset production, persistence and playtesting.
- [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — accessibility, touch target, responsive layout and motion review.
- [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) — distinctive art direction, mobile-first composition and browser review.
- [mattpocock/skills](https://github.com/mattpocock/skills) — TDD, code review and deep-module design guidance.

The game-development skill collection was inspected at commit `2edd54a2af7234030770e862b155057df79988be`. This document records guidance and links; it does not vendor upstream skill files or copy third-party implementation code. The project owner's source-evidence audit classified third-party reuse status as unknown, so source-derived code/assets are not copied into this repository without a separate license review.

## Skills selected for this release

| Skill | How its method is applied |
|---|---|
| `router` | Detect and preserve the existing Next.js/React browser-game target; route each task to a relevant discipline rather than changing engines by default. |
| `game-loop` | Build a repeatable player journey, play it, observe the result and refine the weakest part of the loop. |
| `game-feel` | Make return, discovery and world-growth feedback legible and satisfying without pressure or punishment. |
| `game-ui-ux` | Keep the island and discovery controls responsive, accessible and understandable on touch screens. |
| `game-visuals` | Use restrained environmental motion, lighting cues and seasonal palette changes; preserve the calm visual hierarchy. |
| `create-game-assets` | Keep the current original procedural/vector-style art direction coherent; validate assets in the actual game and record provenance. |
| `save-systems` | Treat progress as versionable plain data and avoid cloud snapshots regressing local progress. |
| `web-game-playtest` | Verify real player actions with Playwright, screenshots/state assertions, mobile viewport checks and browser error checks. |
| UI UX Pro Max | Check accessible controls, touch targets, keyboard focus, responsive behavior and reduced-motion support. The island hotspots and key controls now meet a 44 px touch-target minimum. |
| Taste Skill | Preserve the distinctive visual identity, give the opening one clear message, and make interactions reveal actual changes rather than decorative controls. |
| Matt Pocock TDD / code-review / codebase-design | Keep tests at observable player-facing seams, review behavior against the gameplay contract, and avoid adding unnecessary engine layers or shallow abstractions. |
| `performance-optimization` | Keep effects lightweight and respect reduced-motion; measure before adding a costly rendering layer. |

## Engine and dependency decisions

The current target is a mobile-first browser game built with Next.js 15, React 19, TypeScript and CSS. It is not a physics game, multiplayer game or free-roaming 3D simulation.

- **Three.js:** the upstream scene-setup and materials/lighting guidance was reviewed. No Three.js renderer is added in this release: the current experience is a small illustrated island, not a 3D navigation game. A WebGL/WebGPU renderer would add GPU, bundle, fallback and mobile thermal costs without solving the current player problem. If the product later requires free camera movement, depth-based navigation or 3D object manipulation, revisit Three.js with a representative mobile performance test.
- **Rapier:** not added. There are no dynamic bodies, collision puzzles or physical interactions that need a physics engine. The supplied `rapier.js` repository also points to the consolidated Rapier repository.
- **Colyseus:** not added. The game is intentionally single-player and has no shared real-time world or matchmaking requirement.
- **Jolt Physics:** not added. There are no rigid-body interactions, collision puzzles or simulated objects.
- **Terrain3D:** not added. It targets Godot, while this project is a Next.js browser game; the current island is deliberately small and illustrated rather than a sculptable open-world terrain.
- **Effekseer:** not added. The current feedback is subtle CSS motion; a native particle runtime would be disproportionate for a few gentle visual cues.
- **Recast Navigation:** not added. There are no autonomous agents, walkable 3D spaces or navigation meshes.
- **Blender MCP:** retained as a possible future asset-authoring workflow, not a runtime dependency. Current scene art is authored in the app and does not need a Blender bridge.
- **Playwright:** retained and extended because browser interaction, timer correctness, progression and mobile layout are core release risks.

## Changes in this iteration

- Added accessible, keyboard-focusable, 44 px touch-target island hotspots for discovered landmarks. Selecting a map hotspot or discovery tile now enters a dedicated place scene with unique atmosphere, story and an optional off-screen invitation; returning to the island never costs dew.
- Added responsive destination art treatments for all seven landmarks, with distinct palettes and reduced-motion-safe ambient effects.
- Added a return reveal that previews newly earned landmarks before the player commits dew to the world.
- Added a short island-growth celebration and restrained motion for clouds, flowers and water; reduced-motion preferences disable the added effects.
- Replaced platform-dependent landmark emoji with one consistent vector icon family for discoveries and reward previews.
- Added distinct seasonal palettes to make the existing four-stage progression visually clearer.
- Changed local/cloud reconciliation to retain the highest known cumulative counters and the union of valid discoveries rather than blindly replacing local progress with a remote snapshot.
- Expanded Convex's allowlist to all seven landmarks and made cloud saves monotonic so a stale snapshot cannot remove discoveries or reduce cumulative counters.

## Changes in the master-build iteration

- Rebuilt the island as a single coherent SVG geography (920×560 viewBox): Fernlight Grove west, Stillwater Pool with waterfall, central Lantern Tree, winding Mosslight Brook with bridge, Cloudflower Meadow east, Firefly Hollow, and the Moonwell arch. Undiscovered places render in a sleeping form (dry basin/channel, unlit lanterns, broken arch, dark hollow) and bloom on discovery, so progression is visible geography rather than a counter (`create-game-assets`, `game-visuals`).
- Replaced the generic visit modal art with seven bespoke SVG place scenes, each with its own composition, palette, ambient animation, story, "since you discovered it" change note, and three labelled details the player can notice (`game-visuals`, `game-feel`). No click-to-collect mechanics were added.
- Made locked places informative instead of inert: locked hotspots/tiles open a dialog with the dew cost, remaining quiet minutes and the exact island change (`game-ui-ux`).
- Integrated the four keepsakes into a Keepsakes section describing cost and effect before earning, with matching island visuals (chimes, sky garden, aurora, star bridge) (`game-loop`).
- Break length is now choosable on the opening screen (1/2/5 minutes), not only in settings. Sessions are persisted with their wall-clock deadline: reloads restore a running or paused break, a break finished while away is stored as claimable dew, and "maybe later" leaves dew in a waiting banner. Collection is guarded claim-once. Pause freezes the displayed second and snaps accumulated time to whole seconds, which leaves whole-minute reward accounting exact. The tick clamps against backward wall-clock jumps (`save-systems`, `game-loop`).
- Mobile-first shell: hero copy and island are the first screen, a fixed bottom navigation (Island / Discoveries / Break / Keepsakes / Settings) respects safe areas, sheets gain bottom padding so they clear the nav, and all targets are at least 44px while hotspot visuals stay small over the artwork (`game-ui-ux`, UI UX Pro Max).
- Performance: the island scene is memoized so the per-second timer no longer re-renders the whole SVG world; ambient SVG animation is wrapped so CSS transforms no longer override SVG positioning transforms (a defect found by screenshot QA) (`performance-optimization`, `web-game-playtest`).
- No new dependencies. Three.js/Rapier/Colyseus/Jolt/Terrain3D/Effekseer/Recast exclusions from the section above still hold: this is a single-player illustrated island with no physics, navigation meshes or shared state.

## Changes in the hand-painted anime art-direction iteration

- Studied the owner's five anime fantasy references under `docs/reference/` as study-only material (never used as game assets) and wrote a compact art-direction contract in `docs/art-bible.md` covering reference analysis, exact palettes, lighting, composition, per-place environment treatment, animation rules, asset production and mobile budgets.
- Built an original, deterministic painterly raster pipeline in `scripts/art/` (Python 3.12 + pycairo + Pillow, no new web/runtime dependency) that paints four seasonal floating-island scenes, seven destination scenes matched to `world.ts` landmark and feature coordinates, and four transparent keepsake overlays. Outputs are WebP files in `public/art/` totaling ~1.1 MB.
- Replaced the SVG-vector island and destination art with the painted images plus thin SVG ambient overlays (motes, drift, fireflies, glow, ripples, wind) that preserve the existing selector/ARIA contracts. Locked places now use a localized dreaming-mist veil; seasonal grading applies to destination scenes as well as the island.
- Added a subtle dew-collection presentation (drops flying to the dew counter, counter bump, growth bloom) that does not change reward math and disappears under reduced motion.
- Independently audited dew accounting and fixed a proven defect: starting a new break after choosing "Maybe later" used to wipe previously earned pending dew. Pending dew now persists in its own local storage key, accumulates across breaks, is restored safely after completion-while-away, and is cleared atomically only on claim; `claimedRef` remains engaged after collection until a new break begins so a repeated activation cannot double-credit. Cloud saves remain monotonic and cannot reduce newer local dew.

## Validation

The Playwright coverage checks that a new landmark is previewed before collection, that discovered places can be explored directly from the island, and that a place visit presents its own scene/story and returns cleanly to the island. Existing tests continue to cover reward calculation, progression, timer behavior, persistence and narrow mobile layout.

A green CI run verifies the browser suite and build. It does not by itself verify a production Convex deployment, real multi-device synchronization or physical-device GPU performance; those remain explicit live checks.
