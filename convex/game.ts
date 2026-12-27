import { mutation, query } from "./_generated/server";
import type { DataModelFromSchemaDefinition, GenericDatabaseReader, GenericDatabaseWriter } from "convex/server";
import schema from "./schema";
import { v } from "convex/values";
import {
  cancelBreakHandler,
  claimRewardHandler,
  completeBreakHandler,
  getPendingRewardsHandler,
  getPlayerStateHandler,
  pauseBreakHandler,
  resumeBreakHandler,
  startBreakHandler,
  normalizePlayerId,
  type BreakSessionDoc,
  type BreakStatus,
  type GameDb,
  type PlayerDoc,
  type RewardClaimDoc,
} from "./gameLogic";

type GameDataModel = DataModelFromSchemaDefinition<typeof schema>;
type AnyDb = GenericDatabaseReader<GameDataModel> | GenericDatabaseWriter<GameDataModel>;

function makeGameDb(db: AnyDb): GameDb {
  const writer = db as GenericDatabaseWriter<GameDataModel>;
  return {
    async findPlayer(playerId) {
      return (await db
        .query("players")
        .withIndex("by_player", (q) => q.eq("playerId", playerId))
        .unique()) as PlayerDoc | null;
    },
    async insertPlayer(doc) {
      const id = await writer.insert("players", doc);
      return { _id: String(id), ...doc };
    },
    async patchPlayer(id, patch) {
      await writer.patch(id as never, patch);
    },
    async findBreakByKey(sessionKey) {
      return (await db
        .query("breakSessions")
        .withIndex("by_session_key", (q) => q.eq("sessionKey", sessionKey))
        .unique()) as BreakSessionDoc | null;
    },
    async listBreaksByPlayerStatus(playerId, status: BreakStatus) {
      return (await db
        .query("breakSessions")
        .withIndex("by_player_status", (q) => q.eq("playerId", playerId).eq("status", status))
        .collect()) as unknown as BreakSessionDoc[];
    },
    async insertBreak(doc) {
      const id = await writer.insert("breakSessions", doc);
      return { _id: String(id), ...doc };
    },
    async patchBreak(id, patch) {
      await writer.patch(id as never, patch);
    },
    async findClaimByKey(claimKey) {
      return (await db
        .query("rewardClaims")
        .withIndex("by_claim_key", (q) => q.eq("claimKey", claimKey))
        .unique()) as RewardClaimDoc | null;
    },
    async findClaimBySessionKey(sessionKey) {
      return (await db
        .query("rewardClaims")
        .withIndex("by_session_key", (q) => q.eq("sessionKey", sessionKey))
        .unique()) as RewardClaimDoc | null;
    },
    async insertClaim(doc) {
      const id = await writer.insert("rewardClaims", doc);
      return { _id: String(id), ...doc };
    },
  };
}

export const getState = query({
  args: { playerId: v.string() },
  handler: async (ctx, { playerId }) => {
    return await getPlayerStateHandler(makeGameDb(ctx.db), playerId);
  },
});

export const ensurePlayer = mutation({
  args: { playerId: v.string() },
  handler: async (ctx, args) => {
    const playerId = normalizePlayerId(args.playerId);
    const existing = await makeGameDb(ctx.db).findPlayer(playerId);
    if (existing) return await getPlayerStateHandler(makeGameDb(ctx.db), playerId);
    const now = Date.now();
    const created = await makeGameDb(ctx.db).insertPlayer({
      playerId,
      dew: 0,
      sessions: 0,
      days: 0,
      lastDay: "",
      discovered: ["fern"],
      updatedAt: now,
    });
    return await getPlayerStateHandler(makeGameDb(ctx.db), created.playerId);
  },
});

export const getPendingRewards = query({
  args: { playerId: v.string() },
  handler: async (ctx, { playerId }) => {
    return await getPendingRewardsHandler(makeGameDb(ctx.db), playerId);
  },
});

export const startBreak = mutation({
  args: {
    playerId: v.string(),
    sessionKey: v.string(),
    plannedMin: v.union(v.literal(1), v.literal(2), v.literal(5)),
  },
  handler: async (ctx, args) => {
    return await startBreakHandler(makeGameDb(ctx.db), args);
  },
});

export const pauseBreak = mutation({
  args: {
    playerId: v.string(),
    sessionKey: v.string(),
  },
  handler: async (ctx, args) => {
    return await pauseBreakHandler(makeGameDb(ctx.db), args);
  },
});

export const resumeBreak = mutation({
  args: {
    playerId: v.string(),
    sessionKey: v.string(),
  },
  handler: async (ctx, args) => {
    return await resumeBreakHandler(makeGameDb(ctx.db), args);
  },
});

export const completeBreak = mutation({
  args: {
    playerId: v.string(),
    sessionKey: v.string(),
  },
  handler: async (ctx, args) => {
    return await completeBreakHandler(makeGameDb(ctx.db), args);
  },
});

export const cancelBreak = mutation({
  args: {
    playerId: v.string(),
    sessionKey: v.string(),
  },
  handler: async (ctx, args) => {
    return await cancelBreakHandler(makeGameDb(ctx.db), args);
  },
});

export const claimReward = mutation({
  args: {
    playerId: v.string(),
    sessionKey: v.string(),
    claimKey: v.string(),
    clientDay: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await claimRewardHandler(makeGameDb(ctx.db), args);
  },
});
