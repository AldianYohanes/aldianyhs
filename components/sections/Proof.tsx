import Image from "next/image";
import type { ExperienceText } from "@/content/types";
import { experienceLogos } from "@/content/shared";
import { rich } from "@/lib/i18n";

// Short names for the strip; roles and periods come from the experience data, so nothing is written twice.
const places: { id: string; name: string }[] = [
  { id: "pharos", name: "Pharos Group" },
  { id: "alleyway", name: "Alleyway Muse" },
  { id: "ibik", name: "Untar IBiK" },
];

/** Where the work happened: three places, each with its logo, role and dates. Sits right under the hero. */
export default function Proof({ experience, label }: { experience: ExperienceText[]; label: string }) {
  const rows = places.flatMap((p) => {
    const e = experience.find((x) => x.id === p.id);
    return e ? [{ ...p, role: e.role, period: e.period, logo: experienceLogos[p.id] }] : [];
  });
  return (
    <section className="proof" aria-label={label}>
      <ul>
        {rows.map((r) => (
          <li key={r.id}>
            {r.logo && (
              <span className="proof-logo">
                <Image src={r.logo.src} width={r.logo.w} height={r.logo.h} alt="" />
              </span>
            )}
            <div>
              <strong>{r.name}</strong>
              <span>{rich(r.role)}</span>
              <small>{r.period}</small>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
