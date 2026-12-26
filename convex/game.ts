import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const LANDMARK_IDS = ["fern", "pond", "lantern", "meadow", "brook", "fireflies", "moonwell"] as const;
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
    const incomingDiscoveries = args.discovered.filter((id): id is typeof LANDMARK_IDS[number] =>
      LANDMARK_IDS.includes(id as typeof LANDMARK_IDS[number]),
    );
    const discovered = [...new Set([...(existing?.discovered ?? []), ...incomingDiscoveries])]
      .filter((id) => LANDMARK_IDS.includes(id as typeof LANDMARK_IDS[number]));
    if (!discovered.includes("fern")) discovered.unshift("fern");
    const safeNumber = (value: number, previous = 0) =>
      Math.max(previous, Math.max(0, Math.min(100000, Math.floor(Number.isFinite(value) ? value : 0))));
    const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(args.lastDay) ? args.lastDay : "";
    const safe = {
      dew: safeNumber(args.dew, existing?.dew ?? 0),
      sessions: safeNumber(args.sessions, existing?.sessions ?? 0),
      days: safeNumber(args.days, existing?.days ?? 0),
      lastDay: (existing?.lastDay ?? "") > safeDate ? existing?.lastDay ?? "" : safeDate,
      discovered,
      updatedAt: Date.now(),
    };
    if (existing) await ctx.db.patch(existing._id, safe);
    else await ctx.db.insert("players", { ...initial(playerId), ...safe });
  },
});
