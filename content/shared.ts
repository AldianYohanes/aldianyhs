// Language-neutral content: names, links, stacks, dates, certificate titles.
// Sources: LinkedIn profile, vault notes, the certificate PDFs (titles and dates read from the files).

import type { ProjectFacts, SheetId } from "./types";

export const person = {
  name: "Aldian Yohanes",
  email: "aldianyhs@gmail.com",
  github: "https://github.com/AldianYohanes",
  linkedin: "https://www.linkedin.com/in/aldianyohanes/",
  instagram: "https://www.instagram.com/aldianyhs/",
  cv: "/cv/Aldian-Yohanes-CV.pdf", // shown only when the file exists in /public
};

/** Date of the last content change, shown in every title block. */
export const revised = "2026-11-23";

export const sheetOrder = [
  "hero",
  "business",
  "work",
  "personal",
  "skills",
  "process",
  "certifications",
  "experience",
  "contact",
] as const;
export type SheetKey = (typeof sheetOrder)[number];

export const sheetNumber = (key: SheetKey) => String(sheetOrder.indexOf(key) + 1).padStart(2, "0");

export const projectSheets: SheetId[] = ["business", "work", "personal"];

// MuseUp repositories are private on purpose, so they carry no github link (CLAUDE.md rule 23).
export const projectFacts: ProjectFacts[] = [
  {
    slug: "museup-os",
    sheet: "business",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Bun"],
    skills: ["Offline-first sync", "Idempotent APIs", "Row-level security", "Monorepo and CI", "Audit trails"],
    state: "active",
    brand: [
      { src: "/images/design/cup-closeup.webp", w: 1100, h: 1467 },
      { src: "/images/design/poster-campus-connect.webp", w: 1080, h: 1920 },
    ],
    // Local build with the real menu and prices; no customer, staff or sales data.
    shots: [{ src: "/images/museup-os/catalog.jpg", w: 775, h: 625 }],
  },
  {
    slug: "museup-v1",
    sheet: "business",
    stack: ["Next.js", "Flutter", "Supabase", "Mantine"],
    skills: ["Ordering without login", "Cost of goods", "Payroll rules", "Data migration"],
    state: "done",
    brand: [
      { src: "/images/design/iced-coffee.webp", w: 1100, h: 1467 },
      { src: "/images/design/voucher.webp", w: 1500, h: 600 },
    ],
    // Real capture of the manager dashboard; customer names and amounts in the table are blurred.
    shots: [{ src: "/images/museup-v1/manager-dashboard.jpg", w: 1453, h: 840 }],
  },
  {
    slug: "healthyone",
    sheet: "work",
    stack: ["Flutter", "React", "TypeScript", "Next.js", "FastAPI"],
    skills: ["Server-driven UI", "Flutter", "React and Next.js", "API alignment", "Merge request review"],
    state: "active",
    brand: [],
    shots: [],
  },
  {
    slug: "stokgent",
    sheet: "personal",
    stack: ["Next.js", "React", "WebLLM", "Supabase", "LaTeX"],
    skills: ["On-device LLM", "Multi-agent routing", "Evaluation design", "Row-level security", "PWA and offline cache"],
    github: "https://github.com/AldianYohanes/primamotor-intelligence",
    state: "active",
    brand: [],
    shots: [
      { src: "/images/stokgent/chat-pin-confirm.png", w: 863, h: 581 },
      { src: "/images/stokgent/admin-dashboard.jpg", w: 1700, h: 1062 },
    ],
  },
  {
    slug: "notulax",
    sheet: "personal",
    stack: ["Python", "FastAPI", "Streamlit"],
    skills: ["Speech to text", "Text summarization", "REST API design", "Model serving on Colab"],
    github: "https://github.com/AldianYohanes/NotulaX",
    state: "done",
    brand: [],
    shots: [],
  },
];

export const getFacts = (slug: string) => projectFacts.find((p) => p.slug === slug);

export const skillItems: Record<string, string[]> = {
  languages: ["TypeScript", "JavaScript", "Python", "Dart"],
  frameworks: ["React", "Next.js", "Flutter", "FastAPI", "Laravel", "Mantine", "Tailwind"],
  data: ["PostgreSQL", "Supabase", "Firebase", "Vercel"],
  tools: ["Figma", "Git", "GitHub", "GitLab"],
};

export interface Certification {
  title: string;
  issuer: string;
  /** Year and month, from the certificate. */
  date: string;
}

export const certifications: Certification[] = [
  { title: "Database Programming with SQL", issuer: "Oracle Academy", date: "2023-12" },
  { title: "Introduction to SQL", issuer: "Sololearn", date: "2023-10" },
  { title: "Java Intermediate", issuer: "Sololearn", date: "2023-10" },
  { title: "Introduction to Java", issuer: "Sololearn", date: "2023-10" },
  { title: "TOEFL ITP-standard online test, score 573", issuer: "Englishvit", date: "2023-10" },
  { title: "Introduction to C++", issuer: "Sololearn", date: "2023-09" },
];

/** Organisation logos for the experience sheet. */
export const experienceLogos: Record<string, { src: string; w: number; h: number }> = {
  pharos: { src: "/images/brand/org-pharos.webp", w: 160, h: 160 },
  alleyway: { src: "/images/brand/alleyway-mark-leaf.webp", w: 160, h: 160 },
  ibik: { src: "/images/brand/org-untar.webp", w: 160, h: 160 },
};

/** Short ASCII badge per technology (DESIGN 7.3). Unknown names fall back to their first two letters. */
export const techBadge: Record<string, string> = {
  "Next.js": "nx", TypeScript: "ts", JavaScript: "js", Python: "py", Dart: "dt", React: "re", Flutter: "fl",
  FastAPI: "fa", Supabase: "sb", PostgreSQL: "pg", Bun: "bn", Mantine: "mn", Tailwind: "tw", WebLLM: "ml",
  LaTeX: "tx", Streamlit: "st", Laravel: "lv", Firebase: "fb", Vercel: "vc", Figma: "fg", Git: "gt",
  GitHub: "gh", GitLab: "gl",
};
