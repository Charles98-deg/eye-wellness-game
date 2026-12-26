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
    const existing = await ctx.db.query("players").withIndex("by_player", (q) => q.eq("playerId", args.playerId)).unique();
    const safe = {
      dew: Math.max(0, Math.min(100000, Math.floor(args.dew))),
      sessions: Math.max(0, Math.min(100000, Math.floor(args.sessions))),
      days: Math.max(0, Math.min(100000, Math.floor(args.days))),
      lastDay: args.lastDay.slice(0, 10),
      discovered: [...new Set(args.discovered)].filter((id) => ["fern", "pond", "lantern", "meadow"].includes(id)),
      updatedAt: Date.now(),
    };
    if (existing) await ctx.db.patch(existing._id, safe);
    else await ctx.db.insert("players", { ...initial(args.playerId), ...safe });
  },
});
