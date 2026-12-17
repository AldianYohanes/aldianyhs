# Design System: Personal Portfolio

Status: draft 0.1. Values marked **(proposal)** are not final and are settled in the tokens step. Everything else is a decision.

This file is the source of truth for how the portfolio looks, moves, and reads. It is written for Claude Code first and for a human maintainer second. When this file and a component disagree, this file wins until it is deliberately changed.

---

## 0. How to use this file

- Read sections 1 to 3 before any UI work. They explain what the design is for and what it must never look like.
- Sections 4 to 12 are the system itself: layout, color, type, ASCII, annotation, diagrams, components, navigation, motion.
- Section 13 covers voice and i18n. Section 14 covers accessibility and performance budgets. Section 15 lists open decisions.
- Never invent a token, color, spacing value, or character. If one is missing, stop and propose an addition (see section 10, "Adding to the system").

---

## 1. Brief

| Item | Decision |
|---|---|
| Subject | Personal portfolio of a full-stack developer (web and mobile) |
| Purpose | Personal branding |
| Audience | Fellow developers |
| Impression to leave | "This person is strong at software architecture." |
| Languages | Indonesian and English, full i18n |
| Sections | Hero, Business Projects, Work Projects, Personal Projects, Skills, Process, Certifications, Experiences, Contact |
| Stack | React, Next.js, TypeScript, Tailwind CSS v4 (CSS used where Tailwind cannot reach), shadcn as the base |
| Deployment | Vercel only |
| Maintainer | One person |

The impression is the design brief. Architecture skill is shown, not claimed: diagrams are first-class content, structure is visible in the layout, and every project page explains decisions.

### Concept: the drawing set

The portfolio is a set of technical drawings. A drawing set has conventions that carry real information, and this system borrows them only where they carry information here too.

- **Sheets.** Each top-level section is a sheet with a sheet number, a title block, and a revision.
- **Line types.** Line weight and style mean something (section 7).
- **Dimension lines and callouts.** Used to annotate sizes, latency, counts, and sequence in diagrams.
- **Margin notes.** Handwritten-style sketch annotations sit in the margin and comment on the drawing, the way an engineer marks up a print.

Clean drawing, human markup. The base is exact; the imperfection lives only in the annotation layer.

---

## 2. Principles

1. **Structure is information.** Borders, numbers, rules, and labels exist because they tell the reader something. If removing one loses nothing, remove it.
2. **One loud thing.** The memorable elements are the hero ASCII field and the interactive architecture diagram. Everything else stays quiet and disciplined. Do not add a second showpiece.
3. **The cell is the unit.** Layout, spacing, ASCII art, and diagrams all snap to one monospace cell (section 4).
4. **Show the architecture.** Every project explains its structure with a flow diagram and an architecture diagram, not only a screenshot.
5. **Exact base, human markup.** Geometry, text, and diagrams are precise. Only annotations are hand-drawn, and they are seeded so they are stable.
6. **Motion carries meaning.** Scroll progress maps to the state of something: a diagram assembling, a hero field resolving. Motion that only decorates is removed.
7. **Accessible by construction.** Every visual has a static, textual equivalent. WebGPU is an enhancement, never a requirement.
8. **Boring where it should be.** Forms, navigation, and body text are plain, legible, and predictable.

---

## 3. Anti-slop rules

"Anti AI slop" is a hard requirement. These are the defaults that make a page look generated. Do not use them unless a rule elsewhere in this file explicitly allows it.

**Never:**

- Warm cream background with a terracotta or clay accent.
- Near-black background with a single acid-green or vermilion accent.
- A grid of identical rounded cards with the same soft grey shadow.
- Gradient washes, glassmorphism, neon glow, blurred blobs.
- Tracked-out ALL-CAPS eyebrow labels above headings.
- Decorative label formulas such as `WORD - fragment`, and meta strings joined with middle dots.
- An arrow appended to every link or button label.
- One word of a headline in italic, bold, or an accent color.
- Fade-and-slide-up entrance on every section, or hover lift on every card.
- Numbered lists (01, 02, 03) on content that is not a real sequence.
- Pure `#000`, pure `#fff`, or generic tinted near-black such as `#0B0B0B` or `#111`. Dark mode is built from the warm gray scale (section 5).
- Emoji anywhere: UI, copy, CMS content, alt text.
- Stock hero copy ("Hi, I'm ..., a passionate developer").
- Decorative ASCII that has no job. ASCII is a UI language here, not wallpaper.

