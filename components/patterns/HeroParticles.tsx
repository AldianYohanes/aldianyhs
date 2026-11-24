"use client";

// The hero name drawn on a canvas: a thin outline plus accent dots that scatter from the cursor and settle back.
// The real <h1> stays in the page (invisible once this runs) so the name is still text for readers and search.

import { useEffect, useRef } from "react";

interface Dot {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export default function HeroParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const box = cv?.parentElement;
    const h1 = box?.querySelector("h1");
    const ctx = cv?.getContext("2d");
    if (!cv || !box || !h1 || !ctx) return;
    const cx: CanvasRenderingContext2D = ctx;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const root = document.documentElement;
    let W = 0;
    let H = 0;
    let dots: Dot[] = [];
    let lines: { text: string; x: number; base: number; font: string }[] = [];
    let ink = "";
    let accent = "";
    let raf = 0;
    let visible = true;
    const pointer = { x: -999, y: -999 };

    const fit = () => {
      const r = box.getBoundingClientRect();
      W = r.width;
      H = r.height;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = getComputedStyle(root);
      ink = s.getPropertyValue("--color-ink").trim();
      accent = s.getPropertyValue("--color-accent").trim();

      // Place each line of the name where the real heading puts it.
      lines = [];
      h1.querySelectorAll<HTMLElement>("[data-line]").forEach((el) => {
        const cs = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        cx.font = font;
        const text = el.textContent ?? "";
        const m = cx.measureText(text);
        const lh = parseFloat(cs.lineHeight) || rect.height;
        const a = m.fontBoundingBoxAscent;
        const d = m.fontBoundingBoxDescent;
        lines.push({ text, x: rect.left - r.left, base: rect.top - r.top + (lh - (a + d)) / 2 + a, font });
      });

      // Sample the filled name for dot positions.
      const off = document.createElement("canvas");
      off.width = Math.max(1, Math.floor(W));
      off.height = Math.max(1, Math.floor(H));
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.fillStyle = "#000";
      for (const l of lines) {
        o.font = l.font;
        o.fillText(l.text, l.x, l.base);
      }
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const fontPx = parseFloat(getComputedStyle(h1).fontSize) || 160;
      const step = Math.max(4, Math.round(fontPx / 24));
      dots = [];
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          if (data[(y * off.width + x) * 4 + 3] > 128) {
            const jx = x + (Math.random() - 0.5) * step * 0.6;
            const jy = y + (Math.random() - 0.5) * step * 0.6;
            dots.push({ hx: jx, hy: jy, x: still ? jx : Math.random() * W, y: still ? jy : Math.random() * H, vx: 0, vy: 0 });
          }
        }
      }
      draw();
    };

    function draw() {
      cx.clearRect(0, 0, W, H);
      // The name is solid. Dots only show while they are away from their place: they rush in on load and
      // spray out from the pointer, so at rest the name is clean and readable.
      cx.fillStyle = ink;
      for (const l of lines) {
        cx.font = l.font;
        cx.fillText(l.text, l.x, l.base);
      }
      cx.fillStyle = accent;
      for (const p of dots) {
        const away = Math.hypot(p.x - p.hx, p.y - p.hy);
        if (away < 2.5) continue;
        cx.globalAlpha = Math.min(1, (away - 2.5) / 12);
        cx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
      cx.globalAlpha = 1;
    }

    let last = 0;
    const tick = (now: number) => {
      // Time-based: a slow device settles in the same seconds as a fast one (steps are capped for stability).
      const step = Math.min(6, Math.max(0.5, last ? (now - last) / 16.7 : 1));
      last = now;
      const damp = Math.pow(0.86, step);
      if (visible && !document.hidden) {
        for (const p of dots) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14000) {
            const f = (1 - d2 / 14000) * 3.2 * step;
            const d = Math.sqrt(d2) || 1;
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
          p.vx += (p.hx - p.x) * 0.045 * step;
          p.vy += (p.hy - p.y) * 0.045 * step;
          p.vx *= damp;
          p.vy *= damp;
          p.x += p.vx * step;
          p.y += p.vy * step;
        }
        draw();
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      // The glow and the grid floor lean a little toward the pointer (CSS reads --px and --py).
      box.style.setProperty("--px", ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
      box.style.setProperty("--py", ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
    };
    const onLeave = () => {
      pointer.x = pointer.y = -999;
      box.style.setProperty("--px", "0");
      box.style.setProperty("--py", "0");
    };

    document.fonts.ready.then(() => {
      fit();
      box.dataset.ready = "true";
    });
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(box);
    const mo = new MutationObserver(fit);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    addEventListener("resize", fit);
    if (!still) {
      raf = requestAnimationFrame(tick);
      addEventListener("pointermove", onMove);
      box.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      removeEventListener("resize", fit);
      removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />;
}
