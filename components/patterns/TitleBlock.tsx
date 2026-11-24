import type { Dictionary } from "@/content";
import type { Locale } from "@/lib/i18n";

interface Props {
  no: string;
  title: string;
  revised: string;
  locale: Locale;
  t: Dictionary["titleblock"];
}

/** Closes every sheet with its number, title, revision date and language (DESIGN 4.2). */
export default function TitleBlock({ no, title, revised, locale, t }: Props) {
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(revised));
  return (
    <footer className="titleblock m">
      <span className="rule rule-double" aria-hidden="true" />
      <dl>
        <div>
          <dt>{t.sheet}</dt>
          <dd>{no}</dd>
        </div>
        <div>
          <dt>{t.title}</dt>
          <dd>{title}</dd>
        </div>
        <div>
          <dt>{t.revised}</dt>
          <dd>
            <time dateTime={revised}>{date}</time>
          </dd>
        </div>
        <div>
          <dt>{t.locale}</dt>
          <dd>{t.localeName}</dd>
        </div>
      </dl>
    </footer>
  );
}
