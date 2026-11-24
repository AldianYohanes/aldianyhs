import { ViewTransition, type CSSProperties } from "react";
import type { Dictionary } from "@/content";
import { rich } from "@/lib/i18n";
import ProjectArt from "../art/ProjectArt";
import { sceneLayers } from "./layers";

type Slug = keyof Dictionary["scene"]["layers"];

/**
 * An exploded view of one program. The drawing sits on top; its real layers sit below as slabs that move
 * apart and light up one by one while the page scrolls (CSS scroll-driven animation, no client JS).
 * Without scroll-driven animation, or with reduced motion, the drawing is already open and complete.
 */
export default function Scene({ slug, t }: { slug: string; t: Dictionary }) {
  const layers = sceneLayers[slug];
  const texts = t.scene.layers[slug as Slug] as Record<string, { title: string; text: string }> | undefined;
  if (!layers || !texts) return null;

  return (
    <section className="scene" style={{ "--n": layers.length } as CSSProperties} aria-label={t.scene.bom}>
      <div className="scene-stage">
        <div className="scene-stack" aria-hidden="true">
          <div className="scene-cover">
            <ViewTransition name={`art-${slug}`}>
              <ProjectArt slug={slug} t={t.art} />
            </ViewTransition>
          </div>
          {layers.map((l, i) => (
            <div key={l.id} className="slab" style={{ "--i": i } as CSSProperties}>
              <span className="balloon">{i + 1}</span>
              <strong>{texts[l.id].title}</strong>
              <ul>
                {l.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="sr-only">{t.art[slug as keyof Dictionary["art"]].alt}</p>
        <ol className="bom">
          <li className="bom-head m" aria-hidden="true">
            {t.scene.bom}
          </li>
          {layers.map((l, i) => (
            <li key={l.id} style={{ "--i": i } as CSSProperties}>
              <span className="balloon" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3>{texts[l.id].title}</h3>
                <p>{rich(texts[l.id].text)}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="scene-hint m" aria-hidden="true">
          [v] {t.scene.scroll}
        </p>
      </div>
    </section>
  );
}
