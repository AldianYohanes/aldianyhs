// Site palette for the isometric figures: same inks as the page (mint accent), brighter than the kit default so
// the drawing reads on the dark card. Appended after the kit's own style, so it only overrides variables.
const DARK = `.iso{
  --anatomy-paper:#101210;--anatomy-face:#1b1f1b;--anatomy-top:#2c332c;
  --anatomy-shade-0:#161916;--anatomy-shade-1:#1c201c;--anatomy-shade-2:#232823;--anatomy-shade-3:#2a312a;
  --anatomy-lit-top:#a6f8d9;--anatomy-lit-shade:#3a9575;
  --anatomy-hi:#ece9e2;--anatomy-mid:#98a098;--anatomy-lo:#74817a;--anatomy-faint:#4a554d;--anatomy-lit:#7bf0c1;
  --anatomy-halo:#000;--anatomy-halo-opacity:.85;--anatomy-dot:#ece9e2;--anatomy-weight:.7px;
}`;

const LIGHT = `.iso[data-theme="light"]{
  --anatomy-paper:#f4f3ef;--anatomy-face:#ffffff;--anatomy-top:#ffffff;
  --anatomy-shade-0:#c9cdc7;--anatomy-shade-1:#d5d8d2;--anatomy-shade-2:#e1e4de;--anatomy-shade-3:#ecefe9;
  --anatomy-lit-top:#c6f1df;--anatomy-lit-shade:#74c9a7;
  --anatomy-hi:#171a17;--anatomy-mid:#646b65;--anatomy-lo:#9aa19b;--anatomy-faint:#c7ccc6;--anatomy-lit:#0b7a57;
  --anatomy-halo:#6f756d;--anatomy-halo-opacity:.3;--anatomy-dot:#262b27;--anatomy-weight:.7px;
}`;

export function finish(svg, theme) {
  const css = theme === "light" ? LIGHT : DARK;
  return svg.replace("</style>", `${css}</style>`);
}
