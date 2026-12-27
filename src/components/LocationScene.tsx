import type { LandmarkId } from "../game/world";

function Flower({ x, y, c }: { x: number; y: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="loc-flower">
        <line x1="0" y1="0" x2="0" y2="16" stroke="#3e7a4e" strokeWidth="3" />
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-7" rx="5" ry="8" fill={c} transform={`rotate(${a})`} />)}
        <circle r="4" fill="#f7d774" />
      </g>
    </g>
  );
}

function FernScene() {
  return (
    <svg className="loc-svg" viewBox="0 0 920 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="920" height="440" fill="#dcead2" />
      <circle cx="740" cy="80" r="52" fill="#f6e7b2" opacity=".9" />
      <g fill="#2d6a4a">
        <ellipse cx="90" cy="30" rx="190" ry="70" /><ellipse cx="330" cy="6" rx="210" ry="66" /><ellipse cx="600" cy="22" rx="200" ry="62" /><ellipse cx="850" cy="8" rx="180" ry="60" />
      </g>
      <g fill="#40916c" opacity=".9">
        <ellipse cx="210" cy="52" rx="130" ry="42" /><ellipse cx="520" cy="44" rx="140" ry="40" /><ellipse cx="770" cy="60" rx="120" ry="38" />
      </g>
      <path d="M0 330 C240 290 680 290 920 330 L920 440 L0 440 Z" fill="#5d9c63" />
      <path d="M380 440 C430 380 480 340 540 318 C560 330 520 380 500 440 Z" fill="#d8cdb2" opacity=".85" />
      <g stroke="#2e6b45" strokeWidth="7" fill="none" strokeLinecap="round" className="loc-sway">
        <path d="M120 380 C100 330 70 300 40 292 M150 392 C140 340 120 312 96 296 M210 386 C200 338 186 312 164 296" />
        <path d="M760 384 C748 336 728 308 702 292 M800 392 C796 344 784 316 762 298 M700 390 C690 344 672 318 650 302" />
        <path d="M440 402 C434 366 424 344 406 330 M480 404 C480 368 486 346 500 328" strokeWidth="6" />
      </g>
      <g fill="#f4e7a0"><circle cx="300" cy="400" r="7" /><circle cx="340" cy="412" r="5" /><circle cx="620" cy="408" r="6" /><circle cx="660" cy="396" r="5" /></g>
      <g className="loc-drift" fill="#ffffff" opacity=".75"><circle cx="260" cy="180" r="5" /><circle cx="430" cy="150" r="4" /><circle cx="640" cy="190" r="5" /></g>
    </svg>
  );
}

function PondScene() {
  return (
    <svg className="loc-svg" viewBox="0 0 920 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="pond-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8fd0c2" /><stop offset="100%" stopColor="#2f7d8c" /></linearGradient>
        <linearGradient id="pond-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffffff" /><stop offset="100%" stopColor="#c9ece4" stopOpacity=".4" /></linearGradient>
      </defs>
      <rect width="920" height="440" fill="#d7e9dc" />
      <path d="M-20 250 L140 130 L260 250 Z M640 250 L780 140 L940 250 Z" fill="#8fb09a" opacity=".7" />
      <path d="M0 250 C240 220 680 220 920 250 L920 440 L0 440 Z" fill="#6fae7d" />
      <path d="M660 60 L800 60 L772 210 L700 210 Z" fill="#8f8570" />
      <path d="M700 66 C696 120 700 170 712 214 L758 214 C750 166 752 116 762 70 Z" fill="url(#pond-fall)" opacity=".9" />
      <ellipse cx="420" cy="352" rx="380" ry="78" fill="url(#pond-water)" />
      <ellipse cx="420" cy="340" rx="250" ry="42" fill="#ffffff" opacity=".16" />
      <g className="loc-ripple" stroke="#eaf7f0" strokeWidth="4" fill="none" opacity=".8">
        <ellipse cx="300" cy="370" rx="60" ry="14" /><ellipse cx="560" cy="392" rx="80" ry="16" />
      </g>
      <g>
        <ellipse cx="330" cy="362" rx="36" ry="14" fill="#4d9461" /><ellipse cx="470" cy="382" rx="30" ry="12" fill="#5da873" />
        <g transform="translate(410 350)"><circle r="17" fill="#f6c9d8" /><circle r="9" fill="#f9dce6" /><circle r="5" fill="#f7d774" /></g>
      </g>
      <g stroke="#3e7a4e" strokeWidth="6" fill="none" strokeLinecap="round" className="loc-sway">
        <path d="M90 330 C80 280 60 250 40 236 M120 338 C116 290 104 262 88 244 M150 340 C150 296 142 268 128 250" />
        <path d="M820 332 C814 286 800 258 784 242 M850 340 C848 296 838 268 824 250" />
      </g>
      <g>
        <path d="M600 392 L812 404 L810 424 L602 414 Z" fill="#9a7448" />
        <rect x="612" y="400" width="12" height="34" rx="4" fill="#7a5a34" /><rect x="786" y="408" width="12" height="28" rx="4" fill="#7a5a34" />
        <rect x="838" y="330" width="12" height="86" rx="5" fill="#7a5a34" />
        <g className="loc-glow"><rect x="824" y="298" width="40" height="46" rx="11" fill="#f2c14e" /><rect x="824" y="298" width="40" height="10" rx="5" fill="#b8860b" /><rect x="824" y="334" width="40" height="10" rx="5" fill="#b8860b" /><circle cx="844" cy="321" r="8" fill="#fff3c4" /></g>
      </g>
    </svg>
  );
}

