// NotulaX as an object: a tape bench. A reel feeds a ribbon of audio to a guillotine, the cut pieces (29 s each) ride a
// belt into a drum (the speech model), and three summary cards come out of its chute. The cards are the lit part.
// Run: node art/notulax.mjs   -> public/images/art/notulax-{dark,light}.svg
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import { finish } from "./theme.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "public", "images", "art");

const WIDTH = 640;
const HEIGHT = 500;

const PLATE = { x: -224, y: -96, w: 408, d: 186, r: 10 };
const PLATE_H = 12;
const FOOT_H = 5;

const DECK = { x: -208, y: -80, w: 106, d: 156, r: 5 };
const DECK_H = 14;
const TABLE = { x: -102, y: -36, w: 186, d: 48, r: 3 };
const LANE = -12; // y of the ribbon and belt centre
const REEL_A = [-172, LANE];
const REEL_B = [-172, 46];
const HEAD = { x: -136, y: LANE - 10, w: 20, d: 20, r: 2.4 };
const CUT_X = -104;

const DRUM = [114, LANE];
const DRUM_R = 31;
const DRUM_H = 46;
const SPOUT = { x: DRUM[0] - 6, y: DRUM[1] + 18, w: 12, d: 31, r: 1.6 };
const SPOUT_H = 18;
const TRAY = { x: 84, y: 36, w: 82, d: 46, r: 3.5 };
const TRAY_H = 8;

const CHUNKS = 6;
const CHUNK = { w: 22, d: 30, h: 3 };
const CHUNK_AT = (i) => -96 + i * 30;

const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    [CUT_X, TABLE.y, 56],
    [CUT_X, TABLE.y + TABLE.d, 56],
    [DRUM[0], DRUM[1], DRUM_H + 20],
    [TRAY.x + TRAY.w, TRAY.y + TRAY.d, TRAY_H + 14],
    [-34, 58, 68],
  ],
  WIDTH,
  HEIGHT,
  { pad: 22, azimuth: 36 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 24))) {
    out.push(S(k.cylinder(x, y, 7.5, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.8, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 10, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 11);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.3, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  const strip = { x: -190, y: PLATE.y + PLATE.d - 18, w: 340, d: 8, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2.2, 3.8], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 4, 0.6]), at([strip.x + strip.w - 2, strip.y + 4, 0.6])], { size: 0.45 }));
  return out.join("");
}

function reel([cx, cy], pack, spokes) {
  const out = [];
  out.push(S(k.cylinder(cx, cy, 27, DECK_H, 2.4, P, 56, 0.4), { tone: "mid" }));
  out.push(L(k.ring(cx, cy, 24.6, DECK_H + 2.4, P, 56), { tone: "faint" }));
  out.push(S(k.cylinder(cx, cy, pack, DECK_H + 2.4, 6, P, 48), { tone: "hi", crease: "lo" }));
  const top = DECK_H + 8.4;
  out.push(L(k.sideArc(cx, cy, pack, DECK_H + 5.4, P, 28), { tone: "faint" }));
  // spokes on the tape pack
  const lines = [];
  for (let s = 0; s < spokes; s += 1) {
    const a = (s / spokes) * Math.PI * 2 + 0.4;
    lines.push(k.lineOnTop([cx + Math.cos(a) * 8, cy + Math.sin(a) * 8], [cx + Math.cos(a) * (pack - 1), cy + Math.sin(a) * (pack - 1)], top, P));
  }
  out.push(L(lines.join(""), { tone: "lo" }));
  out.push(S(k.cylinder(cx, cy, 8, top, 4, P, 28, 0.3), { tone: "mid" }));
  out.push(L(k.knurl(cx, cy, 8, top, top + 4, 24, P), { tone: "lo" }));
  out.push(D([at([cx, cy, top + 4])], { size: 0.7, tone: "hi" }));
  return out.join("");
}

