import type { Dictionary } from "@/content";
import { skillItems } from "@/content/shared";
import type { SkillGroupText } from "@/content/types";
import { rich, type Locale } from "@/lib/i18n";
import SheetFrame from "../patterns/SheetFrame";
import TechChip from "../patterns/TechChip";

const allSkills = Object.values(skillItems).flat();

export default function Skills({ locale, t, groups }: { locale: Locale; t: Dictionary; groups: SkillGroupText[] }) {
  return (
    <SheetFrame sheet="skills" locale={locale} t={t}>
      <div className="marquee" aria-hidden="true">
        <ul className="marquee-track">
          {[...allSkills, ...allSkills].map((s, i) => (
            <TechChip key={`${s}-${i}`} name={s} />
          ))}
        </ul>
      </div>
      <div className="skill-grid">
        {groups.map((g) => (
          <section key={g.id} className="skill-group">
            <h3>{rich(g.label)}</h3>
            <ul className="chips">
              {skillItems[g.id].map((s) => (
                <TechChip key={s} name={s} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </SheetFrame>
  );
}
