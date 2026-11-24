import type { Dictionary } from "@/content";
import { certifications } from "@/content/shared";
import type { Locale } from "@/lib/i18n";
import Annotation from "../patterns/Annotation";
import SheetFrame from "../patterns/SheetFrame";

export default function Certifications({ locale, t }: { locale: Locale; t: Dictionary }) {
  const month = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });
  return (
    <SheetFrame sheet="certifications" locale={locale} t={t}>
      {certifications.length === 0 ? (
        <p className="empty">{t.certifications.empty}</p>
      ) : (
        <ul className="cert-grid">
          {certifications.map((c) => (
            <li key={`${c.date}-${c.title}`} className="cert">
              <time className="m" dateTime={c.date}>
                {month.format(new Date(`${c.date}-01`))}
              </time>
              {/* Certificate titles are official English names. */}
              <strong lang="en">{c.title}</strong>
              <span className="m">{c.issuer}</span>
            </li>
          ))}
        </ul>
      )}
      <Annotation id="certifications-note">{t.certifications.note}</Annotation>
    </SheetFrame>
  );
}
