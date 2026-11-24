"use client";

// One sheet list, shown as a rail on wide screens and as a menu on small ones.
// Scroll-spy marks the sheet in view with aria-current (DESIGN 11).

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { icons } from "./icons";

export interface SheetItem {
  key: string;
  no: string;
  label: string;
}

interface Props {
  locale: string;
  items: SheetItem[];
  labels: { nav: string; menu: string; menuLabel: string; home: string };
}

export default function SheetNav({ locale, items, labels }: Props) {
  const [current, setCurrent] = useState<string | null>(null);
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.key)).filter((e): e is HTMLElement => !!e);
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  const list = (
    <ol>
      {items.map((i) => (
        <li key={i.key}>
          <Link
            href={`/${locale}#${i.key}`}
            aria-current={current === i.key ? "true" : undefined}
            onClick={() => {
              if (menu.current) menu.current.open = false;
            }}
          >
            <span className="m">{i.no}</span>
            <span>{i.label}</span>
          </Link>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav className="rail" aria-label={labels.nav}>
        <span className="ruler" aria-hidden="true" />
        <Link href={`/${locale}`} className="name">
          {labels.home}
        </Link>
        {list}
      </nav>
      <nav className="menu" aria-label={labels.nav}>
        <details ref={menu}>
          <summary className="lk" aria-label={labels.menuLabel}>
            <span aria-hidden="true">{icons.menu}</span>
            <span className="sr-only">{labels.menu}</span>
          </summary>
          <div className="menu-list">{list}</div>
        </details>
      </nav>
    </>
  );
}
