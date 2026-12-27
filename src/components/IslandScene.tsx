import { memo, useEffect } from "react";
import { Lock } from "lucide-react";
import { islandHotspots, landmarks, seasonIndexFor, seasons, type LandmarkId } from "../game/world";

/** Painted island variants, one per season of the island's light. */
const seasonArt = [
  "/art/island-first-light.webp",
  "/art/island-soft-morning.webp",
  "/art/island-golden-hour.webp",
  "/art/island-blue-hour.webp",
] as const;

const ambientMotes: Array<[number, number, number]> = [
  [14, 38, 0], [27, 44, -0.9], [38, 34, -1.7], [56, 30, -0.5], [66, 40, -2.2],
  [76, 33, -1.1], [86, 47, -2.6], [34, 58, -1.5], [60, 56, -0.3], [70, 64, -1.9],
];

interface Props {
  discovered: string[];
  dew: number;
  selectedId: string;
  growing: boolean;
  onHotspot: (id: LandmarkId, found: boolean) => void;
}

function IslandScene({ discovered, dew, selectedId, growing, onHotspot }: Props) {
  const has = (id: LandmarkId) => discovered.includes(id);
  const season = seasonIndexFor(dew);

  // Warm the other seasonal paintings after first paint so a season change
  // (which only happens after collecting dew) swaps in without a blank frame.
  useEffect(() => {
    seasonArt.forEach((src) => {
      if (src !== seasonArt[season]) {
        const preload = new window.Image();
        preload.src = src;
      }
    });
  }, [season]);

  return (
    <div
      className={`world-scene${growing ? " is-growing" : ""}`}
      data-stage={discovered.length}
      data-season={season}
      data-selected={selectedId}
      aria-label="Your growing island world"
    >
      <img
        className="isle-art"
        src={seasonArt[season]}
        alt={`Painted floating island in ${seasons[season].toLowerCase()} light: Fernlight Grove, Stillwater Pool, the Lantern Tree, Cloudflower Meadow, Mosslight Brook, Firefly Hollow and the Moonwell among drifting clouds.`}
        width={1600}
        height={974}
        draggable={false}
        decoding="async"
        fetchPriority="high"
      />

      {/* Lightweight ambient layer: drifting motes & petals over the painted world. */}
      <svg className="isle-svg" viewBox="0 0 920 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g className="loc-drift" fill="#fff7e0" opacity=".75">
          <ellipse cx="225" cy="212" rx="4.2" ry="2.2" transform="rotate(-24 225 212)" />
          <ellipse cx="492" cy="186" rx="3.6" ry="2" transform="rotate(18 492 186)" />
          <ellipse cx="668" cy="236" rx="4" ry="2.2" transform="rotate(-12 668 236)" />
          <ellipse cx="368" cy="268" rx="3.2" ry="1.8" transform="rotate(32 368 268)" />
          <ellipse cx="780" cy="286" rx="3.4" ry="1.8" transform="rotate(-28 780 286)" />
        </g>
        <g className="isle-motes" fill="#fff3b8">
          {ambientMotes.map(([x, y, d], i) => (
            <circle key={i} cx={(x / 100) * 920} cy={(y / 100) * 560} r={i % 3 === 0 ? 2.2 : 1.6} style={{ animationDelay: `${d}s` }} />
          ))}
        </g>
        {has("fireflies") && (
          <g className="isle-fireflies" fill="#ffe98c">
            {[[758, 316], [792, 332], [822, 314], [774, 348], [808, 360], [838, 344], [744, 338], [796, 300]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="3.2" className="isle-firefly" style={{ animationDelay: `${-i * 0.7}s` }} />
            ))}
          </g>
        )}
        {has("moonwell") && (
          <g className="isle-lantern-lit" fill="#eaf6ff">
            <circle cx="690" cy="240" r="2.4" /><circle cx="716" cy="276" r="1.8" /><circle cx="660" cy="300" r="1.8" />
          </g>
        )}
        {has("brook") && (
          <g className="loc-ripple" fill="none" stroke="#f2fffa" strokeWidth="1.6" opacity=".68">
            <ellipse cx="392" cy="386" rx="26" ry="4" />
            <ellipse cx="512" cy="400" rx="28" ry="4.5" />
          </g>
        )}
      </svg>

      {/* Locked places sleep under veils of dreaming mist. */}
      {landmarks.filter((item) => !has(item.id)).map((item) => {
        const pos = islandHotspots[item.id];
        return (
          <span
            key={`mist-${item.id}`}
            className="isle-mist"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            aria-hidden="true"
          />
        );
      })}

      {growing && <span className="isle-bloom" aria-hidden="true" />}

      {/* long-term keepsakes, painted overlays with light animation */}
      {dew >= 45 && (
        <div className="scene-chimes isle-keepsake" aria-hidden="true">
          <img src="/art/keepsake-chimes.webp" alt="" width={520} height={520} draggable={false} />
        </div>
      )}
      {dew >= 60 && (
        <div className="scene-sky-garden isle-sky-garden" aria-hidden="true">
          <img src="/art/keepsake-sky-garden.webp" alt="" width={760} height={560} draggable={false} />
        </div>
      )}
      {dew >= 80 && (
        <div className="scene-aurora isle-keepsake" aria-hidden="true">
          <img src="/art/keepsake-aurora.webp" alt="" width={1600} height={560} draggable={false} />
        </div>
      )}
      {dew >= 100 && (
        <div className="scene-star-bridge isle-keepsake" aria-hidden="true">
          <img src="/art/keepsake-star-bridge.webp" alt="" width={1600} height={360} draggable={false} />
        </div>
      )}

      {landmarks.map((item) => {
        const found = has(item.id);
        const pos = islandHotspots[item.id];
        return (
          <button
            key={item.id}
            type="button"
            className={`scene-hotspot hotspot-${item.id}${found ? "" : " is-locked"}`}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            aria-label={found ? `Explore ${item.name}` : `${item.name}, wakes at ${item.cost} dew`}
            aria-pressed={found ? selectedId === item.id : undefined}
            onClick={() => onHotspot(item.id, found)}
          >
            <span className="hotspot-dot" aria-hidden="true">{found ? null : <Lock size={15} />}</span>
          </button>
        );
      })}

      <div className="scene-label">
        <span>{seasons[season]} · YOUR LITTLE WORLD</span>
        <span>{discovered.length} / {landmarks.length} places discovered</span>
      </div>
    </div>
  );
}

// The island artwork is the heaviest subtree; memoizing it keeps the per-second
// break timer from re-rendering the whole world every tick.
export default memo(IslandScene);
