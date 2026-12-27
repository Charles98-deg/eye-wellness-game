import { describe, expect, it } from "bun:test";
import { classifyConvexError, retryDelayMs } from "../src/lib/convexSyncClassifier";
import { sanitizeSentryEvent, scrubSensitiveText, sentryDataCollection } from "../src/lib/sentryPrivacy";

describe("Sentry v11 privacy configuration", () => {
  it("explicitly disables every automatic PII/payload collection category", () => {
    expect(sentryDataCollection.userInfo).toBe(false);
    expect(sentryDataCollection.cookies).toBe(false);
    expect(sentryDataCollection.httpHeaders).toEqual({ request: false, response: false });
    expect(sentryDataCollection.httpBodies).toEqual([]);
    expect(sentryDataCollection.urlQueryParams).toBe(false);
    expect(sentryDataCollection.databaseQueryData).toBe(false);
    expect(sentryDataCollection.queues).toBe(false);
    expect(sentryDataCollection.stackFrameVariables).toBe(false);
    expect(sentryDataCollection.graphQL).toEqual({ document: false, variables: false });
    expect(sentryDataCollection.genAI).toEqual({ inputs: false, outputs: false });
    expect(sentryDataCollection.mcp).toEqual({ inputs: false, outputs: false });
  });

  it("scrubs UUIDs and player/session/claim identifiers and strips request/user fields", () => {
    const raw = "Failed for playerId=abc123456789 sessionKey=550e8400-e29b-41d4-a716-446655440000";
    expect(scrubSensitiveText(raw)).not.toContain("abc123456789");
    expect(scrubSensitiveText(raw)).not.toContain("550e8400-e29b-41d4-a716-446655440000");

    const cleaned = sanitizeSentryEvent({
      message: raw,
      user: { ip_address: "127.0.0.1" },
      request: { cookies: { sid: "secret" }, headers: { authorization: "Bearer x" }, data: { a: 1 }, query_string: "p=1" },
      exception: { values: [{ type: "Error", value: raw }] },
      breadcrumbs: [{ message: raw, data: { playerId: "secret-id", op: "claimReward" } }],
    });
    expect(cleaned).not.toBeNull();
    expect(cleaned?.user).toBeUndefined();
    expect(cleaned?.request?.cookies).toBeUndefined();
    expect(cleaned?.request?.headers).toBeUndefined();
    expect(cleaned?.request?.data).toBeUndefined();
    expect(cleaned?.request?.query_string).toBeUndefined();
    expect(cleaned?.breadcrumbs?.[0].data).toEqual({ op: "claimReward" });
    expect(cleaned?.exception?.values?.[0].value).not.toContain("abc123456789");
  });

  it("drops expected offline/network errors before sending", () => {
    expect(
      sanitizeSentryEvent({ exception: { values: [{ type: "TypeError", value: "Failed to fetch" }] } }),
    ).toBeNull();
    expect(
      sanitizeSentryEvent({ message: "WebSocket is closed due to suspension" }),
    ).toBeNull();
  });
});

describe("Convex sync error classification and backoff", () => {
  it("separates offline, validation, and application errors", () => {
    expect(classifyConvexError(new Error("Anything"), false)).toBe("offline");
    expect(classifyConvexError(new TypeError("Failed to fetch"), true)).toBe("offline");
    expect(classifyConvexError(new Error("Request timed out"), true)).toBe("offline");
    expect(classifyConvexError(new Error("Break session must be completed before claiming a reward."), true)).toBe("validation");
    expect(classifyConvexError(new Error("Could not find public function 'game:claimReward'"), true)).toBe("application");
    expect(classifyConvexError(new Error("Validator mismatch on breakSessions"), true)).toBe("application");
  });

  it("uses bounded exponential backoff", () => {
    expect(retryDelayMs(0)).toBe(2_000);
    expect(retryDelayMs(1)).toBe(4_000);
    expect(retryDelayMs(2)).toBe(8_000);
    expect(retryDelayMs(4)).toBe(30_000);
    expect(retryDelayMs(5)).toBeNull();
  });
});
