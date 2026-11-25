import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Everything may be crawled; the sitemap tells crawlers where each page and translation lives. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
