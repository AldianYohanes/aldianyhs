/** The public address of the site. Set NEXT_PUBLIC_SITE_URL at deploy time; the fallback is the Vercel default. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://aldianyhs.vercel.app").replace(/\/$/, "");
