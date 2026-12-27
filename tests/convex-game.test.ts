import { describe, expect, it } from "bun:test";
import {
  cancelBreakHandler,
  claimRewardHandler,
  completeBreakHandler,
  getPendingRewardsHandler,
  getPlayerStateHandler,
  pauseBreakHandler,
  resumeBreakHandler,
  startBreakHandler,
  type BreakSessionDoc,
  type GameDb,
  type PlayerDoc,
  type RewardClaimDoc,
} from "../convex/gameLogic";

function createInMemoryGameDb(): GameDb & {
  players: PlayerDoc[];
  breakSessions: BreakSessionDoc[];
  rewardClaims: RewardClaimDoc[];
} {
  let seq = 0;
  const nextId = (prefix: string) => `${prefix}_${++seq}`;
  const players: PlayerDoc[] = [];
  const breakSessions: BreakSessionDoc[] = [];
  const rewardClaims: RewardClaimDoc[] = [];

  return {
    players,
    breakSessions,
    rewardClaims,
    async findPlayer(playerId) {
      return players.find((p) => p.playerId === playerId) ?? null;
    },
    async insertPlayer(doc) {
      const created = { _id: nextId("plr"), ...doc };
      players.push(created);
      return created;
    },
    async patchPlayer(id, patch) {
      const idx = players.findIndex((p) => p._id === id);
      if (idx === -1) throw new Error("Player not found");
      players[idx] = { ...players[idx], ...patch };
    },
    async findBreakByKey(sessionKey) {
      return breakSessions.find((s) => s.sessionKey === sessionKey) ?? null;
    },
    async listBreaksByPlayerStatus(playerId, status) {
      return breakSessions.filter((s) => s.playerId === playerId && s.status === status);
    },
    async insertBreak(doc) {
      const created = { _id: nextId("brk"), ...doc };
      breakSessions.push(created);
      return created;
    },
    async patchBreak(id, patch) {
      const idx = breakSessions.findIndex((s) => s._id === id);
      if (idx === -1) throw new Error("Break session not found");
      breakSessions[idx] = { ...breakSessions[idx], ...patch };
    },
    async findClaimByKey(claimKey) {
      return rewardClaims.find((c) => c.claimKey === claimKey) ?? null;
    },
    async findClaimBySessionKey(sessionKey) {
      return rewardClaims.find((c) => c.sessionKey === sessionKey) ?? null;
    },
    async insertClaim(doc) {
      const created = { _id: nextId("clm"), ...doc };
      rewardClaims.push(created);
      return created;
    },
  };
}

