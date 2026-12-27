import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Preserves the existing production `players` table shape without breaking
  // historical anonymous player records.
  players: defineTable({
    playerId: v.string(),
    dew: v.number(),
    sessions: v.number(),
    days: v.number(),
    lastDay: v.string(),
    discovered: v.array(v.string()),
    updatedAt: v.number(),
  }).index("by_player", ["playerId"]),

  // Durable server-authoritative quiet-break sessions. Server timestamps decide
  // elapsed duration and eligible dew; clients never submit reward totals.
  breakSessions: defineTable({
    sessionKey: v.string(),
    playerId: v.string(),
    plannedMin: v.union(v.literal(1), v.literal(2), v.literal(5)),
    status: v.union(
      v.literal("running"),
      v.literal("paused"),
      v.literal("completed"),
      v.literal("cancelled"),
    ),
    startedAt: v.number(),
    resumedAt: v.optional(v.number()),
    accumulatedMs: v.number(),
    completedAt: v.optional(v.number()),
    awardedDew: v.number(),
    updatedAt: v.number(),
  })
    .index("by_session_key", ["sessionKey"])
    .index("by_player_status", ["playerId", "status"]),

  // Idempotent claim receipts preventing duplicate reward crediting across
  // retries, concurrent tabs, or repeated button clicks.
  rewardClaims: defineTable({
    claimKey: v.string(),
    sessionKey: v.string(),
    playerId: v.string(),
    dewAwarded: v.number(),
    day: v.string(),
    claimedAt: v.number(),
  })
    .index("by_claim_key", ["claimKey"])
    .index("by_session_key", ["sessionKey"])
    .index("by_player", ["playerId"]),
});
