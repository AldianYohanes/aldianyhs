// HealthyOne as an object: a card cage. The shell app is the frame and the bus; every remote front end is a
// module that plugs into a slot. One module is seated and verified (the lit one); three slots hold blanking plates.
// Run: node art/healthyone.mjs   -> public/images/art/healthyone-{dark,light}.svg
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import { finish } from "./theme.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "public", "images", "art");

const WIDTH = 640;
const HEIGHT = 500;

const PLATE = { x: -178, y: -74, w: 356, d: 150, r: 9 };
const PLATE_H = 12;
const FOOT_H = 5;

const PITCH = 82;
const SLOTS = [-123, -41, 41, 123]; // x centres; the last slot holds the verified module
const SOCKET = { w: 24, d: 94, h: 8, y: -50 };
const MODULE = { w: 14, d: 78, h: 82, y: -40 };
const BLANK = { w: 7, d: 78, h: 40, y: -40 };

const BACK = { x: -166, y: -68, w: 332, d: 14, r: 2 };
const BACK_H = 34;
const POSTS = [-166, 154];
const POST_PLAN = { w: 12, d: 14, y: -68 };
const BAR = { x: -166, y: -68, w: 332, d: 14, r: 2 };
const BAR_Z = 104;
const BAR_H = 9;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), [-166, -68, BAR_Z + BAR_H], [166, -68, BAR_Z + BAR_H], [SLOTS[3] + 10, 36, MODULE.h + SOCKET.h + 10]],
  WIDTH,
  HEIGHT,
  { pad: 22, azimuth: 38 },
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
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 9, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 11);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.3, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // ruler strip along the front edge
  const strip = { x: -150, y: PLATE.y + PLATE.d - 18, w: 300, d: 8, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2.2, 3.8], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 4, 0.6]), at([strip.x + strip.w - 2, strip.y + 4, 0.6])], { size: 0.45 }));
  return out.join("");
}

// the backplane: a low wall with a row of connector pins on its front face
function backplane() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(BACK, 0, BACK_H, P)}" style="filter:blur(3px)"/>`);
  out.push(S(k.slabOf(BACK, 0, BACK_H, P, 3, 0.7), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BACK, 2.4), BACK_H, P, 3), { tone: "faint" }));
  const front = BACK.y + BACK.d;
  for (const cx of SLOTS) {
    // a socket header on the face: two rows of pins
    const pins = [];
    for (let row = 0; row < 2; row += 1) for (let col = 0; col < 6; col += 1) pins.push(at([cx - 7.5 + col * 3, front, 10 + row * 5]));
    out.push(D(pins, { size: 0.42, tone: "mid" }));
    out.push(L(k.segment([cx - 10, front, 7], [cx + 10, front, 7], P), { tone: "lo" }));
    out.push(L(k.segment([cx - 10, front, 18], [cx + 10, front, 18], P), { tone: "lo" }));
    out.push(L(k.segment([cx - 10, front, 7], [cx - 10, front, 18], P), { tone: "lo" }));
    out.push(L(k.segment([cx + 10, front, 7], [cx + 10, front, 18], P), { tone: "lo" }));
  }
  const bolts = [BACK.x + 7, BACK.x + BACK.w - 7].map((x) => at([x, front, BACK_H - 6]));
  out.push(D(bolts, { size: 0.5 }));
  return out.join("");
}

// the gantry that holds the runtime loader: two posts and a bar across the back
function gantry() {
  const out = [];
  for (const x of POSTS) {
    const plan = { x, y: POST_PLAN.y, w: POST_PLAN.w, d: POST_PLAN.d, r: 2 };
    out.push(S(k.slabOf(plan, BACK_H, BAR_Z - BACK_H, P, 3, 0.5), { tone: "mid" }));
    out.push(L([40, 70].map((z) => k.segment([x, plan.y + plan.d, z], [x + plan.w, plan.y + plan.d, z], P)).join(""), { tone: "faint" }));
  }
  // bar on top
  out.push(S(k.slabOf(BAR, BAR_Z, BAR_H, P, 3, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BAR, 2.6), BAR_Z + BAR_H, P, 3), { tone: "faint" }));
  const ticks = k.topTicks(BAR.x + 24, BAR.x + BAR.w - 24, 4, 5, BAR.y + 3.4, BAR_Z + BAR_H, [1.8, 3], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([BAR.x + 6, BAR.y + BAR.d / 2, BAR_Z + BAR_H]), at([BAR.x + BAR.w - 6, BAR.y + BAR.d / 2, BAR_Z + BAR_H])], { size: 0.5 }));
  // a knurled loader knob with a pointer
  const knob = [BAR.x + BAR.w - 22, BAR.y + BAR.d / 2];
  out.push(S(k.cylinder(knob[0], knob[1], 5.2, BAR_Z + BAR_H, 5, P, 28, 0.4), { tone: "mid" }));
  out.push(L(k.knurl(knob[0], knob[1], 5.2, BAR_Z + BAR_H, BAR_Z + BAR_H + 5, 30, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([knob[0] - 1, knob[1]], [knob[0] + 4.2, knob[1]], BAR_Z + BAR_H + 5, P), { tone: "hi" }));
  // a label plate on the bar
  const plate = { x: BAR.x + 30, y: BAR.y + 2.6, w: 70, d: 8.8, r: 1.2 };
  out.push(S(k.slabOf(plate, BAR_Z + BAR_H, 0.8, P, 3), { tone: "lo", crease: "none" }));
  [[6, 40], [6, 26]].forEach(([from, len], index) => out.push(L(k.lineOnTop([plate.x + from, plate.y + 3 + index * 3], [plate.x + from + len, plate.y + 3 + index * 3], BAR_Z + BAR_H + 0.8, P), { tone: "lo", free: true })));
  return out.join("");
}

