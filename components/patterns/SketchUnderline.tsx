import type { ReactNode } from "react";
import { underlinePath } from "@/lib/sketch";

/** Text with a hand-drawn underline that draws on once as it scrolls into view (DESIGN 8). */
export default function SketchUnderline({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span className="underlined">
      {children}
      <svg className="sk sk-under" viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d={underlinePath(id)} />
      </svg>
    </span>
  );
}
