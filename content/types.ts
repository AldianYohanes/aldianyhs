// Content model. Shaped like Payload collections so a CMS can replace these files later (DESIGN 13.4).
// Strings may mark English terms inside Indonesian text as <en>term</en>.

import type { Locale } from "@/lib/i18n";

export type SheetId = "business" | "work" | "personal";

export interface DiagramNode {
  id: string;
  label: string;
  detail?: string;
  /** Primary nodes are drawn with a double line (DESIGN 9.3). */
  primary?: boolean;
  /** Row in the vertical layout, for siblings that would be too wide for a phone side by side. Set it on every node or on none. */
  row?: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
  /** Sequence number. Only set it when the edges are a real sequence. */
  step?: number;
  label?: string;
  optional?: boolean;
}

export interface DiagramData {
  /** Accessible name of the whole diagram. */
  caption: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface StorySection {
  title: string;
  paragraphs?: string[];
  points?: string[];
}

export interface Shot {
  src: string;
  w: number;
  h: number;
}

/** Language-neutral facts about a project. */
export interface ProjectFacts {
  slug: string;
  sheet: SheetId;
  stack: string[];
  /** Skills are technical terms and stay in English. */
  skills: string[];
  /** Only set for public repositories. */
  github?: string;
  shots: Shot[];
  /** Brand images of the business behind the project (not app screenshots). */
  brand: Shot[];
  state: "active" | "done";
}

export interface ProjectStat {
  value: string;
  label: string;
}

export interface ProjectText {
  slug: string;
  name: string;
  tagline: string;
  /** Three big facts for the project card. */
  problem: string;
  built: string;
  stats: ProjectStat[];
  summary: string;
  role: string;
  status: string;
  highlights: string[];
  story: StorySection[];
  lessons: string[];
  flow: DiagramData;
  architecture: DiagramData;
  /** One alt text per entry of ProjectFacts.shots, same order. */
  shotAlts: string[];
  brandAlts: string[];
}

export interface ExperienceText {
  id: string;
  role: string;
  org: string;
  period: string;
  points: string[];
}

export interface EducationText {
  id: string;
  school: string;
  detail: string;
  period: string;
  note: string;
}

export interface SkillGroupText {
  id: string;
  label: string;
}

export interface LocaleContent {
  locale: Locale;
  projects: ProjectText[];
  experience: ExperienceText[];
  education: EducationText[];
  skillGroups: SkillGroupText[];
}