function deck() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(DECK, 0, DECK_H, P)}" style="filter:blur(3px)"/>`);
  out.push(S(k.slabOf(DECK, 0, DECK_H, P, 5, 1), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(DECK, 4), DECK_H, P, 4), { tone: "faint" }));
  const screws = k.corners(DECK, 9);
  out.push(D(screws.map(([x, y]) => at([x, y, DECK_H])), { size: 0.5 }));
  // reels, back one first
  out.push(reel(REEL_A, 21, 3));
  out.push(reel(REEL_B, 11, 3));
  // the head block between the reel and the cutter
  out.push(S(k.slabOf(HEAD, DECK_H, 10, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(HEAD, 3), DECK_H + 10, P, 3), { tone: "faint" }));
  out.push(D([at([HEAD.x + 4, HEAD.y + 4, DECK_H + 10]), at([HEAD.x + HEAD.w - 4, HEAD.y + HEAD.d - 4, DECK_H + 10])], { size: 0.45 }));
  // the ribbon: from the full reel to the head, and from the head to the cutter
  out.push(S(k.slabOf({ x: REEL_A[0] + 18, y: LANE - 1.6, w: HEAD.x - REEL_A[0] - 18 + 1, d: 3.2, r: 0.6 }, DECK_H + 5, 1.4, P, 2), { tone: "lo", crease: "none" }));
  out.push(S(k.slabOf({ x: HEAD.x + HEAD.w - 1, y: LANE - 1.6, w: CUT_X - HEAD.x - HEAD.w + 3, d: 3.2, r: 0.6 }, DECK_H, 1.4, P, 2), { tone: "lo", crease: "none" }));
  // a knurled knob and a label plate at the front of the deck
  const knob = [-134, 56];
  out.push(S(k.cylinder(knob[0], knob[1], 6.4, DECK_H, 5, P, 32, 0.4), { tone: "mid" }));
  out.push(L(k.knurl(knob[0], knob[1], 6.4, DECK_H, DECK_H + 5, 34, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([knob[0] - 1, knob[1]], [knob[0] + 5, knob[1]], DECK_H + 5, P), { tone: "hi" }));
  const plate = { x: -196, y: 62, w: 44, d: 9, r: 1.4 };
  out.push(S(k.slabOf(plate, DECK_H, 0.8, P, 3), { tone: "lo", crease: "none" }));
  [[6, 28], [6, 18]].forEach(([from, len], index) => out.push(L(k.lineOnTop([plate.x + from, plate.y + 3 + index * 3], [plate.x + from + len, plate.y + 3 + index * 3], DECK_H + 0.8, P), { tone: "lo", free: true })));
  return out.join("");
}

// the belt table: two rails and a bed, with a roller at the far end
function table() {
  const out = [];
  out.push(S(k.slabOf(TABLE, 0, DECK_H, P, 3, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(TABLE, 2.2), DECK_H, P, 3), { tone: "faint" }));
  for (const y of [TABLE.y + 2.4, TABLE.y + TABLE.d - 6.4]) {
    out.push(S(k.slabOf({ x: TABLE.x + 4, y, w: TABLE.w - 8, d: 4, r: 1 }, DECK_H, 2.6, P, 2, 0.4), { tone: "mid" }));
    const rivets = [];
    for (let x = TABLE.x + 12; x < TABLE.x + TABLE.w - 8; x += 24) rivets.push(at([x, y + 2, DECK_H + 2.6]));
    out.push(D(rivets, { size: 0.4, tone: "lo" }));
  }
  // belt lane: a groove down the middle and a roller cap at each end
  out.push(L(k.lineOnTop([TABLE.x + 4, LANE - 15.4], [TABLE.x + TABLE.w - 4, LANE - 15.4], DECK_H, P), { tone: "faint" }));
  for (const x of [TABLE.x + 8, TABLE.x + TABLE.w - 8]) {
    out.push(S(k.cylinder(x, LANE, 4.2, DECK_H, 1.4, P, 24), { tone: "lo" }));
  }
  return out.join("");
}

function guillotine() {
  const out = [];
  const front = LANE + 31;
  const back = LANE - 31;
  for (const y of [back - 3.5, front - 3.5]) {
    out.push(S(k.slabOf({ x: CUT_X - 3.5, y, w: 7, d: 7, r: 1.2 }, DECK_H, 38, P, 2, 0.4), { tone: "mid" }));
    out.push(D([at([CUT_X, y + 3.5, DECK_H + 38])], { size: 0.45 }));
  }
  out.push(S(k.slabOf({ x: CUT_X - 3.5, y: back - 3.5, w: 7, d: front - back + 7, r: 1.2 }, DECK_H + 38, 6, P, 2, 0.5), { tone: "mid" }));
  // the blade hangs under the bar over the ribbon
  out.push(S(k.slabOf({ x: CUT_X - 1, y: LANE - 17, w: 2, d: 34, r: 0.4 }, DECK_H + 12, 26, P, 2), { tone: "hi" }));
  // a knurled knob on the bar
  out.push(S(k.cylinder(CUT_X, LANE + 12, 3.6, DECK_H + 44, 4, P, 20, 0.3), { tone: "mid" }));
  out.push(L(k.knurl(CUT_X, LANE + 12, 3.6, DECK_H + 44, DECK_H + 48, 20, P), { tone: "lo" }));
  return out.join("");
}

function chunk(i) {
  const out = [];
  const plan = { x: CHUNK_AT(i), y: LANE - CHUNK.d / 2, w: CHUNK.w, d: CHUNK.d, r: 1.4 };
  const z = DECK_H;
  out.push(S(k.slabOf(plan, z, CHUNK.h, P, 3, 0.4), { tone: "hi" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 2), z + CHUNK.h, P, 3), { tone: "faint" }));
  // a little waveform: bars of different heights across the piece (printed content, so the bars may stop on the face)
  const bars = [];
  const heights = [3, 7, 11, 6, 12, 5, 9, 4];
  heights.forEach((h, index) => {
    const x = plan.x + 3.6 + index * 2.1;
    bars.push(k.lineOnTop([x, LANE - h * ((i % 3) * 0.1 + 0.9)], [x, LANE + h * ((i % 3) * 0.1 + 0.9)], z + CHUNK.h, P));
  });
  out.push(L(bars.join(""), { tone: "mid", free: true }));
  return out.join("");
}

