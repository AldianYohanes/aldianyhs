import type { Metadata, Viewport } from "next";
import { Caveat, Newsreader } from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";
import { notFound } from "next/navigation";
import "../../shared/styles/globals.css";
import { getDictionary, getProjects } from "@/content";
import { person, sheetNumber, sheetOrder } from "@/content/shared";
import { hasLocale, locales, otherLocale, plain } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import AsciiFieldLoader from "@/components/patterns/AsciiFieldLoader";
import CommandPalette, { type PaletteItem } from "@/components/patterns/CommandPalette";
import Controls from "@/components/patterns/Controls";
import Interactions from "@/components/patterns/Interactions";
import SheetNav from "@/components/patterns/SheetNav";

const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--f-serif", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: "500", variable: "--f-hand", display: "swap" });
// Self-hosted JetBrains Mono, no-ligature build, with full box drawing and block coverage (DESIGN 6.1).
const mono = localFont({
  src: [
    { path: "../fonts/JetBrainsMonoNL-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/JetBrainsMonoNL-SemiBold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--f-mono",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "Menlo", "Consolas", "monospace"],
});

// Sets data-theme before first paint so there is no flash (the saved choice wins over the system).
const themeScript = `try{var s=localStorage.getItem('th');if(s)document.documentElement.dataset.theme=s}catch(e){}`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f1ee" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a18" },
  ],
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: plain(t.meta.title), template: t.meta.titleTemplate },
    description: plain(t.meta.description),
    alternates: { canonical: `/${locale}`, languages: { id: "/id", en: "/en", "x-default": "/en" } },
    openGraph: { title: plain(t.meta.title), description: plain(t.meta.description), type: "website", locale },
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = getDictionary(locale);
  const items = sheetOrder.map((key) => ({ key, no: sheetNumber(key), label: t.sheets[key] }));
  const p = t.interact.palette;
  const { NEXT_PUBLIC_UMAMI_SCRIPT_URL: umamiSrc, NEXT_PUBLIC_UMAMI_WEBSITE_ID: umamiSite } = process.env;
  const jump: PaletteItem[] = [
    ...sheetOrder.map((key) => ({ id: `s-${key}`, group: p.sheets, label: `${sheetNumber(key)}  ${t.sheets[key]}`, href: `/${locale}#${key}` })),
    ...getProjects(locale).map((x) => ({ id: `p-${x.slug}`, group: p.projects, label: x.name, href: `/${locale}/projects/${x.slug}` })),
    { id: "a-theme", group: p.actions, label: p.theme, run: "theme" as const },
    { id: "a-lang", group: p.actions, label: p.language, run: "language" as const },
    { id: "a-mail", group: p.actions, label: p.email, run: "email" as const },
    { id: "a-gh", group: p.actions, label: p.github, href: person.github },
  ];

  return (
    <html lang={locale} className={`${serif.variable} ${hand.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="lk skip" href="#main">
          {t.a11y.skip}
        </a>
        <AsciiFieldLoader />
        <SheetNav locale={locale} items={items} labels={{ nav: t.nav.label, menu: t.nav.menu, menuLabel: t.nav.menuLabel, home: person.name }} />
        <Controls locale={locale} labels={t.controls} />
        <CommandPalette locale={locale} other={otherLocale(locale)} email={person.email} items={jump} labels={{ hint: p.hint, placeholder: p.placeholder, empty: p.empty }} />
        <Interactions locale={locale} labels={{ filterBy: t.interact.filterBy, projectsUse: t.interact.projectsUse, clear: t.interact.clear, copied: t.interact.copied }} />
        <main id="main" className="page">
          <div className="col">{children}</div>
        </main>
        {umamiSrc && umamiSite && <Script src={umamiSrc} data-website-id={umamiSite} />}
      </body>
    </html>
  );
}
