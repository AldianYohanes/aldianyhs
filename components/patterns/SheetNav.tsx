"use client";

// A thin bar across the top: name on the left, five links in the middle. On small screens the links fold into a menu.
// Scroll-spy marks the section in view with aria-current (DESIGN 11).

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { icons } from "./icons";

export interface SheetItem {
  /** Section ids this link covers (the project link covers three). */
  keys: string[];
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
    const sections = items.flatMap((i) => i.keys).map((k) => document.getElementById(k)).filter((e): e is HTMLElement => !!e);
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
        <li key={i.keys[0]}>
          <Link
            href={`/${locale}#${i.keys[0]}`}
            aria-current={current && i.keys.includes(current) ? "true" : undefined}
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
