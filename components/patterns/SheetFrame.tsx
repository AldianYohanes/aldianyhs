import type { ReactNode } from "react";
import type { Dictionary } from "@/content";
import { sheetNumber, revised, type SheetKey } from "@/content/shared";
import type { Locale } from "@/lib/i18n";
import TitleBlock from "./TitleBlock";

interface Props {
  sheet: SheetKey;
  locale: Locale;
  t: Dictionary;
  /** The first sheet carries the page h1 inside its own content. */
  heading?: boolean;
  children: ReactNode;
}

/** A sheet of the drawing set: big number, heading, content, and a closing title block (DESIGN 4.2). */
export default function SheetFrame({ sheet, locale, t, heading = true, children }: Props) {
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
      <TitleBlock no={no} title={title} revised={revised} locale={locale} t={t.titleblock} />
    </section>
  );
}
