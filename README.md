# The Resting World

A gentle world-building game that rewards screen-break habits. The world grows when the player steps away; the break itself is intentionally screen-free.

## Product principles

- Encourage regular breaks without guilt, streak pressure, or punitive mechanics.
- Keep break sessions low-attention: look away from the display, relax, and return when ready.
- This is a habit companion, not a medical treatment or diagnostic tool.
- No camera, eye tracking, blink quotas, or forced eye exercises.

## Current experience

- A restorative island world with discoverable landmarks.
- One-, two-, and five-minute break sessions with pause/resume and early completion.
- Dew rewards and gentle progression.
- Local-first anonymous progress storage.
- Optional Convex cloud persistence when `NEXT_PUBLIC_CONVEX_URL` is configured.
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

## Verification

```bash
npm run typecheck
npm run build
```

The GitHub Actions workflow runs both checks on pushes and pull requests.