**Numbers are allowed only as sheet numbers and sequence markers.** Sheet numbers (01 to 09) are legitimate because the sections are a drawing set. Flow-diagram step numbers are legitimate because the steps are a sequence. Nothing else gets numbered.

**Before shipping any screen, ask:** would this look identical on a different developer's portfolio? If yes, find the choice that makes it specific to this one.

---

## 4. Layout and the cell grid

### 4.1 The cell

One cell is the advance width of the mono font at the base size by one line of vertical rhythm.

```css
:root {
  --mono-advance: 0.6;                        /* font-specific, set when the mono font is chosen */
  --font-size-cell: clamp(0.9375rem, 0.85rem + 0.3vw, 1rem); /* fluid; never under 15px (readability round, Nov 2026) */
  --cell-w: calc(var(--font-size-cell) * var(--mono-advance));
  --cell-h: calc(var(--font-size-cell) * 1.5);
}
```

Rules:

- All horizontal sizes of structural elements are whole multiples of `--cell-w`.
- All vertical spacing is a multiple of `--cell-h` (half-cell steps allowed).
- Serif body text sets its `line-height` to a whole multiple of `--cell-h` so it sits on the same baseline grid as ASCII art.
- Do not use arbitrary pixel or rem values for spacing. Use the spacing tokens (section 5.3).

### 4.2 Page structure

```
+--------+-------------------------------------+------------------+
| rail   | reading column                      | margin           |
|        |                                     |                  |
| sheet  |  serif text, 55-65 characters       |  sketch notes,   |
| number |  per line                           |  callouts,       |
| + nav  |                                     |  dimensions      |
|        |  diagrams and figures may break     |                  |
|        |  out to the full width              |                  |
+--------+-------------------------------------+------------------+
| title block: sheet title, section, revision, locale            |
+----------------------------------------------------------------+
```

- **Rail** (left): sheet number and the section navigation on desktop.
- **Reading column:** one column, 55 to 65 characters for serif text, never wider than 80.
- **Margin** (right): annotations. Each note is anchored to the content it comments on.
- **Break-out:** diagrams, hero field, and dithered images may extend across the reading column and margin.
- **Title block:** closes every sheet. It holds the sheet title, section, revision, and locale switcher.

### 4.3 Responsive behavior

- Desktop: rail, column, margin as above.
- Tablet: rail collapses to a thin sheet-number strip; margin notes drop below the paragraph they annotate.
- Mobile: rail is replaced by the nav-wheel (section 11); margin notes become inline callouts under their paragraph; diagrams re-layout vertically (section 9).
- Use container queries for components. Breakpoints are expressed in cells, not pixels. (proposal: 60, 96, 140 cells)

### 4.4 Shape and depth

- Corner radius is `0` for all structural elements. (proposal; revisit only if it causes usability problems)
- No blur shadows. Elevation exists only for overlays (dialog, popover, palette) and is expressed as a double-line frame plus a one-cell hard offset in the ink color.
- Depth is otherwise made of line weight and spacing, not shadow.

---

## 5. Tokens

Tokens live in CSS, using Tailwind v4 `@theme` and CSS custom properties. Three tiers:

1. **Primitive:** raw values (`--gray-50`, `--blue-600`). Never used in components.
2. **Semantic:** meaning (`--color-paper`, `--color-ink`, `--color-accent`). Components use only these.
3. **Component:** scoped overrides (`--diagram-edge-active`). Used rarely, defined next to the component.

A script generates `tokens.json` and TypeScript types from the CSS so lint rules and Claude Code can validate usage.

### 5.1 Color (proposal)

Warm gray scale, with one cool, understated blue. Light mode is paper and ink. Dark mode is designed, not inverted, from the same semantic names.

