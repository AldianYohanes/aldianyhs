import type { DiagramData } from "@/content/types";
import type { Dictionary } from "@/content";
import { layoutDiagram } from "@/lib/diagram-layout";
import { rich } from "@/lib/i18n";
import DiagramView from "./DiagramView";

const MAX_WIDE = 860;

interface Props {
  /** Stable id: seeds the sketch jitter, so it must not change between renders. */
  id: string;
  data: DiagramData;
  t: Dictionary["diagram"];
  /** Widest horizontal layout allowed before it falls back to the vertical one. */
  maxWide?: number;
}

export default async function Diagram({ id, data, t, maxWide = MAX_WIDE }: Props) {
  const [right, v] = await Promise.all([layoutDiagram(id, data, "RIGHT"), layoutDiagram(id, data, "DOWN")]);
  // Wide layouts shrink their text in a narrow column, so they fall back to the vertical one.
  const h = right.width <= maxWide ? right : v;
  const label = (nodeId: string) => data.nodes.find((n) => n.id === nodeId)?.label ?? nodeId;
  const nodeText = Object.fromEntries(
    data.nodes.map((n) => [n.id, { label: n.label, detail: n.detail ? rich(n.detail) : undefined }]),
  );
  const ordered = [...data.edges].sort((a, b) => (a.step ?? 99) - (b.step ?? 99));

  return (
    <figure className="dgw">
      <DiagramView
        id={id}
        caption={data.caption.replace(/<\/?en>/g, "")}
        h={h}
        v={v}
        strings={{ step: t.step, nothingPinned: t.nothingPinned, pinned: t.pinned }}
        nodeText={nodeText}
      />
      <figcaption className="m">
        {t.hint} {t.legendSolid}. {t.legendDashed}.
      </figcaption>
      <details>
        <summary>{t.readAsText}</summary>
        <ol className="alt-list">
          {ordered.map((e, i) => (
            <li key={i}>
              {e.step ? `${t.step} ${e.step}: ` : ""}
              {label(e.from)} {t.to} {label(e.to)}
              {e.optional ? ` (${t.optional})` : ""}
              {e.label ? `, ${e.label}` : ""}
            </li>
          ))}
        </ol>
        <ul className="bullets">
          {data.nodes
            .filter((n) => n.detail)
            .map((n) => (
              <li key={n.id}>
                <strong>{n.label}.</strong> {rich(n.detail!)}
              </li>
            ))}
        </ul>
      </details>
    </figure>
  );
}
