"use client";

import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Layout } from "@/lib/diagram-layout";

export interface DiagramStrings {
  step: string;
  nothingPinned: string;
  pinned: string;
}

interface Props {
  id: string;
  caption: string;
  h: Layout;
  v: Layout;
  strings: DiagramStrings;
  /** Labels and details already rendered with lang markers, keyed by node id. */
  nodeText: Record<string, { label: ReactNode; detail?: ReactNode }>;
}

function neighbours(layout: Layout, id: string) {
  const near = new Set<string>([id]);
  for (const e of layout.edges) {
    if (e.from === id) near.add(e.to);
    if (e.to === id) near.add(e.from);
  }
  return near;
}

function Svg({
  id,
  cls,
  layout,
  active,
  pinned,
  set,
  caption,
  strings,
}: {
  id: string;
  cls: string;
  layout: Layout;
  active: string | null;
  pinned: string | null;
  set: { hover: (v: string | null) => void; pin: (v: string) => void };
  caption: string;
  strings: DiagramStrings;
}) {
  const near = active ? neighbours(layout, active) : null;
  const marker = `${id}-${cls}-arrow`;

  const move = (e: KeyboardEvent<SVGGElement>, nodeId: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      set.pin(nodeId);
      return;
    }
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const order = layout.nodes.map((n) => n.id);
    const i = order.indexOf(nodeId);
    // Left and right follow an edge when there is one; up and down walk the list.
    let target: string | undefined;
    if (e.key === "ArrowRight") target = layout.edges.find((x) => x.from === nodeId)?.to;
    if (e.key === "ArrowLeft") target = layout.edges.find((x) => x.to === nodeId)?.from;
    target ??= order[(i + dir + order.length) % order.length];
    e.currentTarget.ownerSVGElement?.querySelector<SVGGElement>(`[data-id="${target}"]`)?.focus();
  };

  return (
    <svg
      className={`dg ${cls}`}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      style={{ width: layout.width, maxWidth: "100%" }}
      role="group"
      aria-label={caption}
    >
      <defs>
        <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0L10 5L0 10z" />
        </marker>
      </defs>
      {layout.edges.map((e, i) => {
        const connected = !active || e.from === active || e.to === active;
        return (
          <g
            key={i}
            className={`edge${e.optional ? " opt" : ""}${connected ? "" : " dim"}${active && connected ? " on" : ""}`}
          >
            <path className="base" d={e.d} markerEnd={`url(#${marker})`} />
            <path className="flow" d={e.d} style={{ animationDelay: `${i * 0.35}s` }} />
            {e.label && (
              <text x={e.mid[0]} y={e.mid[1] - (e.step ? 16 : 8)} fontSize={19} textAnchor="middle">
                {e.label}
              </text>
            )}
            {e.step && (
              <g className="num">
                <circle cx={e.mid[0]} cy={e.mid[1]} r={10} />
                <text x={e.mid[0]} y={e.mid[1] + 5} fontSize={17} textAnchor="middle">
                  <tspan className="sr-only">{strings.step} </tspan>
                  {e.step}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {layout.nodes.map((n) => {
        const dim = near ? !near.has(n.id) : false;
        return (
          <g
            key={n.id}
            data-id={n.id}
            className={`node${n.primary ? " p" : ""}${dim ? " dim" : ""}${pinned === n.id ? " pinned" : ""}`}
            tabIndex={0}
            role="button"
            aria-pressed={pinned === n.id}
            aria-label={n.label}
            onMouseEnter={() => set.hover(n.id)}
            onMouseLeave={() => set.hover(null)}
            onFocus={() => set.hover(n.id)}
            onBlur={() => set.hover(null)}
            onClick={() => set.pin(n.id)}
            onKeyDown={(e) => move(e, n.id)}
          >
            <path d={n.d} />
            {n.d2 && <path className="s2" d={n.d2} />}
            <text x={n.x + n.w / 2} y={n.y + n.h / 2 + 8} fontSize={24} textAnchor="middle">
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function DiagramView({ id, caption, h, v, strings, nodeText }: Props) {
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const active = hover ?? pinned;
  const shown = active ? nodeText[active] : null;
  const set = { hover: setHover, pin: (nodeId: string) => setPinned((p) => (p === nodeId ? null : nodeId)) };

  // The layer cards beside the diagram light up the node they describe while they are in view.
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ diagram: string; node: string | null }>).detail;
      if (d.diagram !== id) return;
      setHover(d.node && nodeText[d.node] ? d.node : null);
    };
    addEventListener("diagram:focus", on);
    return () => removeEventListener("diagram:focus", on);
  }, [id, nodeText]);

  return (
    <>
      <Svg id={id} cls="dg-h" layout={h} active={active} pinned={pinned} set={set} caption={caption} strings={strings} />
      <Svg id={id} cls="dg-v" layout={v} active={active} pinned={pinned} set={set} caption={caption} strings={strings} />
      <div className="panel" aria-live="polite">
        {shown ? (
          <p>
            <strong>{shown.label}</strong>
            {pinned === active ? <span className="m"> ({strings.pinned})</span> : null}
            {shown.detail ? <> {shown.detail}</> : null}
          </p>
        ) : (
          <p className="m">{strings.nothingPinned}</p>
        )}
      </div>
    </>
  );
}