| Semantic token | Light | Dark | Job |
|---|---|---|---|
| `--color-paper` | `#F2F1EE` | `#1A1A18` | Page background |
| `--color-surface` | `#E9E8E4` | `#232321` | Overlays, panels |
| `--color-ink` | `#1B1B1A` | `#E8E6E1` | Primary text, heavy lines |
| `--color-ink-muted` | `#5F5D58` | `#A09D96` | Secondary text |
| `--color-line` | `#CFCDC7` | `#3A3936` | Hairlines |
| `--color-line-strong` | `#8E8B84` | `#6B6963` | Section and object lines |
| `--color-accent` | `#3D5A80` | `#8FA9D1` | Links, focus, active diagram state |

Blue swatch candidates to choose from (all cool and low-saturation):

- A: `#3D5A80` (slate blue)
- B: `#2F5D9E` (clearer blue, still calm)
- C: `#4C6A92` (grey-blue)

Rules:

- Accent is used for interaction and state only: links, focus, the active path in a diagram, the current sheet. It is never decoration.
- All text meets 4.5:1 contrast, and UI boundaries and focus indicators meet 3:1, in both themes. Verify with the contrast check in CI before merging any color change.
- Dither and ASCII renderers read the same tokens, so images and art follow the theme automatically.

### 5.2 Typography tokens

See section 6.

### 5.3 Spacing

Spacing tokens are cell multiples: `--space-1` is half a cell, `--space-2` is one cell, and so on (proposal: 0.5, 1, 2, 3, 4, 6, 8, 12, 16 cells).

### 5.4 Line weights

| Token | Use |
|---|---|
| `--stroke-hair` | 1px general outline and dividers |
| `--stroke-strong` | 2px primary object edges |
| `--stroke-sketch` | 1.5px annotation strokes |

### 5.5 Motion tokens

See section 12.

---

## 6. Typography

Two families, clearly distinct, each with one job.

| Role | Family | Used for |
|---|---|---|
| Text and display | Modern grotesk-serif | Headings, body, long-form project writing |
| Mono | Monospace with full box-drawing and block coverage | ASCII art, diagrams, code, small data |

Optional third voice: a restrained handwriting face, used only inside sketch annotations (section 8).

### 6.1 Font choices (proposal, to be finalized in the tokens step)

- Serif shortlist: Newsreader, Source Serif 4, Fraunces (use the lower-wonk settings), Literata.
- Mono shortlist: JetBrains Mono, IBM Plex Mono, Iosevka (custom build without ligatures).
- Hard requirements: variable font, Latin plus the Unicode ranges U+2500 to U+259F (box drawing and blocks), self-hosted, `font-display: swap` with a metric-matched fallback (`size-adjust`) so the cell grid does not shift when fonts load.

### 6.2 Rules

- Fluid scale with `clamp()`. One ratio for the scale (proposal: 1.25). Step names, not sizes, are used in components.
- Serif body line-height is slightly looser than a sans-serif would be, and snapped to the cell grid.
- Line length: 55 to 65 characters for text, never above 80.
- Mono: `font-variant-ligatures: none`. ASCII alignment must never depend on ligatures.
- Headings use `text-wrap: balance`. Body uses `text-wrap: pretty`.
- Small labels are mono in sentence case, not ALL CAPS.
- The type treatment is part of the design: large serif headings are set with deliberate size and weight contrast against small mono, not as neutral containers.

---

## 7. ASCII as a UI language

ASCII is used for structure (borders, dividers, bullets, icons, loaders, skeletons) and for imagery (hero field, project visuals). It maps to technical-drawing conventions.

### 7.1 Line types

| Drawing meaning | Style | Characters | Use |
|---|---|---|---|
| General outline | Single | `─ │ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼` | Components, tables, default dividers |
| Primary / visible object | Heavy | `━ ┃ ┏ ┓ ┗ ┛` | Primary diagram nodes, active path |
| Sheet border / title block | Double | `═ ║ ╔ ╗ ╚ ╝` | Page frame, title block, overlays |
| Hidden / derived / optional | Dashed | `┄ ┆` | Optional dependencies, async links |
| Construction / reference | Light dotted | `┈ ┊` | Alignment guides, dimension extension |

### 7.2 Density ramps (tokens)

Ramps are ordered by ink coverage, not brightness, so the same art works in light and dark mode.

- `ramp.ascii`: ` .:-=+*#%@`
- `ramp.block`: ` ░▒▓█`

The renderer maps source luminance to coverage, then to a ramp character, using the current theme's `paper` and `ink`.

### 7.3 Icons (proposal)

