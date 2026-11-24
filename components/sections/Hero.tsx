import Link from "next/link";
import type { Dictionary } from "@/content";
import { person } from "@/content/shared";
import { rich, type Locale } from "@/lib/i18n";
import HeroParticles from "../patterns/HeroParticles";

export default function Hero({ locale, t }: { locale: Locale; t: Dictionary }) {
  const [first, ...rest] = person.name.split(" ");
  return (
    <section id="hero" className="hero" aria-label={t.sheets.hero}>
      <span className="role">{rich(t.hero.role)}</span>
      <h1>
        <span data-line>{first.toUpperCase()}</span>
        <span data-line>{rest.join(" ").toUpperCase()}</span>
      </h1>
      <HeroParticles />
      <p className="statement">{rich(t.hero.statement)}</p>
      <div className="link-row">
        <Link className="btn solid" href="#business">
          {t.hero.ctaProjects}
        </Link>
        <Link className="btn" href="#contact">
          {t.hero.ctaContact}
        </Link>
      </div>
      <Link className="scroll-cue" href="#business" aria-hidden="true" tabIndex={-1}>
        <span>{locale === "id" ? "gulir" : "scroll"}</span>
      </Link>
    </section>
  );
}
