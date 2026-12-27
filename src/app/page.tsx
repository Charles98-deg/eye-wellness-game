"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ConvexReactClient } from "convex/react";
import * as Sentry from "@sentry/nextjs";
import { classifyConvexError, type ConvexSyncOp } from "../lib/convexSyncClassifier";
import { api } from "../../convex/_generated/api";
import {
  ArrowUpRight, Check, ChevronRight, Droplet, Droplets, Flower2, Home as HomeIcon, Lamp, Leaf,
  ListTree, Moon, Play, Pause, Settings2, Sparkles, Sprout, Star, Sun, Trophy, Waves, Wind, X,
} from "lucide-react";
import IslandScene from "../components/IslandScene";
import LocationScene from "../components/LocationScene";
import {
  dewForElapsed, landmarkById, landmarks, landmarksCrossed, milestonesCrossed,
  seasonIndexFor, seasons, worldMilestones, type LandmarkId,
} from "../game/world";

type SessionLength = 1 | 2 | 5;
type WorldState = { dew: number; sessions: number; days: number; lastDay: string; discovered: string[]; playerId: string };
type LocalSettings = { length: SessionLength; reminder: boolean; reminderMinutes: number };
type SessionPhase = "idle" | "running" | "paused" | "complete";

const STORAGE_KEY = "resting-world-v1";
const SETTINGS_KEY = "resting-world-settings-v1";
const SESSION_KEY = "resting-world-session-v1";
const PENDING_KEY = "resting-world-pending-v1";
const defaultSettings: LocalSettings = { length: 1, reminder: true, reminderMinutes: 50 };

type DewFlight = { id: number; sx: number; sy: number; dx: number; dy: number };

function readPending(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.max(0, Math.min(100000, Math.floor(parsed))) : 0;
  } catch { return 0; }
}

function LandmarkGlyph({ id, size = 22 }: { id: string; size?: number }) {
  const props = { size, strokeWidth: 1.7, "aria-hidden": true as const };
  switch (id) {
    case "fern": return <Sprout {...props} />;
    case "pond": return <Droplet {...props} />;
    case "lantern": return <Lamp {...props} />;
    case "meadow": return <Flower2 {...props} />;
    case "brook": return <Waves {...props} />;
    case "fireflies": return <Sparkles {...props} />;
    case "moonwell": return <Moon {...props} />;
    default: return <Leaf {...props} />;
  }
}

function MilestoneGlyph({ id, size = 22 }: { id: string; size?: number }) {
  const props = { size, strokeWidth: 1.7, "aria-hidden": true as const };
  switch (id) {
    case "chimes": return <Wind {...props} />;
    case "sky-garden": return <Flower2 {...props} />;
    case "aurora": return <Sparkles {...props} />;
    case "star-bridge": return <Star {...props} />;
    default: return <Sparkles {...props} />;
  }
}

const freshWorld = (): WorldState => ({
  dew: 0, sessions: 0, days: 0, lastDay: "", discovered: ["fern"],
  playerId: globalThis.crypto?.randomUUID?.() ?? (Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 6)),
});

function reportConvexFailure(error: unknown, op: ConvexSyncOp, phase: SessionPhase, dew: number) {
  const online = typeof navigator === "undefined" || navigator.onLine;
  if (classifyConvexError(error, online) !== "application") return;
  Sentry.withScope((scope) => {
    scope.setTag("sync.op", op);
    scope.setTag("app.phase", phase);
    scope.setTag("world.season", String(seasonIndexFor(dew)));
    scope.setLevel("error");
    Sentry.captureException(error);
  });
}

const clampCount = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(100000, Math.floor(value))) : fallback;

function readWorld(): WorldState {
  if (typeof window === "undefined") return freshWorld();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshWorld();
    const parsed = JSON.parse(raw) as Partial<WorldState>;
    const fallback = freshWorld();
    const dew = clampCount(parsed.dew, fallback.dew);
    const valid = new Set(landmarks.map((item) => item.id));
    const stored = Array.isArray(parsed.discovered)
      ? parsed.discovered.filter((id): id is string => typeof id === "string" && valid.has(id as LandmarkId))
      : [];
    // A place is discovered once its dew threshold is reached, whatever the stored list says.
    const earned = landmarks.filter((item) => item.cost <= dew).map((item) => item.id);
    const discovered = [...new Set(["fern", ...stored, ...earned])];
    return {
      dew,
      sessions: clampCount(parsed.sessions, fallback.sessions),
      days: clampCount(parsed.days, fallback.days),
      lastDay: typeof parsed.lastDay === "string" ? parsed.lastDay.slice(0, 10) : fallback.lastDay,
      discovered,
      playerId: typeof parsed.playerId === "string" && parsed.playerId.trim().length > 0 && parsed.playerId.trim().length <= 64
        ? parsed.playerId.trim() : fallback.playerId,
    };
  } catch { return freshWorld(); }
}

function readSettings(): LocalSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as Partial<LocalSettings>;
    return {
      length: [1, 2, 5].includes(parsed.length as number) ? parsed.length as SessionLength : defaultSettings.length,
      reminder: typeof parsed.reminder === "boolean" ? parsed.reminder : defaultSettings.reminder,
      reminderMinutes: [25, 40, 50, 60].includes(parsed.reminderMinutes as number) ? parsed.reminderMinutes as number : defaultSettings.reminderMinutes,
    };
  } catch { return defaultSettings; }
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}

interface StoredSession {
  kind: "running" | "paused" | "complete";
  sessionKey?: string;
  plannedMin: SessionLength;
  deadline?: number;
  accumulatedMs?: number;
  reward?: number;
}

function readStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (![1, 2, 5].includes(parsed.plannedMin)) return null;
    if (parsed.kind === "running" && typeof parsed.deadline !== "number") return null;
    if (parsed.kind === "complete" && typeof parsed.reward !== "number") return null;
    return parsed;
  } catch { return null; }
}