Icons are bracketed ASCII, one cell high, defined once in a registry. Examples:

| Meaning | Glyph |
|---|---|
| Close | `[x]` |
| Expand | `[+]` |
| Collapse | `[-]` |
| Menu | `[=]` |
| Search / palette | `[/]` |
| External link | `[^]` |
| Info | `(i)` |
| Language | `[id/en]` |
| Theme | `[o]` light, `[#]` dark |

Rules: icons are text, so they inherit color and size and are `aria-hidden` when decorative. Buttons that contain only an icon need an accessible name.

**Exception (decided 2026-11-24 by the owner):** technology logos come from Simple Icons (`simple-icons`, official brand paths drawn in `currentColor`), and contact and social icons come from Phosphor (`@phosphor-icons/react`, SSR entry, duotone). The name always stays in text. A technology without a logo falls back to an ASCII badge. UI controls (close, menu, theme, language) keep the ASCII glyphs above.

### 7.4 Rendering tiers

| Case | Method |
|---|---|
| Static UI (borders, dividers, bullets, static diagrams) | Real text in `<pre>` or CSS pseudo-elements, generated at build time |
| Animated or scroll-driven art (hero, large visuals) | WebGPU fragment shader with a glyph atlas, mapping luminance to characters |
| WebGPU unavailable | Canvas 2D with the same glyph atlas |
| No JS, reduced motion, or failure | Pre-rendered static frame as `<pre>` or SVG |

Rules:

- Decorative ASCII art is `aria-hidden="true"` and has a short text description beside it.
- Do not animate ASCII by rewriting DOM text each frame. That forces layout. Use the GPU or canvas path.
- A build script generates ASCII from images, 3D, or data. Hand-written ASCII is allowed only for small structural pieces.

### 7.5 Raster images: dithering

Project images and photos are dithered at build time (ordered Bayer 4x4 or 8x8, using `sharp`) into the theme's gray palette. Produce a light and a dark variant. Always keep meaningful `alt` text. Screenshots that must be read literally may link to an undithered original.

---

## 8. Annotation layer (sketch markup)

Hand-drawn notes in the margin and over diagrams. This is the only intentionally imperfect part of the system.

- Drawn as SVG strokes (`path`) with small jitter, not as raster images.
- **Seeded randomness.** Generate jitter from a seeded PRNG (for example mulberry32) seeded by a hash of the annotation id. Never use `Math.random()`, which breaks hydration and changes every render. The same annotation looks the same for every visitor, in both locales.
- Vary stroke wobble, overshoot, and gaps per annotation, so no two arrows or underlines look cloned.
- Types: underline, circle, bracket, arrow, cross-out, small marginal sketch.
- Draw-on animation uses `stroke-dashoffset`, tied to scroll progress, and plays once.
- Annotation text is real text in the handwriting face. It is selectable, translatable, and read by screen readers in DOM order.
- **Restraint:** at most two annotations in view at once, and each must say something that the main content does not (a decision, a tradeoff, a caveat). Never annotate to decorate.

---

## 9. Diagram system

Diagrams are the signature content. They are data-driven, interactive, and consistent.

### 9.1 Architecture

- A diagram is a JSON document in the CMS: nodes, edges, groups, and a diagram type.
- Layout is computed by ELK.js at build time or in a worker. Authors never position nodes by hand.
- A React SVG renderer draws it using shared primitives: node box, edge, group frame, label, callout, dimension line, legend.
- Types supported: flow, layered architecture, sequence, ERD, dependency graph, folder tree. All share the same primitives and line types (section 7.1).

### 9.2 Interaction

- **Hover and focus:** highlight the node and its connected edges in `--color-accent`; dim the rest. Keyboard focus produces the same result as hover.
- **Keyboard traversal:** nodes are focusable. Arrow keys move along edges.
- **Pin:** click or tap pins a node; a detail panel explains it (role, decision, tradeoff).
- **Flow animation:** a pulse travels along edges in sequence order using `stroke-dashoffset` or `offset-path`. Speed comes from motion tokens.
- **Scroll-driven assembly:** on project pages, diagram layers appear as the reader scrolls, so progress equals build-up of the system.
- **Reduced motion:** no travelling pulse. Show the final state with sequence numbers visible.

### 9.3 Drawing conventions

