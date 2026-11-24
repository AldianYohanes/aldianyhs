import { Fragment, type ReactNode } from "react";

export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const localeCookie = "lg";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const otherLocale = (locale: Locale): Locale => (locale === "id" ? "en" : "id");

/** Text may mark English terms as <en>term</en>. They render with lang="en" (DESIGN 13.1). */
export function rich(text: string): ReactNode {
  const parts = text.split(/<en>(.*?)<\/en>/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} lang="en">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** Plain text with the <en> markers removed, for attributes and metadata. */
export const plain = (text: string) => text.replace(/<\/?en>/g, "");
