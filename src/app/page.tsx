"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ConvexReactClient } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ArrowUpRight, Check, ChevronRight, Droplet, Droplets, Flower2, Lamp, Leaf, Moon, Play, Settings2, Sparkles, Sprout, Sun, Waves, Wind, X } from "lucide-react";

type SessionLength = 1 | 2 | 5;
type WorldState = { dew: number; sessions: number; days: number; lastDay: string; discovered: string[]; playerId: string; };
type LocalSettings = { length: SessionLength; reminder: boolean; reminderMinutes: number };
const STORAGE_KEY = "resting-world-v1";
const SETTINGS_KEY = "resting-world-settings-v1";
const defaultSettings: LocalSettings = { length: 1, reminder: true, reminderMinutes: 50 };
const landmarks = [
  { id: "fern", name: "Fernlight Grove", detail: "A quiet canopy for new beginnings", cost: 0 },
  { id: "pond", name: "Stillwater Pool", detail: "A mirror for the morning sky", cost: 3 },
  { id: "lantern", name: "The Lantern Tree", detail: "A little warmth in the wild", cost: 7 },
  { id: "meadow", name: "Cloudflower Meadow", detail: "A field that moves with the breeze", cost: 12 },
  { id: "brook", name: "Mosslight Brook", detail: "A clear little stream winding through the roots", cost: 18 },
  { id: "fireflies", name: "Firefly Hollow", detail: "A pocket of evening light, gathered one moment at a time", cost: 25 },
  { id: "moonwell", name: "The Moonwell", detail: "A quiet place to return to when the day grows loud", cost: 35 },
];
const seasons = ["First light", "Soft morning", "Golden hour", "Blue hour"] as const;
const worldMilestones = [
  { id: "chimes", name: "The Wind Chimes", cost: 45, detail: "A soft note carried across the island." },
  { id: "sky-garden", name: "The Sky Garden", cost: 60, detail: "A new patch of green takes root above the trees." },
  { id: "aurora", name: "The Aurora Canopy", cost: 80, detail: "A ribbon of colour settles over the evening sky." },
  { id: "star-bridge", name: "The Star Bridge", cost: 100, detail: "A quiet path of light joins the island's far edges." },
] as const;

const landmarkExperiences: Record<string, { atmosphere: string; story: string; invitation: string }> = {
  fern: { atmosphere: "A canopy for new beginnings", story: "Fernlight Grove is the first place to take root on your island. Ferns gather the morning dew beneath a patient canopy, and the paths here are always soft underfoot.", invitation: "When you step away, notice one small thing nearby that you had not noticed before." },
  pond: { atmosphere: "A mirror for the morning sky", story: "Stillwater Pool holds the colours of the day without asking anything in return. Tiny ripples travel across its surface and disappear at the edge of the reeds.", invitation: "Let your gaze rest somewhere comfortably distant. There is no need to focus hard or follow a pattern." },
  lantern: { atmosphere: "A little warmth in the wild", story: "The Lantern Tree keeps a gentle light for the hours when the island grows quiet. Its glow is a reminder that you can return without having to catch up.", invitation: "Soften your shoulders. Let the room around you be enough for a moment." },
  meadow: { atmosphere: "A field that moves with the breeze", story: "Cloudflower Meadow is never quite still. Its flowers lean together in the wind, then find their own shape again. Nothing here is expected to bloom on a schedule.", invitation: "If it feels comfortable, stand and stretch in whatever way your body asks." },
  brook: { atmosphere: "A clear stream beneath the roots", story: "Mosslight Brook winds between old stones. The water keeps moving, even when nobody is watching, and the little bridge is always waiting.", invitation: "Listen for one sound around you. Let it come and go without needing to name it." },
  fireflies: { atmosphere: "A pocket of evening light", story: "Firefly Hollow appears as the light softens. Small points of warmth drift above the grass, each one brief and complete in itself.", invitation: "Give your attention permission to wander. You do not need to hold it on this screen." },
  moonwell: { atmosphere: "A quiet place to return to", story: "The Moonwell is the island's most peaceful corner. Its water gathers the night sky, and the path here is open whenever you need a slower moment.", invitation: "Take one unhurried breath, then return to your day whenever you are ready." },
};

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