- Heavy line: primary path. Single: normal. Dashed: optional or async. Double: system boundary.
- Dimension lines show quantities (latency, size, throughput) and use the same mono type as other data.
- Sequence numbers on flow steps are allowed (they are a real sequence).
- Mobile: re-layout vertically below a width threshold; legend collapses; the diagram remains operable with touch and keyboard.

### 9.4 Text alternative

Each diagram generates a text alternative automatically from its JSON: an ordered description of nodes and edges. It is placed in a visually hidden region and in an expandable "Read as text" control.

---

## 10. Components

### 10.1 Layers

```
tokens -> primitives -> patterns -> sections
```

| Layer | What | Examples |
|---|---|---|
| Tokens | CSS variables | color, type, space, motion, ramps |
| Primitives | shadcn components restyled through tokens | Button, Input, Dialog, Tabs, Tooltip, Command |
| Patterns | Portfolio-specific compositions | SheetFrame, TitleBlock, AsciiBorder, Annotation, Callout, DimensionLine, Diagram, ContributionCalendar, ProjectHeader, LocaleSwitch, ThemeSwitch |
| Sections | Full page sections | Hero, ProjectList, ProjectDetail, SkillsMatrix, Process, CertList, ExperienceTimeline, Contact |

### 10.2 shadcn rules

- Copy components into the repo and restyle through tokens. Do not leave default shadcn styling.
- Replace default radius, shadows, and colors with tokens. No raw Tailwind palette colors (`bg-blue-500`).
- Keep Radix behavior and accessibility; change appearance only.

### 10.3 Required states

Every interactive component defines: default, hover, focus-visible, active, disabled, loading, empty (if it holds data), error.

- **Focus:** a real `outline` (2px, accent, offset 2px, at least 3:1 contrast) plus ASCII corner brackets as the signature. The outline is the baseline; the brackets decorate it.
- **Loading (skeleton):** block characters (`░▒▓`) with a slow shimmer. Static under reduced motion.
- **Empty:** says what is missing and what to do next. No cute copy.
- **Error and 404:** explain what happened and how to continue. 404 is an interactive ASCII piece, but always contains a plain link home.

### 10.4 Adding to the system

When something is missing:

1. Check whether an existing token or pattern can do it.
2. If not, propose the addition: name, purpose, where it is used, and the values.
3. Add it to the tokens or catalog first, then use it. Do not hard-code a one-off.

---

## 11. Navigation

Three coordinated mechanisms sharing one route registry.

1. **Sheet index (desktop rail).** Sheets 01 to 09 with scroll-spy. Current sheet is marked in accent.
2. **Nav-wheel (mobile).** A radial selector in a bottom corner within thumb reach.
   - Opens on tap, rotates, snaps to a sheet, and follows scroll-spy.
   - Targets are at least 44px.
   - It must not conflict with page scroll gestures. Test on iOS Safari.
   - It always has a non-gesture equivalent: a keyboard-accessible, screen-reader-readable list with `navigation` semantics. Under reduced motion it is a static list.
3. **Command palette.** Opens with `Cmd+K` or `Ctrl+K`. Navigates sheets, projects, and actions (switch language, switch theme, open repository). Fully keyboard operable.

Page transitions use the View Transitions API where supported and degrade to none.

---

## 12. Motion

### 12.1 Principles

- Scroll-driven, expressive, and always tied to meaning (section 2, principle 6).
- One orchestrated moment per sheet at most. No per-section fade-and-slide boilerplate.
- Responses to user action (open, expand, confirm) are welcome and short.

### 12.2 Tokens (proposal)

| Token | Value |
|---|---|
| `--duration-instant` | 80ms |
| `--duration-fast` | 160ms |
| `--duration-base` | 280ms |
| `--duration-slow` | 560ms |
| `--ease-out` | cubic-bezier(0.2, 0.8, 0.2, 1) |
| `--ease-inout` | cubic-bezier(0.6, 0, 0.2, 1) |
| `--stagger-cell` | 12ms per cell for text-like reveals |

### 12.3 Reduced motion

`prefers-reduced-motion: reduce` replaces motion with a static equivalent that carries the same information. It does not just disable the effect.

### 12.4 WebGPU and adaptive quality

