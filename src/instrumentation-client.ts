import * as Sentry from "@sentry/nextjs";
import { sanitizeSentryEvent, sentryDataCollection } from "./lib/sentryPrivacy";

// The public DSN identifies the Sentry project; it is not an authentication secret.
// Leave it unset until a Sentry project has been created and configured.
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.NODE_ENV,
  release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || undefined,
  dataCollection: sentryDataCollection,
  integrations: [
    Sentry.replayIntegration({
      // Keep replay content privacy-first: never record readable page text,
      // form values, or media. Errors remain diagnosable through breadcrumbs.
      maskAllText: true,
      maskAllInputs: true,
      blockAllMedia: true,
    }),
  ],
  // Capture every session while developing; sample 10% in production.
  replaysSessionSampleRate: process.env.NODE_ENV === "development" ? 1 : 0.1,
  // Always retain the replay for sessions that produce an error.
  replaysOnErrorSampleRate: 1.0,
  // Limit distributed-tracing headers to our own app and Convex backend.
  tracePropagationTargets: [/^https:\/\/.*\.vercel\.app$/, /^https:\/\/.*\.convex\.cloud$/],
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1 : 0.1,
  beforeSend(event) {
    return sanitizeSentryEvent(event);
  },
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
