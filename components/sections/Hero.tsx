import Link from "next/link";
import type { Dictionary, Project } from "@/content";
import { person } from "@/content/shared";
import { rich, type Locale } from "@/lib/i18n";
import Annotation from "../patterns/Annotation";
import DiagramThumb from "../patterns/DiagramThumb";
import SheetFrame from "../patterns/SheetFrame";
import SketchUnderline from "../patterns/SketchUnderline";

export default function Hero({ locale, t, feature }: { locale: Locale; t: Dictionary; feature: Project }) {
  return (
    <SheetFrame sheet="hero" locale={locale} t={t} heading={false}>
      <div className="hero">
        <h1>
          <SketchUnderline id="hero-name">{person.name}</SketchUnderline>
        </h1>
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
        <p className="scroll-cue" aria-hidden="true">
          [v]
        </p>
        <Link className="hero-figure" href={`/${locale}/projects/${feature.slug}`} aria-label={t.hero.figure}>
          <DiagramThumb id="hero" data={feature.architecture} labels />
        </Link>
        <Annotation id="hero-note">{t.hero.note}</Annotation>
      </div>
    </SheetFrame>
  );
}
