// One hand-drawn illustration per project (round 3). Plain SVG and CSS, no client JS.
// Strokes use the seeded jitter from lib/sketch.ts, so they look the same on every render.
// Moving parts are CSS only and stop under prefers-reduced-motion, leaving the finished state.

import { jit, rng } from "@/lib/sketch";

export interface ArtText {
  alt: string;
  n1: string;
  n2: string;
  n3: string;
}

const box = (id: string, x: number, y: number, w: number, h: number, a = 3) =>
  jit(`M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} L${x} ${y - 1}`, id, a);

/** A dot that travels along a path. Its resting place is the end of the path. */
const Dot = ({ d, delay = 0 }: { d: string; delay?: number }) => (
  <circle className="art-dot" r={5} style={{ offsetPath: `path("${d}")`, animationDelay: `${delay}s` }} />
);

const Frame = ({ t, children }: { t: ArtText; children: React.ReactNode }) => (
  <svg className="art" viewBox="0 0 480 260" role="img" aria-label={t.alt}>
    {children}
  </svg>
);

/** MuseUp OS: three branches around one stock room. A drink travels from stock to the customer. */
export function ArtMuseupOs({ t }: { t: ArtText }) {
  const routes = [
    "M200 130 L160 130 L160 62 L130 62",
    "M280 120 L330 120 L330 62 L350 62",
    "M280 140 L320 140 L320 200 L350 200",
  ];
  return (
    <Frame t={t}>
      {routes.map((d, i) => (
        <path key={i} className="l t d" d={d} />
      ))}
      <path className="l f" d={box("os-a", 30, 30, 100, 64)} />
      <path className="l f" d={box("os-b", 350, 30, 100, 64)} />
      <path className="l f" d={box("os-c", 350, 168, 100, 64)} />
      <path className="l f" d={box("os-s1", 200, 100, 80, 60)} />
      <path className="l" d={box("os-s2", 200, 100, 80, 60, 5)} />
      {[[40, 70], [350, 70]].map(([x, y], i) => (
        <path key={i} className="l t" d={`M${x + 12} ${y} h76`} />
      ))}
      <path className="l t" d="M362 208 h76" />
      {["(o)", "(o)", "(o)"].map((g, i) => (
        <text key={i} className="tm" x={[44, 400, 400][i]} y={[56, 56, 194][i]}>
          {g}
        </text>
      ))}
      {routes.map((d, i) => (
        <Dot key={i} d={d} delay={i * 0.9} />
      ))}
      <text x={240} y={186} textAnchor="middle">{t.n1}</text>
      <text x={30} y={122}>{t.n2}</text>
      <text x={462} y={256} textAnchor="end">{t.n3}</text>
    </Frame>
  );
}

/** MuseUp v1: an order card moves through pending, queue and recipe. */
export function ArtMuseupV1({ t }: { t: ArtText }) {
  const cols = [40, 190, 340];
  return (
    <Frame t={t}>
      {cols.map((x, i) => (
        <g key={x}>
          <path className="l f" d={box(`pos-${i}`, x, 50, 100, 120)} />
          {[0, 1, 2].map((r) => (
            <path key={r} className="l t" d={`M${x + 12} ${78 + r * 22} h${[60, 76, 44][r]}`} />
          ))}
          <text x={x} y={206}>{[t.n1, t.n2, t.n3][i]}</text>
        </g>
      ))}
      <path className="l t d" d="M146 110 h38 M296 110 h38" />
      <g className="art-card">
        <path className="l a" d={box("pos-card", 52, 62, 76, 44, 2)} />
        <path className="l a" d="M62 78 h40 M62 92 h28" />
      </g>
    </Frame>
  );
}

