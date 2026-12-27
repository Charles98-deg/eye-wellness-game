import type { LandmarkId } from "../game/world";

const placeNames: Record<LandmarkId, string> = {
  fern: "Fernlight Grove",
  pond: "Stillwater Pool",
  lantern: "The Lantern Tree",
  meadow: "Cloudflower Meadow",
  brook: "Mosslight Brook",
  fireflies: "Firefly Hollow",
  moonwell: "The Moonwell",
};

function Motes({ points, color = "#fff3b8" }: { points: Array<[number, number, number]>; color?: string }) {
  return (
    <g fill={color}>
      {points.map(([x, y, delay], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3.4 : 2.4} className="loc-mote" style={{ animationDelay: `${delay}s` }} />
      ))}
    </g>
  );
}

/** Thin ambient overlay drawn over each painted place scene. */
function AmbientLayer({ id }: { id: LandmarkId }) {
  switch (id) {
    case "fern":
      return (
        <svg className="loc-svg" viewBox="0 0 1380 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g className="loc-drift" fill="#f6ffd9" opacity=".8">
            <ellipse cx="320" cy="250" rx="8" ry="4" transform="rotate(-24 320 250)" />
            <ellipse cx="640" cy="188" rx="7" ry="3.6" transform="rotate(18 640 188)" />
            <ellipse cx="980" cy="270" rx="7.4" ry="4" transform="rotate(-12 980 270)" />
            <ellipse cx="470" cy="360" rx="6" ry="3" transform="rotate(32 470 360)" />
          </g>
          <Motes points={[[260, 430, 0], [420, 500, -1.1], [560, 380, -2], [860, 460, -0.6], [1050, 400, -1.6], [700, 560, -2.5]]} color="#f7f3c4" />
        </svg>
      );
    case "pond":
      return (
        <svg className="loc-svg" viewBox="0 0 1380 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g className="loc-ripple" fill="none" stroke="#f2fffa" strokeWidth="2.2" opacity=".7">
            <ellipse cx="635" cy="424" rx="128" ry="22" />
            <ellipse cx="910" cy="500" rx="98" ry="18" />
            <ellipse cx="380" cy="512" rx="74" ry="15" />
          </g>
          <g className="loc-drift" fill="#fff7ea" opacity=".8">
            <ellipse cx="520" cy="210" rx="7" ry="3.6" transform="rotate(-22 520 210)" />
            <ellipse cx="820" cy="250" rx="6" ry="3.2" transform="rotate(16 820 250)" />
            <ellipse cx="1140" cy="200" rx="6.6" ry="3.4" transform="rotate(-30 1140 200)" />
          </g>
          <Motes points={[[420, 350, 0], [760, 300, -1.2], [1040, 390, -2.2], [300, 470, -0.7]]} color="#eaf8ff" />
        </svg>
      );
    case "lantern":
      return (
        <svg className="loc-svg" viewBox="0 0 1380 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g className="loc-glow-soft" fill="#ffe98c">
            <circle cx="560" cy="236" r="5" /><circle cx="640" cy="290" r="4" /><circle cx="470" cy="300" r="4.4" />
            <circle cx="760" cy="244" r="4.2" /><circle cx="880" cy="292" r="3.8" /><circle cx="360" cy="244" r="3.6" />
          </g>
          <Motes points={[[300, 430, 0], [520, 380, -1.3], [700, 460, -2.4], [960, 360, -0.5], [1120, 430, -1.8], [620, 560, -2.9]]} color="#ffdf94" />
          <g className="loc-drift" fill="#ffe7b8" opacity=".75">
            <ellipse cx="260" cy="340" rx="6.4" ry="3.2" transform="rotate(-24 260 340)" />
            <ellipse cx="880" cy="420" rx="6" ry="3" transform="rotate(20 880 420)" />
            <ellipse cx="1080" cy="300" rx="5.6" ry="3" transform="rotate(-10 1080 300)" />
          </g>
        </svg>
      );
    case "meadow":
      return (
        <svg className="loc-svg" viewBox="0 0 1380 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g className="loc-wind" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity=".38">
            <path d="M110 320 C300 290 480 326 680 300" />
            <path d="M700 364 C900 332 1090 368 1290 336" />
            <path d="M420 430 C600 404 780 436 960 410" />
          </g>
          <g className="loc-drift" fill="#ffffff" opacity=".85">
            <ellipse cx="300" cy="240" rx="9" ry="4.6" transform="rotate(-24 300 240)" />
            <ellipse cx="690" cy="196" rx="8" ry="4" transform="rotate(18 690 196)" />
            <ellipse cx="1030" cy="252" rx="8.4" ry="4.2" transform="rotate(-12 1030 252)" />
            <ellipse cx="510" cy="340" rx="7" ry="3.6" transform="rotate(30 510 340)" />
          </g>
          <Motes points={[[420, 470, 0], [700, 420, -1.2], [980, 456, -2.3], [1180, 390, -0.6], [220, 420, -1.8]]} color="#fffbe0" />
        </svg>
      );
    case "brook":
      return (
        <svg className="loc-svg" viewBox="0 0 1380 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g className="loc-ripple" fill="none" stroke="#f4fffb" strokeWidth="2.2" opacity=".72">
            <ellipse cx="640" cy="418" rx="92" ry="16" />
            <ellipse cx="980" cy="470" rx="74" ry="14" />
            <ellipse cx="360" cy="520" rx="86" ry="15" />
          </g>
          <Motes points={[[220, 330, 0], [520, 360, -1.4], [840, 320, -2.4], [1120, 390, -0.7], [680, 520, -1.9]]} color="#e6fff2" />
          <g className="loc-drift" fill="#f3fff0" opacity=".75">
            <ellipse cx="360" cy="230" rx="7" ry="3.6" transform="rotate(-22 360 230)" />
            <ellipse cx="760" cy="190" rx="6.4" ry="3.2" transform="rotate(16 760 190)" />
            <ellipse cx="1120" cy="260" rx="6" ry="3" transform="rotate(-28 1120 260)" />
          </g>
        </svg>
      );
    case "fireflies":
      return (
        <svg className="loc-svg" viewBox="0 0 1380 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <Motes
            color="#ffe98c"
            points={[
              [270, 250, 0], [390, 190, -0.7], [520, 280, -1.4], [610, 216, -2.1], [740, 300, -0.4],
              [850, 220, -1.1], [960, 290, -1.8], [1080, 230, -2.5], [420, 360, -0.9], [720, 380, -1.6],
              [980, 370, -2.3], [1130, 340, -0.2], [560, 420, -1.3], [840, 440, -2.0], [650, 150, -2.7],
            ]}
          />
          <g className="loc-glow-soft" fill="#9fe6dc" opacity=".7">
            <circle cx="912" cy="500" r="7" /><circle cx="860" cy="540" r="5" /><circle cx="1010" cy="520" r="5.4" />
          </g>
        </svg>
      );
    case "moonwell":
    default:
      return (
        <svg className="loc-svg" viewBox="0 0 1380 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g className="loc-glow-soft" fill="#f2f8ff">
            <circle cx="440" cy="210" r="3.6" /><circle cx="980" cy="180" r="3.2" /><circle cx="1160" cy="260" r="3.4" />
            <circle cx="250" cy="300" r="2.8" /><circle cx="620" cy="130" r="2.8" />
          </g>
          <g className="loc-ripple" fill="none" stroke="#eaf6ff" strokeWidth="2" opacity=".55">
            <ellipse cx="690" cy="512" rx="186" ry="30" />
            <ellipse cx="690" cy="512" rx="108" ry="16" />
          </g>
          <Motes points={[[420, 430, 0], [900, 410, -1.2], [1120, 480, -2.4], [300, 520, -0.6], [760, 580, -1.8]]} color="#e8f2ff" />
        </svg>
      );
  }
}

export default function LocationScene({ id }: { id: LandmarkId }) {
  return (
    <>
      <img
        className="loc-art"
        src={`/art/place-${id}.webp`}
        alt={`Painted scene of ${placeNames[id]}`}
        width={1380}
        height={660}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
      <AmbientLayer id={id} />
    </>
  );
}
