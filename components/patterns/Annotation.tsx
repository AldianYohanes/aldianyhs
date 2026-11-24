import { rich } from "@/lib/i18n";
import { arrowPath } from "@/lib/sketch";

interface Props {
  /** Stable id: seeds the jitter. Never derive it from anything that changes per render. */
  id: string;
  children: string;
}

/** A margin note in handwriting with a sketched arrow (DESIGN 8). It says something the page does not. */
export default function Annotation({ id, children }: Props) {
  return (
    <aside className="note">
      <svg className="sk sk-arrow" viewBox="0 0 100 26" aria-hidden="true">
        <path pathLength={1} d={arrowPath(id)} />
      </svg>
      <p className="hand">{rich(children)}</p>
    </aside>
  );
}