describe("authoritative Convex break and reward accounting", () => {
  const playerId = "player-uuid-123456";
  const otherPlayerId = "player-uuid-999999";

  it("does not create phantom player rows on read and validates playerId", async () => {
    const db = createInMemoryGameDb();
    expect(await getPlayerStateHandler(db, playerId, 1000)).toBeNull();
    expect(db.players).toHaveLength(0);
    await expect(getPlayerStateHandler(db, "short")).rejects.toThrow("Invalid anonymous player identifier");
  });

  it("awards 0 dew for 59s and 1 dew for 65s on a 2-minute break", async () => {
    const db = createInMemoryGameDb();
    const t0 = Date.UTC(2026, 11, 27, 12, 0, 0);

    await startBreakHandler(db, { playerId, sessionKey: "session-59s", plannedMin: 2 }, t0);
    const early = await completeBreakHandler(db, { playerId, sessionKey: "session-59s" }, t0 + 59_000);
    expect(early.awardedDew).toBe(0);
    expect(early.status).toBe("completed");
    expect(await getPendingRewardsHandler(db, playerId)).toHaveLength(0);

    const earlyClaim = await claimRewardHandler(
      db,
      { playerId, sessionKey: "session-59s", claimKey: "claim-59s", clientDay: "2026-12-27" },
      t0 + 60_000,
    );
    expect(earlyClaim.dewAwarded).toBe(0);
    expect(earlyClaim.world.dew).toBe(0);
    expect(db.players).toHaveLength(0);

    await startBreakHandler(db, { playerId, sessionKey: "session-65s", plannedMin: 2 }, t0 + 70_000);
    const oneMin = await completeBreakHandler(db, { playerId, sessionKey: "session-65s" }, t0 + 135_000);
    expect(oneMin.awardedDew).toBe(1);

    const claim = await claimRewardHandler(
      db,
      { playerId, sessionKey: "session-65s", claimKey: "claim-65s", clientDay: "2026-12-27" },
      t0 + 136_000,
    );
    expect(claim.alreadyClaimed).toBe(false);
    expect(claim.dewAwarded).toBe(1);
    expect(claim.world.dew).toBe(1);
    expect(claim.world.sessions).toBe(1);
    expect(claim.world.days).toBe(1);
  });

  it("excludes paused duration and survives pause/resume idempotency", async () => {
    const db = createInMemoryGameDb();
    const t0 = Date.UTC(2026, 11, 27, 12, 0, 0);

    await startBreakHandler(db, { playerId, sessionKey: "session-paused", plannedMin: 1 }, t0);
    const paused1 = await pauseBreakHandler(db, { playerId, sessionKey: "session-paused" }, t0 + 30_000);
    expect(paused1.accumulatedMs).toBe(30_000);
    // Repeated pause must not add paused time.
    const paused2 = await pauseBreakHandler(db, { playerId, sessionKey: "session-paused" }, t0 + 90_000);
    expect(paused2.accumulatedMs).toBe(30_000);

    // Completing while paused after 5 minutes only counts the 30 active seconds.
    await resumeBreakHandler(db, { playerId, sessionKey: "session-paused" }, t0 + 300_000);
    const done = await completeBreakHandler(db, { playerId, sessionKey: "session-paused" }, t0 + 330_000);
    expect(done.awardedDew).toBe(1);
  });

  it("prevents duplicate claims with same claimKey or new claimKey for same session", async () => {
    const db = createInMemoryGameDb();
    const t0 = Date.UTC(2026, 11, 27, 12, 0, 0);

    await startBreakHandler(db, { playerId, sessionKey: "session-once", plannedMin: 2 }, t0);
    await completeBreakHandler(db, { playerId, sessionKey: "session-once" }, t0 + 125_000);
    // Repeating completeBreak must not re-award or change awardedDew.
    const recomputed = await completeBreakHandler(db, { playerId, sessionKey: "session-once" }, t0 + 600_000);
    expect(recomputed.awardedDew).toBe(2);

    const first = await claimRewardHandler(
      db,
      { playerId, sessionKey: "session-once", claimKey: "claim-key-1", clientDay: "2026-12-27" },
      t0 + 126_000,
    );
    expect(first.alreadyClaimed).toBe(false);
    expect(first.world.dew).toBe(2);

    const dupKey = await claimRewardHandler(
      db,
      { playerId, sessionKey: "session-once", claimKey: "claim-key-1", clientDay: "2026-12-27" },
      t0 + 127_000,
    );
    expect(dupKey.alreadyClaimed).toBe(true);
    expect(dupKey.world.dew).toBe(2);

    const dupSession = await claimRewardHandler(
      db,
      { playerId, sessionKey: "session-once", claimKey: "claim-key-2", clientDay: "2026-12-28" },
      t0 + 86_400_000,
    );
    expect(dupSession.alreadyClaimed).toBe(true);
    expect(dupSession.world.dew).toBe(2);
    expect(db.rewardClaims).toHaveLength(1);
  });

  it("caps awarded dew at planned duration even if completed hours later", async () => {
    const db = createInMemoryGameDb();
    const t0 = Date.UTC(2026, 11, 27, 12, 0, 0);

    await startBreakHandler(db, { playerId, sessionKey: "session-away", plannedMin: 1 }, t0);
    const done = await completeBreakHandler(db, { playerId, sessionKey: "session-away" }, t0 + 3_600_000);
    expect(done.awardedDew).toBe(1);
  });

  it("rejects claiming uncompleted or cancelled sessions and enforces ownership", async () => {
    const db = createInMemoryGameDb();
    const t0 = Date.UTC(2026, 11, 27, 12, 0, 0);

    await startBreakHandler(db, { playerId, sessionKey: "session-open", plannedMin: 5 }, t0);
    await expect(
      claimRewardHandler(db, { playerId, sessionKey: "session-open", claimKey: "claim-early" }, t0 + 120_000),
    ).rejects.toThrow("must be completed");

    await expect(
      startBreakHandler(db, { playerId: otherPlayerId, sessionKey: "session-open", plannedMin: 5 }, t0),
    ).rejects.toThrow("another player");
    await expect(
      pauseBreakHandler(db, { playerId: otherPlayerId, sessionKey: "session-open" }, t0 + 10_000),
    ).rejects.toThrow("another player");
    await expect(
      completeBreakHandler(db, { playerId: otherPlayerId, sessionKey: "session-open" }, t0 + 10_000),
    ).rejects.toThrow("another player");

    await cancelBreakHandler(db, { playerId, sessionKey: "session-open" }, t0 + 20_000);
    await expect(
      completeBreakHandler(db, { playerId, sessionKey: "session-open" }, t0 + 300_000),
    ).rejects.toThrow("Cancelled break session");
  });

  it("derives landmark unlocks from authoritative dew and preserves historical players", async () => {
    const db = createInMemoryGameDb();
    const t0 = Date.UTC(2026, 11, 27, 12, 0, 0);
    await db.insertPlayer({
      playerId,
      dew: 2,
      sessions: 2,
      days: 1,
      lastDay: "2026-12-26",
      discovered: ["fern"],
      updatedAt: t0 - 10_000,
    });

    await startBreakHandler(db, { playerId, sessionKey: "session-unlock", plannedMin: 1 }, t0);
    await completeBreakHandler(db, { playerId, sessionKey: "session-unlock" }, t0 + 60_000);
    const pending = await getPendingRewardsHandler(db, playerId);
    expect(pending).toHaveLength(1);
    expect(pending[0].awardedDew).toBe(1);

    const claimed = await claimRewardHandler(
      db,
      { playerId, sessionKey: "session-unlock", claimKey: "claim-unlock", clientDay: "2026-12-27" },
      t0 + 61_000,
    );
    expect(claimed.world.dew).toBe(3);
    expect(claimed.world.days).toBe(2);
    expect(claimed.world.discovered).toContain("pond");
    expect(claimed.world.discovered).not.toContain("moonwell");
    expect(await getPendingRewardsHandler(db, playerId)).toHaveLength(0);
  });

  it("rejects cancelling an already completed break so earned dew cannot be wiped", async () => {
    const db = createInMemoryGameDb();
    const t0 = Date.UTC(2026, 11, 27, 12, 0, 0);

    await startBreakHandler(db, { playerId, sessionKey: "session-keep", plannedMin: 1 }, t0);
    await completeBreakHandler(db, { playerId, sessionKey: "session-keep" }, t0 + 60_000);
    await expect(
      cancelBreakHandler(db, { playerId, sessionKey: "session-keep" }, t0 + 61_000),
    ).rejects.toThrow("Completed break session");
  });
});
