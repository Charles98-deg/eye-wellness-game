import * as Sentry from "@sentry/nextjs";

// The public DSN identifies the Sentry project; it is not an authentication secret.
// Leave it unset until a Sentry project has been created and configured.
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  dataCollection: { userInfo: false },
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1 : 0.1,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
