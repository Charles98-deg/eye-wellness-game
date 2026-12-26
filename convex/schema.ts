import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  players: defineTable({
    playerId: v.string(),
    dew: v.number(),
    sessions: v.number(),
    days: v.number(),
    lastDay: v.string(),
    discovered: v.array(v.string()),
    updatedAt: v.number(),
  }).index("by_player", ["playerId"]),
});
