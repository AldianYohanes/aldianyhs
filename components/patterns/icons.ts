// The ASCII icon registry (DESIGN 7.3). Icons are text: they inherit color and size.
// Icon-only buttons must carry an accessible name.

export const icons = {
  close: "[x]",
  expand: "[+]",
  collapse: "[-]",
  menu: "[=]",
  search: "[/]",
  external: "[^]",
  info: "(i)",
  language: "[id/en]",
  themeLight: "[o]",
  themeDark: "[#]",
} as const;
