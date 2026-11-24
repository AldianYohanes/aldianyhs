"use client";

// not-found.tsx receives no route params, so the locale is read from the address.
// It is a client component on purpose: reading request headers here would make every page dynamic.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { notFound as en } from "@/messages/en.json";
import { notFound as id } from "@/messages/id.json";

// A small structural drawing: a sheet with a missing corner. The numbers are the only text in it.
const FIGURE = `╔════════════════╗
║                ║
║      404       ║
║                ┆
║                ┆
╚══════┄┄┄┄┄┄┄┄┄┄┈`;

export default function NotFound() {
  const locale = usePathname().startsWith("/id") ? "id" : "en";
  const t = locale === "id" ? id : en;
  return (
    <section className="sheet">
      <h1>{t.title}</h1>
      <pre className="lost" role="img" aria-label={t.figure}>
        {FIGURE}
      </pre>
      <p className="prose">{t.text}</p>
      <p>
        <Link className="lk b" href={`/${locale}`}>
          {t.home}
        </Link>
      </p>
    </section>
  );
}