export default function Home() {
  const [world, setWorld] = useState<WorldState>(freshWorld);
  const [ready, setReady] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [length, setLength] = useState<SessionLength>(1);
  const [phase, setPhase] = useState<SessionPhase>("idle");
  const [remainingSec, setRemainingSec] = useState(60);
  const [pendingReward, setPendingReward] = useState(0);
  const [earnedThisBreak, setEarnedThisBreak] = useState(0);
  const [claiming, setClaiming] = useState(false);
  const [dewFlight, setDewFlight] = useState<DewFlight | null>(null);
  const [plannedMin, setPlannedMin] = useState<SessionLength>(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reminder, setReminder] = useState(true);
  const [reminderMinutes, setReminderMinutes] = useState(50);
  const [guideOpen, setGuideOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [selectedId, setSelectedId] = useState<LandmarkId>("fern");
  const [visitOpen, setVisitOpen] = useState(false);
  const [lockedId, setLockedId] = useState<LandmarkId | null>(null);
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [growthPulse, setGrowthPulse] = useState(false);

  const convexRef = useRef<ConvexReactClient | null>(null);
  const serverSessionKeyRef = useRef<string | null>(null);
  const serverSessionReadyRef = useRef(false);
  const serverOperationRef = useRef(false);
  const claimedRef = useRef(false);
  const sessionCompletedRef = useRef(false);
  const pendingRef = useRef(0);
  const pillRef = useRef<HTMLDivElement>(null);
  const remainingRef = useRef(60);
  const sessionRef = useRef<{ plannedMin: SessionLength; deadline: number | null; accumulatedMs: number; resumedAt: number | null }>({
    plannedMin: 1, deadline: null, accumulatedMs: 0, resumedAt: null,
  });
  const visitCloseRef = useRef<HTMLButtonElement>(null);

  const persistSession = useCallback((record: StoredSession | null) => {
    try {
      if (record) localStorage.setItem(SESSION_KEY, JSON.stringify(record));
      else localStorage.removeItem(SESSION_KEY);
    } catch { /* in-memory session still works */ }
  }, []);

  const persistPending = useCallback((value: number) => {
    try {
      const safe = Math.max(0, Math.min(100000, Math.floor(value)));
      if (safe > 0) localStorage.setItem(PENDING_KEY, String(safe));
      else localStorage.removeItem(PENDING_KEY);
    } catch { /* in-memory pending dew still works */ }
  }, []);

  const completeWithReward = useCallback((reward: number, planned: SessionLength) => {
    if (sessionCompletedRef.current) return;
    sessionCompletedRef.current = true;
    claimedRef.current = false;
    // Newly earned dew adds to anything still waiting from an earlier break.
    const total = pendingRef.current + reward;
    pendingRef.current = total;
    setPendingReward(total);
    setEarnedThisBreak(reward);
    persistPending(total);
    setPlannedMin(planned);
    setPhase("complete");
    sessionRef.current = { plannedMin: planned, deadline: null, accumulatedMs: planned * 60000, resumedAt: null };
    persistSession(total > 0 ? { kind: "complete", plannedMin: planned, reward: total, sessionKey: serverSessionKeyRef.current ?? undefined } : null);
  }, [persistPending, persistSession]);

  // ---- load: local world, restored session, then monotonic cloud merge ----
  useEffect(() => {
    const local = readWorld();
    const settings = readSettings();
    setWorld(local);
    setLength(settings.length);
    setReminder(settings.reminder);
    setReminderMinutes(settings.reminderMinutes);

    let restoredPending = readPending();
    const stored = readStoredSession();
    if (stored?.sessionKey) { serverSessionKeyRef.current = stored.sessionKey; }
    if (stored?.kind === "complete" && stored.reward && stored.reward > 0) {
      restoredPending = Math.max(restoredPending, Math.floor(stored.reward));
      setPlannedMin(stored.plannedMin);
    } else if (stored?.kind === "paused") {
      const accumulated = Math.max(0, stored.accumulatedMs ?? 0);
      sessionCompletedRef.current = false;
      sessionRef.current = { plannedMin: stored.plannedMin, deadline: null, accumulatedMs: accumulated, resumedAt: null };
      setPlannedMin(stored.plannedMin);
      remainingRef.current = Math.max(0, Math.ceil((stored.plannedMin * 60000 - accumulated) / 1000));
      setRemainingSec(remainingRef.current);
      setPhase("paused");
    } else if (stored?.kind === "running" && typeof stored.deadline === "number") {
      const accumulated = Math.max(0, stored.accumulatedMs ?? 0);
      if (Date.now() >= stored.deadline) {
        // The break finished while the player was away; the dew is waiting.
        sessionCompletedRef.current = true;
        restoredPending += stored.plannedMin;
        setPlannedMin(stored.plannedMin);
        persistSession({ kind: "complete", plannedMin: stored.plannedMin, reward: restoredPending, sessionKey: stored.sessionKey });
      } else {
        sessionCompletedRef.current = false;
        sessionRef.current = { plannedMin: stored.plannedMin, deadline: stored.deadline, accumulatedMs: accumulated, resumedAt: stored.deadline - (stored.plannedMin * 60000 - accumulated) };
        setPlannedMin(stored.plannedMin);
        remainingRef.current = Math.max(0, Math.ceil((stored.deadline - Date.now()) / 1000));
        setRemainingSec(remainingRef.current);
        setPhase("running");
      }
    }
    pendingRef.current = restoredPending;
    setPendingReward(restoredPending);
    persistPending(restoredPending);
    setReady(true);

    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) { setCloudReady(true); return; }
    let client: ConvexReactClient;
    try { client = new ConvexReactClient(url); } catch {
      setCloudReady(true);
      setToast("Cloud sync is unavailable; your progress is saved on this device.");
      return;
    }
    convexRef.current = client;
    let cancelled = false;
    client.query(api.game.getState, { playerId: local.playerId })
      .then(async (initialRemote) => {
        if (cancelled) return;
        let remote = initialRemote;
        // Never overwrite an existing local-only island with an empty cloud profile.
        // Existing legacy progress stays playable locally; new profiles are initialized
        // server-side without accepting client-supplied dew or discovery totals.
        const hasLegacyProgress = local.dew > 0 || local.sessions > 0 || local.days > 0;
        if (!remote && hasLegacyProgress && !stored?.sessionKey) {
          setToast("Your existing island is preserved on this device. Cloud progression starts with new profiles.");
          return;
        }
        if (!remote) {
          remote = await client.mutation(api.game.ensurePlayer, { playerId: local.playerId });
        }
        if (stored?.sessionKey) serverSessionReadyRef.current = true;
        if (stored?.kind === "running" && typeof stored.deadline === "number" && Date.now() >= stored.deadline && stored.sessionKey) {
          try {
            await client.mutation(api.game.completeBreak, { playerId: local.playerId, sessionKey: stored.sessionKey });
            sessionCompletedRef.current = true;
          } catch (error) { reportConvexFailure(error, "completeBreak", phase, local.dew); setToast("Your completed break is waiting for cloud verification. Please reconnect to collect it."); }
        }
        const pendingCloud = await client.query(api.game.getPendingRewards, { playerId: local.playerId });
        if (!cancelled && pendingCloud.length > 0) {
          const cloudPending = pendingCloud.reduce((sum: number, item: { awardedDew: number }) => sum + item.awardedDew, 0);
          if (cloudPending > restoredPending) { pendingRef.current = cloudPending; setPendingReward(cloudPending); persistPending(cloudPending); }
        }
        // Once cloud sync is available, the server snapshot is authoritative.
        // Do not merge client-controlled dew or discoveries upward into cloud state.
        const valid = new Set(landmarks.map((item) => item.id));
        const remoteDiscovered = Array.isArray(remote?.discovered) ? remote.discovered.filter((id: string) => valid.has(id as LandmarkId)) : [];
        setWorld((current) => {
          const dew = clampCount(remote?.dew, 0);
          const earned = landmarks.filter((item) => item.cost <= dew).map((item) => item.id);
          return {
            ...current,
            dew,
            sessions: clampCount(remote?.sessions, 0),
            days: clampCount(remote?.days, 0),
            lastDay: typeof remote?.lastDay === "string" ? remote.lastDay : "",
            discovered: [...new Set(["fern", ...remoteDiscovered, ...earned])],
          };
        });
        setCloudConnected(true);
      })
      .catch((error) => { if (!cancelled) { reportConvexFailure(error, "getState", "idle", local.dew); setToast("Cloud sync is unavailable; your progress is saved on this device."); } })
      .finally(() => { if (!cancelled) setCloudReady(true); });
    return () => { cancelled = true; client.close(); if (convexRef.current === client) convexRef.current = null; };
  }, [persistPending, persistSession]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(world)); } catch { /* session remains usable */ }
    // Cloud progression is written only by server-validated break and reward mutations.
  }, [world, ready, cloudReady, cloudConnected]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ length, reminder, reminderMinutes })); } catch { /* in-memory fallback */ }
  }, [ready, length, reminder, reminderMinutes]);

  // ---- wall-clock ticking: the deadline, not tick counts, decides completion ----
  useEffect(() => {
    if (phase !== "running") return;
    const tick = () => {
      const s = sessionRef.current;
      if (s.deadline === null) return;
      const left = s.deadline - Date.now();
      if (left <= 0) {
        remainingRef.current = 0;
        setRemainingSec(0);
        if (serverSessionReadyRef.current && serverSessionKeyRef.current && convexRef.current && !serverOperationRef.current) {
          serverOperationRef.current = true;
          void convexRef.current.mutation(api.game.completeBreak, { playerId: world.playerId, sessionKey: serverSessionKeyRef.current })
            .then((completed) => completeWithReward(completed.awardedDew, s.plannedMin))
            .catch((error) => { reportConvexFailure(error, "completeBreak", "running", world.dew); setToast("The cloud couldn’t verify completion yet. Your reward is still safe; retry when connected."); })
            .finally(() => { serverOperationRef.current = false; });
        } else if (!serverSessionReadyRef.current) completeWithReward(s.plannedMin, s.plannedMin);
      } else {
        // Clamp against wall-clock jumps backwards (device clock changes, tab suspension weirdness).
        const seconds = Math.min(s.plannedMin * 60, Math.ceil(left / 1000));
        remainingRef.current = seconds;
        setRemainingSec(seconds);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [phase, completeWithReward, world.playerId]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 4200);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!growthPulse) return;
    const id = window.setTimeout(() => setGrowthPulse(false), 2400);
    return () => window.clearTimeout(id);
  }, [growthPulse]);

  useEffect(() => {
    if (!claiming) return;
    const id = window.setTimeout(() => { setClaiming(false); setDewFlight(null); }, 1150);
    return () => window.clearTimeout(id);
  }, [claiming]);

  useEffect(() => {
    if (!ready || !reminder) return;
    const id = window.setInterval(() => {
      setToast("A gentle nudge: give your eyes a moment away from the screen.");
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("The Resting World", { body: "A gentle nudge to take a screen break." });
      }
    }, reminderMinutes * 60 * 1000);
    return () => window.clearInterval(id);
  }, [ready, reminder, reminderMinutes]);

  useEffect(() => {
    if (visitOpen) visitCloseRef.current?.focus();
  }, [visitOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (visitOpen) setVisitOpen(false);
      else if (lockedId) setLockedId(null);
      else if (settingsOpen) setSettingsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visitOpen, lockedId, settingsOpen]);

  // ---- session actions ----
  const startSession = useCallback(async () => {
    if (serverOperationRef.current) return;
    const planned = length;
    const now = Date.now();
    const sessionKey = globalThis.crypto?.randomUUID?.() ?? (String(now) + "-" + Math.random().toString(36).slice(2, 14));
    serverSessionKeyRef.current = sessionKey;
    serverSessionReadyRef.current = false;
    if (cloudConnected && convexRef.current) {
      serverOperationRef.current = true;
      try { await convexRef.current.mutation(api.game.startBreak, { playerId: world.playerId, sessionKey, plannedMin: planned }); serverSessionReadyRef.current = true; }
      catch (error) { reportConvexFailure(error, "startBreak", phase, world.dew); serverSessionKeyRef.current = null; setToast("Couldn’t start a cloud-verified break. Please try again."); serverOperationRef.current = false; return; }
      finally { serverOperationRef.current = false; }
    }
    sessionCompletedRef.current = false;
    sessionRef.current = { plannedMin: planned, deadline: now + planned * 60000, accumulatedMs: 0, resumedAt: now };
    setPlannedMin(planned);
    remainingRef.current = planned * 60;
    setRemainingSec(planned * 60);
    claimedRef.current = false;
    setEarnedThisBreak(0);
    setPhase("running");
    // Any dew still waiting from an earlier break stays safely pending.
    persistSession({ kind: "running", plannedMin: planned, deadline: now + planned * 60000, accumulatedMs: 0, sessionKey });
    setToast("Your quiet moment starts now. Look away — we'll be here.");
  }, [length, persistSession, cloudConnected, world.playerId]);

  const elapsedMs = useCallback(() => {
    const s = sessionRef.current;
    const runningMs = s.deadline !== null && s.resumedAt !== null ? Math.max(0, Date.now() - s.resumedAt) : 0;
    return s.accumulatedMs + runningMs;
  }, []);

  const pauseSession = useCallback(async () => {
    const s = sessionRef.current;
    if (s.deadline === null || serverOperationRef.current) return;
    if (serverSessionReadyRef.current && serverSessionKeyRef.current && convexRef.current) {
      serverOperationRef.current = true;
      try { await convexRef.current.mutation(api.game.pauseBreak, { playerId: world.playerId, sessionKey: serverSessionKeyRef.current }); }
      catch (error) { reportConvexFailure(error, "pauseBreak", phase, world.dew); setToast("Couldn’t confirm this pause with the cloud. Please retry."); return; }
      finally { serverOperationRef.current = false; }
    }
    // Freeze the displayed second. Snapping accumulated time to whole seconds
    // keeps whole-minute reward accounting exact (floor(elapsed/60) is unchanged).
    const displayLeftSec = Math.max(0, Math.min(s.plannedMin * 60, remainingRef.current));
    const accumulated = Math.max(0, s.plannedMin * 60000 - displayLeftSec * 1000);
    sessionRef.current = { ...s, deadline: null, accumulatedMs: accumulated, resumedAt: null };
    setRemainingSec(displayLeftSec);
    setPhase("paused");
    persistSession({ kind: "paused", plannedMin: s.plannedMin, accumulatedMs: accumulated, sessionKey: serverSessionKeyRef.current ?? undefined });
  }, [persistSession, world.playerId]);

  const resumeSession = useCallback(async () => {
    if (sessionCompletedRef.current || serverOperationRef.current) return;
    const s = sessionRef.current;
    const now = Date.now();
    if (serverSessionReadyRef.current && serverSessionKeyRef.current && convexRef.current) {
      serverOperationRef.current = true;
      try { await convexRef.current.mutation(api.game.resumeBreak, { playerId: world.playerId, sessionKey: serverSessionKeyRef.current }); }
      catch (error) { reportConvexFailure(error, "resumeBreak", phase, world.dew); setToast("Couldn’t resume the cloud-verified break. Please retry."); return; }
      finally { serverOperationRef.current = false; }
    }
    const leftMs = Math.max(0, s.plannedMin * 60000 - s.accumulatedMs);
    if (leftMs <= 0) {
      if (serverSessionReadyRef.current && serverSessionKeyRef.current && convexRef.current) {
        try { const completed = await convexRef.current.mutation(api.game.completeBreak, { playerId: world.playerId, sessionKey: serverSessionKeyRef.current }); completeWithReward(completed.awardedDew, s.plannedMin); }
        catch (error) { reportConvexFailure(error, "completeBreak", phase, world.dew); setToast("The cloud couldn’t verify completion yet. Your reward is still safe."); }
      } else completeWithReward(s.plannedMin, s.plannedMin);
      return;
    }
    sessionRef.current = { ...s, deadline: now + leftMs, resumedAt: now };
    setPhase("running");
    persistSession({ kind: "running", plannedMin: s.plannedMin, deadline: now + leftMs, accumulatedMs: s.accumulatedMs, sessionKey: serverSessionKeyRef.current ?? undefined });
  }, [completeWithReward, persistSession, world.playerId]);

  const returnEarly = useCallback(async () => {
    if (sessionCompletedRef.current) return;
    const s = sessionRef.current;
    if (serverSessionReadyRef.current && serverSessionKeyRef.current && convexRef.current) {
      serverOperationRef.current = true;
      try { const completed = await convexRef.current.mutation(api.game.completeBreak, { playerId: world.playerId, sessionKey: serverSessionKeyRef.current }); completeWithReward(completed.awardedDew, s.plannedMin); }
      catch (error) { reportConvexFailure(error, "completeBreak", phase, world.dew); setToast("The cloud couldn’t verify this break yet. Your reward has not been added."); }
      finally { serverOperationRef.current = false; }
      return;
    }
    const reward = dewForElapsed(elapsedMs(), s.plannedMin);
    completeWithReward(reward, s.plannedMin);
  }, [completeWithReward, elapsedMs, world.playerId]);

  const cancelSession = useCallback(async () => {
    sessionCompletedRef.current = true;
    if (serverSessionReadyRef.current && serverSessionKeyRef.current && convexRef.current) {
      try { await convexRef.current.mutation(api.game.cancelBreak, { playerId: world.playerId, sessionKey: serverSessionKeyRef.current }); }
      catch (error) { reportConvexFailure(error, "cancelBreak", phase, world.dew); setToast("Couldn’t confirm cancellation with the cloud. Please retry."); return; }
    }
    serverSessionKeyRef.current = null;
    serverSessionReadyRef.current = false;
    sessionRef.current = { plannedMin: length, deadline: null, accumulatedMs: 0, resumedAt: null };
    setPhase("idle");
    // Cancelling a break never discards dew that was already earned earlier.
    setRemainingSec(length * 60);
    persistSession(null);
  }, [length, persistSession, world.playerId]);

  const collectReward = useCallback(async () => {
    if (claimedRef.current) return;
    claimedRef.current = true;
    const reward = pendingRef.current;
    if (reward <= 0) {
      pendingRef.current = 0;
      setPendingReward(0);
      persistPending(0);
      setPhase("idle");
      persistSession(null);
      setToast("Thank you for taking a moment. Your world will be here when you return.");
      return;
    }
    let creditedWorld: WorldState | null = null;
    if (cloudConnected && convexRef.current) {
      try {
        const pendingCloud = await convexRef.current.query(api.game.getPendingRewards, { playerId: world.playerId });
        const sessionsToClaim = pendingCloud.length > 0
          ? pendingCloud
          : serverSessionReadyRef.current && serverSessionKeyRef.current
            ? [{ sessionKey: serverSessionKeyRef.current }]
            : [];
        if (sessionsToClaim.length > 0) {
          let latest: { world: { dew: number; sessions: number; days: number; lastDay: string; discovered: string[] } } | null = null;
          for (const pending of sessionsToClaim) {
            latest = await convexRef.current.mutation(api.game.claimReward, {
              playerId: world.playerId,
              sessionKey: pending.sessionKey,
              claimKey: globalThis.crypto?.randomUUID?.() ?? ("claim-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10)),
              clientDay: new Date().toISOString().slice(0, 10),
            });
          }
          if (latest) creditedWorld = { ...world, dew: latest.world.dew, sessions: latest.world.sessions, days: latest.world.days, lastDay: latest.world.lastDay, discovered: latest.world.discovered, playerId: world.playerId };
        }
      } catch (error) { reportConvexFailure(error, "claimReward", phase, world.dew); claimedRef.current = false; setToast("Your reward is still waiting. Cloud claim failed; please retry."); return; }
    }
    const previousDew = world.dew;
    const newPlaces = landmarksCrossed(previousDew, (creditedWorld ?? { ...world, dew: world.dew + reward }).dew);
    const newKeepsakes = milestonesCrossed(previousDew, (creditedWorld ?? { ...world, dew: world.dew + reward }).dew);
    if (newPlaces[0]) setSelectedId(newPlaces[0].id);
    setGrowthPulse(true);
    // A small visual journey: dew drops rise from the return card to the counter.
    const pill = pillRef.current?.getBoundingClientRect();
    if (pill && typeof window !== "undefined") {
      const sx = window.innerWidth / 2;
      const sy = window.innerHeight * 0.58;
      setDewFlight({
        id: Date.now(), sx, sy,
        dx: pill.left + pill.width / 2 - sx,
        dy: pill.top + pill.height / 2 - sy,
      });
      setClaiming(true);
    }
    const now = new Date();
    const day = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
    const dew = world.dew + reward;
    const discovered = [...world.discovered];
    landmarks.forEach((item) => { if (item.cost <= dew && !discovered.includes(item.id)) discovered.push(item.id); });
    const updatedWorld = creditedWorld ?? {
      ...world, dew, sessions: world.sessions + 1,
      days: world.lastDay === day ? world.days : world.days + 1, lastDay: day, discovered,
    };
    // Commit the credited balance before removing its pending receipt. If the
    // durable write fails, leave the receipt intact so a later claim can retry.
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedWorld));
    } catch {
      setClaiming(false);
      setDewFlight(null);
      setGrowthPulse(false);
      claimedRef.current = false;
      setToast("Your dew is still waiting. Please try collecting it again.");
      return;
    }
    setWorld(updatedWorld);
    serverSessionKeyRef.current = null;
    serverSessionReadyRef.current = false;
    // The balance is durable before the pending receipt is cleared.
    pendingRef.current = 0;
    setPendingReward(0);
    persistPending(0);
    setPhase("idle");
    persistSession(null);
    const names = [...newPlaces.map((p) => p.name), ...newKeepsakes.map((m) => m.name)];
    setToast(names.length
      ? `+${reward} dew. ${names.join(" and ")} ${names.length === 1 ? "has" : "have"} joined your world.`
      : `+${reward} dew collected. Your world is growing.`);
    // claimedRef stays true until a new break starts or completes, so a repeated
    // click, reload, or stale banner can never add the same dew twice.
  }, [world, persistPending, persistSession]);

  const dismissComplete = useCallback(() => {
    setPhase("idle"); // earned dew stays waiting in the banner until collected
  }, []);

  // ---- derived world state ----
  const season = seasonIndexFor(world.dew);
  const next = landmarks.find((item) => !world.discovered.includes(item.id));
  const nextMilestone = worldMilestones.find((item) => item.cost > world.dew);
  const pendingDiscoveries = landmarksCrossed(world.dew, world.dew + pendingReward);
  const pendingMilestones = milestonesCrossed(world.dew, world.dew + pendingReward);
  const selected = landmarkById(selectedId);
  const selectedFound = world.discovered.includes(selected.id);

  const openPlace = useCallback((id: LandmarkId, found: boolean) => {
    setSelectedId(id);
    setActiveFeature(null);
    if (found) setVisitOpen(true);
    else setLockedId(id);
  }, []);

  if (!ready) return <main className="loading"><span className="brand-mark">✳</span><p>Waking the world…</p></main>;

  const lockedPlace = lockedId ? landmarkById(lockedId) : null;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#world" aria-label="The Resting World home"><span className="brand-mark">✳</span><span>the resting world</span></a>
        <nav className="topnav" aria-label="World sections">
          <a href="#world">Island</a>
          <a href="#discoveries">Discoveries</a>
          <a href="#keepsakes">Keepsakes</a>
          <a href="#rhythm">Your rhythm</a>
        </nav>
        <div className="top-actions">
          <div ref={pillRef} className={`dew-pill${claiming ? " is-claiming" : ""}`} aria-label={`${world.dew} dew collected`}><Droplets size={15} /><strong>{world.dew}</strong><span>dew</span></div>
          <button type="button" className="icon-button" onClick={() => setSettingsOpen(true)} aria-label="Open settings"><Settings2 size={19} /></button>
        </div>
      </header>

      {pendingReward > 0 && phase === "idle" && (
        <div className="pending-banner" role="status">
          <span className="pending-drop"><Droplets size={18} /></span>
          <p><strong>{pendingReward} dew is waiting.</strong> Your last break grew something — add it to the island when you&apos;re ready.</p>
          <button type="button" className="primary-button pending-button" onClick={collectReward}>Add dew to my world</button>
        </div>
      )}

      <section className="hero" id="world">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR LITTLE CORNER OF CALM</div>
          <h1>A world that grows<br /><em>when you look away.</em></h1>
          <p>Take a moment away from your screen. Come back to an island that has grown a little because you did — new water, new light, new places to wander.</p>
          <div className="break-chooser" role="group" aria-label="Choose your break length">
            <span className="chooser-label">Your break</span>
            <div className="chooser-row">
              {([1, 2, 5] as SessionLength[]).map((n) => (
                <button
                  key={n} type="button"
                  className={`chooser${length === n ? " selected" : ""}`}
                  aria-pressed={length === n}
                  aria-label={n === 1 ? "One minute break" : n === 2 ? "Two minute break" : "Five minute break"}
                  onClick={() => { setLength(n); setRemainingSec(n * 60); }}
                >{n} min</button>
              ))}
            </div>
            <span className="chooser-note">1 dew per quiet minute</span>
          </div>
          <div className="hero-actions">
            <button type="button" className="primary-button" onClick={startSession}><span className="button-spark">✳</span> Take a quiet break <ChevronRight size={17} /></button>
            <span className="micro-note"><span className="pulse-dot" /> No staring required. Promise.</span>
          </div>
          <p className="sync-note" role="status"><span className="status-dot" />{cloudConnected ? "Cloud connected" : cloudReady ? "Saved on this device" : "Syncing…"}</p>
        </div>

        <div className="hero-world">
          <IslandScene discovered={world.discovered} dew={world.dew} selectedId={selectedId} growing={growthPulse} onHotspot={openPlace} />
          <div className="story-card">
            <div className="story-symbol"><LandmarkGlyph id={selected.id} size={24} /></div>
            <div className="story-copy">
              <div className="island-kicker">A PLACE IN YOUR WORLD</div>
              <h3>{selected.name}</h3>
              <p>{selectedFound ? selected.detail : `Still asleep. It wakes at ${selected.cost} dew — you have ${world.dew}.`}</p>
            </div>
            <div className="story-progress">
              <strong>{next ? `${world.dew} / ${next.cost}` : `${landmarks.length} / ${landmarks.length}`}</strong>
              <span>{next ? `dew to ${next.name}` : "all places found"}</span>
            </div>
            {selectedFound ? (
              <button type="button" className="visit-button" onClick={() => { setActiveFeature(null); setVisitOpen(true); }}>Enter place <ChevronRight size={14} /></button>
            ) : (
              <button type="button" className="visit-button" onClick={() => setLockedId(selected.id)}>Wakes at {selected.cost} dew</button>
            )}
          </div>
          <p className="explore-hint">Tap a glowing place on the island to wander there. Places still in shadow tell you what they need.</p>
        </div>
      </section>

      <section className="content-grid" id="discoveries">
        <div className="world-panel">
          <div className="section-heading">
            <div><div className="eyebrow">DISCOVERIES</div><h2>Seven places to find</h2></div>
            <span className="world-status">{world.discovered.length} / {landmarks.length} found</span>
          </div>
          <div className="discovery-list" aria-label="Island discoveries">
            {landmarks.map((item) => {
              const found = world.discovered.includes(item.id);
              return (
                <button
                  key={item.id} type="button"
                  aria-pressed={found ? selectedId === item.id : undefined}
                  className={`discovery-tile ${found ? "is-found" : "is-locked"} ${selectedId === item.id ? "is-selected" : ""}`}
                  onClick={() => openPlace(item.id, found)}
                >
                  <span className="discovery-emoji"><LandmarkGlyph id={item.id} /></span>
                  <span className="discovery-title">{item.name}</span>
                  <span className="discovery-status">{found ? "DISCOVERED" : `AT ${item.cost} DEW`}</span>
                </button>
              );
            })}
          </div>
          {next && (
            <p className="next-note">
              Next to wake: <strong>{next.name}</strong> at {next.cost} dew — about {next.cost - world.dew} more quiet minute{next.cost - world.dew === 1 ? "" : "s"} away. No hurry; it will keep.
            </p>
          )}
        </div>

        <section className="keepsakes" id="keepsakes" aria-labelledby="keepsakes-title">
          <div className="section-heading">
            <div><div className="eyebrow">AFTER THE SEVEN</div><h2 id="keepsakes-title">Keepsakes for the island</h2></div>
          </div>
          <div className="keepsake-list">
            {worldMilestones.map((item) => {
              const earned = world.dew >= item.cost;
              return (
                <div key={item.id} className={`keepsake ${earned ? "is-earned" : "is-locked"}`}>
                  <span className="keepsake-icon"><MilestoneGlyph id={item.id} /></span>
                  <div className="keepsake-copy">
                    <strong>{item.name}</strong>
                    <span>{earned ? item.changed : `${item.detail} Wakes at ${item.cost} dew.`}</span>
                  </div>
                  <span className="keepsake-cost">{earned ? "Grown" : `${item.cost} dew`}</span>
                </div>
              );
            })}
          </div>
          <p className="season-note">
            The island moves through <strong>{seasons.join(" · ")}</strong> as dew accumulates.
            You are in <strong>{seasons[season]}</strong>
            {nextMilestone ? <> — the next keepsake, {nextMilestone.name}, wakes at {nextMilestone.cost} dew.</> : <> — every keepsake has grown.</>}
          </p>
        </section>
      </section>

      <section className="rhythm-section" id="rhythm">
        <div className="section-heading">
          <div><div className="eyebrow">YOUR RHYTHM</div><h2>Little by little</h2></div>
          <span className="rhythm-icon"><Wind size={17} /></span>
        </div>
        <div className="stat-grid">
          <div className="stat-card"><span className="stat-label">QUIET MOMENTS</span><strong>{world.sessions}</strong><span className="stat-foot">breaks taken</span></div>
          <div className="stat-card"><span className="stat-label">DAYS RETURNED</span><strong>{world.days}</strong><span className="stat-foot">days with a pause</span></div>
          <div className="stat-card"><span className="stat-label">DEW GATHERED</span><strong>{world.dew}</strong><span className="stat-foot">minutes rested</span></div>
          <div className="stat-card"><span className="stat-label">SEASON</span><strong className="stat-season">{seasons[season]}</strong><span className="stat-foot">{next ? `next place at ${next.cost} dew` : "all places found"}</span></div>
        </div>
        <div className="gentle-note">
          <span className="note-icon"><Sun size={16} /></span>
          <div><strong>No streaks. No pressure.</strong><p>Your world will be here whenever you return. Rest is not a competition, and nothing here decays while you are away.</p></div>
        </div>
        <button type="button" className="text-button" onClick={() => setGuideOpen((v) => !v)} aria-expanded={guideOpen}>
          {guideOpen ? "Back to your world" : "A note on screen breaks"} <ArrowUpRight size={15} />
        </button>
      </section>

      {guideOpen && (
        <section className="guide-panel">
          <div className="eyebrow">A GENTLE REMINDER</div>
          <h2>Let your eyes rest. Let your attention wander.</h2>
          <p>During a break, look away from your display and let your focus settle on something comfortably distant. Stand, stretch, or simply notice the room around you. You do not need to follow an exercise or stare at a timer.</p>
          <p>This game is a habit companion, not a medical treatment. If you have persistent discomfort or changes in vision, speak with an eye-care professional.</p>
        </section>
      )}

      <footer className="footer"><span>✳ THE RESTING WORLD</span><span>GROW A LITTLE. LOOK AWAY.</span><span>MADE FOR MOMENTS BETWEEN MOMENTS.</span></footer>

      {/* ---- place visit ---- */}
      {visitOpen && (() => {
        const place = selected;
        const feature = place.features.find((f) => f.id === activeFeature);
        return (
          <div className="visit-backdrop" onClick={() => setVisitOpen(false)}>
            <section className="visit-modal" role="dialog" aria-modal="true" aria-labelledby="visit-title" onClick={(e) => e.stopPropagation()}>
              <button type="button" ref={visitCloseRef} className="visit-close" onClick={() => setVisitOpen(false)} aria-label="Return to island"><X size={18} /></button>
              <div className={`visit-landscape visit-landscape-${place.id}`} data-season={season}>
                <LocationScene id={place.id} />
                {place.features.map((f) => (
                  <button
                    key={f.id} type="button"
                    className={`loc-feature${feature?.id === f.id ? " is-active" : ""}`}
                    style={{ left: `${f.x}%`, top: `${f.y}%` }}
                    aria-label={`Notice: ${f.label}`}
                    aria-pressed={feature?.id === f.id}
                    onClick={() => setActiveFeature(feature?.id === f.id ? null : f.id)}
                  ><span aria-hidden="true" /></button>
                ))}
                <span className="visit-art-caption">A QUIET CORNER OF YOUR WORLD</span>
              </div>
              <div className="visit-content">
                <div className="eyebrow">YOU FOUND A PLACE</div>
                <h2 id="visit-title">{place.name}</h2>
                <p className="visit-atmosphere">{place.atmosphere}</p>
                <p className="visit-story">{place.story}</p>
                <div className="visit-changed" role="status">
                  <Sparkles size={15} aria-hidden="true" />
                  <p><strong>Since you discovered it:</strong> {place.changed}</p>
                </div>
                {feature ? (
                  <div className="visit-feature-note" aria-live="polite">
                    <strong>{feature.label}</strong>
                    <p>{feature.note}</p>
                  </div>
                ) : (
                  <p className="visit-feature-hint">Tap a glowing detail in the scene to notice it up close.</p>
                )}
                <div className="visit-invitation">
                  <span className="visit-invitation-mark">✳</span>
                  <div><strong>A small invitation</strong><p>{place.invitation}</p></div>
                </div>
                <button type="button" className="primary-button full-button" onClick={() => setVisitOpen(false)}>Return to my island <ChevronRight size={16} /></button>
              </div>
            </section>
          </div>
        );
      })()}

      {/* ---- locked place ---- */}
      {lockedPlace && (
        <div className="modal-backdrop" onClick={() => setLockedId(null)}>
          <section className="settings-modal locked-modal" role="dialog" aria-modal="true" aria-labelledby="locked-title" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="close-session" onClick={() => setLockedId(null)} aria-label="Close"><X size={18} /></button>
            <div className="locked-symbol"><LandmarkGlyph id={lockedPlace.id} size={30} /></div>
            <div className="eyebrow">STILL ASLEEP</div>
            <h2 id="locked-title">{lockedPlace.name}</h2>
            <p className="modal-intro">{lockedPlace.detail}. It wakes at <strong>{lockedPlace.cost} dew</strong>; you have gathered {world.dew} so far.</p>
            <p className="locked-hint">
              About {Math.max(0, lockedPlace.cost - world.dew)} more quiet minute{lockedPlace.cost - world.dew === 1 ? "" : "s"} away.
              When it wakes, the island will change: {lockedPlace.changed.charAt(0).toLowerCase() + lockedPlace.changed.slice(1)}
            </p>
            <button type="button" className="primary-button full-button" onClick={() => { setLockedId(null); startSession(); }}>Begin a quiet break <ChevronRight size={16} /></button>
            <button type="button" className="quiet-button full-button" onClick={() => setLockedId(null)}>Not yet — back to the island</button>
          </section>
        </div>
      )}

      {/* ---- break session ---- */}
      {(phase === "running" || phase === "paused") && (
        <div className="session-overlay">
          <div className="session-card" role="dialog" aria-modal="true" aria-labelledby="session-title">
            <button type="button" className="close-session" onClick={cancelSession} aria-label="End break"><X size={18} /></button>
            <div className="session-orbit" aria-hidden="true"><div className="orbit-ring" /><span className="orbit-flower">✳</span><span className="orbit-leaf">✦</span></div>
            <div className="eyebrow">A MOMENT FOR YOURSELF</div>
            <h2 id="session-title">Look away.<br /><em>We&apos;ll be here.</em></h2>
            <p>Find something comfortably far away. Let your shoulders soften. There&apos;s nothing to watch here.</p>
            <div className="timer" aria-live="off">{formatTime(remainingSec)}</div>
            <div className="timer-caption">YOUR QUIET MOMENT · {plannedMin} MINUTE{plannedMin === 1 ? "" : "S"}</div>
            <div className="session-controls">
              {phase === "paused" ? (
                <button type="button" className="primary-button" onClick={resumeSession}><Play size={16} /> Resume</button>
              ) : (
                <button type="button" className="primary-button" onClick={pauseSession}><Pause size={16} /> Pause</button>
              )}
              <button type="button" className="finish-button" onClick={returnEarly}>I&apos;m back</button>
            </div>
            <span className="session-footnote">You can return whenever you&apos;re ready. Finished minutes always count.</span>
          </div>
        </div>
      )}

      {/* ---- return ritual ---- */}
      {phase === "complete" && (
        <div className="session-overlay">
          <div className="session-card completion-card" role="dialog" aria-modal="true" aria-labelledby="completion-title">
            <button type="button" className="close-session" onClick={dismissComplete} aria-label="Close"><X size={18} /></button>
            <div className="completion-symbol" aria-hidden="true"><Droplets size={44} /></div>
            <div className="eyebrow">WELCOME BACK</div>
            <h2 id="completion-title">A little space.<br /><em>A little more life.</em></h2>
            <p>While you were away from the screen, your island kept growing.</p>
            <div className="reward-preview">
              {earnedThisBreak > 0 ? (
                <><span className="reward-drop"><Droplets size={20} /></span><strong>+{earnedThisBreak} dew</strong><span>earned for your island</span></>
              ) : pendingReward > 0 ? (
                <><span className="reward-drop"><Droplets size={20} /></span><strong>{pendingReward} dew</strong><span>still waiting for your island</span></>
              ) : (
                <span className="no-reward">No dew this time — a short pause still counts as rest. You can simply return.</span>
              )}
            </div>
            {pendingReward > earnedThisBreak && earnedThisBreak > 0 && (
              <p className="reward-earlier">{pendingReward} dew in total is waiting when you are ready.</p>
            )}
            {(pendingDiscoveries.length > 0 || pendingMilestones.length > 0) && (
              <div className="discovery-reveal" aria-live="polite">
                <span className="reveal-icons">
                  {pendingDiscoveries.map((item) => <LandmarkGlyph key={item.id} id={item.id} size={24} />)}
                  {pendingMilestones.map((item) => <MilestoneGlyph key={item.id} id={item.id} size={22} />)}
                </span>
                <div>
                  <strong>{pendingDiscoveries.length + pendingMilestones.length === 1 ? "A new beginning is ready to grow." : "New beginnings are ready to grow."}</strong>
                  {pendingDiscoveries.map((item) => <p key={item.id}><strong>{item.name}.</strong> {item.changed}</p>)}
                  {pendingMilestones.map((item) => <p key={item.id}><strong>{item.name}.</strong> {item.changed}</p>)}
                </div>
              </div>
            )}
            {pendingReward > 0 ? (
              <button type="button" className="primary-button full-button" onClick={collectReward}><Sparkles size={17} /> Grow my world</button>
            ) : (
              <button type="button" className="primary-button full-button" onClick={collectReward}>Return to my world <ChevronRight size={16} /></button>
            )}
            {pendingReward > 0 && <button type="button" className="quiet-button" onClick={dismissComplete}>Maybe later</button>}
          </div>
        </div>
      )}

      {/* ---- settings ---- */}
      {settingsOpen && (
        <div className="modal-backdrop" onClick={() => setSettingsOpen(false)}>
          <section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="close-session" onClick={() => setSettingsOpen(false)} aria-label="Close settings"><X size={18} /></button>
            <div className="eyebrow">MAKE IT YOURS</div>
            <h2 id="settings-title">Your quiet rhythm</h2>
            <p className="modal-intro">Choose a gentle pace that fits your day.</p>
            <label className="setting-label">Break length</label>
            <div className="choice-row">
              {([1, 2, 5] as SessionLength[]).map((n) => (
                <button key={n} type="button" aria-pressed={length === n} className={length === n ? "choice selected" : "choice"} onClick={() => { setLength(n); setRemainingSec(n * 60); }}>{n} min</button>
              ))}
            </div>
            <div className="setting-line">
              <div><strong>Break reminders</strong><span>Local reminder preference</span></div>
              <button type="button" aria-pressed={reminder} className={reminder ? "toggle on" : "toggle"} onClick={async () => {
                const nextReminder = !reminder;
                setReminder(nextReminder);
                if (nextReminder && "Notification" in window && Notification.permission === "default") {
                  try { await Notification.requestPermission(); } catch { /* notifications remain optional */ }
                }
              }} aria-label="Toggle reminders"><span /></button>
            </div>
            <label className="setting-label" htmlFor="reminder-frequency">Reminder interval</label>
            <select id="reminder-frequency" value={reminderMinutes} onChange={(e) => setReminderMinutes(Number(e.target.value))}>
              <option value={25}>Every 25 minutes</option>
              <option value={40}>Every 40 minutes</option>
              <option value={50}>Every 50 minutes</option>
              <option value={60}>Every hour</option>
            </select>
            <p className="settings-footnote">Reminders run while this page is open. Browser notifications are optional and require permission.</p>
            <button type="button" className="primary-button full-button" onClick={() => setSettingsOpen(false)}>Save preferences <Check size={16} /></button>
          </section>
        </div>
      )}

      {/* ---- mobile bottom navigation ---- */}
      <nav className="mobile-nav" aria-label="Quick actions">
        <a href="#world" className="mobile-nav-link"><HomeIcon size={20} /><span>Island</span></a>
        <a href="#discoveries" className="mobile-nav-link"><ListTree size={20} /><span>Discoveries</span></a>
        <button type="button" className="mobile-nav-break" onClick={startSession} aria-label="Start a quiet break"><Sparkles size={20} /><span>Break</span></button>
        <a href="#keepsakes" className="mobile-nav-link"><Trophy size={20} /><span>Keepsakes</span></a>
        <button type="button" className="mobile-nav-link" onClick={() => setSettingsOpen(true)}><Settings2 size={20} /><span>Settings</span></button>
      </nav>

      {dewFlight && (
        <div
          key={dewFlight.id}
          className="dew-flight"
          aria-hidden="true"
          style={{ "--sx": `${dewFlight.sx}px`, "--sy": `${dewFlight.sy}px`, "--dx": `${dewFlight.dx}px`, "--dy": `${dewFlight.dy}px` } as CSSProperties}
        >
          {[[-32, -12, 0], [-19, 12, 0.06], [-6, -20, 0.12], [8, 10, 0.04], [22, -14, 0.1], [34, 16, 0.16]].map(([ox, oy, delay], i) => (
            <i key={i} style={{ "--ox": `${ox}px`, "--oy": `${oy}px`, "--delay": `${delay}s` } as CSSProperties} />
          ))}
        </div>
      )}

      {toast && <div className="toast" role="status" aria-live="polite"><span>✳</span>{toast}</div>}
    </main>
  );
}
