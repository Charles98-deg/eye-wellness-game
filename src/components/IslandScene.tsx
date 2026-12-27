import { memo } from "react";
import { Lock } from "lucide-react";
import { islandHotspots, landmarks, seasonIndexFor, seasons, type LandmarkId } from "../game/world";

function Tree({ x, y, s = 1, tone = "#2d6a4a", tone2 = "#40916c" }: { x: number; y: number; s?: number; tone?: string; tone2?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="isle-tree">
        <path d="M-4 0 C-3 -26 -2 -40 0 -54 C2 -40 3 -24 4 0 Z" fill="#7a5a3c" />
        <path d="M0 -34 C-14 -44 -22 -52 -26 -62 M0 -40 C12 -50 20 -58 24 -66" stroke="#7a5a3c" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="-24" cy="-66" r="26" fill={tone} />
        <circle cx="24" cy="-70" r="28" fill={tone2} />
        <circle cx="0" cy="-84" r="34" fill={tone} />
        <circle cx="-10" cy="-92" r="20" fill={tone2} opacity=".85" />
        <circle cx="14" cy="-60" r="16" fill={tone} opacity=".9" />
      </g>
    </g>
  );
}

function Lantern({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="0" y1="0" x2="0" y2="16" stroke="#8a6d3b" strokeWidth="2" />
      <rect x="-8" y="16" width="16" height="20" rx="6" fill={lit ? "#f2c14e" : "#9aa38e"} opacity={lit ? 1 : 0.55} className={lit ? "isle-lantern-lit" : undefined} />
      <rect x="-8" y="16" width="16" height="5" rx="2" fill={lit ? "#b8860b" : "#7d8770"} />
      <rect x="-8" y="31" width="16" height="5" rx="2" fill={lit ? "#b8860b" : "#7d8770"} />
      {lit && <circle cx="0" cy="26" r="4" fill="#fff3c4" />}
    </g>
  );
}

