// Seeded jitter for the annotation layer (DESIGN 8). Never use Math.random() here:
// the same id must draw the same stroke on the server, on the client, and in both locales.

export const rng = (seed: number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const hash = (str: string) => {
  let h = 2166136261;
  for (const c of str) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** Shift every number in an SVG path by up to +/- amount/2, seeded by id. */
export const jit = (d: string, id: string, amount: number) => {
  const r = rng(hash(id));
  return d.replace(/-?\d+(\.\d+)?/g, (n) => (+n + (r() - 0.5) * amount).toFixed(1));
};

/** A wavering hand-drawn underline in a 240 x 12 box. */
export const underlinePath = (id: string) =>
  jit("M2 6 L60 4 L120 7 L180 5 L238 6", id, 5);

/** A hand-drawn arrow pointing left, in a 100 x 26 box. */
export const arrowPath = (id: string) =>
  jit("M96 12 C70 6 40 20 6 12 M6 12 L16 6 M6 12 L15 19", id, 5);

/** A short hover stroke in a 100 x 8 box. */
export const hoverPath = (id: string) => jit("M1 4 L30 3 L60 5 L99 3.5", id, 2.5);
