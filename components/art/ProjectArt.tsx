import type { Dictionary } from "@/content";
import { ArtHealthyone, ArtMuseupOs, ArtMuseupV1, ArtNotulax, ArtStokgent } from "./Arts";
import IsoArt from "./IsoArt";

type Slug = keyof Dictionary["art"];

const arts = {
  "museup-os": ArtMuseupOs,
  "museup-v1": ArtMuseupV1,
  stokgent: ArtStokgent,
  healthyone: ArtHealthyone,
  notulax: ArtNotulax,
} satisfies Record<Slug, typeof ArtMuseupOs>;

/** The illustration that belongs to one project. The picture carries its own text description. */
export default function ProjectArt({ slug, t }: { slug: string; t: Dictionary["art"] }) {
  if (slug === "healthyone" || slug === "notulax") return <IsoArt name={slug} alt={t[slug].alt} />;
  const Art = arts[slug as Slug];
  return Art ? <Art t={t[slug as Slug]} /> : null;
}
