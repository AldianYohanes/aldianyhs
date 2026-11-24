import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { en } from "../content/en.ts";
import { id } from "../content/id.ts";
import { projectFacts } from "../content/shared.ts";
import { jit } from "../lib/sketch.ts";

const messages = (l: string) => JSON.parse(readFileSync(new URL(`../messages/${l}.json`, import.meta.url), "utf8"));
const keys = (o: unknown, p = ""): string[] =>
  o && typeof o === "object" ? Object.entries(o).flatMap(([k, v]) => keys(v, `${p}${k}.`)) : [p];

test("seeded jitter is stable and differs per id", () => {
  const d = "M0 0 L10 10";
  assert.equal(jit(d, "a", 5), jit(d, "a", 5));
  assert.notEqual(jit(d, "a", 5), jit(d, "b", 5));
});

test("id.json and en.json have the same keys", () => {
  assert.deepEqual(keys(messages("id")).sort(), keys(messages("en")).sort());
});

test("both locales cover every project with the same diagram shape", () => {
  for (const f of projectFacts) {
    const a = en.projects.find((p) => p.slug === f.slug);
    const b = id.projects.find((p) => p.slug === f.slug);
    assert.ok(a && b, `missing text for ${f.slug}`);
    for (const k of ["flow", "architecture"] as const) {
      assert.deepEqual(a[k].nodes.map((n) => n.id), b[k].nodes.map((n) => n.id));
      assert.deepEqual(a[k].edges.map((e) => [e.from, e.to, e.step, e.optional]), b[k].edges.map((e) => [e.from, e.to, e.step, e.optional]));
      const ids = new Set(a[k].nodes.map((n) => n.id));
      assert.ok(a[k].edges.every((e) => ids.has(e.from) && ids.has(e.to)), `${f.slug} ${k} has a dangling edge`);
      assert.ok(a[k].nodes.every((n) => !n.label.includes("<en>")), "SVG labels must be plain text");
    }
    assert.equal(a.shotAlts.length, f.shots.length);
    assert.equal(b.shotAlts.length, f.shots.length);
    assert.equal(a.brandAlts.length, f.brand.length);
    assert.equal(b.brandAlts.length, f.brand.length);
  }
});

test("experience, education and skill groups line up across locales", () => {
  assert.deepEqual(en.experience.map((e) => e.id), id.experience.map((e) => e.id));
  assert.deepEqual(en.education.map((e) => e.id), id.education.map((e) => e.id));
  assert.deepEqual(en.skillGroups.map((g) => g.id), id.skillGroups.map((g) => g.id));
});

test("no emoji and no private repository links", () => {
  const all = JSON.stringify([en, id, messages("en"), messages("id")]);
  assert.ok(!/\p{Extended_Pictographic}/u.test(all), "emoji found");
  assert.ok(!projectFacts.some((p) => p.slug.startsWith("museup") && p.github), "MuseUp repos are private");
});

test("every project has art text in both locales", () => {
  for (const f of projectFacts) {
    for (const l of ["en", "id"]) {
      const art = messages(l).art[f.slug];
      assert.ok(art && art.alt && art.n1 && art.n2 && art.n3, `missing art text for ${f.slug} in ${l}`);
    }
  }
});

test("every scene layer has localized text in both locales", async () => {
  const { sceneLayers } = await import("../components/scene/layers.ts");
  for (const [slug, layers] of Object.entries(sceneLayers)) {
    for (const l of ["en", "id"]) {
      for (const layer of layers) {
        const text = messages(l).scene.layers[slug]?.[layer.id];
        assert.ok(text && text.title && text.text, `missing scene text ${slug}/${layer.id} in ${l}`);
      }
    }
  }
});
