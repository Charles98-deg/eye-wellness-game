export const LANDMARKS = [
  { id: "fern", cost: 0 },
  { id: "pond", cost: 3 },
  { id: "lantern", cost: 7 },
  { id: "meadow", cost: 12 },
  { id: "brook", cost: 18 },
  { id: "fireflies", cost: 25 },
  { id: "moonwell", cost: 35 },
] as const;

export type LandmarkId = (typeof LANDMARKS)[number]["id"];
export type SessionLength = 1 | 2 | 5;
export type BreakStatus = "running" | "paused" | "completed" | "cancelled";

export const MAX_DEW = 100_000;
const VALID_LENGTHS = new Set<number>([1, 2, 5]);
const VALID_LANDMARK_IDS = new Set<string>(LANDMARKS.map((item) => item.id));
const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface PlayerDoc {
  _id: string;
  playerId: string;
  dew: number;
  sessions: number;
  days: number;
  lastDay: string;
  discovered: string[];
  updatedAt: number;
}

export interface BreakSessionDoc {
  _id: string;
  sessionKey: string;
  playerId: string;
  plannedMin: SessionLength;
  status: BreakStatus;
  startedAt: number;
  resumedAt?: number;
  accumulatedMs: number;
  completedAt?: number;
  awardedDew: number;
  updatedAt: number;
}

export interface RewardClaimDoc {
  _id: string;
  claimKey: string;
  sessionKey: string;
  playerId: string;
  dewAwarded: number;
  day: string;
  claimedAt: number;
}

export interface PlayerStateSnapshot {
  playerId: string;
  dew: number;
  sessions: number;
  days: number;
  lastDay: string;
  discovered: LandmarkId[];
  updatedAt: number;
}

/** Minimal database contract shared by Convex handlers and local unit tests. */
export interface GameDb {
  findPlayer(playerId: string): Promise<PlayerDoc | null>;
  insertPlayer(doc: Omit<PlayerDoc, "_id">): Promise<PlayerDoc>;
  patchPlayer(id: string, patch: Partial<Omit<PlayerDoc, "_id">>): Promise<void>;
  findBreakByKey(sessionKey: string): Promise<BreakSessionDoc | null>;
  listBreaksByPlayerStatus(playerId: string, status: BreakStatus): Promise<BreakSessionDoc[]>;
  insertBreak(doc: Omit<BreakSessionDoc, "_id">): Promise<BreakSessionDoc>;
  patchBreak(id: string, patch: Partial<Omit<BreakSessionDoc, "_id">>): Promise<void>;
  findClaimByKey(claimKey: string): Promise<RewardClaimDoc | null>;
  findClaimBySessionKey(sessionKey: string): Promise<RewardClaimDoc | null>;
  insertClaim(doc: Omit<RewardClaimDoc, "_id">): Promise<RewardClaimDoc>;
}

export function normalizePlayerId(raw: string): string {
  const value = raw.trim();
  if (value.length < 8 || value.length > 64) {
    throw new Error("Invalid anonymous player identifier.");
  }
  return value;
}

export function normalizeKey(raw: string, label: string): string {
  const value = raw.trim();
  if (value.length < 8 || value.length > 128) {
    throw new Error(`Invalid ${label}.`);
  }
  return value;
}

export function assertPlannedMin(value: number): SessionLength {
  if (!VALID_LENGTHS.has(value)) {
    throw new Error("Invalid break duration.");
  }
  return value as SessionLength;
}

export function dewForElapsed(elapsedMs: number, plannedMinutes: SessionLength): number {
  const wholeMinutes = Math.floor(Math.max(0, elapsedMs) / 60_000);
  return Math.min(plannedMinutes, wholeMinutes);
}

export function computeDiscovered(dew: number, existing: string[] = []): LandmarkId[] {
  const safeDew = Math.max(0, Math.floor(Number.isFinite(dew) ? dew : 0));
  const preserved = existing.filter((id): id is LandmarkId => VALID_LANDMARK_IDS.has(id));
  // Landmarks are derived from authoritative dew. Existing valid discoveries are
  // preserved so historical records never regress during migration.
  const earned = LANDMARKS.filter((item) => item.cost <= safeDew).map((item) => item.id);
  return [...new Set<LandmarkId>(["fern", ...preserved, ...earned])];
}

