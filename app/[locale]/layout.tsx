import type { Metadata, Viewport } from "next";
import { Caveat, Geist } from "next/font/google";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import "../../shared/styles/globals.css";
import { getDictionary } from "@/content";
import { person } from "@/content/shared";
import { hasLocale, locales, plain } from "@/lib/i18n";
import AsciiFieldLoader from "@/components/patterns/AsciiFieldLoader";
import Controls from "@/components/patterns/Controls";
import SheetNav from "@/components/patterns/SheetNav";

// One sans for headings and text: bold and tight at display sizes.
const serif = Geist({ subsets: ["latin"], variable: "--f-serif", display: "swap" });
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
    metadataBase: new URL("https://aldianyhs.vercel.app"), // TODO: replace with the final domain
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
  // Five links: the three project groups share one "Projects" link.
  const items = [
    { keys: ["business", "work", "personal"], no: "01", label: t.sheets.projects },
    ...(["skills", "certifications", "experience", "contact"] as const).map((key, i) => ({ keys: [key], no: String(i + 2).padStart(2, "0"), label: t.sheets[key] })),
  ];

  return (
    <html lang={locale} data-theme="dark" className={`${serif.variable} ${hand.variable} ${mono.variable}`} suppressHydrationWarning>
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
        <main id="main" className="page">
          <div className="col">{children}</div>
        </main>
      </body>
    </html>
  );
}
