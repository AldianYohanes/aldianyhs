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
      cx.globalAlpha = 0.55;
      cx.strokeStyle = ink;
      cx.lineWidth = 1.5;
      for (const l of lines) {
        cx.font = l.font;
        cx.strokeText(l.text, l.x, l.base);
      }
      cx.globalAlpha = 1;
      cx.fillStyle = accent;
      for (const p of dots) cx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }

    const tick = () => {
      if (visible && !document.hidden) {
        for (const p of dots) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14000) {
            const f = (1 - d2 / 14000) * 3.2;
            const d = Math.sqrt(d2) || 1;
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
          p.vx += (p.hx - p.x) * 0.045;
          p.vy += (p.hy - p.y) * 0.045;
          p.vx *= 0.86;
          p.vy *= 0.86;
          p.x += p.vx;
          p.y += p.vy;
        }
        draw();
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -999;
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