export function resolveIsoDay(candidate: string | undefined, nowMs: number): string {
  if (typeof candidate === "string" && ISO_DAY_RE.test(candidate)) {
    return candidate;
  }
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function toPlayerSnapshot(player: PlayerDoc | null, playerId: string, nowMs: number): PlayerStateSnapshot {
  if (!player) {
    return {
      playerId,
      dew: 0,
      sessions: 0,
      days: 0,
      lastDay: "",
      discovered: ["fern"],
      updatedAt: nowMs,
    };
  }
  const dew = Math.max(0, Math.min(MAX_DEW, Math.floor(Number.isFinite(player.dew) ? player.dew : 0)));
  return {
    playerId: player.playerId,
    dew,
    sessions: Math.max(0, Math.min(MAX_DEW, Math.floor(Number.isFinite(player.sessions) ? player.sessions : 0))),
    days: Math.max(0, Math.min(MAX_DEW, Math.floor(Number.isFinite(player.days) ? player.days : 0))),
    lastDay: typeof player.lastDay === "string" && ISO_DAY_RE.test(player.lastDay) ? player.lastDay : "",
    discovered: computeDiscovered(dew, player.discovered),
    updatedAt: player.updatedAt,
  };
}

function measureElapsedMs(session: BreakSessionDoc, nowMs: number): number {
  const runningMs =
    session.status === "running" && typeof session.resumedAt === "number"
      ? Math.max(0, nowMs - session.resumedAt)
      : 0;
  return Math.max(0, session.accumulatedMs) + runningMs;
}

export async function getPlayerStateHandler(db: GameDb, rawPlayerId: string, nowMs = Date.now()) {
  const playerId = normalizePlayerId(rawPlayerId);
  const player = await db.findPlayer(playerId);
  return player ? toPlayerSnapshot(player, playerId, nowMs) : null;
}

export async function getPendingRewardsHandler(db: GameDb, rawPlayerId: string) {
  const playerId = normalizePlayerId(rawPlayerId);
  const completed = await db.listBreaksByPlayerStatus(playerId, "completed");
  const pending: Array<{
    sessionKey: string;
    plannedMin: SessionLength;
    awardedDew: number;
    completedAt: number;
  }> = [];
  for (const session of completed) {
    if (session.awardedDew <= 0) continue;
    const claim = await db.findClaimBySessionKey(session.sessionKey);
    if (!claim) {
      pending.push({
        sessionKey: session.sessionKey,
        plannedMin: session.plannedMin,
        awardedDew: session.awardedDew,
        completedAt: session.completedAt ?? session.updatedAt,
      });
    }
  }
  return pending.sort((a, b) => a.completedAt - b.completedAt);
}

export async function startBreakHandler(
  db: GameDb,
  args: { playerId: string; sessionKey: string; plannedMin: number },
  nowMs = Date.now(),
) {
  const playerId = normalizePlayerId(args.playerId);
  const sessionKey = normalizeKey(args.sessionKey, "session key");
  const plannedMin = assertPlannedMin(args.plannedMin);

  const existing = await db.findBreakByKey(sessionKey);
  if (existing) {
    if (existing.playerId !== playerId) {
      throw new Error("Break session belongs to another player.");
    }
    return existing;
  }

  return await db.insertBreak({
    sessionKey,
    playerId,
    plannedMin,
    status: "running",
    startedAt: nowMs,
    resumedAt: nowMs,
    accumulatedMs: 0,
    awardedDew: 0,
    updatedAt: nowMs,
  });
}

export async function pauseBreakHandler(
  db: GameDb,
  args: { playerId: string; sessionKey: string },
  nowMs = Date.now(),
) {
  const playerId = normalizePlayerId(args.playerId);
  const sessionKey = normalizeKey(args.sessionKey, "session key");
  const session = await db.findBreakByKey(sessionKey);
  if (!session) throw new Error("Break session not found.");
  if (session.playerId !== playerId) throw new Error("Break session belongs to another player.");
  if (session.status === "paused" || session.status === "completed" || session.status === "cancelled") {
    return session;
  }
  const accumulatedMs = Math.min(session.plannedMin * 60_000, measureElapsedMs(session, nowMs));
  const patch = {
    status: "paused" as const,
    accumulatedMs,
    resumedAt: undefined,
    updatedAt: nowMs,
  };
  await db.patchBreak(session._id, patch);
  return { ...session, ...patch };
}

export async function resumeBreakHandler(
  db: GameDb,
  args: { playerId: string; sessionKey: string },
  nowMs = Date.now(),
) {
  const playerId = normalizePlayerId(args.playerId);
  const sessionKey = normalizeKey(args.sessionKey, "session key");
  const session = await db.findBreakByKey(sessionKey);
  if (!session) throw new Error("Break session not found.");
  if (session.playerId !== playerId) throw new Error("Break session belongs to another player.");
  if (session.status === "running" || session.status === "completed" || session.status === "cancelled") {
    return session;
  }
  const targetMs = session.plannedMin * 60_000;
  if (session.accumulatedMs >= targetMs) {
    return await completeBreakHandler(db, { playerId, sessionKey }, nowMs);
  }
  const patch = {
    status: "running" as const,
    resumedAt: nowMs,
    updatedAt: nowMs,
  };
  await db.patchBreak(session._id, patch);
  return { ...session, ...patch };
}

export async function completeBreakHandler(
  db: GameDb,
  args: { playerId: string; sessionKey: string },
  nowMs = Date.now(),
) {
  const playerId = normalizePlayerId(args.playerId);
  const sessionKey = normalizeKey(args.sessionKey, "session key");
  const session = await db.findBreakByKey(sessionKey);
  if (!session) throw new Error("Break session not found.");
  if (session.playerId !== playerId) throw new Error("Break session belongs to another player.");
  if (session.status === "completed") return session;
  if (session.status === "cancelled") {
    throw new Error("Cancelled break session cannot be completed.");
  }

  const elapsedMs = measureElapsedMs(session, nowMs);
  const awardedDew = dewForElapsed(elapsedMs, session.plannedMin);
  const patch = {
    status: "completed" as const,
    accumulatedMs: Math.min(session.plannedMin * 60_000, elapsedMs),
    resumedAt: undefined,
    completedAt: nowMs,
    awardedDew,
    updatedAt: nowMs,
  };
  await db.patchBreak(session._id, patch);
  return { ...session, ...patch };
}

export async function cancelBreakHandler(
  db: GameDb,
  args: { playerId: string; sessionKey: string },
  nowMs = Date.now(),
) {
  const playerId = normalizePlayerId(args.playerId);
  const sessionKey = normalizeKey(args.sessionKey, "session key");
  const session = await db.findBreakByKey(sessionKey);
  if (!session) throw new Error("Break session not found.");
  if (session.playerId !== playerId) throw new Error("Break session belongs to another player.");
  if (session.status === "completed") {
    throw new Error("Completed break session cannot be cancelled.");
  }
  if (session.status === "cancelled") return session;
  const patch = {
    status: "cancelled" as const,
    resumedAt: undefined,
    awardedDew: 0,
    updatedAt: nowMs,
  };
  await db.patchBreak(session._id, patch);
  return { ...session, ...patch };
}

export async function claimRewardHandler(
  db: GameDb,
  args: { playerId: string; sessionKey: string; claimKey: string; clientDay?: string },
  nowMs = Date.now(),
): Promise<{ alreadyClaimed: boolean; dewAwarded: number; world: PlayerStateSnapshot }> {
  const playerId = normalizePlayerId(args.playerId);
  const sessionKey = normalizeKey(args.sessionKey, "session key");
  const claimKey = normalizeKey(args.claimKey, "claim key");

  const existingClaimByKey = await db.findClaimByKey(claimKey);
  if (existingClaimByKey) {
    if (existingClaimByKey.playerId !== playerId || existingClaimByKey.sessionKey !== sessionKey) {
      throw new Error("Claim key belongs to another reward.");
    }
    const player = await db.findPlayer(playerId);
    return {
      alreadyClaimed: true,
      dewAwarded: existingClaimByKey.dewAwarded,
      world: toPlayerSnapshot(player, playerId, nowMs),
    };
  }

  const existingClaimBySession = await db.findClaimBySessionKey(sessionKey);
  if (existingClaimBySession) {
    if (existingClaimBySession.playerId !== playerId) {
      throw new Error("Break session belongs to another player.");
    }
    const player = await db.findPlayer(playerId);
    return {
      alreadyClaimed: true,
      dewAwarded: existingClaimBySession.dewAwarded,
      world: toPlayerSnapshot(player, playerId, nowMs),
    };
  }

  const session = await db.findBreakByKey(sessionKey);
  if (!session) throw new Error("Break session not found.");
  if (session.playerId !== playerId) throw new Error("Break session belongs to another player.");
  if (session.status !== "completed") {
    throw new Error("Break session must be completed before claiming a reward.");
  }

  const dewAwarded = Math.max(0, Math.min(session.plannedMin, Math.floor(session.awardedDew)));
  // Calendar progress is based on the server clock; never trust a client-supplied day.
  const day = resolveIsoDay(undefined, nowMs);

  await db.insertClaim({
    claimKey,
    sessionKey,
    playerId,
    dewAwarded,
    day,
    claimedAt: nowMs,
  });

  const existingPlayer = await db.findPlayer(playerId);
  if (dewAwarded <= 0) {
    return {
      alreadyClaimed: false,
      dewAwarded: 0,
      world: toPlayerSnapshot(existingPlayer, playerId, nowMs),
    };
  }

  const prev = toPlayerSnapshot(existingPlayer, playerId, nowMs);
  const nextDew = Math.min(MAX_DEW, prev.dew + dewAwarded);
  const nextLastDay = prev.lastDay > day ? prev.lastDay : day;
  const nextFields = {
    dew: nextDew,
    sessions: Math.min(MAX_DEW, prev.sessions + 1),
    days: prev.lastDay === day ? prev.days : Math.min(MAX_DEW, prev.days + 1),
    lastDay: nextLastDay,
    discovered: computeDiscovered(nextDew, existingPlayer?.discovered ?? []),
    updatedAt: nowMs,
  };

  let saved: PlayerDoc;
  if (existingPlayer) {
    await db.patchPlayer(existingPlayer._id, nextFields);
    saved = { ...existingPlayer, ...nextFields };
  } else {
    saved = await db.insertPlayer({ playerId, ...nextFields });
  }

  return {
    alreadyClaimed: false,
    dewAwarded,
    world: toPlayerSnapshot(saved, playerId, nowMs),
  };
}
