import type { Dictionary } from "@/content";
import type { DiagramData } from "@/content/types";
import type { Locale } from "@/lib/i18n";
import type { ProcessStats, Source } from "@/lib/process-stats";
import ContributionCalendar from "../patterns/ContributionCalendar";
import Diagram from "../patterns/Diagram";
import SheetFrame from "../patterns/SheetFrame";

const SOURCES = ["github", "wakatime", "umami", "monkeytype"] as const;

/** How the site gets its own numbers: the flow first, then what came out of it. Each source falls back on its own. */
export default function Process({ locale, t, stats }: { locale: Locale; t: Dictionary; stats: ProcessStats }) {
  const p = t.process;
  const n = new Intl.NumberFormat(locale);
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Asia/Jakarta" });
  const { github, wakatime, umami, monkeytype } = stats;

  const nodes = p.diagram.nodes;
  const data: DiagramData = {
    caption: p.diagram.caption,
    nodes: [
      ...SOURCES.map((id, i) => ({ id, row: Math.floor(i / 2), ...nodes[id] })),
      { id: "fetcher", row: 2, primary: true, ...nodes.fetcher },
      { id: "cache", row: 3, primary: true, ...nodes.cache },
      { id: "page", row: 4, ...nodes.page },
    ],
    edges: [
      // A dashed line is a source that is not connected yet.
      ...SOURCES.map((id) => ({ from: id, to: "fetcher", optional: stats[id].state === "pending" })),
      { from: "fetcher", to: "cache" },
      { from: "cache", to: "page" },
    ],
  };

  function row<T>(source: Source<T>, pick: (value: T) => number, label: (value?: T) => string) {
    const ok = source.state === "ok" ? source : null;
    const text = label(ok?.value);
    return (
      <li key={text}>
        {ok ? (
          <strong>{n.format(Math.round(pick(ok.value)))}</strong>
        ) : (
          <strong className="stats-off">{source.state === "pending" ? p.pending : p.unavailable}</strong>
        )}
        <span>
          {text}
          {ok && (
            <span className="stats-at">
              {p.takenOn} <time dateTime={ok.fetchedAt}>{day.format(new Date(ok.fetchedAt))}</time>
            </span>
          )}
        </span>
      </li>
    );
  }

  return (
    <SheetFrame sheet="process" locale={locale} t={t}>
      <Diagram id="process-flow" data={data} t={{ ...t.diagram, optional: p.notConnected, legendDashed: p.legendDashed }} maxWide={1000} />
      <ul className="stats stats-dated">
        {row(github, (v) => v.total, () => p.github)}
        {row(wakatime, (v) => v.hours, () => p.wakatime)}
        {row(umami, (v) => v.pageviews, () => p.pageviews)}
        {row(umami, (v) => v.visitors, () => p.visitors)}
        {row(monkeytype, (v) => v.wpm, (v) =>
          v ? p.speedDetail.replace("{seconds}", n.format(v.seconds)).replace("{accuracy}", n.format(Math.round(v.accuracy))) : p.speed,
        )}
      </ul>
      {github.state === "ok" && <ContributionCalendar data={github.value} locale={locale} t={p.calendar} />}
      {wakatime.state === "ok" && wakatime.value.languages.length > 0 && (
        <>
          <h3>{p.languages}</h3>
          <ul className="bullets process-languages">
            {wakatime.value.languages.map((l) => (
              <li key={l.name}>
                <span lang="en">{l.name}</span> {n.format(Math.round(l.percent))}%
              </li>
            ))}
          </ul>
        </>
      )}
    </SheetFrame>
  );
}
