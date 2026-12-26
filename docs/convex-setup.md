# Convex deployment

The game works without a Convex deployment. It stores progress and preferences in the current browser by default. Convex adds a remote persistence layer for the same anonymous browser ID; it does not add accounts or cross-device recovery.

## Create a development deployment

1. Open a terminal in the repository root.
2. Run `npx convex dev`.
3. Sign in to Convex when prompted and create a new project/development deployment.
4. Let the CLI generate its local configuration and `.env.local`. Confirm that `NEXT_PUBLIC_CONVEX_URL` is set to the deployment's public `*.convex.cloud` URL.
5. Start the app with `npm run dev` and complete a break. The Convex dashboard should show an anonymous record in the `players` table.

Do not commit `.env.local` or deployment credentials.

## Connect production Vercel

1. In the Convex dashboard, select the production deployment for this project.
2. Deploy the checked-in schema and functions to that production deployment with `npx convex deploy` while authenticated to the correct Convex project.
3. Copy the production deployment's public `*.convex.cloud` URL.
4. In Vercel, open the `eye-game-eta` project → Settings → Environment Variables.
5. Add `NEXT_PUBLIC_CONVEX_URL` with that production URL for the Production environment (and Preview too only when preview deployments should use the same backend).
6. Redeploy the Vercel app.

The app still works locally if the Convex URL is missing or the service is temporarily unavailable. In that case, progress remains in browser storage and the game displays a fallback notice.

## Data and identity boundary

The current MVP creates a random anonymous player ID in browser storage. It does not collect names, email addresses, or health records. Cloud persistence follows that browser ID; it is not a login system and will not automatically connect progress from another browser or device. Clearing site storage may create a new anonymous player record.
