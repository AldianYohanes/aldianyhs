/** One colour per project: the stage behind its picture. Taken from each project's own palette where one is documented. */
export const stageColor: Record<string, string> = {
  "museup-os": "#9ccb8b", // sage, MuseUp OS design system
  "museup-v1": "#ff6b40", // coral, Alleyway Muse mascot palette
  healthyone: "#1b7c85", // teal, brand scale of the HealthyOne front end
  stokgent: "#2060f0", // blue, measured from the app screenshots
  notulax: "#c8f542", // lime, no brand: chosen to differ from the others
};

export const stageOf = (slug: string) => stageColor[slug] ?? "#7bf0c1";
