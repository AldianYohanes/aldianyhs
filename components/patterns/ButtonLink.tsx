import Link from "next/link";
import type { ReactNode } from "react";
import { hoverPath } from "@/lib/sketch";

interface Props {
  href: string;
  /** Seeds the hover stroke. */
  id: string;
  children: ReactNode;
  external?: boolean;
  /** Visually hidden hint for external links, from the dictionary. */
  externalHint?: string;
  lang?: string;
}

/** A bracketed link: [ label ]. Brackets slide out and a sketched stroke draws on hover and focus. */
export default function ButtonLink({ href, id, children, external, externalHint, lang }: Props) {
  const inner = (
    <>
      {children}
      {external && externalHint ? <span className="sr-only"> {externalHint}</span> : null}
      <svg className="hv" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d={hoverPath(id)} />
      </svg>
    </>
  );
  return external ? (
    <a className="lk b" href={href} target="_blank" rel="noopener noreferrer" lang={lang}>
      {inner}
    </a>
  ) : (
    <Link className="lk b" href={href} lang={lang}>
      {inner}
    </Link>
  );
}