function LanternScene() {
  return (
    <svg className="loc-svg" viewBox="0 0 920 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="920" height="440" fill="#e9dfc4" />
      <circle cx="610" cy="86" r="48" fill="#f4d58e" opacity=".85" />
      <path d="M0 320 C260 280 660 280 920 320 L920 440 L0 440 Z" fill="#63896a" />
      <g className="loc-glow" fill="#f2c14e">
        <circle cx="200" cy="90" r="5" /><circle cx="720" cy="120" r="4" /><circle cx="300" cy="60" r="4" />
      </g>
      <path d="M430 400 C440 300 448 220 458 150 C468 220 476 300 486 400 Z" fill="#7a5a3c" />
      <path d="M460 200 C380 160 300 140 230 138 M460 190 C540 152 622 136 694 134 M460 224 C390 214 330 224 282 244 M460 218 C534 206 596 218 644 240" stroke="#7a5a3c" strokeWidth="15" fill="none" strokeLinecap="round" />
      <g className="loc-sway">
        <circle cx="240" cy="122" r="52" fill="#2d6a4a" /><circle cx="350" cy="98" r="46" fill="#35855a" />
        <circle cx="460" cy="106" r="64" fill="#2f7550" /><circle cx="578" cy="98" r="48" fill="#35855a" /><circle cx="688" cy="120" r="52" fill="#2d6a4a" />
        <circle cx="300" cy="150" r="36" fill="#40916c" /><circle cx="624" cy="150" r="36" fill="#40916c" />
      </g>
      <g>
        {[[268, 176], [330, 196], [398, 210], [462, 216], [528, 206], [592, 192], [656, 172]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className="loc-lantern-sway" style={{ animationDelay: `${-i * 0.45}s` }}>
              <line x1="0" y1="-34" x2="0" y2="0" stroke="#8a6d3b" strokeWidth="3" />
              <rect x="-17" y="0" width="34" height="42" rx="12" fill="#f2c14e" className="loc-glow" />
              <rect x="-17" y="0" width="34" height="9" rx="4" fill="#b8860b" /><rect x="-17" y="33" width="34" height="9" rx="4" fill="#b8860b" />
              <circle cx="0" cy="21" r="7" fill="#fff3c4" />
            </g>
          </g>
        ))}
      </g>
      <g>
        <rect x="640" y="352" width="150" height="14" rx="6" fill="#8a653c" />
        <rect x="656" y="366" width="12" height="34" fill="#7a5a34" /><rect x="762" y="366" width="12" height="34" fill="#7a5a34" />
        <rect x="588" y="318" width="30" height="20" rx="4" fill="#9a7448" transform="rotate(8 603 328)" />
      </g>
      <g fill="#f4e7a0"><circle cx="180" cy="390" r="6" /><circle cx="240" cy="404" r="5" /><circle cx="700" cy="408" r="6" /><circle cx="790" cy="394" r="5" /></g>
    </svg>
  );
}

