/** One colour per project: the stage behind its picture. Chosen to differ from each other and from the mint accent. */
export const stageColor: Record<string, string> = {
  "museup-os": "#ff8a3d",
  "museup-v1": "#ff5c8a",
  healthyone: "#3fa2ff",
  stokgent: "#9a7cff",
  notulax: "#c8f542",
};

export const stageOf = (slug: string) => stageColor[slug] ?? "#7bf0c1";
