# Sentry setup

The application includes the official `@sentry/nextjs` SDK for client and server error monitoring.

## Activate monitoring

1. Create a Sentry project using the Next.js platform.
2. Copy that project's public DSN into `NEXT_PUBLIC_SENTRY_DSN` in the Vercel project environment.
3. Redeploy the app so the DSN is included in the client and server bundles.
4. In Sentry, open the matching project → Issues. Confirm delivery with a controlled error in a non-production environment before relying on monitoring in production.

The app does not include Sentry's optional `/sentry-example-page` wizard demo route. Do not intentionally crash the production experience just to test monitoring. The public DSN identifies the project and is designed to be visible to browser clients; it is not an authentication token.

## Optional source maps

Set these as Vercel/CI secrets only when readable production source maps are needed:

- `SENTRY_ORG`
- `SENTRY_PROJECT`
- `SENTRY_AUTH_TOKEN`

Never commit or share the auth token. A DSN alone is enough for event delivery; the auth token is not required for basic error capture.

## Privacy defaults

- User information collection is disabled with `dataCollection.userInfo: false`.
- Session Replay is not enabled. The game is designed around private, low-attention breaks, so recording player sessions is unnecessary for the current product.
- Production tracing is sampled at 10%; development tracing is sampled at 100%.

## Implementation

- `src/instrumentation-client.ts`: browser SDK initialization and route-transition tracing.
- `src/sentry.server.config.ts`: Node.js SDK initialization.
- `src/instrumentation.ts`: Next.js instrumentation registration and request-error capture.
- `src/app/error.tsx` and `src/app/global-error.tsx`: React error boundaries that report captured exceptions.
- `next.config.ts`: Sentry build integration and optional source-map upload configuration.