- **Progressive enhancement:** WebGPU, then Canvas 2D, then static frame.
- **Loading:** the GPU code is a separate lazy chunk, loaded after LCP (idle callback or dynamic import).
- **Adaptive quality:** monitor frame time. If the 95th percentile exceeds the budget (proposal: 20ms over one second), step render resolution down (for example DPR scale 1, 0.75, 0.5). Step back up only after a sustained recovery.
- **Do less when invisible:** pause when off-screen (IntersectionObserver) or when the tab is hidden. Respect `Save-Data`.
- Scroll-driven mobile experience stays full, but must stay within the budgets in section 14.

---

## 13. Voice, content, and i18n

### 13.1 Voice: casual formal

Plain, direct, and polite. Not stiff, not chatty. Sentence case. Active voice. No filler, no hype, no selling.

- Describe what something is or does. Prefer specific over clever.
- An action keeps one name through the flow ("Copy link" produces "Link copied").
- Errors say what happened and how to fix it. They do not apologize.
- Technical terms stay in English inside Indonesian text, marked with `lang="en"`.

### 13.2 Bilingual rules

- Every string is a key. No hard-coded user-facing text in components.
- Write each language natively, not as a word-for-word translation. Indonesian text runs longer; layouts must tolerate roughly 25% expansion.
- Routing: `/id` and `/en`. First visit to `/` detects language (Indonesian if the system language is Indonesian, otherwise English) and stores the choice. Direct links to a locale are always respected. A manual switch is always available.
- Content missing in one language falls back to the other with a visible notice in the interface voice.
- Add `hreflang` and per-locale canonical URLs. Set `lang` on `<html>`.

### 13.3 Project page template

Fields, in order: image (dithered), summary, tech stack, flow diagram, architecture diagram, skills needed, repository link (only if available). This is both the CMS content model and the component structure.

### 13.4 CMS

Payload CMS inside the Next.js app, with field-level localization. On Vercel this needs a managed Postgres database and external media storage. (proposal; confirm during implementation)

---

## 14. Accessibility and performance

### 14.1 Accessibility

- WCAG 2.2 AA minimum.
- Text contrast 4.5:1; UI and focus 3:1; verified in both themes.
- Touch targets at least 44px (policy, stricter than the WCAG minimum).
- Everything operable by keyboard, with visible focus and a logical order.
- Decorative ASCII is hidden from assistive tech; meaningful visuals have text equivalents.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.
- Dark and light are both first-class.

### 14.2 Performance budgets (Vercel, proposal)

| Metric | Budget |
|---|---|
| LCP | at most 2.0s (mobile, p75) |
| INP | at most 200ms |
| CLS | at most 0.05 |
| Initial JavaScript | at most 150KB gzip |
| GPU chunk | lazy, after LCP |
| Fonts | self-hosted, subset, variable, metric-matched fallback |

Enforced with Lighthouse CI in the pipeline. Real-user data through Vercel Speed Insights.

---

## 15. Open decisions

| # | Decision | Needed by |
|---|---|---|
| 1 | Final serif and mono pair (section 6.1) | Tokens step |
| 2 | Accent blue: A, B, or C (section 5.1) | Tokens step |
| 3 | Handwriting face for annotations | Annotation component |
| 4 | Monogram or wordmark built from the system | Hero |
| 5 | Display name and hero copy | Hero |
| 6 | Radius 0 and hard-offset elevation confirmed in use | First overlay |
| 7 | Cell breakpoints (60, 96, 140) validated | Layout |
| 8 | Managed Postgres and media storage choice for Payload on Vercel | CMS setup |
| 9 | Path to the existing Claude Code testing guide | CLAUDE.md |

---

## 16. Governance

- Conventional Commits. Token or component changes that break usage use a breaking-change marker.
- Automated changelog and release PRs with release-please.
- Deprecations get one release of notice in the changelog before removal.
- Changes to this file go through the same commit rules as code.

## Readability round (Nov 2026)
The page is dark by default with one mint accent, a particle hero, one large card per project (facts, the real app or its drawing, the architecture), and a thin top bar. Rail, sheet numbers and title blocks are hidden. Text sizes: body about 20px, labels 16-17px, card titles 42-88px, nothing under 15px. Screenshots in project cards are real captures only; a project without one shows its drawing.
