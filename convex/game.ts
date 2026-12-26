import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const initial = (playerId: string) => ({
  playerId, dew: 0, sessions: 0, days: 0, lastDay: "", discovered: ["fern"], updatedAt: Date.now(),
});

export const getState = query({
  args: { playerId: v.string() },
  handler: async (ctx, { playerId }) => {
    return await ctx.db.query("players").withIndex("by_player", (q) => q.eq("playerId", playerId)).unique();
  },
});

export const saveState = mutation({
  args: {
    playerId: v.string(),
    dew: v.number(),
    sessions: v.number(),
    days: v.number(),
    lastDay: v.string(),
    discovered: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const playerId = args.playerId.trim();
    if (playerId.length < 8 || playerId.length > 64) {
      throw new Error("Invalid anonymous player identifier.");
    }
    const existing = await ctx.db.query("players").withIndex("by_player", (q) => q.eq("playerId", playerId)).unique();
    const discovered = [...new Set(args.discovered)].filter((id) => ["fern", "pond", "lantern", "meadow"].includes(id));
    if (!discovered.includes("fern")) discovered.unshift("fern");
    const safe = {
      dew: Math.max(0, Math.min(100000, Math.floor(args.dew))),
      sessions: Math.max(0, Math.min(100000, Math.floor(args.sessions))),
      days: Math.max(0, Math.min(100000, Math.floor(args.days))),
      lastDay: /^\d{4}-\d{2}-\d{2}$/.test(args.lastDay) ? args.lastDay : "",
      discovered,
      updatedAt: Date.now(),
    };
    if (existing) await ctx.db.patch(existing._id, safe);
    else await ctx.db.insert("players", { ...initial(playerId), ...safe });
  },
});
