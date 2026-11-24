import Image from "next/image";

/** A hand-built isometric drawing, one file per theme. CSS shows the one that matches the page theme. */
export default function IsoArt({ name, alt, w = 640, h = 500 }: { name: string; alt: string; w?: number; h?: number }) {
  return (
    <>
      <Image className="iso-art iso-art-dark" src={`/images/art/${name}-dark.svg`} width={w} height={h} alt={alt} unoptimized />
      <Image className="iso-art iso-art-light" src={`/images/art/${name}-light.svg`} width={w} height={h} alt="" aria-hidden="true" unoptimized />
    </>
  );
}
