import type { DiagramData } from "@/content/types";
import { layoutDiagram } from "@/lib/diagram-layout";

interface Props {
  id: string;
  data: DiagramData;
  /** Draw node names. Off for small thumbnails. */
  labels?: boolean;
}

/** A still copy of a diagram, used as a project image. Decorative: the text next to it says the same. */
export default async function DiagramThumb({ id, data, labels = false }: Props) {
  const wide = await layoutDiagram(`${id}-thumb`, data, "RIGHT");
  // A layout wider than the column would shrink its labels, so labelled thumbnails fall back to the vertical one.
  const l = labels && wide.width > 860 ? await layoutDiagram(`${id}-thumb`, data, "DOWN") : wide;
  return (
    <svg className="dg thumb" viewBox={`0 0 ${l.width} ${l.height}`} style={labels ? { width: l.width, maxWidth: "100%" } : undefined} aria-hidden="true" focusable="false">
      {l.edges.map((e, i) => (
        <g key={i} className={`edge${e.optional ? " opt" : ""}`}>
          <path className="base" d={e.d} pathLength={1} />
        </g>
      ))}
      {l.nodes.map((n) => (
        <g key={n.id} className={`node${n.primary ? " p" : ""}`}>
          <path d={n.d} />
          {n.d2 && <path className="s2" d={n.d2} />}
          {labels && (
            <text x={n.x + n.w / 2} y={n.y + n.h / 2 + 8} fontSize={24} textAnchor="middle">
              {n.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
