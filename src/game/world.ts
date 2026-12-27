export type LandmarkId = "fern" | "pond" | "lantern" | "meadow" | "brook" | "fireflies" | "moonwell";

export interface PlaceFeature {
  id: string;
  label: string;
  /** Position over the place scene, in percent. */
  x: number;
  y: number;
  note: string;
}

export interface Landmark {
  id: LandmarkId;
  name: string;
  detail: string;
  cost: number;
  atmosphere: string;
  story: string;
  invitation: string;
  /** What visibly changes on the island when this place is discovered. */
  changed: string;
  features: PlaceFeature[];
}

export const landmarks: Landmark[] = [
  {
    id: "fern",
    name: "Fernlight Grove",
    detail: "A quiet canopy for new beginnings",
    cost: 0,
    atmosphere: "A canopy for new beginnings",
    story:
      "Fernlight Grove is the first place to take root on your island. Ferns gather the morning dew beneath a patient canopy, and the paths here are always soft underfoot.",
    invitation: "When you step away, notice one small thing nearby that you had not noticed before.",
    changed: "The grove at the island's west edge was here from the first morning — ferns, tall trees, and soft shade.",
    features: [
      { id: "ferns", label: "The ferns", x: 24, y: 72, note: "Each fern here unfurls slowly, a little each day. There is no rush in this grove." },
      { id: "canopy", label: "The canopy", x: 52, y: 26, note: "Light comes through the leaves in pieces. Even at noon, the grove keeps a few cool secrets." },
      { id: "path", label: "The soft path", x: 68, y: 78, note: "The path is worn soft by small animals and quiet footsteps. It leads wherever you let it." },
    ],
  },
  {
    id: "pond",
    name: "Stillwater Pool",
    detail: "A mirror for the morning sky",
    cost: 3,
    atmosphere: "A mirror for the morning sky",
    story:
      "Stillwater Pool holds the colours of the day without asking anything in return. Tiny ripples travel across its surface and disappear at the edge of the reeds.",
    invitation: "Let your gaze rest somewhere comfortably distant. There is no need to focus hard or follow a pattern.",
    changed: "The dry stone basin at the island's heart filled with clear water, and a lotus opened in the middle.",
    features: [
      { id: "lotus", label: "The lotus", x: 46, y: 62, note: "The lotus opens a little each morning and closes before the island cools. It keeps its own hours." },
      { id: "dock", label: "The little dock", x: 70, y: 74, note: "The dock only reaches a few steps into the water. It is made for sitting, not for crossing." },
      { id: "reeds", label: "The reeds", x: 18, y: 58, note: "Reeds lean together when the breeze passes, then settle. The pool keeps the rhythm." },
    ],
  },
  {
    id: "lantern",
    name: "The Lantern Tree",
    detail: "A little warmth in the wild",
    cost: 7,
    atmosphere: "A little warmth in the wild",
    story:
      "The Lantern Tree keeps a gentle light for the hours when the island grows quiet. Its glow is a reminder that you can return without having to catch up.",
    invitation: "Soften your shoulders. Let the room around you be enough for a moment.",
    changed: "Lanterns were strung through the great tree's branches. They stay lit through every season of your world.",
    features: [
      { id: "lanterns", label: "The lanterns", x: 42, y: 38, note: "Each lantern is lit by hand, one at a time. None of them needs to burn brightly to count." },
      { id: "trunk", label: "The old trunk", x: 58, y: 66, note: "The trunk is wide enough to lean against. Someone, long ago, carved a small spiral into the bark." },
      { id: "bench", label: "The resting bench", x: 74, y: 80, note: "The bench faces the whole island. It is there for noticing, not for waiting." },
    ],
  },
  {
    id: "meadow",
    name: "Cloudflower Meadow",
    detail: "A field that moves with the breeze",
    cost: 12,
    atmosphere: "A field that moves with the breeze",
    story:
      "Cloudflower Meadow is never quite still. Its flowers lean together in the wind, then find their own shape again. Nothing here is expected to bloom on a schedule.",
    invitation: "If it feels comfortable, stand and stretch in whatever way your body asks.",
    changed: "The east grassland broke into bloom — cloudflowers, buttercups, and a carpet that sways with the wind.",
    features: [
      { id: "cloudflowers", label: "Cloudflowers", x: 34, y: 68, note: "Cloudflowers are pale and round, like small weather. They open widest after rain." },
      { id: "buttercups", label: "Buttercups", x: 62, y: 76, note: "Buttercups close up at dusk, one by one, like a village turning in for the night." },
      { id: "wind", label: "The wind line", x: 76, y: 44, note: "You can watch the wind arrive before you feel it — a darker ripple crossing the grass." },
    ],
  },
  {
    id: "brook",
    name: "Mosslight Brook",
    detail: "A clear little stream winding through the roots",
    cost: 18,
    atmosphere: "A clear stream beneath the roots",
    story:
      "Mosslight Brook winds between old stones. The water keeps moving, even when nobody is watching, and the little bridge is always waiting.",
    invitation: "Listen for one sound around you. Let it come and go without needing to name it.",
    changed: "The dry stone channel below the pool filled and started to sing. The little bridge now crosses running water.",
    features: [
      { id: "bridge", label: "The little bridge", x: 52, y: 58, note: "The bridge is lower than it looks and older than the island remembers. It holds." },
      { id: "waterfall", label: "The small fall", x: 78, y: 40, note: "The water drops only a little way here, but it has been dropping the whole time you were away." },
      { id: "stones", label: "The mossy stones", x: 24, y: 76, note: "The stones are green on their north sides. The brook does not hurry them." },
    ],
  },
  {
    id: "fireflies",
    name: "Firefly Hollow",
    detail: "A pocket of evening light, gathered one moment at a time",
    cost: 25,
    atmosphere: "A pocket of evening light",
    story:
      "Firefly Hollow appears as the light softens. Small points of warmth drift above the grass, each one brief and complete in itself.",
    invitation: "Give your attention permission to wander. You do not need to hold it on this screen.",
    changed: "The shaded hollow at the island's south-east edge woke up — a hundred small lights now come out at dusk.",
    features: [
      { id: "lights", label: "The first lights", x: 44, y: 48, note: "The first fireflies always surprise the island. They blink as if testing the dark." },
      { id: "mushrooms", label: "The glow mushrooms", x: 66, y: 78, note: "These mushrooms glow faintly when the air is still. In wind, they keep their light to themselves." },
      { id: "hollow", label: "The hollow", x: 24, y: 66, note: "The hollow holds warmth long after sunset. Small animals sleep here without worry." },
    ],
  },
  {
    id: "moonwell",
    name: "The Moonwell",
    detail: "A quiet place to return to when the day grows loud",
    cost: 35,
    atmosphere: "A quiet place to return to",
    story:
      "The Moonwell is the island's most peaceful corner. Its water gathers the night sky, and the path here is open whenever you need a slower moment.",
    invitation: "Take one unhurried breath, then return to your day whenever you are ready.",
    changed: "The broken stone arch on the island's height was mended, and its pool began to reflect the moon.",
    features: [
      { id: "arch", label: "The stone arch", x: 50, y: 34, note: "The arch was mended stone by stone with dew from your breaks. It frames the sky exactly." },
      { id: "pool", label: "The moon pool", x: 50, y: 72, note: "The pool is still enough to hold the whole moon. Some nights it holds more than one." },
      { id: "steps", label: "The worn steps", x: 30, y: 82, note: "The steps curve up the hillside. Climbing them slowly is part of arriving here." },
    ],
  },
];

