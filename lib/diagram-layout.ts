// Diagram layout. Runs on the server only (ELK.js never reaches the client bundle, DESIGN 9.1).
// Output is plain data: box and edge paths are already jittered with the seeded PRNG.

import ELK from "elkjs/lib/elk.bundled.js";
import type { ElkExtendedEdge, ElkNode } from "elkjs/lib/elk-api";
import type { DiagramData } from "@/content/types";
import { jit } from "@/lib/sketch";

export type Direction = "RIGHT" | "DOWN";

export interface LaidNode {
  id: string;
  label: string;
  detail?: string;
  primary: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  d: string;
  d2?: string;
}

export interface LaidEdge {
  from: string;
  to: string;
  step?: number;
  label?: string;
  optional: boolean;
  d: string;
  mid: [number, number];
}

export interface Layout {
  width: number;
  height: number;
  nodes: LaidNode[];
  edges: LaidEdge[];
}

const NODE_H = 60;
const PAD = 12;
const elk = new ELK();

const nodeWidth = (label: string) => Math.max(116, Math.ceil(label.length * 11.5) + 36);
const num = (n: number) => +n.toFixed(1);

type Pt = { x: number; y: number };

/** Polyline with softly rounded corners. */
function roundedPath(points: Pt[], r = 14) {
  if (points.length === 2) {
    const [a, b] = points;
    const dx = (b.x - a.x) * 0.5;
    const dy = (b.y - a.y) * 0.5;
    if (Math.abs(b.y - a.y) < 1 || Math.abs(b.x - a.x) < 1) return `M${num(a.x)} ${num(a.y)} L${num(b.x)} ${num(b.y)}`;
    // A gentle S curve reads as hand drawn and stays easy to follow.
    return Math.abs(b.x - a.x) >= Math.abs(b.y - a.y)
      ? `M${num(a.x)} ${num(a.y)} C${num(a.x + dx)} ${num(a.y)} ${num(b.x - dx)} ${num(b.y)} ${num(b.x)} ${num(b.y)}`
      : `M${num(a.x)} ${num(a.y)} C${num(a.x)} ${num(a.y + dy)} ${num(b.x)} ${num(b.y - dy)} ${num(b.x)} ${num(b.y)}`;
  }
  let d = `M${num(points[0].x)} ${num(points[0].y)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const a = points[i - 1];
    const b = points[i + 1];
    const la = Math.hypot(p.x - a.x, p.y - a.y) || 1;
    const lb = Math.hypot(b.x - p.x, b.y - p.y) || 1;
    const ra = Math.min(r, la / 2);
    const rb = Math.min(r, lb / 2);
    d += ` L${num(p.x - ((p.x - a.x) / la) * ra)} ${num(p.y - ((p.y - a.y) / la) * ra)}`;
    d += ` Q${num(p.x)} ${num(p.y)} ${num(p.x + ((b.x - p.x) / lb) * rb)} ${num(p.y + ((b.y - p.y) / lb) * rb)}`;
  }
  const last = points[points.length - 1];
  return `${d} L${num(last.x)} ${num(last.y)}`;
}

function midpoint(points: Pt[]): [number, number] {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  let half = lengths.reduce((s, l) => s + l, 0) / 2;
  for (let i = 0; i < lengths.length; i++) {
    if (half <= lengths[i]) {
      const t = lengths[i] ? half / lengths[i] : 0;
      return [num(points[i].x + (points[i + 1].x - points[i].x) * t), num(points[i].y + (points[i + 1].y - points[i].y) * t)];
    }
    half -= lengths[i];
  }
  return [num(points[0].x), num(points[0].y)];
}

const box = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} L${x} ${y - 1}`;

export async function layoutDiagram(id: string, data: DiagramData, direction: Direction): Promise<Layout> {
  const sizes = new Map(data.nodes.map((n) => [n.id, { w: nodeWidth(n.label), h: NODE_H }]));
  const rows = direction === "DOWN" && data.nodes.some((n) => n.row !== undefined);
  const graph: ElkNode = await elk.layout({
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": direction,
      "elk.edgeRouting": "POLYLINE",
      "elk.spacing.nodeNode": direction === "RIGHT" ? "40" : "44",
      "elk.layered.spacing.nodeNodeBetweenLayers": direction === "RIGHT" ? "84" : "72",
      "elk.layered.spacing.edgeNodeBetweenLayers": "24",
      "elk.padding": `[top=${PAD},left=${PAD},bottom=${PAD},right=${PAD}]`,
      ...(rows && { "elk.partitioning.activate": "true" }),
    },
    children: data.nodes.map((n) => ({
      id: n.id,
      width: sizes.get(n.id)!.w,
      height: NODE_H,
      ...(rows && { layoutOptions: { "elk.partitioning.partition": String(n.row ?? 0) } }),
    })),
    edges: data.edges.map((e, i) => ({ id: `e${i}`, sources: [e.from], targets: [e.to] })),
  });

  const nodes: LaidNode[] = data.nodes.map((n) => {
    const c = graph.children!.find((k) => k.id === n.id)!;
    const x = Math.round(c.x ?? 0);
    const y = Math.round(c.y ?? 0);
    const { w, h } = sizes.get(n.id)!;
    return {
      id: n.id,
      label: n.label,
      detail: n.detail,
      primary: !!n.primary,
      x,
      y,
      w,
      h,
      d: jit(box(x, y, w, h), `${id}-${direction}-box-${n.id}-a`, 3),
      d2: n.primary ? jit(box(x, y, w, h), `${id}-${direction}-box-${n.id}-b`, 4) : undefined,
    };
  });

  const edges: LaidEdge[] = data.edges.map((e, i) => {
    const section = (graph.edges![i] as ElkExtendedEdge).sections![0];
    const points: Pt[] = [section.startPoint, ...(section.bendPoints ?? []), section.endPoint];
    return {
      from: e.from,
      to: e.to,
      step: e.step,
      label: e.label,
      optional: !!e.optional,
      d: jit(roundedPath(points), `${id}-${direction}-edge-${i}`, 3),
      mid: midpoint(points),
    };
  });

  return { width: Math.ceil(graph.width ?? 0), height: Math.ceil(graph.height ?? 0), nodes, edges };
}
