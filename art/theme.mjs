// Palette for the isometric figures: the same paper and ink as the site, with the site accent for the lit part.
// Appended after the kit style, so it only overrides variables.
const DARK = `.iso{
  --anatomy-paper:#1a1a18;--anatomy-face:#232321;--anatomy-top:#2d2d2a;
  --anatomy-shade-0:#1d1d1b;--anatomy-shade-1:#222220;--anatomy-shade-2:#282826;--anatomy-shade-3:#2f2f2c;
  --anatomy-lit-top:#c3d2ea;--anatomy-lit-shade:#6f8bb8;
  --anatomy-hi:#e8e6e1;--anatomy-mid:#a09d96;--anatomy-lo:#6b6963;--anatomy-faint:#46453f;--anatomy-lit:#8fa9d1;
  --anatomy-halo:#000;--anatomy-halo-opacity:.8;--anatomy-dot:#e8e6e1;--anatomy-weight:.7px;
}`;

const LIGHT = `.iso[data-theme="light"]{
  --anatomy-paper:#f2f1ee;--anatomy-face:#ffffff;--anatomy-top:#ffffff;
  --anatomy-shade-0:#cdccc7;--anatomy-shade-1:#d8d7d2;--anatomy-shade-2:#e3e2de;--anatomy-shade-3:#edece8;
  --anatomy-lit-top:#c9d6ea;--anatomy-lit-shade:#7f9cc8;
  --anatomy-hi:#1b1b1a;--anatomy-mid:#5f5d58;--anatomy-lo:#8e8b84;--anatomy-faint:#cfcdc7;--anatomy-lit:#3d5a80;
  --anatomy-halo:#6f6d66;--anatomy-halo-opacity:.28;--anatomy-dot:#1b1b1a;--anatomy-weight:.7px;
}`;

export function finish(svg, theme) {
  const css = theme === "light" ? LIGHT : DARK;
  return svg.replace("</style>", `${css}</style>`);
}