/** Stokgent: a technical drawing of three parts, each tagged with the agent that handles it. */
export function ArtStokgent({ t }: { t: ArtText }) {
  const coil = Array.from({ length: 7 }, (_, i) => `M358 ${96 + i * 18} Q380 ${112 + i * 18} 402 ${105 + i * 18}`).join(" ");
  return (
    <Frame t={t}>
      {/* brake disc with centre lines and a dimension line */}
      <circle className="l f" cx={95} cy={140} r={62} />
      <circle className="l" cx={95} cy={140} r={52} />
      <circle className="l" cx={95} cy={140} r={16} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} className="l t" cx={95 + 30 * Math.cos((i * 2 * Math.PI) / 5)} cy={140 + 30 * Math.sin((i * 2 * Math.PI) / 5)} r={4} />
      ))}
      <path className="l t d" d="M20 140 H170 M95 65 V215" />
      <path className="l t" d="M33 214 H157 M33 209 v10 M157 209 v10" />
      {/* oil filter */}
      <path className="l f" d={box("sk-filter", 205, 90, 60, 100)} />
      <path className="l" d="M205 104 H265 M205 176 H265" />
      <path className="l t" d="M213 118 l44 44 M213 138 l32 32 M233 118 l24 24" />
      <path className="l t d" d="M235 70 V210" />
      {/* suspension spring */}
      <path className="l" d={coil} />
      <path className="l t d" d="M380 70 V224" />
      <path className="l f" d="M368 62 h24 v22 h-24 z" />
      {/* leader lines: the pulse runs from the router note to each part */}
      <path className="l a d art-flow" d="M215 38 L110 76" />
      <path className="l a d art-flow" d="M240 40 L238 86" style={{ animationDelay: "0.4s" }} />
      <path className="l a d art-flow" d="M265 38 L370 60" style={{ animationDelay: "0.8s" }} />
      <text x={240} y={30} textAnchor="middle">{t.n1}</text>
      <text x={20} y={248}>{t.n2}</text>
      <text x={460} y={248} textAnchor="end">{t.n3} [#]</text>
    </Frame>
  );
}

/** HealthyOne: one shell app, four front-end repositories. One is plugged in, three are planned. */
export function ArtHealthyone({ t }: { t: ArtText }) {
  const repos = [
    { y: 34, tag: "[1]", live: true },
    { y: 90, tag: "[2]", live: false },
    { y: 146, tag: "[3]", live: false },
    { y: 202, tag: "[4]", live: false },
  ];
  return (
    <Frame t={t}>
      <path className="l f" d={box("hy-flutter", 14, 104, 70, 52)} />
      <path className="l t" d="M26 120 h46 M26 134 h30" />
      <path className="l t d" d="M84 130 H128" />
      <path className="l f" d={box("hy-shell-a", 130, 70, 120, 120)} />
      <path className="l" d={box("hy-shell-b", 130, 70, 120, 120, 5)} />
      <path className="l t" d="M146 92 h88 M146 110 h60 M146 128 h74" />
      {repos.map((r) => (
        <g key={r.tag}>
          <path className={`l ${r.live ? "a" : "t d"}`} d={`M250 130 C290 130 290 ${r.y + 20} 330 ${r.y + 20}`} />
          <path className={`l ${r.live ? "" : "t"}`} d={box(`hy-${r.tag}`, 330, r.y, 130, 40)} />
          <text className="tm" x={344} y={r.y + 25}>{r.tag}</text>
        </g>
      ))}
      <Dot d="M250 130 C290 130 290 54 330 54" />
      <text x={190} y={216} textAnchor="middle">{t.n1}</text>
      <text x={330} y={24}>{t.n2}</text>
      <text x={462} y={256} textAnchor="end">{t.n3}</text>
    </Frame>
  );
}

/** NotulaX: a sound wave cut into chunks becomes a transcript and then a short summary. */
export function ArtNotulax({ t }: { t: ArtText }) {
  const r = rng(29);
  const wave = Array.from({ length: 56 }, (_, i) => `${i ? "L" : "M"}${20 + i * 8} ${62 + (r() - 0.5) * (18 + 30 * Math.sin((i / 55) * Math.PI))}`).join(" ");
  return (
    <Frame t={t}>
      <path className="l" d={wave} />
      {[130, 240, 350].map((x) => (
        <path key={x} className="l t d" d={`M${x} 24 V100`} />
      ))}
      <rect className="art-sweep" x={20} y={24} width={110} height={76} />
      <text x={20} y={118}>{t.n1}</text>
      <path className="l t" d="M240 124 v14 M234 132 l6 8 l6 -8" />
      {[188, 140, 172, 96].map((w, i) => (
        <path key={i} className="l t" d={`M20 ${156 + i * 12} h${w}`} />
      ))}
      <text x={300} y={170}>{t.n2}</text>
      <path className="l" d={box("nx-sum", 20, 208, 300, 40)} />
      <path className="l t" d="M32 220 h120 M32 234 h170" />
      <text x={332} y={234}>{t.n3}</text>
    </Frame>
  );
}
