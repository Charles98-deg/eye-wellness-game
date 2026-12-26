# Sentry setup

The application includes the official `@sentry/nextjs` SDK for client and server error monitoring.

## Activate monitoring

1. Create a Sentry account and a project using the Next.js platform.
2. Copy the project's public DSN into `NEXT_PUBLIC_SENTRY_DSN` in the deployment environment.
3. Redeploy the application. The SDK remains disabled when the DSN is absent.
4. Trigger a controlled test error in a non-production environment and confirm it appears in the project's Issues view. Do not leave a test-error control in the public game.

## Optional source maps

Set these in CI/deployment secrets to upload readable production source maps:

- `SENTRY_ORG`
- `SENTRY_PROJECT`
- `SENTRY_AUTH_TOKEN`

Never commit the auth token. The public DSN is intended to be included in browser code.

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
