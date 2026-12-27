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
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1 : 0.1,
  beforeSend(event) {
    return sanitizeSentryEvent(event);
  },
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