function MeadowScene() {
  const flowers: Array<[number, number, string]> = [
    [90, 320, "#f3e5f5"], [160, 350, "#f7c8d8"], [230, 316, "#ffffff"], [300, 356, "#f9d976"], [370, 326, "#f3e5f5"],
    [440, 358, "#f7c8d8"], [510, 322, "#ffffff"], [580, 352, "#f9d976"], [650, 320, "#f3e5f5"], [720, 354, "#f7c8d8"],
    [790, 324, "#ffffff"], [850, 350, "#f9d976"], [200, 386, "#ffffff"], [470, 392, "#f3e5f5"], [690, 388, "#f7c8d8"],
    [120, 388, "#f9d976"], [820, 392, "#f3e5f5"],
  ];
  return (
    <svg className="loc-svg" viewBox="0 0 920 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="920" height="440" fill="#eef0d8" />
      <circle cx="790" cy="74" r="44" fill="#f6e7b2" />
      <g fill="#ffffff" opacity=".85" className="loc-clouds">
        <ellipse cx="180" cy="84" rx="86" ry="24" /><ellipse cx="220" cy="68" rx="52" ry="20" />
        <ellipse cx="520" cy="60" rx="74" ry="20" /><ellipse cx="820" cy="150" rx="66" ry="18" opacity=".7" />
      </g>
      <path d="M0 270 C240 238 680 238 920 270 L920 440 L0 440 Z" fill="#7ab87a" />
      <path d="M0 330 C260 300 660 300 920 330 L920 440 L0 440 Z" fill="#5d9c63" />
      <g stroke="#ffffff" strokeWidth="5" fill="none" opacity=".5" strokeLinecap="round" className="loc-wind">
        <path d="M60 240 C180 220 300 244 420 226" /><path d="M480 258 C600 238 720 262 840 244" />
      </g>
      {flowers.map(([x, y, c], i) => <Flower key={i} x={x} y={y} c={c} />)}
      <g className="loc-drift"><ellipse cx="340" cy="180" rx="10" ry="6" fill="#f7b2c8" transform="rotate(-24 340 180)" /><ellipse cx="650" cy="200" rx="9" ry="5" fill="#ffffff" transform="rotate(18 650 200)" /></g>
    </svg>
  );
}

function BrookScene() {
  return (
    <svg className="loc-svg" viewBox="0 0 920 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="brook-water" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#8fd0c2" /><stop offset="100%" stopColor="#337d8c" /></linearGradient>
        <linearGradient id="brook-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffffff" /><stop offset="100%" stopColor="#c9ece4" stopOpacity=".35" /></linearGradient>
      </defs>
      <rect width="920" height="440" fill="#d8e9e2" />
      <path d="M0 240 C220 200 700 200 920 240 L920 440 L0 440 Z" fill="#6fae7d" />
      <path d="M640 40 L830 40 L790 238 L690 238 Z" fill="#8f8570" />
      <path d="M700 48 C694 110 700 180 716 240 L768 240 C756 178 760 110 772 52 Z" fill="url(#brook-fall)" opacity=".92" />
      <path d="M120 440 C260 360 360 330 500 316 C640 302 780 310 920 352 L920 440 Z" fill="url(#brook-water)" />
      <path d="M120 440 C260 360 360 330 500 316 C640 302 780 310 920 352" stroke="#eaf7f0" strokeWidth="5" fill="none" opacity=".7" />
      <g className="loc-ripple" stroke="#eaf7f0" strokeWidth="4" fill="none" opacity=".75">
        <ellipse cx="330" cy="386" rx="70" ry="14" /><ellipse cx="640" cy="362" rx="86" ry="16" />
      </g>
      <g fill="#8f8570">
        <ellipse cx="180" cy="356" rx="52" ry="24" /><ellipse cx="250" cy="392" rx="40" ry="18" /><ellipse cx="760" cy="392" rx="54" ry="24" /><ellipse cx="840" cy="352" rx="38" ry="18" />
      </g>
      <g fill="#5d9c63"><ellipse cx="170" cy="344" rx="30" ry="10" /><ellipse cx="752" cy="380" rx="32" ry="11" /></g>
      <g transform="translate(470 330)">
        <path d="M-120 18 C-60 -34 60 -34 120 18" stroke="#8a653c" strokeWidth="18" fill="none" strokeLinecap="round" />
        <path d="M-120 18 C-60 -34 60 -34 120 18" stroke="#6e4f2a" strokeWidth="5" fill="none" />
        {[-96, -64, -32, 0, 32, 64, 96].map((x) => <rect key={x} x={x - 7} y={-24 + Math.abs(x) / 5} width="14" height="28" rx="5" fill="#9a7448" />)}
        <path d="M-104 4 C-60 -26 60 -26 104 4" stroke="#7a5a34" strokeWidth="7" fill="none" />
      </g>
      <g stroke="#2e6b45" strokeWidth="6" fill="none" strokeLinecap="round" className="loc-sway">
        <path d="M80 330 C70 286 52 258 34 244 M116 338 C112 296 100 268 84 250" />
        <path d="M860 330 C856 288 844 260 828 242" />
      </g>
      <circle cx="742" cy="286" r="26" fill="#ffffff" opacity=".5" />
    </svg>
  );
}

