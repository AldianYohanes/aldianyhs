import Link from "next/link";
import { ViewTransition } from "react";
import type { Dictionary, Project } from "@/content";
import type { SheetId } from "@/content/types";
import { plain, rich, type Locale } from "@/lib/i18n";
import Annotation from "../patterns/Annotation";
import ProjectArt from "../art/ProjectArt";
import SheetFrame from "../patterns/SheetFrame";
import TechChip from "../patterns/TechChip";

interface Props {
  sheet: SheetId;
  locale: Locale;
  t: Dictionary;
  projects: Project[];
  /** At most one note per sheet, and only where it says something the list does not. */
  note?: boolean;
}

const stateIcon = { active: "[~]", done: "[x]" } as const;

export default function ProjectSheet({ sheet, locale, t, projects, note }: Props) {
  const list = projects.filter((p) => p.sheet === sheet);
  return (
    <SheetFrame sheet={sheet} locale={locale} t={t}>
      <p className="lede prose">{rich(t.projects.intro[sheet])}</p>
      {list.length === 0 ? (
        <p className="empty">{t.projects.empty}</p>
      ) : (
        list.map((p) => (
          <div key={p.slug}>
            <span className="rule rule-double" aria-hidden="true" />
            <article className="proj">
              <Link className="proj-thumb" href={`/${locale}/projects/${p.slug}`} tabIndex={-1} aria-hidden="true">
                <ViewTransition name={`art-${p.slug}`}>
                  <ProjectArt slug={p.slug} t={t.art} />
                </ViewTransition>
              </Link>
              <div className="proj-main">
                <p className="state">
                  <span className="ico" aria-hidden="true">
                    {stateIcon[p.state]}
                  </span>{" "}
                  {t.state[p.state]}
                </p>
                <h3>
                  <Link href={`/${locale}/projects/${p.slug}`}>{p.name}</Link>
                </h3>
                <p className="prose">{rich(p.tagline)}</p>
                <ul className="chips" aria-label={plain(t.projects.stack)}>
                  {p.stack.map((s) => (
                    <TechChip key={s} name={s} />
                  ))}
                </ul>
              </div>
            </article>
          </div>
        ))
      )}
      {note && <Annotation id={`${sheet}-note`}>{t.projects.note}</Annotation>}
    </SheetFrame>
  );
}
