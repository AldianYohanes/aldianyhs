import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ViewTransition, type CSSProperties } from "react";
import { getDictionary, getProject } from "@/content";
import { projectFacts } from "@/content/shared";
import { stageOf } from "@/content/stage";
import { hasLocale, locales, plain, rich } from "@/lib/i18n";
import ProjectArt from "@/components/art/ProjectArt";
import ButtonLink from "@/components/patterns/ButtonLink";
import DeviceFrame from "@/components/patterns/DeviceFrame";
import Diagram from "@/components/patterns/Diagram";
import TechChip from "@/components/patterns/TechChip";
import Scene from "@/components/scene/Scene";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return locales.flatMap((locale) => projectFacts.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) return {};
  const p = getProject(locale, slug);
  if (!p) return {};
  return {
    title: p.name,
    description: plain(p.tagline),
    alternates: {
      canonical: `/${locale}/projects/${slug}`,
      languages: { id: `/id/projects/${slug}`, en: `/en/projects/${slug}`, "x-default": `/en/projects/${slug}` },
    },
  };
}

const stateIcon = { active: "[~]", done: "[x]" } as const;

export default async function ProjectPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  const p = getProject(locale, slug);
  if (!p) notFound();
  const t = getDictionary(locale);

  return (
    <article className="detail">
      <p className="crumb">
        <ButtonLink id="back" href={`/${locale}#${p.sheet}`}>
          {t.project.back}
        </ButtonLink>
      </p>

      <header className="d-head">
        <p className="kicker">
          {t.sheets[p.sheet]} <span aria-hidden="true">·</span> <span aria-hidden="true">{stateIcon[p.state]}</span> {t.state[p.state]}
        </p>
        <h1>{p.name}</h1>
        <p className="d-tag">{rich(p.tagline)}</p>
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
        <ul className="stats d-stats">
          {p.stats.map((s) => (
            <li key={s.value}>
              <strong>{s.value}</strong>
              <span>{rich(s.label)}</span>
            </li>
          ))}
        </ul>
        <ul className="chips" aria-label={plain(t.project.stack)}>
          {p.stack.map((s) => (
            <TechChip key={s} name={s} />
          ))}
        </ul>
        <div className="d-links">
          {p.github ? (
            <ButtonLink id="repo-link" href={p.github} external externalHint={t.a11y.external}>
              {rich(t.project.repositoryOpen)}
            </ButtonLink>
          ) : (
            <p className="d-private">{t.project.repositoryPrivate}</p>
          )}
        </div>
      </header>

      <div className="d-visual stage" style={{ "--stage": stageOf(p.slug) } as CSSProperties}>
        <ViewTransition name={`art-${p.slug}`}>
          {p.shots.length > 0 ? (
            <div className="d-shots">
              {p.shots.map((s, i) => (
                <DeviceFrame key={s.src}>
                  <Image src={s.src} width={s.w} height={s.h} alt={p.shotAlts[i]} sizes="(min-width: 58rem) 50vw, 100vw" priority={i === 0} />
                </DeviceFrame>
              ))}
            </div>
          ) : (
            <div className="art-panel">
              <ProjectArt slug={p.slug} t={t.art} />
            </div>
          )}
        </ViewTransition>
      </div>

      <nav className="d-toc" aria-label={t.project.index}>
        <a href="#summary">{t.project.summary}</a>
        <a href="#layers">{t.scene.bom}</a>
        <a href="#flow">{t.project.flow}</a>
        <a href="#decisions">{t.project.caseStudy}</a>
        <a href="#skills">{t.project.skills}</a>
      </nav>

      <section className="d-sec" aria-labelledby="summary">
        <h2 id="summary">{t.project.summary}</h2>
        <p className="d-lede">{rich(p.summary)}</p>
        <ul className="hl-grid">
          {p.highlights.map((h, i) => (
            <li key={i}>{rich(h)}</li>
          ))}
        </ul>
        <dl className="d-meta">
          <div>
            <dt className="m">{t.project.role}</dt>
            <dd>{rich(p.role)}</dd>
          </div>
          <div>
            <dt className="m">{t.project.status}</dt>
            <dd>{rich(p.status)}</dd>
          </div>
        </dl>
      </section>

      <section className="d-sec" aria-labelledby="layers">
        <h2 id="layers">{t.scene.bom}</h2>
        <div className="build">
          <div className="build-diagram">
            <Diagram id={`${p.slug}-arch`} data={p.architecture} t={t.diagram} maxWide={1000} />
          </div>
          <Scene slug={p.slug} t={t} />
        </div>
      </section>

      <section className="d-sec" aria-labelledby="flow">
        <h2 id="flow">{t.project.flow}</h2>
        <Diagram id={`${p.slug}-flow`} data={p.flow} t={t.diagram} maxWide={1000} />
      </section>

      {p.brand.length > 0 && (
        <section className="d-sec" aria-labelledby="brand">
          <h2 id="brand">{t.project.brand}</h2>
          <div className="brand-row">
            {p.brand.map((s, i) => (
              <figure className="halftone" key={s.src}>
                <Image src={s.src} width={s.w} height={s.h} alt={p.brandAlts[i]} sizes="(min-width: 58rem) 320px, 50vw" />
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="d-sec" aria-labelledby="decisions">
        <h2 id="decisions">{t.project.caseStudy}</h2>
        <div className="story">
          {p.story.map((s, n) => (
            <details className="story-item" key={s.title} open={n === 0}>
              <summary>
                <h3>{rich(s.title)}</h3>
              </summary>
              <div>
                {s.paragraphs?.map((para, i) => (
                  <p key={i} className="d-text">
                    {rich(para)}
                  </p>
                ))}
                {s.points && (
                  <ul className="d-list">
                    {s.points.map((pt, i) => (
                      <li key={i}>{rich(pt)}</li>
                    ))}
                  </ul>
                )}
              </div>
            </details>
          ))}
          <details className="story-item">
            <summary>
              <h3>{t.project.lessons}</h3>
            </summary>
            <div>
              <ul className="d-list">
                {p.lessons.map((l, i) => (
                  <li key={i}>{rich(l)}</li>
                ))}
              </ul>
            </div>
          </details>
        </div>
      </section>

      <section className="d-sec" aria-labelledby="skills">
        <h2 id="skills">{t.project.skills}</h2>
        {/* Skills are technical terms and stay in English. */}
        <ul className="pills" lang="en">
          {p.skills.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}
