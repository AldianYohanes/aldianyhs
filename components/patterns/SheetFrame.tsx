import type { ReactNode } from "react";
import type { Dictionary } from "@/content";
import { sheetNumber, type SheetKey } from "@/content/shared";
import type { Locale } from "@/lib/i18n";

interface Props {
  sheet: SheetKey;
  locale: Locale;
  t: Dictionary;
  /** The first sheet carries the page h1 inside its own content. */
  heading?: boolean;
  children: ReactNode;
}

/** A sheet of the drawing set: big number, heading, content, and a thin closing rule. */
export default function SheetFrame({ sheet, t, heading = true, children }: Props) {
  const no = sheetNumber(sheet);
  const title = t.sheets[sheet];
  return (
    <section id={sheet} className="sheet" aria-labelledby={heading ? `${sheet}-title` : undefined} aria-label={heading ? undefined : title}>
      <div className="sheet-head">
        <span className="bignum" aria-hidden="true">
          {no}
        </span>
        <div>
          <span className="sheet-no m">
            {t.titleblock.sheet} {no}
          </span>
          {heading && <h2 id={`${sheet}-title`}>{title}</h2>}
        </div>
      </div>
      {children}
      <div className="sheet-end" aria-hidden="true" />
    </section>
  );
}