function drum() {
  const out = [];
  const [cx, cy] = DRUM;
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: cx - 34, y: cy - 34, w: 68, d: 68, r: 34 }, 0, 4, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.cylinder(cx, cy, 36, 0, 5, P, 64, 0.5), { tone: "lo" }));
  out.push(S(k.cylinder(cx, cy, DRUM_R, 5, DRUM_H, P, 64, 0.5), { tone: "hi", crease: "lo" }));
  const top = 5 + DRUM_H;
  out.push(L([14, 30].map((z) => k.sideArc(cx, cy, DRUM_R, z, P, 40)).join(""), { tone: "faint" }));
  out.push(S(k.cylinder(cx, cy, 33.4, top, 5, P, 64, 0.6), { tone: "mid" }));
  out.push(L(k.knurl(cx, cy, 33.4, top, top + 5, 96, P, 0.3), { tone: "lo" }));
  const lid = top + 5;
  out.push(L(k.ring(cx, cy, 29, lid, P, 64), { tone: "lo" }));
  const ticks = k.radialTicks(cx, cy, 28, 60, 5, lid, [1.4, 3], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(S(k.cylinder(cx, cy, 9, lid, 5, P, 32, 0.4), { tone: "mid" }));
  out.push(L(k.knurl(cx, cy, 9, lid, lid + 5, 30, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([cx - 1, cy], [cx + 7, cy], lid + 5, P), { tone: "hi" }));
  return out.join("");
}

function chute() {
  const out = [];
  out.push(S(k.slabOf(SPOUT, 0, SPOUT_H, P, 2, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(SPOUT, 2.4), SPOUT_H, P, 2), { tone: "faint" }));
  out.push(S(k.slabOf(TRAY, 0, TRAY_H, P, 5, 0.7), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(TRAY, 3), TRAY_H, P, 4), { tone: "faint" }));
  out.push(D(k.corners(TRAY, 5).map(([x, y]) => at([x, y, TRAY_H])), { size: 0.45 }));
  // three summary cards, fanned, nearest last
  for (let i = 0; i < 3; i += 1) {
    const plan = { x: TRAY.x + 6 + i * 6, y: TRAY.y + 4 + i * 6.5, w: 56, d: 27, r: 1.8 };
    const z = TRAY_H + i * 4.6;
    out.push(S(k.slabOf(plan, z, 3.4, P, 3, 0.4), { tone: "hi", lit: true }));
    const rules = [7, 13, 19].map((offset, row) => k.lineOnTop([plan.x + 5, plan.y + offset], [plan.x + 5 + 44 - row * 9, plan.y + offset], z + 3.4, P));
    out.push(L(rules.join(""), { tone: "mid", free: true }));
  }
  return out.join("");
}

// a desk microphone at the front: where the audio comes from
function microphone() {
  const out = [];
  const [cx, cy] = [-34, 58];
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: cx - 15, y: cy - 15, w: 30, d: 30, r: 15 }, 0, 4, P)}" style="filter:blur(3px)"/>`);
  out.push(S(k.cylinder(cx, cy, 15, 0, 4, P, 40, 0.5), { tone: "lo" }));
  out.push(S(k.cylinder(cx, cy, 12, 4, 3, P, 40, 0.3), { tone: "mid" }));
  out.push(S(k.cylinder(cx, cy, 2.4, 7, 38, P, 20), { tone: "mid", crease: "none" }));
  out.push(L(k.sideArc(cx, cy, 2.4, 22, P, 12), { tone: "faint" }));
  out.push(S(k.cylinder(cx, cy, 4.6, 44, 3, P, 24, 0.3), { tone: "mid" }));
  out.push(S(k.cylinder(cx, cy, 8, 47, 18, P, 40, 0.6), { tone: "hi" }));
  out.push(L(k.knurl(cx, cy, 8, 49, 63, 36, P, 0.3), { tone: "lo" }));
  out.push(L([52, 58].map((z) => k.sideArc(cx, cy, 8, z, P, 24)).join(""), { tone: "faint" }));
  out.push(L(k.ring(cx, cy, 5.2, 65, P, 28), { tone: "lo" }));
  out.push(D([at([cx, cy, 65])], { size: 0.6, tone: "hi" }));
  return out.join("");
}

const body = [
  base(),
  deck(),
  table(),
  guillotine(),
  ...Array.from({ length: CHUNKS }, (_, i) => chunk(i)),
  drum(),
  microphone(),
  chute(),
];

const label =
  "A tape bench that stands for NotulaX. A reel feeds a ribbon of audio to a guillotine. The cut pieces, 29 seconds each, ride a belt into a drum, the speech model, and three summary cards come out of its chute.";

mkdirSync(OUT, { recursive: true });
for (const theme of ["dark", "light"]) {
  writeFileSync(join(OUT, `notulax-${theme}.svg`), finish(k.figureSvg({ width: WIDTH, height: HEIGHT, label, body, standalone: theme }), theme));
}
console.log("wrote notulax dark and light");
