"use client";

// The one loud background (DESIGN 2, principle 2): a slow ASCII field that answers the cursor.
// Canvas 2D path. A WebGPU path would replace draw() and keep this as the fallback (DESIGN 12.4).
// Characters are painted on a canvas, never rewritten in the DOM (CLAUDE.md rule 18).

import { useEffect, useRef } from "react";

const RAMP = " .,:;-=+*#%@";

interface Ripple {
  x: number;
  y: number;
  t: number;
}

export default function AsciiField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const cx: CanvasRenderingContext2D = ctx;

    const root = document.documentElement;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    // Reduced motion and Save-Data both get one static frame (DESIGN 12.3, 12.4).
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || !!nav.connection?.saveData;
    const dpr = Math.min(devicePixelRatio || 1, 2);

    let W = 0;
    let H = 0;
    let fs = 14;
    let cw = 8.4;
    let ch = 21;
    let ink = "";
    let accent = "";
    let running = false;
    let last = 0;
    let pointer = { x: -99, y: -99, t: -1e9 };
    let ripples: Ripple[] = [];
    let raf = 0;

    const readColors = () => {
      const s = getComputedStyle(root);
      ink = s.getPropertyValue("--color-ink").trim();
      accent = s.getPropertyValue("--color-accent").trim();
    };

    const fit = () => {
      W = innerWidth;
      H = innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const c = getComputedStyle(cv);
      fs = parseFloat(c.fontSize);
      cx.font = `${fs}px ${c.fontFamily}`;
      cx.textBaseline = "top";
      cw = cx.measureText("M").width || fs * 0.6;
      ch = fs * 1.5;
      if (still) draw(0);
    };

    function draw(t: number) {
      const cols = Math.ceil(W / cw) + 1;
      const rows = Math.ceil(H / ch);
      const sy = scrollY * 0.012;
      const strength = still ? 0 : Math.max(0, 1 - (t - pointer.t) / 2600);
      const px = pointer.x / cw;
      const py = pointer.y / ch;
      const layers: string[][] = [[], [], []];
      ripples = ripples.filter((r) => t - r.t < 2400);

      for (let y = 0; y < rows; y++) {
        const row = ["", "", ""];
        for (let x = 0; x < cols; x++) {
          // Quieter toward the middle so the reading column stays calm.
          const edge = Math.min(1, 0.22 + Math.max(0, Math.abs(x - cols / 2) - Math.min(37, cols / 2 - 3)) / 9);
          const v =
            ((Math.sin(x * 0.11 + t * 0.00018) + Math.sin(y * 0.21 - t * 0.00013 + sy) + Math.sin((x * 0.7 + y) * 0.06 + t * 0.0001)) / 6 + 0.5) *
            edge;
          let influence = strength * Math.max(0, 1 - Math.hypot(x - px, (y - py) * 2.5) / 14);
          for (const r of ripples) {
            const d = Math.hypot(x - r.x, (y - r.y) * 2.5);
            const k = Math.abs(d - (t - r.t) * 0.016);
            influence = Math.max(influence, Math.max(0, 1 - k / 2.5) * (1 - (t - r.t) / 2400));
          }
          influence *= 0.5 + 0.5 * edge;
          const i = Math.min(12, Math.floor((v * 0.6 + influence * 0.9) * 13));
          const layer = influence > 0.5 ? 2 : influence > 0.12 ? 1 : 0;
          for (let q = 0; q < 3; q++) row[q] += q === layer ? RAMP[i] : " ";
        }
        for (let q = 0; q < 3; q++) layers[q].push(row[q]);
      }

      cx.clearRect(0, 0, W, H);
      ([
        [ink, 0.1],
        [ink, 0.2],
        [accent, 0.9],
      ] as const).forEach(([color, alpha], q) => {
        cx.fillStyle = color;
        cx.globalAlpha = alpha;
        layers[q].forEach((line, y) => {
          if (line.trim()) cx.fillText(line, 0, y * ch);
        });
      });
      cx.globalAlpha = 1;
    }

    const loop = (t: number) => {
      if (document.hidden) {
        running = false;
        return;
      }
      if (t - last > 40) {
        last = t;
        draw(t);
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!running && !still) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    const onMove = (e: PointerEvent) => (pointer = { x: e.clientX, y: e.clientY, t: performance.now() });
    const onDown = (e: PointerEvent) => ripples.push({ x: e.clientX / cw, y: e.clientY / ch, t: performance.now() });
    const onTheme = () => {
      readColors();
      if (still) draw(0);
    };

    readColors();
    fit();
    start();
    if (!still) {
      addEventListener("pointermove", onMove);
      addEventListener("pointerdown", onDown);
    }
    addEventListener("resize", fit);
    document.addEventListener("visibilitychange", start);
    const mo = new MutationObserver(onTheme);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", onTheme);
    document.fonts.ready.then(() => {
      fit();
      draw(0);
    });

    return () => {
      cancelAnimationFrame(raf);
      running = false;
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("resize", fit);
      document.removeEventListener("visibilitychange", start);
      mo.disconnect();
      mq.removeEventListener("change", onTheme);
    };
  }, []);

  return <canvas id="ascii-field" ref={ref} aria-hidden="true" />;
}