function socket(cx) {
  const out = [];
  const plan = { x: cx - SOCKET.w / 2, y: SOCKET.y, w: SOCKET.w, d: SOCKET.d, r: 2.5 };
  out.push(S(k.slabOf(plan, 0, SOCKET.h, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 3), SOCKET.h, P, 3), { tone: "faint" }));
  // guide pegs at both ends
  for (const y of [plan.y + 5, plan.y + plan.d - 5]) {
    out.push(S(k.cylinder(cx, y, 2.6, SOCKET.h, 3, P, 16), { tone: "mid" }));
  }
  return out.join("");
}

function blank(cx) {
  const out = [];
  const z = SOCKET.h;
  const plan = { x: cx - BLANK.w / 2, y: BLANK.y, w: BLANK.w, d: BLANK.d, r: 1.2 };
  out.push(S(k.slabOf(plan, z, BLANK.h, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 1.6), z + BLANK.h, P, 3), { tone: "faint" }));
  out.push(D([[plan.y + 6], [plan.y + plan.d - 6]].map(([y]) => at([cx, y, z + BLANK.h])), { size: 0.45 }));
  // a pull tab at the front end
  out.push(S(k.slabOf({ x: cx - 2.4, y: plan.y + plan.d - 1, w: 4.8, d: 6, r: 1 }, z + BLANK.h - 12, 7, P, 2), { tone: "mid", crease: "none" }));
  return out.join("");
}

function liveModule(cx) {
  const out = [];
  const z = SOCKET.h;
  const plan = { x: cx - MODULE.w / 2, y: MODULE.y, w: MODULE.w, d: MODULE.d, r: 2 };
  out.push(S(k.slabOf(plan, z, MODULE.h, P, 4, 0.9), { tone: "hi", lit: true }));
  const top = z + MODULE.h;
  out.push(L(k.planOutline(k.insetPlan(plan, 2.2), top, P, 3), { tone: "faint" }));
  // a ladder of fins down the visible long face: seams that run edge to edge
  const faceY = plan.y + plan.d;
  for (const h of [12, 24, 36, 48, 60, 72]) {
    out.push(L(k.segment([plan.x, faceY, z + h], [plan.x + plan.w, faceY, z + h], P), { tone: "mid" }));
  }
  // a handle bar at the back end, an ejector knob at the front end
  out.push(S(k.slabOf({ x: cx - 3, y: plan.y + 2, w: 6, d: 10, r: 1.4 }, top, 6, P, 3, 0.4), { tone: "mid" }));
  out.push(D([at([cx, plan.y + 7, top + 6])], { size: 0.5 }));
  out.push(S(k.cylinder(cx, plan.y + plan.d - 9, 3.6, top, 4, P, 20, 0.3), { tone: "mid" }));
  out.push(L(k.knurl(cx, plan.y + plan.d - 9, 3.6, top, top + 4, 20, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([cx - 1.5, plan.y + plan.d - 9], [cx + 2.8, plan.y + plan.d - 9], top + 4, P), { tone: "hi" }));
  // a label plate on top with rules
  const label = { x: cx - 4.6, y: plan.y + 18, w: 9.2, d: 34, r: 1 };
  out.push(S(k.slabOf(label, top, 0.7, P, 2), { tone: "lo", crease: "none" }));
  [10, 18, 26].forEach((offset, index) => out.push(L(k.lineOnTop([cx - 2.4, label.y + offset], [cx + 2.4 - index * 0.9, label.y + offset], top + 0.7, P), { tone: "lo", free: true })));
  return out.join("");
}

const slots = byDepth(SLOTS.map((cx) => [cx, 0])).map(([cx]) => cx);
const body = [
  base(),
  backplane(),
  gantry(),
  ...slots.map((cx) => socket(cx) + (cx === SLOTS[3] ? liveModule(cx) : blank(cx))),
];

const label =
  "A card cage that stands for HealthyOne. A frame with a loader bar and a backplane holds four slots. One tall module is seated and lit, the verified remote front end. The other three slots hold blanking plates, the planned remotes.";

for (const theme of ["dark", "light"]) {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `healthyone-${theme}.svg`), finish(k.figureSvg({ width: WIDTH, height: HEIGHT, label, body, standalone: theme }), theme));
}
console.log("wrote healthyone dark and light");