export interface WorldMilestone {
  id: "chimes" | "sky-garden" | "aurora" | "star-bridge";
  name: string;
  cost: number;
  detail: string;
  changed: string;
}

export const worldMilestones: WorldMilestone[] = [
  { id: "chimes", name: "The Wind Chimes", cost: 45, detail: "A soft note carried across the island.", changed: "Chimes now hang from the Lantern Tree and sound when the wind passes." },
  { id: "sky-garden", name: "The Sky Garden", cost: 60, detail: "A new patch of green takes root above the trees.", changed: "A small garden islet now floats above the island, rooting itself in the sky." },
  { id: "aurora", name: "The Aurora Canopy", cost: 80, detail: "A ribbon of colour settles over the evening sky.", changed: "On blue-hour evenings a ribbon of colour now drifts over your island." },
  { id: "star-bridge", name: "The Star Bridge", cost: 100, detail: "A quiet path of light joins the island's far edges.", changed: "A bridge of light now joins the island's edges after dark." },
];

/** The four seasons, reached every 20 dew. Names are part of the UI contract. */
export const seasons = ["First light", "Soft morning", "Golden hour", "Blue hour"] as const;

export function seasonIndexFor(dew: number): number {
  return Math.min(3, Math.floor(Math.max(0, dew) / 20));
}

/** One dew per fully completed minute; partial minutes earn nothing. */
export function dewForElapsed(elapsedMs: number, plannedMinutes: number): number {
  const wholeMinutes = Math.floor(Math.max(0, elapsedMs) / 60000);
  return Math.min(plannedMinutes, wholeMinutes);
}

export function landmarksCrossed(previousDew: number, newDew: number): Landmark[] {
  return landmarks.filter((item) => item.cost > previousDew && item.cost <= newDew);
}

export function milestonesCrossed(previousDew: number, newDew: number): WorldMilestone[] {
  return worldMilestones.filter((item) => item.cost > previousDew && item.cost <= newDew);
}

/** Hotspot position (percent) of each place on the island illustration. */
export const islandHotspots: Record<LandmarkId, { x: number; y: number }> = {
  fern: { x: 19, y: 52 },
  pond: { x: 29, y: 64 },
  lantern: { x: 50, y: 34 },
  meadow: { x: 65, y: 61 },
  brook: { x: 47, y: 70 },
  fireflies: { x: 83, y: 58 },
  moonwell: { x: 74, y: 43 },
};

export function landmarkById(id: string): Landmark {
  return landmarks.find((item) => item.id === id) ?? landmarks[0];
}
