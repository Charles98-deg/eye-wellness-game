/**
 * Explicit Sentry v11 data-collection policy for The Resting World.
 * Every automatic capture category is locked down rather than relying on SDK defaults.
 */
export const sentryDataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: false, response: false },
  httpBodies: [] as [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
  frameContextLines: 5,
};

const UUID_RE = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const KEY_VALUE_RE = /\b(playerId|sessionKey|claimKey|brk|clm)([=:\s"']+)([A-Za-z0-9_-]{6,})/gi;

export function scrubSensitiveText(input: string): string {
  return input
    .replace(UUID_RE, "[redacted-id]")
    .replace(KEY_VALUE_RE, "$1$2[redacted-id]");
}

export function isOfflineLikeMessage(message: string): boolean {
  return /failed to fetch|networkerror|load failed|websocket is closed|connection lost|err_network|aborterror|network request failed|offline|timed out|timeout/i.test(
    message,
  );
}

/**
 * Scrubs anonymous player/session/claim identifiers and strips request/user payloads
 * before any event leaves the runtime. Drops expected offline/network errors.
 */
export function sanitizeSentryEvent<
  T extends {
    message?: string;
    user?: unknown;
    request?: { cookies?: unknown; headers?: unknown; data?: unknown; query_string?: unknown };
    exception?: { values?: Array<{ type?: string; value?: string }> };
    breadcrumbs?: Array<{ message?: string; data?: Record<string, unknown> }>;
  },
>(event: T): T | null {
  const firstException = event.exception?.values?.[0];
  const primaryText = [event.message, firstException?.type, firstException?.value]
    .filter((part): part is string => typeof part === "string" && part.length > 0)
    .join(" ");

  if (primaryText && isOfflineLikeMessage(primaryText)) {
    return null;
  }

  delete event.user;
  if (event.request) {
    delete event.request.cookies;
    delete event.request.headers;
    delete event.request.data;
    delete event.request.query_string;
  }
  if (typeof event.message === "string") {
    event.message = scrubSensitiveText(event.message);
  }
  if (event.exception?.values) {
    for (const item of event.exception.values) {
      if (typeof item.value === "string") {
        item.value = scrubSensitiveText(item.value);
      }
    }
  }
  if (event.breadcrumbs) {
    for (const crumb of event.breadcrumbs) {
      if (typeof crumb.message === "string") {
        crumb.message = scrubSensitiveText(crumb.message);
      }
      if (crumb.data) {
        const clean: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(crumb.data)) {
          if (/player|session|claim|cookie|auth|token|email|header|body/i.test(k)) continue;
          clean[k] = typeof v === "string" ? scrubSensitiveText(v) : v;
        }
        crumb.data = clean;
      }
    }
  }
  return event;
}
