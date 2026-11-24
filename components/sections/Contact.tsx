import { existsSync } from "node:fs";
import { join } from "node:path";
import { Envelope, FilePdf, GithubLogo, InstagramLogo, LinkedinLogo } from "@phosphor-icons/react/ssr";
import type { Dictionary } from "@/content";
import { person } from "@/content/shared";
import { rich, type Locale } from "@/lib/i18n";
import SheetFrame from "../patterns/SheetFrame";

export default function Contact({ locale, t }: { locale: Locale; t: Dictionary }) {
  // The CV link appears only when the file exists in /public.
  const hasCv = existsSync(join(process.cwd(), "public", person.cv));
  const hint = t.a11y.external;
  const rows = [
    { Icon: Envelope, label: t.contact.email, value: person.email, href: `mailto:${person.email}`, external: false },
    { Icon: GithubLogo, label: t.contact.github, value: "github.com/AldianYohanes", href: person.github, external: true },
    { Icon: LinkedinLogo, label: t.contact.linkedin, value: "linkedin.com/in/aldianyohanes", href: person.linkedin, external: true },
    { Icon: InstagramLogo, label: t.contact.instagram, value: "instagram.com/aldianyhs", href: person.instagram, external: true },
    ...(hasCv ? [{ Icon: FilePdf, label: t.contact.cv, value: "PDF", href: person.cv, external: true }] : []),
  ];
  return (
    <SheetFrame sheet="contact" locale={locale} t={t}>
      <p className="contact-intro">{rich(t.contact.intro)}</p>
      <ul className="contact-list">
        {rows.map((r) => (
          <li key={r.value}>
            <a href={r.href} {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <span className="ico" aria-hidden="true">
                <r.Icon size="1.4em" weight="duotone" />
              </span>
              <span className="contact-label">{rich(r.label)}</span>
              <span className="m">{r.value}</span>
              {r.external && <span className="sr-only"> {hint}</span>}
            </a>
          </li>
        ))}
      </ul>
    </SheetFrame>
  );
}
