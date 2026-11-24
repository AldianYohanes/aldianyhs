import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import type { Dictionary, Project } from "@/content";
import { stageOf } from "@/content/stage";
import type { SheetId } from "@/content/types";
import { plain, rich, type Locale } from "@/lib/i18n";
import ProjectArt from "../art/ProjectArt";
import DeviceFrame from "../patterns/DeviceFrame";
import DiagramThumb from "../patterns/DiagramThumb";
import TechChip from "../patterns/TechChip";

interface Props {
  sheet: SheetId;
  locale: Locale;
  t: Dictionary;
  projects: Project[];
  /** The first group also carries the section label for the whole project list. */
  first?: boolean;
}

const stateIcon = { active: "[~]", done: "[x]" } as const;

/** One big card per project: facts and links on one side, the real app (or its drawing) on the other, the architecture below. */
export default function ProjectSheet({ sheet, locale, t, projects }: Props) {
  const list = projects.filter((p) => p.sheet === sheet);
  if (list.length === 0) return null;
  return (
    <section id={sheet} className="projects" aria-labelledby={`${sheet}-title`}>
      <header className="projects-head">
        <h2 id={`${sheet}-title`}>{t.sheets[sheet]}</h2>
      </header>
      {list.map((p, i) => {
        const shot = p.shots[0];
        return (
          <article key={p.slug} className={`pcard ${i % 2 ? "flip" : ""}`}>
            <div className="pcard-main">
              <p className="state">
                <span className="ico" aria-hidden="true">
                  {stateIcon[p.state]}
                </span>{" "}
                {t.state[p.state]}
              </p>
              <h3>
                <Link href={`/${locale}/projects/${p.slug}`}>{p.name}</Link>
              </h3>
              <p className="pcard-tag">{rich(p.tagline)}</p>
              <dl className="pb">
                <div>
                  <dt>{t.project.problem}</dt>
                  <dd>{rich(p.problem)}</dd>
                </div>
                <div>
                  <dt>{t.project.built}</dt>
                  <dd>{rich(p.built)}</dd>
                </div>
              </dl>
              <ul className="stats">
                {p.stats.map((s) => (
                  <li key={s.value}>
                    <strong>{s.value}</strong>
                    <span>{rich(s.label)}</span>
                  </li>
                ))}
              </ul>
              <ul className="chips" aria-label={plain(t.projects.stack)}>
                {p.stack.map((s) => (
                  <TechChip key={s} name={s} />
                ))}
              </ul>
              <Link className="btn solid" href={`/${locale}/projects/${p.slug}`}>
                {t.projects.open}
              </Link>
            </div>
            <div className="pcard-visual">
              <ViewTransition name={`art-${p.slug}`}>
                <div className="stage" style={{ "--stage": stageOf(p.slug) } as CSSProperties}>
                  {shot ? (
                    <DeviceFrame>
                      <Image src={shot.src} width={shot.w} height={shot.h} alt={p.shotAlts[0]} sizes="(min-width: 58rem) 55vw, 100vw" />
                    </DeviceFrame>
                  ) : (
                    <div className="art-panel">
                      <ProjectArt slug={p.slug} t={t.art} />
                    </div>
                  )}
                </div>
              </ViewTransition>
            </div>
            <figure className="pcard-diagram" aria-hidden="true">
              <DiagramThumb id={`card-${p.slug}`} data={p.architecture} />
            </figure>
          </article>
        );
      })}
    </section>
  );
}
