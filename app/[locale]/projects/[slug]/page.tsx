import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getDictionary, getProject } from "@/content";
import { projectFacts, revised, sheetNumber } from "@/content/shared";
import { hasLocale, locales, plain, rich } from "@/lib/i18n";
import ButtonLink from "@/components/patterns/ButtonLink";
import Scene from "@/components/scene/Scene";
import Diagram from "@/components/patterns/Diagram";
import TitleBlock from "@/components/patterns/TitleBlock";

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

export default async function ProjectPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  const p = getProject(locale, slug);
  if (!p) notFound();
  const t = getDictionary(locale);

  return (
    <article className="sheet">
      <p className="crumb">
        <ButtonLink id="back" href={`/${locale}#${p.sheet}`}>
          {t.project.back}
        </ButtonLink>
      </p>
      <span className="sheet-no m">{t.sheets[p.sheet]}</span>
      <h1>{p.name}</h1>
      <p className="statement-sm prose">{rich(p.tagline)}</p>

      <Scene slug={p.slug} t={t} />

      <dl className="rows">
        <dt className="m">{t.project.role}</dt>
        <dd>{rich(p.role)}</dd>
        <dt className="m">{t.project.status}</dt>
        <dd>{rich(p.status)}</dd>
        <dt className="m">{rich(t.project.stack)}</dt>
        <dd className="mono">{p.stack.join(", ")}</dd>
      </dl>

      <section aria-labelledby="shots">
        <h2 id="shots">{t.project.screenshot}</h2>
        {p.shots.length === 0 ? (
          <p className="empty">{t.project.screenshotEmpty}</p>
        ) : (
          p.shots.map((s, i) => (
            <figure className="shot" key={s.src}>
              <Image src={s.src} width={s.w} height={s.h} alt={p.shotAlts[i]} sizes="(min-width: 58rem) 640px, 100vw" />
            </figure>
          ))
        )}
      </section>

      {p.brand.length > 0 && (
        <section aria-labelledby="brand">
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

      <section aria-labelledby="summary">
        <h2 id="summary">{t.project.summary}</h2>
        <p className="prose">{rich(p.summary)}</p>
        <ul className="bullets prose">
          {p.highlights.map((h, i) => (
            <li key={i}>{rich(h)}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="flow">
        <h2 id="flow">{t.project.flow}</h2>
        <Diagram id={`${p.slug}-flow`} data={p.flow} t={t.diagram} />
      </section>

      <section aria-labelledby="architecture">
        <h2 id="architecture">{t.project.architecture}</h2>
        <Diagram id={`${p.slug}-arch`} data={p.architecture} t={t.diagram} />
      </section>

      <section aria-labelledby="skills">
        <h2 id="skills">{t.project.skills}</h2>
        {/* Skills are technical terms and stay in English. */}
        <ul className="bullets" lang="en">
          {p.skills.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="repo">
        <h2 id="repo">{t.project.repository}</h2>
        {p.github ? (
          <p>
            <ButtonLink id="repo-link" href={p.github} external externalHint={t.a11y.external}>
              {rich(t.project.repositoryOpen)}
            </ButtonLink>
          </p>
        ) : (
          <p className="prose">{t.project.repositoryPrivate}</p>
        )}
      </section>

      <section aria-labelledby="decisions">
        <h2 id="decisions">{t.project.caseStudy}</h2>
        {p.story.map((s) => (
          <div key={s.title}>
            <h3>{rich(s.title)}</h3>
            {s.paragraphs?.map((para, i) => (
              <p key={i} className="prose">
                {rich(para)}
              </p>
            ))}
            {s.points && (
              <ul className="bullets prose">
                {s.points.map((pt, i) => (
                  <li key={i}>{rich(pt)}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
        <h3>{t.project.lessons}</h3>
        <ul className="bullets prose">
          {p.lessons.map((l, i) => (
            <li key={i}>{rich(l)}</li>
          ))}
        </ul>
      </section>

      <TitleBlock no={sheetNumber(p.sheet)} title={p.name} revised={revised} locale={locale} t={t.titleblock} />
    </article>
  );
}
