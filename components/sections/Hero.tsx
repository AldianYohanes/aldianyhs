import Link from "next/link";
import type { Dictionary, Project } from "@/content";
import { person } from "@/content/shared";
import { stageOf } from "@/content/stage";
import { rich, type Locale } from "@/lib/i18n";
import Annotation from "../patterns/Annotation";
import DeskPlates from "../patterns/DeskPlates";
import SheetFrame from "../patterns/SheetFrame";
import SketchUnderline from "../patterns/SketchUnderline";

/** The first sheet: the name, one line about the work, and three real project plates lying on the desk. */
export default function Hero({ locale, t, desk }: { locale: Locale; t: Dictionary; desk: Project[] }) {
  return (
    <SheetFrame sheet="hero" locale={locale} t={t} heading={false}>
      <div className="hero">
        <h1>
          <SketchUnderline id="hero-name">{person.name}</SketchUnderline>
        </h1>
        <div className="hero-row">
          <div className="hero-text">
            <span className="role">{rich(t.hero.role)}</span>
            <p className="statement">{rich(t.hero.statement)}</p>
            <div className="link-row">
              <Link className="lk b" href="#business">
                {t.hero.ctaProjects}
              </Link>
              <Link className="lk b" href="#contact">
                {t.hero.ctaContact}
              </Link>
            </div>
          </div>
          <DeskPlates
            drag={t.interact.drag}
            items={desk.map((p) => ({
              slug: p.slug,
              name: p.name,
              href: `/${locale}/projects/${p.slug}`,
              src: p.shots[0].src,
              w: p.shots[0].w,
              h: p.shots[0].h,
              stage: stageOf(p.slug),
              tech: p.stack.join("|"),
            }))}
          />
        </div>
        <Annotation id="hero-note">{t.hero.note}</Annotation>
      </div>
    </SheetFrame>
  );
}
