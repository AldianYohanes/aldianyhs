import type { Dictionary } from "@/content";
import type { Locale } from "@/lib/i18n";
import type { Github } from "@/lib/process-sources";

// Picked far apart on ramp.ascii (DESIGN 7.2) so neighbouring levels stay distinct.
const GLYPHS = [".", ":", "+", "#", "@"];
const PHONE_WEEKS = 26;

/** Seven rows (Sunday first), one column per week. A day sits by its weekday, so partial weeks line up. */
function grid(weeks: Github["weeks"]) {
  const rows = Array.from({ length: 7 }, () => Array<string>(weeks.length).fill(" "));
  weeks.forEach((week, x) => week.forEach((d) => (rows[new Date(d.date).getUTCDay()][x] = GLYPHS[d.level])));
  return rows.map((r) => r.join("")).join("\n");
}

export default function ContributionCalendar({ data, locale, t }: { data: Github; locale: Locale; t: Dictionary["process"]["calendar"] }) {
  const n = new Intl.NumberFormat(locale);
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  const busiest = data.weeks.flat().reduce((a, b) => (b.count > a.count ? b : a), { date: "", count: 0, level: 0 });

  return (
    <div className="contrib">
      <div className="contrib-row">
        <pre className="contrib-year" aria-hidden="true">
          {grid(data.weeks)}
        </pre>
        <pre className="contrib-half" aria-hidden="true">
          {grid(data.weeks.slice(-PHONE_WEEKS))}
        </pre>
        <div className="mono">
          <p>
            {t.total.replace("{count}", n.format(data.total))}
            {busiest.count > 0 && (
              <>
                <br />
                {t.busiest.replace("{date}", day.format(new Date(busiest.date))).replace("{count}", n.format(busiest.count))}
              </>
            )}
          </p>
          <p className="m">
            {t.less} <span aria-hidden="true">{GLYPHS.join(" ")}</span> {t.more}
          </p>
        </div>
      </div>
    </div>
  );
}
