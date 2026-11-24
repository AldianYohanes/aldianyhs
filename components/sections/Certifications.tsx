import type { Dictionary } from "@/content";
import { certifications } from "@/content/shared";
import type { Locale } from "@/lib/i18n";
import Annotation from "../patterns/Annotation";
import SheetFrame from "../patterns/SheetFrame";

export default function Certifications({ locale, t }: { locale: Locale; t: Dictionary }) {
  const month = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });
  return (
    <SheetFrame sheet="certifications" locale={locale} t={t}>
      <p className="prose">{t.certifications.intro}</p>
      {certifications.length === 0 ? (
        <p className="empty">{t.certifications.empty}</p>
      ) : (
        <dl className="rows">
          {certifications.map((c) => (
            <div key={`${c.date}-${c.title}`} style={{ display: "contents" }}>
              <dt className="m">
                <time dateTime={c.date}>{month.format(new Date(`${c.date}-01`))}</time>
              </dt>
              {/* Certificate titles are official English names. */}
              <dd lang="en">
                {c.title} <span className="m">{c.issuer}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <Annotation id="certifications-note">{t.certifications.note}</Annotation>
    </SheetFrame>
  );
}
