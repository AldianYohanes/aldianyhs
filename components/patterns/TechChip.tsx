import {
  siBun,
  siDart,
  siFastapi,
  siFigma,
  siFirebase,
  siFlutter,
  siGit,
  siGithub,
  siGitlab,
  siJavascript,
  siLatex,
  siLaravel,
  siMantine,
  siNextdotjs,
  siPostgresql,
  siPython,
  siReact,
  siStreamlit,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  type SimpleIcon,
} from "simple-icons";
import { techBadge } from "@/content/shared";

// Official logos from Simple Icons, drawn in the current text color. Names without a logo fall back to an ASCII badge.
const logos: Record<string, SimpleIcon> = {
  Bun: siBun,
  Dart: siDart,
  FastAPI: siFastapi,
  Figma: siFigma,
  Firebase: siFirebase,
  Flutter: siFlutter,
  Git: siGit,
  GitHub: siGithub,
  GitLab: siGitlab,
  JavaScript: siJavascript,
  LaTeX: siLatex,
  Laravel: siLaravel,
  Mantine: siMantine,
  "Next.js": siNextdotjs,
  PostgreSQL: siPostgresql,
  Python: siPython,
  React: siReact,
  Streamlit: siStreamlit,
  Supabase: siSupabase,
  Tailwind: siTailwindcss,
  TypeScript: siTypescript,
  Vercel: siVercel,
};

/** A technology with its logo, drawn as a hairline box. The logo is decorative; the name carries meaning. */
export default function TechChip({ name }: { name: string }) {
  const logo = logos[name];
  return (
    <li className="chip">
      <button type="button" className="chip-btn" data-name={name} aria-pressed="false">
      <span className="ico" aria-hidden="true">
        {logo ? (
          <svg className="logo" viewBox="0 0 24 24" fill="currentColor" focusable="false">
            <path d={logo.path} />
          </svg>
        ) : (
          `[${techBadge[name] ?? name.slice(0, 2).toLowerCase()}]`
        )}
      </span>
      {name}
      </button>
    </li>
  );
}