const freshWorld = (): WorldState => ({ dew: 0, sessions: 0, days: 0, lastDay: "", discovered: ["fern"], playerId: Math.random().toString(36).slice(2, 12) });

function readWorld(): WorldState {
  if (typeof window === "undefined") return freshWorld();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshWorld();
    const parsed = JSON.parse(raw) as Partial<WorldState>;
    const fallback = freshWorld();
    const validLandmarks = new Set(landmarks.map((item) => item.id));
    const discovered = Array.isArray(parsed.discovered)
      ? [...new Set(parsed.discovered.filter((id): id is string => typeof id === "string" && validLandmarks.has(id)))]
      : fallback.discovered;
    return {
      dew: typeof parsed.dew === "number" && Number.isFinite(parsed.dew) ? Math.max(0, Math.min(100000, Math.floor(parsed.dew))) : fallback.dew,
      sessions: typeof parsed.sessions === "number" && Number.isFinite(parsed.sessions) ? Math.max(0, Math.min(100000, Math.floor(parsed.sessions))) : fallback.sessions,
      days: typeof parsed.days === "number" && Number.isFinite(parsed.days) ? Math.max(0, Math.min(100000, Math.floor(parsed.days))) : fallback.days,
      lastDay: typeof parsed.lastDay === "string" ? parsed.lastDay.slice(0, 10) : fallback.lastDay,
      discovered: discovered.includes("fern") ? discovered : ["fern", ...discovered],
      playerId: typeof parsed.playerId === "string" && parsed.playerId.trim().length > 0 && parsed.playerId.trim().length <= 64 ? parsed.playerId.trim() : fallback.playerId,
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

export default function Home() {
  const [world, setWorld] = useState<WorldState>(freshWorld);
  const [ready, setReady] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [paused, setPaused] = useState(false);
  const convexRef = useRef<ConvexReactClient | null>(null);
  const [length, setLength] = useState<SessionLength>(1);
  const [remaining, setRemaining] = useState(60);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [active, setActive] = useState(false);
  const [complete, setComplete] = useState(false);
  const [pendingReward, setPendingReward] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reminder, setReminder] = useState(true);
  const [reminderMinutes, setReminderMinutes] = useState(50);
  const [tab, setTab] = useState<"world" | "guide">("world");
  const [toast, setToast] = useState("");
  const [selectedLandmark, setSelectedLandmark] = useState("fern");
  const [visitOpen, setVisitOpen] = useState(false);
  const [growthPulse, setGrowthPulse] = useState(false);

  useEffect(() => {
    const local = readWorld();
    const settings = readSettings();
    setWorld(local);
    setLength(settings.length);
    setReminder(settings.reminder);
    setReminderMinutes(settings.reminderMinutes);
    setReady(true);
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) { setCloudReady(true); return; }
    let client: ConvexReactClient;
    try {
      client = new ConvexReactClient(url);
    } catch {
      setCloudReady(true);
      setToast("Cloud sync is unavailable; your progress is saved on this device.");
      return;
    }
    convexRef.current = client;
    let cancelled = false;
    client.query(api.game.getState, { playerId: local.playerId })
      .then((remote) => {
        if (cancelled) return;
        if (remote) {
          const validIds = new Set(landmarks.map((item) => item.id));
          const remoteDiscovered = Array.isArray(remote.discovered)
            ? remote.discovered.filter((id: string) => validIds.has(id))
            : [];
          setWorld({
            ...local,
            dew: Math.max(local.dew, Number.isFinite(remote.dew) ? remote.dew : 0),
            sessions: Math.max(local.sessions, Number.isFinite(remote.sessions) ? remote.sessions : 0),
            days: Math.max(local.days, Number.isFinite(remote.days) ? remote.days : 0),
            lastDay: local.lastDay > remote.lastDay ? local.lastDay : remote.lastDay,
            discovered: [...new Set([...local.discovered, ...remoteDiscovered])],
            playerId: local.playerId,
          });
        }
        setCloudConnected(true);
      })
      .catch(() => {
        if (!cancelled) setToast("Cloud sync is unavailable; your progress is saved on this device.");
      })
      .finally(() => {
        if (!cancelled) setCloudReady(true);
      });
    return () => {
      cancelled = true;
      client.close();
      if (convexRef.current === client) convexRef.current = null;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(world)); }
    catch { /* The current session remains usable when browser storage is unavailable. */ }
    if (cloudReady && cloudConnected && convexRef.current) {
      convexRef.current.mutation(api.game.saveState, {
        playerId: world.playerId, dew: world.dew, sessions: world.sessions,
        days: world.days, lastDay: world.lastDay, discovered: world.discovered,
      }).catch(() => {
        setCloudConnected(false);
        setToast("Cloud sync paused. Your progress remains on this device.");
      });
    }
  }, [world, ready, cloudReady, cloudConnected]);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ length, reminder, reminderMinutes }));
    } catch { /* Preferences fall back to in-memory values when storage is unavailable. */ }
  }, [ready, length, reminder, reminderMinutes]);
  useEffect(() => {
    if (!active || deadline === null) return;
    const updateRemaining = () => {
      const secondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(secondsLeft);
      if (secondsLeft === 0) {
        setActive(false);
        setPaused(false);
        setPendingReward(length);
        setComplete(true);
        setDeadline(null);
      }
    };
    const id = window.setInterval(updateRemaining, 1000);
    window.addEventListener("focus", updateRemaining);
    document.addEventListener("visibilitychange", updateRemaining);
    updateRemaining();
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", updateRemaining);
      document.removeEventListener("visibilitychange", updateRemaining);
    };
  }, [active, deadline, length]);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (!growthPulse) return;
    const id = window.setTimeout(() => setGrowthPulse(false), 2200);
    return () => window.clearTimeout(id);
  }, [growthPulse]);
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

  const next = landmarks.find((item) => !world.discovered.includes(item.id));
  const pendingDiscoveries = landmarks.filter((item) => !world.discovered.includes(item.id) && item.cost > world.dew && item.cost <= world.dew + pendingReward);
  const pendingMilestones = worldMilestones.filter((item) => item.cost > world.dew && item.cost <= world.dew + pendingReward);

  const startSession = useCallback(() => {
    setRemaining(length * 60);
    setDeadline(Date.now() + length * 60 * 1000);
    setComplete(false);
    setPendingReward(0);
    setPaused(false);
    setActive(true);
    setToast("Your quiet minute starts now.");
  }, [length]);
  const finishSession = useCallback(() => {
    if (pendingReward <= 0) {
      setComplete(false);
      setToast("Thank you for taking a moment. Your world will be here when you return.");
      return;
    }
    const newlyDiscovered = landmarks.filter((item) => !world.discovered.includes(item.id) && item.cost > world.dew && item.cost <= world.dew + pendingReward);
    const newlyRestored = worldMilestones.filter((item) => item.cost > world.dew && item.cost <= world.dew + pendingReward);
    setSelectedLandmark(newlyDiscovered[0]?.id ?? selectedLandmark);
    setGrowthPulse(true);
    setWorld((current) => {
      const now = new Date();
      const day = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
      const days = current.lastDay === day ? current.days : current.days + 1;
      const dew = current.dew + pendingReward;
      const discovered = [...current.discovered];
      landmarks.forEach((item) => { if (item.cost <= dew && !discovered.includes(item.id)) discovered.push(item.id); });
      return { ...current, dew, sessions: current.sessions + 1, days, lastDay: day, discovered };
    });
    setComplete(false); setActive(false);
    const newWorldDetails = [
      ...newlyDiscovered.map((item) => item.name),
      ...newlyRestored.map((item) => item.name),
    ];
    setToast(newWorldDetails.length
      ? `+${pendingReward} dew. ${newWorldDetails.join(" and ")} joined your world.`
      : `+${pendingReward} dew collected. Your world is growing.`);
    setPendingReward(0);
  }, [pendingReward, world, selectedLandmark]);
  const pauseSession = useCallback(() => {
    const secondsLeft = deadline === null ? remaining : Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    setRemaining(secondsLeft);
    setDeadline(null);
    setActive(false);
    if (secondsLeft === 0) {
      setPaused(false);
      setPendingReward(length);
      setComplete(true);
    } else {
      setPaused(true);
    }
  }, [deadline, remaining]);
  const resumeSession = useCallback(() => {
    setDeadline(Date.now() + remaining * 1000);
    setPaused(false);
    setActive(true);
  }, [remaining]);
  const cancelSession = () => {
    setActive(false);
    setPaused(false);
    setComplete(false);
    setPendingReward(0);
    setDeadline(null);
    setRemaining(length * 60);
  };

  if (!ready) return <main className="loading"><span className="brand-mark">✳</span><p>Waking the world…</p></main>;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="The Resting World home"><span className="brand-mark">✳</span><span>the resting world</span></a>
        <div className="top-actions">
          <div className="dew-pill"><Droplets size={15} /><strong>{world.dew}</strong><span>dew</span></div>
          <button className="icon-button" onClick={() => setSettingsOpen(true)} aria-label="Open settings"><Settings2 size={19}/></button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot"/> YOUR LITTLE CORNER OF CALM</div>
          <h1>A world that grows<br/><em>when you look away.</em></h1>
          <p>Take a moment away from your screen. Come back to a world that has grown a little because you did.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => { setTab("world"); startSession(); }}><span className="button-spark">✳</span> Take a quiet break <ChevronRight size={17}/></button>
            <span className="micro-note"><span className="pulse-dot"/> No staring required. Promise.</span>
          </div>
        </div>
        <div className="hero-art" aria-label="Illustration of a peaceful island garden">
          <div className="sun-glow"/><div className="sun-disc"/><div className="cloud cloud-one"/><div className="cloud cloud-two"/>
          <div className="island island-back"><span className="tree tree-small">♣</span><span className="tree tree-tall">♣</span></div>
          <div className="island island-front"><span className="tree tree-main">♣</span><span className="bush bush-one">✿</span><span className="bush bush-two">✿</span><span className="stone">◦</span></div>
          <div className="water-ring ring-one"/><div className="water-ring ring-two"/><div className="water-ring ring-three"/>
          <span className="floating-leaf leaf-one">✦</span><span className="floating-leaf leaf-two">✧</span>
          <div className="art-caption"><span>01 / A WORLD IN THE MAKING</span><span>✳</span></div>
        </div>
      </section>

      <section className="content-grid">
        <div className="world-panel">
          <div className="section-heading"><div><div className="eyebrow">THE ISLANDS</div><h2>Your world, so far</h2></div><span className="world-status" role="status"><span className="status-dot"/>{cloudConnected ? "Cloud connected" : cloudReady ? "Saved on this device" : "Syncing…"}</span></div>
          <div className="world-explorer">
            <div className={`world-scene${growthPulse ? " is-growing" : ""}`} data-stage={world.discovered.length} data-season={Math.min(3, Math.floor(world.dew / 20))} data-selected={selectedLandmark} aria-label="Your growing island world">
              <div className="scene-sun"/><div className="scene-cloud cloud-a"/><div className="scene-cloud cloud-b"/>
              <div className="scene-hill hill-back"/><div className="scene-hill hill-mid"/>
              <div className="scene-island">
                <div className="scene-path"/>
                {landmarks.filter((item) => world.discovered.includes(item.id)).map((item) => <button key={item.id} type="button" className={`scene-hotspot hotspot-${item.id}`} aria-label={`Explore ${item.name}`} aria-pressed={selectedLandmark === item.id} onClick={() => { setSelectedLandmark(item.id); setVisitOpen(true); }}><span/></button>)}
                <div className="scene-tree tree-left"><i/><b/><span/></div>
                <div className="scene-tree tree-center"><i/><b/><span/></div>
                <div className="scene-tree tree-right"><i/><b/><span/></div>
                <div className="scene-flower flower-one">✿</div><div className="scene-flower flower-two">✿</div><div className="scene-flower flower-three">✿</div>
                {world.discovered.includes("pond") && <div className="scene-pond"><span/></div>}
                {world.discovered.includes("lantern") && <div className="scene-lantern"><i/><b>✦</b></div>}
                {world.discovered.includes("meadow") && <div className="scene-meadow"><i/><i/><i/><i/><i/></div>}
                {world.discovered.includes("brook") && <div className="scene-brook"><i/><i/><i/></div>}
                {world.discovered.includes("fireflies") && <div className="scene-fireflies"><i/><i/><i/><i/><i/><i/></div>}
                {world.discovered.includes("moonwell") && <div className="scene-moonwell"><i>✦</i></div>}
                {world.dew >= 45 && <div className="scene-chimes"><i/><i/><i/></div>}
                {world.dew >= 60 && <div className="scene-sky-garden"><i/><i/><i/></div>}
                {world.dew >= 80 && <div className="scene-aurora"/>}
                {world.dew >= 100 && <div className="scene-star-bridge"><i/><i/><i/><i/></div>}
              </div>
              <div className="scene-water water-back"/><div className="scene-water water-front"/>
              <div className="scene-spark spark-one">✧</div><div className="scene-spark spark-two">✦</div>
              <div className="scene-label"><span>{seasons[Math.min(3, Math.floor(world.dew / 20))]} · YOUR LITTLE WORLD</span><span>{world.discovered.length} / {landmarks.length} places discovered</span></div>
            </div>
            <div className="world-explorer-bottom">
              <p className="explore-hint">Explore your island: select a place on the map or choose a discovery below.</p>
              <div className="discovery-list" aria-label="Island discoveries">
                {landmarks.map((item) => {
                  const found = world.discovered.includes(item.id);
                  return <button key={item.id} type="button" disabled={!found} aria-pressed={selectedLandmark === item.id} className={`discovery-tile ${found ? "is-found" : "is-locked"} ${selectedLandmark === item.id ? "is-selected" : ""}`} onClick={() => { setSelectedLandmark(item.id); setVisitOpen(true); }}>
                    <span className="discovery-emoji"><LandmarkGlyph id={item.id}/></span><span className="discovery-title">{item.name}</span><span className="discovery-status">{found ? "DISCOVERED" : `AT ${item.cost} DEW`}</span>
                  </button>;
                })}
              </div>
              <div className="landmark-story">
                <div className="story-symbol"><LandmarkGlyph id={selectedLandmark} size={24}/></div>
                <div className="story-copy"><div className="island-kicker">A PLACE IN YOUR WORLD</div><h3>{landmarks.find((item) => item.id === selectedLandmark)?.name ?? "Fernlight Grove"}</h3><p>{landmarks.find((item) => item.id === selectedLandmark)?.detail ?? "A quiet canopy for new beginnings"}</p></div>
                <div className="story-progress"><strong>{next ? `${world.dew} / ${next.cost}` : `${landmarks.length} / ${landmarks.length}`}</strong><span>{next ? `dew to ${next.name}` : "all places found"}</span></div><button type="button" className="visit-button" onClick={() => setVisitOpen(true)}>Enter place <ChevronRight size={14}/></button>
              </div>
            </div>
          </div>
        </div>
        <aside className="side-panel">
          <div className="section-heading"><div><div className="eyebrow">YOUR RHYTHM</div><h2>Little by little</h2></div><span className="rhythm-icon"><Wind size={17}/></span></div>
          <div className="stat-grid"><div className="stat-card"><span className="stat-label">QUIET MOMENTS</span><strong>{world.sessions}</strong><span className="stat-foot">breaks taken</span></div><div className="stat-card"><span className="stat-label">DAYS RETURNED</span><strong>{world.days}</strong><span className="stat-foot">days with a pause</span></div></div>
          <div className="gentle-note"><span className="note-icon"><Sun size={16}/></span><div><strong>No streaks. No pressure.</strong><p>Your world will be here whenever you return. Rest is not a competition.</p></div></div>
          <button className="text-button" onClick={() => setTab(tab === "guide" ? "world" : "guide")}>{tab === "guide" ? "Back to your world" : "A note on screen breaks"} <ArrowUpRight size={15}/></button>
        </aside>
      </section>

      {visitOpen && (() => {
        const place = landmarks.find((item) => item.id === selectedLandmark) ?? landmarks[0];
        const experience = landmarkExperiences[place.id] ?? landmarkExperiences.fern;
        return <div className="visit-backdrop" onClick={() => setVisitOpen(false)}>
          <section className="visit-modal" role="dialog" aria-modal="true" aria-labelledby="visit-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="visit-close" onClick={() => setVisitOpen(false)} aria-label="Return to island"><X size={18}/></button>
            <div className={`visit-landscape visit-landscape-${place.id}`} aria-hidden="true">
              <span className="visit-sun"/><span className="visit-hill visit-hill-back"/><span className="visit-hill visit-hill-front"/>
              <span className="visit-feature"><LandmarkGlyph id={place.id} size={52}/></span>
              <span className="visit-glow visit-glow-one"/><span className="visit-glow visit-glow-two"/>
              <span className="visit-art-caption">A QUIET CORNER OF YOUR WORLD</span>
            </div>
            <div className="visit-content">
              <div className="eyebrow">YOU FOUND A PLACE</div>
              <h2 id="visit-title">{place.name}</h2>
              <p className="visit-atmosphere">{experience.atmosphere}</p>
              <p className="visit-story">{experience.story}</p>
              <div className="visit-invitation"><span className="visit-invitation-mark">✳</span><div><strong>A small invitation</strong><p>{experience.invitation}</p></div></div>
              <button type="button" className="primary-button full-button" onClick={() => setVisitOpen(false)}>Return to my island <ChevronRight size={16}/></button>
            </div>
          </section>
        </div>;
      })()}

      {tab === "guide" && <section className="guide-panel"><div className="eyebrow">A GENTLE REMINDER</div><h2>Let your eyes rest. Let your attention wander.</h2><p>During a break, look away from your display and let your focus settle on something comfortably distant. Stand, stretch, or simply notice the room around you. You do not need to follow an exercise or stare at a timer.</p><p>This game is a habit companion, not a medical treatment. If you have persistent discomfort or changes in vision, speak with an eye-care professional.</p></section>}

      <footer className="footer"><span>✳ THE RESTING WORLD</span><span>GROW A LITTLE. LOOK AWAY.</span><span>MADE FOR MOMENTS BETWEEN MOMENTS.</span></footer>

      {(active || paused) && <div className="session-overlay"><div className="session-card" role="dialog" aria-modal="true" aria-labelledby="session-title"><button className="close-session" onClick={cancelSession} aria-label="End break"><X size={18}/></button><div className="session-orbit"><div className="orbit-ring"/><span className="orbit-flower">✳</span><span className="orbit-leaf">✦</span></div><div className="eyebrow">A MOMENT FOR YOURSELF</div><h2 id="session-title">Look away.<br/><em>We&apos;ll be here.</em></h2><p>Find something comfortably far away. Let your shoulders soften. There&apos;s nothing to watch here.</p><div className="timer">{formatTime(remaining)}</div><div className="timer-caption">YOUR QUIET MOMENT</div><div className="session-controls"><button className="primary-button" onClick={paused ? resumeSession : pauseSession}><Play size={16}/> {paused ? "Resume" : "Pause"}</button><button className="finish-button" onClick={() => {
          const secondsLeft = deadline === null ? remaining : Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
          setRemaining(secondsLeft);
          setPendingReward(Math.floor(Math.max(0, length * 60 - secondsLeft) / 60));
          setActive(false); setPaused(false); setDeadline(null); setComplete(true);
        }}>I&apos;m back</button></div><span className="session-footnote">You can return whenever you&apos;re ready.</span></div></div>}

      {complete && <div className="session-overlay"><div className="session-card completion-card" role="dialog" aria-modal="true" aria-labelledby="completion-title"><button className="close-session" onClick={() => setComplete(false)} aria-label="Close"><X size={18}/></button><div className="completion-symbol">✳</div><div className="eyebrow">WELCOME BACK</div><h2 id="completion-title">A little space.<br/><em>A little more life.</em></h2><p>Would you like to add this moment to your world?</p><div className="reward-preview">{pendingReward > 0 ? <><span>💧</span><strong>+{pendingReward} dew</strong><span>earned for your island</span></> : <span className="no-reward">No dew this time. You can still take a pause without earning anything.</span>}</div>{(pendingDiscoveries.length > 0 || pendingMilestones.length > 0) && <div className="discovery-reveal" aria-live="polite"><span className="reveal-icons">{pendingDiscoveries.map((item) => <LandmarkGlyph key={item.id} id={item.id} size={24}/>)}{pendingMilestones.map((item) => <Sparkles key={item.id} size={22}/>)}</span><div><strong>{pendingDiscoveries.length + pendingMilestones.length === 1 ? "A new detail is ready to grow." : "New details are ready to grow."}</strong><p>{[...pendingDiscoveries.map((item) => item.name), ...pendingMilestones.map((item) => item.name)].join(", ")} {pendingDiscoveries.length + pendingMilestones.length === 1 ? "is" : "are"} waiting on your island.</p></div></div>}{pendingReward > 0 ? <button className="primary-button full-button" onClick={finishSession}><Sparkles size={17}/> Grow my world</button> : <button className="primary-button full-button" onClick={finishSession}>Return to my world <ChevronRight size={16}/></button>}<button className="quiet-button" onClick={() => setComplete(false)}>Maybe later</button></div></div>}

      {settingsOpen && <div className="modal-backdrop" onClick={() => setSettingsOpen(false)}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(e) => e.stopPropagation()}><button className="close-session" onClick={() => setSettingsOpen(false)} aria-label="Close settings"><X size={18}/></button><div className="eyebrow">MAKE IT YOURS</div><h2 id="settings-title">Your quiet rhythm</h2><p className="modal-intro">Choose a gentle pace that fits your day.</p><label className="setting-label">Break length</label><div className="choice-row">{([1,2,5] as SessionLength[]).map((n) => <button key={n} type="button" aria-pressed={length === n} className={length === n ? "choice selected" : "choice"} onClick={() => { setLength(n); setRemaining(n * 60); }}>{n} min</button>)}</div><div className="setting-line"><div><strong>Break reminders</strong><span>Local reminder preference</span></div><button type="button" aria-pressed={reminder} className={reminder ? "toggle on" : "toggle"} onClick={async () => {
          const nextReminder = !reminder;
          setReminder(nextReminder);
          if (nextReminder && "Notification" in window && Notification.permission === "default") {
            try { await Notification.requestPermission(); } catch { /* Notifications remain optional. */ }
          }
        }} aria-label="Toggle reminders"><span/></button></div><label className="setting-label" htmlFor="reminder-frequency">Reminder interval</label><select id="reminder-frequency" value={reminderMinutes} onChange={(e) => setReminderMinutes(Number(e.target.value))}><option value={25}>Every 25 minutes</option><option value={40}>Every 40 minutes</option><option value={50}>Every 50 minutes</option><option value={60}>Every hour</option></select><p className="settings-footnote">Reminders run while this page is open. Browser notifications are optional and require permission.</p><button className="primary-button full-button" onClick={() => setSettingsOpen(false)}>Save preferences <Check size={16}/></button></section></div>}

      {toast && <div className="toast" role="status" aria-live="polite"><span>✳</span>{toast}</div>}
    </main>
  );
}
