import * as Sentry from "@sentry/nextjs";
import {
  classifyConvexError,
  retryDelayMs,
  sanitizeSyncErrorMessage,
  type ConvexErrorKind,
  type ConvexSyncOp,
  type SyncErrorContext,
} from "./convexSyncClassifier";

export { classifyConvexError, retryDelayMs, type ConvexErrorKind, type ConvexSyncOp, type SyncErrorContext };

/**
 * Reports genuine Convex sync failures to Sentry while ignoring expected offline
 * or transient transport conditions. Never attaches player/session/claim IDs.
 */
export function reportConvexSyncError(error: unknown, context: SyncErrorContext): ConvexErrorKind {
  const online =
    typeof context.online === "boolean"
      ? context.online
      : typeof navigator === "undefined"
        ? true
        : navigator.onLine;
  const kind = classifyConvexError(error, online);
  if (kind === "offline") return kind;

  const safeError = new Error(sanitizeSyncErrorMessage(error));
  safeError.name = error instanceof Error ? error.name : "ConvexSyncError";

  Sentry.captureException(safeError, {
    level: kind === "validation" ? "warning" : "error",
    tags: {
      integration: "convex",
      "sync.op": context.op,
      "sync.kind": kind,
      "app.phase": context.phase,
      "world.season": String(context.season),
    },
  });
  return kind;
}
