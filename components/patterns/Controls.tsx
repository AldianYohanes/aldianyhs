"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { localeCookie, otherLocale, type Locale } from "@/lib/i18n";
import { icons } from "./icons";
import { hoverPath } from "@/lib/sketch";

interface Props {
  locale: Locale;
  labels: { language: string; themeToLight: string; themeToDark: string };
}

type Theme = "light" | "dark";

const readTheme = (): Theme =>
  (document.documentElement.dataset.theme as Theme | undefined) ??
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

// Theme lives on <html data-theme> (set before paint by the layout script), so read it from there.
function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const mq = matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => {
    mo.disconnect();
    mq.removeEventListener("change", cb);
  };
}

const Hover = ({ id }: { id: string }) => (
  <svg className="hv" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength={1} d={hoverPath(id)} />
  </svg>
);

export default function Controls({ locale, labels }: Props) {
  const pathname = usePathname();
  const theme = useSyncExternalStore(subscribe, readTheme, (): Theme => "light");
  const other = otherLocale(locale);


  const toggle = () => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("th", next);
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
  };

  const href = pathname.replace(/^\/(id|en)(?=\/|$)/, `/${other}`) || `/${other}`;

  return (
    <div className="ctl">
      <Link
        className="lk"
        href={href}
        hrefLang={other}
        lang={other}
        aria-label={labels.language}
        onClick={() => {
          document.cookie = `${localeCookie}=${other}; path=/; max-age=31536000; samesite=lax`;
        }}
      >
        <span aria-hidden="true">{icons.language}</span>
        <Hover id="hv-lang" />
      </Link>
      <button
        type="button"
        className="lk"
        onClick={toggle}
        aria-label={theme === "dark" ? labels.themeToLight : labels.themeToDark}
      >
        <span aria-hidden="true">{theme === "dark" ? icons.themeDark : icons.themeLight}</span>
        <Hover id="hv-theme" />
      </button>
    </div>
  );
}
