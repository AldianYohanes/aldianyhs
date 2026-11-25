import type { MetadataRoute } from "next";
import { projectFacts } from "@/content/shared";
import { locales } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

/** Every page in every language, each pointing at its translations. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...projectFacts.map((p) => `/projects/${p.slug}`)];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      lastModified: new Date(),
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])) },
    })),
  );
}
