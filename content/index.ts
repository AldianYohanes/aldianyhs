import type { Locale } from "@/lib/i18n";
import { en } from "./en";
import { id } from "./id";
import type { LocaleContent, ProjectFacts, ProjectText } from "./types";
import { getFacts, projectFacts } from "./shared";
import enMessages from "@/messages/en.json";
import idMessages from "@/messages/id.json";

export type Dictionary = typeof enMessages;

const content: Record<Locale, LocaleContent> = { en, id };
const dictionaries: Record<Locale, Dictionary> = { en: enMessages, id: idMessages };

export const getContent = (locale: Locale) => content[locale];
export const getDictionary = (locale: Locale) => dictionaries[locale];

export type Project = ProjectText & ProjectFacts;

export function getProjects(locale: Locale): Project[] {
  return projectFacts.map((facts) => {
    const text = content[locale].projects.find((p) => p.slug === facts.slug);
    if (!text) throw new Error(`Missing ${locale} text for project ${facts.slug}`);
    return { ...text, ...facts };
  });
}

export function getProject(locale: Locale, slug: string): Project | undefined {
  const facts = getFacts(slug);
  const text = content[locale].projects.find((p) => p.slug === slug);
  return facts && text ? { ...text, ...facts } : undefined;
}
