import { isOfflineLikeMessage, scrubSensitiveText } from "./sentryPrivacy";

export type ConvexSyncOp =
  | "init"
  | "getState"
  | "getPendingRewards"
  | "startBreak"
  | "pauseBreak"
  | "resumeBreak"
  | "completeBreak"
  | "cancelBreak"
  | "claimReward";

export type ConvexErrorKind = "offline" | "validation" | "application";

export interface SyncErrorContext {
  op: ConvexSyncOp;
  phase: "idle" | "running" | "paused" | "complete";
  season: number;
  online?: boolean;
}

const VALIDATION_ERROR_RE =
  /invalid anonymous player|invalid session key|invalid claim key|invalid break duration|belongs to another|not found|must be completed|cannot be cancelled|cannot be completed/i;

export function errorMessageOf(error: unknown): string {
  if (error instanceof Error) return error.message || error.name;
  if (typeof error === "string") return error;
  return "Unknown Convex synchronization error";
}

export function classifyConvexError(error: unknown, isOnline = true): ConvexErrorKind {
  if (!isOnline) return "offline";
  const name = error instanceof Error ? error.name : "";
  const message = errorMessageOf(error);
  if (name === "AbortError" || isOfflineLikeMessage(`${name} ${message}`)) {
    return "offline";
  }
  if (VALIDATION_ERROR_RE.test(message)) {
    return "validation";
  }
  return "application";
}

/** Exponential backoff capped at 30 s, returning null after the retry budget. */
export function retryDelayMs(attempt: number, maxAttempts = 5): number | null {
  if (attempt < 0 || attempt >= maxAttempts) return null;
  return Math.min(30_000, 2_000 * 2 ** attempt);
}

export function sanitizeSyncErrorMessage(error: unknown): string {
  return scrubSensitiveText(errorMessageOf(error));
}