function FlowerPatch({ x, y, colors }: { x: number; y: number; colors: string[] }) {
  const spots = [[0, 0], [18, 6], [-16, 7], [9, -8], [-8, -9], [26, -3], [-26, -2]];
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="isle-flowers">
        {spots.map(([dx, dy], i) => (
          <g key={i} transform={`translate(${dx} ${dy})`}>
            <line x1="0" y1="0" x2="0" y2="12" stroke="#3e7a4e" strokeWidth="2" />
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-6" rx="4" ry="6" fill={colors[i % colors.length]} transform={`rotate(${a})`} />
            ))}
            <circle r="3" fill="#f7d774" />
          </g>
        ))}
      </g>
    </g>
  );
}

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
  return (
    <div
      className={`world-scene${growing ? " is-growing" : ""}`}
      data-stage={discovered.length}
      data-season={season}
      data-selected={selectedId}
      aria-label="Your growing island world"
    >
      <svg className="isle-svg" viewBox="0 0 920 560" role="img" aria-label="Illustrated floating island with its discovered places" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="isle-rock" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9c8a72" />
            <stop offset="55%" stopColor="#7d6c56" />
            <stop offset="100%" stopColor="#5f5240" />
          </linearGradient>
          <linearGradient id="isle-grass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8fbf7a" />
            <stop offset="60%" stopColor="#5d9c63" />
            <stop offset="100%" stopColor="#437a50" />
          </linearGradient>
          <linearGradient id="isle-water" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7fd1c0" />
            <stop offset="100%" stopColor="#3d8b9a" />
          </linearGradient>
          <linearGradient id="isle-fall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".95" />
            <stop offset="100%" stopColor="#bfe8e2" stopOpacity=".35" />
          </linearGradient>
        </defs>

        {/* distant mountains and floating islets */}
        <path d="M-20 250 L70 120 L130 210 L190 130 L260 250 Z" fill="#7d9b8a" opacity=".55" />
        <path d="M700 240 L790 140 L870 240 Z" fill="#86a794" opacity=".5" />
        <g className="isle-clouds" fill="#fdfcf2" opacity=".8">
          <g><ellipse cx="150" cy="90" rx="62" ry="18" /><ellipse cx="185" cy="78" rx="38" ry="16" /></g>
          <g opacity=".7"><ellipse cx="720" cy="70" rx="70" ry="18" /><ellipse cx="758" cy="57" rx="40" ry="15" /></g>
          <g opacity=".55"><ellipse cx="460" cy="120" rx="52" ry="13" /></g>
        </g>
        <g opacity=".75">
          <path d="M800 150 L856 150 L838 184 L814 184 Z" fill="#8a7a63" />
          <ellipse cx="828" cy="148" rx="30" ry="9" fill="#6fa66f" />
          <circle cx="828" cy="134" r="13" fill="#3f7a52" />
        </g>
        {dew >= 60 && (
          <g className="scene-sky-garden isle-sky-garden">
            <path d="M96 196 L168 196 L148 232 L116 232 Z" fill="#8a7a63" />
            <ellipse cx="132" cy="194" rx="40" ry="11" fill="#7cb46e" />
            <circle cx="116" cy="182" r="11" fill="#e8a2c0" />
            <circle cx="136" cy="176" r="14" fill="#3f7a52" />
            <circle cx="154" cy="184" r="10" fill="#f4e7a0" />
          </g>
        )}

        {/* the island rock */}
        <path d="M96 342 L824 342 L726 432 L566 482 L464 528 L362 482 L206 428 Z" fill="url(#isle-rock)" />
        <path d="M250 400 L300 442 L268 452 L226 418 Z" fill="#6e5f4b" opacity=".7" />
        <path d="M620 400 L672 438 L644 452 L596 420 Z" fill="#6e5f4b" opacity=".65" />
        <path d="M430 470 L470 506 L442 512 L412 484 Z" fill="#6e5f4b" opacity=".6" />

        {/* pond waterfall (only once the pool has water) */}
        {has("pond") && (
          <g className="isle-fall">
            <path d="M196 372 C188 420 190 462 202 500 L228 500 C220 458 222 416 230 378 Z" fill="url(#isle-fall)" opacity=".85" />
            <path d="M206 380 L204 496 M218 384 L220 492" stroke="#ffffff" strokeWidth="3" opacity=".55" fill="none" />
          </g>
        )}

        {/* grass top */}
        <path d="M88 344 C200 282 330 268 462 276 C594 268 724 286 832 344 C724 382 596 392 460 392 C324 392 196 382 88 344 Z" fill="url(#isle-grass)" />
        <path d="M88 344 C196 382 324 392 460 392 C596 392 724 382 832 344 C724 372 596 380 460 380 C324 380 196 372 88 344 Z" fill="#35684a" opacity=".55" />

        {/* stepping-stone path: grove -> lantern tree -> moonwell, bridge spur down */}
        <g fill="#d8cdb2">
          <ellipse cx="300" cy="338" rx="15" ry="7" /><ellipse cx="340" cy="326" rx="13" ry="6" /><ellipse cx="392" cy="318" rx="14" ry="7" />
          <ellipse cx="520" cy="316" rx="13" ry="6" /><ellipse cx="562" cy="312" rx="14" ry="7" /><ellipse cx="604" cy="316" rx="12" ry="6" /><ellipse cx="642" cy="326" rx="13" ry="6" />
          <ellipse cx="452" cy="358" rx="13" ry="6" /><ellipse cx="478" cy="372" rx="12" ry="6" />
        </g>

        {/* Fernlight Grove */}
        <Tree x={178} y={336} s={1.15} />
        <Tree x={238} y={330} s={0.9} tone="#35795a" tone2="#4b9a6d" />
        <Tree x={150} y={348} s={0.7} tone="#265c40" tone2="#357551" />
        <g stroke="#2e6b45" strokeWidth="4" fill="none" strokeLinecap="round" className="isle-ferns">
          <path d="M168 356 C158 338 146 330 134 330 M176 358 C172 340 164 330 154 324 M188 358 C190 342 196 332 206 326" />
        </g>

        {/* Stillwater Pool (or its dry basin) */}
        {has("pond") ? (
          <g>
            <ellipse cx="272" cy="372" rx="92" ry="26" fill="url(#isle-water)" stroke="#cfe3c2" strokeWidth="5" />
            <ellipse cx="272" cy="370" rx="66" ry="16" fill="#ffffff" opacity=".18" />
            <g className="isle-lily">
              <ellipse cx="240" cy="374" rx="15" ry="7" fill="#4d9461" />
              <ellipse cx="300" cy="380" rx="12" ry="6" fill="#5da873" />
              <g transform="translate(272 368)"><circle r="7" fill="#f6c9d8" /><circle r="3.5" fill="#f7d774" /></g>
            </g>
            <path d="M330 366 L386 378 L384 392 L332 384 Z" fill="#9a7448" />
            <path d="M330 366 L386 378" stroke="#7a5a34" strokeWidth="4" />
            <rect x="322" y="358" width="7" height="22" rx="3" fill="#8a653c" />
            <rect x="378" y="370" width="7" height="22" rx="3" fill="#8a653c" />
          </g>
        ) : (
          <g>
            <ellipse cx="272" cy="372" rx="88" ry="24" fill="#b8ad94" />
            <ellipse cx="272" cy="370" rx="62" ry="15" fill="#a3977f" />
            {[210, 250, 290, 330].map((x) => <ellipse key={x} cx={x} cy={364 + (x % 3) * 4} rx="13" ry="6" fill="#8f8570" />)}
          </g>
        )}

        {/* Brook (or dry channel) with bridge */}
        {has("brook") ? (
          <g>
            <path d="M356 386 C420 402 470 398 520 410 C570 422 610 418 652 404" stroke="#5fb3ab" strokeWidth="15" fill="none" strokeLinecap="round" />
            <path d="M356 386 C420 402 470 398 520 410 C570 422 610 418 652 404" stroke="#bfe6da" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".8" className="isle-brook-flow" />
            <g transform="translate(505 402)">
              <path d="M-44 6 C-20 -14 20 -14 44 6" stroke="#8a653c" strokeWidth="9" fill="none" strokeLinecap="round" />
              <path d="M-44 6 C-20 -14 20 -14 44 6" stroke="#6e4f2a" strokeWidth="3" fill="none" />
              {[-34, -17, 0, 17, 34].map((x) => <rect key={x} x={x - 3} y={-10 + Math.abs(x) / 6} width="6" height="14" rx="2" fill="#9a7448" />)}
            </g>
          </g>
        ) : (
          <g>
            <path d="M356 386 C420 402 470 398 520 410 C570 422 610 418 652 404" stroke="#a89a7e" strokeWidth="13" fill="none" strokeLinecap="round" strokeDasharray="3 12" />
            <g transform="translate(505 402)" opacity=".55">
              <path d="M-44 6 C-20 -14 20 -14 44 6" stroke="#8a7a5e" strokeWidth="8" fill="none" strokeLinecap="round" />
            </g>
          </g>
        )}

        {/* Lantern Tree */}
        <g>
          <path d="M452 330 C456 280 458 246 462 214 C466 246 468 282 472 330 Z" fill="#7a5a3c" />
          <path d="M462 246 C430 224 404 210 380 202 M462 238 C494 216 522 204 548 198" stroke="#7a5a3c" strokeWidth="11" fill="none" strokeLinecap="round" />
          <g className="isle-canopy">
            <circle cx="392" cy="188" r="42" fill="#2d6a4a" />
            <circle cx="460" cy="164" r="56" fill="#35855a" />
            <circle cx="536" cy="184" r="44" fill="#2d6a4a" />
            <circle cx="430" cy="142" r="34" fill="#40916c" />
            <circle cx="496" cy="140" r="30" fill="#4b9a6d" />
          </g>
          {has("lantern") ? (
            <g>
              <Lantern x={398} y={214} lit />
              <Lantern x={436} y={232} lit />
              <Lantern x={478} y={228} lit />
              <Lantern x={516} y={218} lit />
              <Lantern x={548} y={206} lit />
            </g>
          ) : (
            <g opacity=".6"><Lantern x={398} y={214} lit={false} /><Lantern x={478} y={228} lit={false} /><Lantern x={548} y={206} lit={false} /></g>
          )}
        </g>

        {/* Moonwell arch */}
        <g>
          <rect x="652" y="278" width="20" height="62" rx="8" fill={has("moonwell") ? "#9a8f7c" : "#8d8471"} />
          <rect x="722" y="278" width="20" height="62" rx="8" fill={has("moonwell") ? "#9a8f7c" : "#8d8471"} />
          <path d="M646 284 C646 238 748 238 748 284" stroke={has("moonwell") ? "#9a8f7c" : "#8d8471"} strokeWidth="17" fill="none" strokeLinecap="round" />
          {has("moonwell") ? (
            <g>
              <ellipse cx="697" cy="344" rx="42" ry="13" fill="url(#isle-water)" stroke="#d9e2c8" strokeWidth="4" />
              <path d="M706 254 a13 13 0 1 1 -9 -20 a10 10 0 1 0 9 20" fill="#f4ecc8" />
            </g>
          ) : (
            <g opacity=".75">
              <path d="M690 244 l8 10 -10 4 z" fill="#8d8471" />
              <ellipse cx="697" cy="344" rx="40" ry="12" fill="#b3a78e" />
            </g>
          )}
        </g>

        {/* Cloudflower Meadow */}
        {has("meadow") ? (
          <g>
            <FlowerPatch x={600} y={356} colors={["#f3e5f5", "#f7c8d8", "#ffffff"]} />
            <FlowerPatch x={672} y={368} colors={["#f9d976", "#f3e5f5", "#f7b2c8"]} />
            <FlowerPatch x={740} y={356} colors={["#ffffff", "#f3e5f5", "#f9d976"]} />
            <FlowerPatch x={640} y={334} colors={["#f7c8d8", "#ffffff"]} />
          </g>
        ) : (
          <g stroke="#4d8560" strokeWidth="3" strokeLinecap="round">
            <path d="M590 362 l-5 -12 M600 362 l2 -13 M615 362 l6 -11 M660 372 l-5 -12 M675 372 l3 -13 M735 362 l-4 -11 M748 362 l4 -12" fill="none" />
          </g>
        )}

        {/* Firefly Hollow */}
        <g>
          <circle cx="772" cy="348" r="34" fill="#274d3d" />
          <circle cx="806" cy="362" r="27" fill="#2f5c48" />
          <circle cx="788" cy="330" r="22" fill="#35684e" />
          {has("fireflies") && (
            <g className="isle-fireflies" fill="#fff0a8">
              {[[756, 336], [782, 352], [800, 338], [768, 366], [792, 372], [806, 356], [748, 358]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="4" className="isle-firefly" style={{ animationDelay: `${-i * 0.7}s` }} />
              ))}
            </g>
          )}
        </g>

        {/* rocks and bushes grounding the composition */}
        <g fill="#8f8570">
          <ellipse cx="128" cy="358" rx="17" ry="10" /><ellipse cx="830" cy="350" rx="15" ry="9" /><ellipse cx="560" cy="330" rx="11" ry="6" />
        </g>
        <g fill="#3d7554">
          <circle cx="348" cy="330" r="13" /><circle cx="362" cy="336" r="10" /><circle cx="300" cy="322" r="10" />
        </g>
        <FlowerPatch x={170} y={364} colors={["#f28b82", "#f9d976"]} />
        <FlowerPatch x={842} y={372 - 24} colors={["#f7c8d8", "#ffffff"]} />

        {/* drifting petals / leaves */}
        <g className="isle-petals" fill="#ffffff" opacity=".8">
          <circle cx="250" cy="250" r="4" /><circle cx="560" cy="230" r="3.5" /><circle cx="700" cy="270" r="4" /><circle cx="390" cy="270" r="3" />
        </g>
      </svg>

      {/* long-term keepsakes, kept as HTML overlays for crisp animation */}
      {dew >= 45 && <div className="scene-chimes" aria-hidden="true"><i /><i /><i /></div>}
      {dew >= 80 && <div className="scene-aurora" aria-hidden="true" />}
      {dew >= 100 && <div className="scene-star-bridge" aria-hidden="true"><i /><i /><i /><i /></div>}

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

// The island SVG is the heaviest subtree; memoizing it keeps the per-second
// break timer from re-rendering the whole world every tick.
export default memo(IslandScene);