function FirefliesScene() {
  const flies: Array<[number, number, number]> = [
    [140, 180, 0], [240, 120, -0.8], [340, 210, -1.6], [430, 140, -0.4], [520, 200, -2.1], [620, 130, -1.2],
    [710, 190, -2.6], [800, 120, -0.9], [190, 270, -1.9], [480, 260, -0.6], [660, 280, -2.3], [770, 260, -1.4],
    [290, 300, -2.8], [560, 300, -1.1], [380, 90, -2.0],
  ];
  return (
    <svg className="loc-svg" viewBox="0 0 920 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="920" height="440" fill="#33503f" />
      <rect width="920" height="440" fill="#1d3329" opacity=".45" />
      <circle cx="770" cy="70" r="34" fill="#f3e8bb" opacity=".35" />
      <g fill="#f8f4dc">
        {[[80, 60], [180, 40], [300, 76], [420, 44], [560, 66], [700, 38], [840, 80], [240, 90], [640, 92]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3 : 2} opacity=".8" />)}
      </g>
      <path d="M0 300 C240 262 680 262 920 300 L920 440 L0 440 Z" fill="#274d3d" />
      <g fill="#1e4032">
        <circle cx="120" cy="280" r="72" /><circle cx="230" cy="300" r="56" />
        <circle cx="800" cy="282" r="72" /><circle cx="690" cy="300" r="54" />
        <ellipse cx="460" cy="318" rx="180" ry="44" fill="#224737" />
      </g>
      <g fill="#35684e"><circle cx="140" cy="258" r="34" /><circle cx="790" cy="258" r="34" /></g>
      <g>
        {flies.map(([x, y, d], i) => <circle key={i} cx={x} cy={y} r="6" fill="#fff0a8" className="loc-firefly" style={{ animationDelay: `${d}s` }} />)}
      </g>
      <g>
        {[[300, 372], [360, 388], [610, 380], [660, 396]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M-20 0 C-16 -26 16 -26 20 0 Z" fill="#a8d8b0" className="loc-glow" />
            <rect x="-5" y="0" width="10" height="14" rx="4" fill="#e8f2dc" />
          </g>
        ))}
      </g>
      <g fill="#7fb98d"><circle cx="200" cy="400" r="6" /><circle cx="470" cy="412" r="5" /><circle cx="730" cy="404" r="6" /></g>
    </svg>
  );
}

function MoonwellScene() {
  return (
    <svg className="loc-svg" viewBox="0 0 920 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="moon-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9fc4bd" /><stop offset="100%" stopColor="#487d7d" /></linearGradient>
      </defs>
      <rect width="920" height="440" fill="#7d9aa0" />
      <rect width="920" height="440" fill="#33565e" opacity=".35" />
      <g fill="#ffffff">
        {[[90, 56], [190, 36], [300, 72], [410, 40], [540, 64], [660, 36], [780, 70], [850, 44], [240, 100], [600, 104]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3.5 : 2.2} opacity=".9" />)}
      </g>
      <path d="M700 118 a44 44 0 1 1 -30 -68 a36 36 0 1 0 30 68" fill="#f6efcd" />
      <path d="M0 320 C240 282 680 282 920 320 L920 440 L0 440 Z" fill="#4a7268" />
      <g>
        <rect x="348" y="176" width="44" height="190" rx="14" fill="#8d8471" />
        <rect x="528" y="176" width="44" height="190" rx="14" fill="#8d8471" />
        <path d="M330 190 C330 84 590 84 590 190" stroke="#8d8471" strokeWidth="46" fill="none" strokeLinecap="round" />
        <path d="M330 190 C330 84 590 84 590 190" stroke="#a89a7e" strokeWidth="10" fill="none" strokeLinecap="round" opacity=".7" />
        <g fill="#7d7260"><rect x="360" y="230" width="20" height="26" rx="5" /><rect x="540" y="260" width="20" height="26" rx="5" /><rect x="446" y="104" width="28" height="22" rx="6" /></g>
      </g>
      <ellipse cx="460" cy="372" rx="150" ry="34" fill="url(#moon-water)" stroke="#d9e2c8" strokeWidth="6" />
      <ellipse cx="460" cy="366" rx="96" ry="18" fill="#ffffff" opacity=".18" />
      <path d="M470 352 a16 16 0 1 1 -11 -24 a13 13 0 1 0 11 24" fill="#f6efcd" opacity=".85" />
      <g fill="#cfc4a4">
        <ellipse cx="250" cy="410" rx="34" ry="12" /><ellipse cx="320" cy="392" rx="28" ry="10" /><ellipse cx="610" cy="398" rx="30" ry="11" /><ellipse cx="680" cy="414" rx="36" ry="12" />
      </g>
      <g className="loc-drift" fill="#ffffff" opacity=".7"><circle cx="300" cy="210" r="4" /><circle cx="650" cy="190" r="4" /><circle cx="460" cy="150" r="3.5" /></g>
    </svg>
  );
}

export default function LocationScene({ id }: { id: LandmarkId }) {
  switch (id) {
    case "pond": return <PondScene />;
    case "lantern": return <LanternScene />;
    case "meadow": return <MeadowScene />;
    case "brook": return <BrookScene />;
    case "fireflies": return <FirefliesScene />;
    case "moonwell": return <MoonwellScene />;
    case "fern":
    default: return <FernScene />;
  }
}
