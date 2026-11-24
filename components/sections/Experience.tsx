import Image from "next/image";
import type { Dictionary } from "@/content";
import { experienceLogos } from "@/content/shared";
import type { EducationText, ExperienceText } from "@/content/types";
import { rich, type Locale } from "@/lib/i18n";
import SheetFrame from "../patterns/SheetFrame";

interface Props {
  locale: Locale;
  t: Dictionary;
  experience: ExperienceText[];
  education: EducationText[];
}

export default function Experience({ locale, t, experience, education }: Props) {
  return (
    <SheetFrame sheet="experience" locale={locale} t={t}>
      {experience.map((e) => {
        const logo = experienceLogos[e.id];
        return (
          <div key={e.id}>
            <span className="rule rule-double" aria-hidden="true" />
            <article className="job">
              <div className="job-when">
                <p className="period">{e.period}</p>
                {logo && (
                  <span className="plate">
                    <Image src={logo.src} width={logo.w} height={logo.h} alt="" />
                  </span>
                )}
              </div>
              <div>
                <h3>{rich(e.role)}</h3>
                <p className="org">{rich(e.org)}</p>
                <details className="more">
                  <summary>{t.experience.more}</summary>
                  <ul className="bullets prose">
                    {e.points.map((p, i) => (
                      <li key={i}>{rich(p)}</li>
                    ))}
                  </ul>
                </details>
              </div>
            </article>
          </div>
        );
      })}
      <span className="rule rule-dash" aria-hidden="true" />
      <h3 className="education">{t.experience.education}</h3>
      {education.map((e) => (
        <article key={e.id} className="job">
          <div className="job-when">
            <p className="period">{e.period}</p>
          </div>
          <div>
            <p className="org">
              <strong>{rich(e.school)}</strong>, {rich(e.detail)}
            </p>
            <p className="m">{rich(e.note)}</p>
          </div>
        </article>
      ))}
    </SheetFrame>
  );
}
