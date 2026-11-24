import type { Dictionary } from "@/content";
import { rich } from "@/lib/i18n";
import { sceneLayers } from "./layers";

type Slug = keyof Dictionary["scene"]["layers"];

/** The real layers of one program as numbered cards: what each does and the code names it is made of. */
export default function Scene({ slug, t }: { slug: string; t: Dictionary }) {
  const layers = sceneLayers[slug];
  const texts = t.scene.layers[slug as Slug] as Record<string, { title: string; text: string }> | undefined;
  if (!layers || !texts) return null;

  return (
    <section className="d-sec" aria-labelledby="layers">
      <h2 id="layers">{t.scene.bom}</h2>
      <ol className="layer-grid">
        {layers.map((l, i) => (
          <li key={l.id} className="layer">
            <span className="layer-no" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3>{texts[l.id].title}</h3>
            <p>{rich(texts[l.id].text)}</p>
            <ul lang="en">
              {l.items.map((it) => (
                <li key={it}>
                  <code>{it}</code>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
