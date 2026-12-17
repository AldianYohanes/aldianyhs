"use client";

// Small, purposeful behaviour layered over server-rendered markup. Nothing here is needed to read the page:
// without JavaScript, or with reduced motion, everything is simply visible and still.

import { usePathname } from "next/navigation";
import { useEffect } from "react";

interface Labels {
  filterBy: string;
  projectsUse: string;
  clear: string;
  copied: string;
}

const REVEAL = [
  ".sheet-head",
  ".projects-head",
  ".proof li",
  ".pcard",
  ".cert",
  ".job",
  ".skill-group",
  ".contact-list li",
  ".d-head > *",
  ".d-visual",
  ".d-sec > h2",
  ".hl-grid li",
  ".layer",
  ".story-item",
  ".d-meta > div",
  ".pills li",
].join(",");

const INTERACTIVE = "a, button, summary, .job, [data-cursor]";

// A leading number, grouped in either locale ("7,316", "48.000") or plain, then any suffix.
const NUMBER = /^(\d{1,3}(?:[.,]\d{3})+|\d+)(.*)$/;

function countUp(el: HTMLElement) {
  const final = el.dataset.final ?? "";
  const m = final.match(NUMBER);
  if (!m) return;
  const n = Number(m[1].replace(/[.,]/g, ""));
  const separator = m[1].match(/[.,]/)?.[0] ?? "";
  const suffix = m[2];
  const format = (v: number) => String(v).replace(/\B(?=(\d{3})+$)/g, separator);
  const t0 = performance.now();
  const tick = (now: number) => {
    const k = Math.min(1, (now - t0) / 900);
    el.textContent = k < 1 ? `${format(Math.round(n * (1 - Math.pow(1 - k, 3))))}${suffix}` : final;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export default function Interactions({ locale, labels }: { locale: string; labels: Labels }) {
  const pathname = usePathname();

  useEffect(() => {
    const cleanups: (() => void)[] = [];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Sections and cards arrive as they scroll into view; numbers count up; rules draw themselves.
    if (!calm) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            (e.target as HTMLElement).dataset.reveal = "in";
            io.unobserve(e.target);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
      );
      document.querySelectorAll<HTMLElement>(REVEAL).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight * 0.9) return; // already on screen, or above it
        const siblings = el.parentElement ? [...el.parentElement.children] : [];
        el.style.setProperty("--ri", String(Math.min(Math.max(siblings.indexOf(el), 0), 6)));
        el.dataset.reveal = "pending";
        io.observe(el);
      });
      cleanups.push(() => io.disconnect());

      const cio = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            countUp(e.target as HTMLElement);
            cio.unobserve(e.target);
          }
        },
        { threshold: 0.6 },
      );
      document.querySelectorAll<HTMLElement>(".stats strong").forEach((el) => {
        const text = el.textContent ?? "";
        const m = text.match(NUMBER);
        if (!m || /[-‑–]/.test(text)) return;
        el.dataset.final = text;
        const suffix = m[2];
        if (el.getBoundingClientRect().top < innerHeight * 0.9) {
          countUp(el);
        } else {
          el.textContent = `0${suffix}`;
          cio.observe(el);
        }
      });
      cleanups.push(() => cio.disconnect());
    }

    // Plates lean toward the pointer a few degrees.
    if (!calm && fine) {
      document.querySelectorAll<HTMLElement>(".pcard .stage, .d-visual").forEach((el) => {
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
          el.style.setProperty("--rx", `${-((e.clientY - r.top) / r.height - 0.5) * 7}deg`);
        };
        const leave = () => {
          el.style.setProperty("--rx", "0deg");
          el.style.setProperty("--ry", "0deg");
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });
    }

    // A ring that follows the real cursor (the real one stays). It grows over things you can press.
    if (!calm && fine) {
      const ring = document.createElement("div");
      ring.className = "cursor";
      ring.setAttribute("aria-hidden", "true");
      const tag = document.createElement("span");
      ring.appendChild(tag);
      document.body.appendChild(ring);
      let x = -100;
      let y = -100;
      let tx = -100;
      let ty = -100;
      let raf = 0;
      const loop = () => {
        x += (tx - x) * 0.22;
        y += (ty - y) * 0.22;
        ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        raf = requestAnimationFrame(loop);
      };
      const read = (target: Element | null) => {
        const hit = target?.closest<HTMLElement>(INTERACTIVE) ?? null;
        const label = hit?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
        ring.dataset.state = hit ? "link" : "";
        if (tag.textContent !== label) tag.textContent = label;
      };
      const move = (e: PointerEvent) => {
        tx = e.clientX;
        ty = e.clientY;
        ring.dataset.on = "1";
        read(e.target as Element);
      };
      // The page can scroll under a still cursor, so look again at what is under it.
      const rescan = () => {
        if (ring.dataset.on) read(document.elementFromPoint(tx, ty));
      };
      const leave = () => delete ring.dataset.on;
      addEventListener("scroll", rescan, { passive: true });
      addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("mouseleave", leave);
      raf = requestAnimationFrame(loop);
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        removeEventListener("scroll", rescan);
        removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("mouseleave", leave);
        ring.remove();
      });
    }

    // Reading progress: a thin line across the top.
    {
      const bar = document.createElement("div");
      bar.className = "progress";
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);
      let queued = false;
      const update = () => {
        const h = document.documentElement.scrollHeight - innerHeight;
        bar.style.setProperty("--p", h > 0 ? String(scrollY / h) : "0");
        queued = false;
      };
      const onScroll = () => {
        if (!queued) {
          queued = true;
          requestAnimationFrame(update);
        }
      };
      addEventListener("scroll", onScroll, { passive: true });
      update();
      cleanups.push(() => {
        removeEventListener("scroll", onScroll);
        bar.remove();
      });
    }

    // Click a tool anywhere: the projects that use it light up and the rest fade.
    {
      let active: string | null = null;
      const bar = document.createElement("div");
      bar.className = "filter-bar";
      bar.hidden = true;
      bar.setAttribute("role", "status");
      document.body.appendChild(bar);

      const apply = (name: string | null) => {
        active = name;
        let count = 0;
        document.querySelectorAll<HTMLElement>("[data-tech]").forEach((el) => {
          if (!name) {
            delete el.dataset.match;
            return;
          }
          const hit = (el.dataset.tech ?? "").split("|").includes(name);
          el.dataset.match = hit ? "yes" : "no";
          if (hit && el.matches(".pcard")) count += 1;
        });
        document.querySelectorAll<HTMLElement>(".chip-btn").forEach((b) => {
          const on = !!name && b.dataset.name === name;
          b.dataset.on = on ? "true" : "false";
          b.setAttribute("aria-pressed", String(on));
        });
        if (!name) {
          bar.hidden = true;
          bar.replaceChildren();
          return;
        }
        const left = document.createElement("span");
        left.textContent = `${labels.filterBy}: ${name}`;
        const mid = document.createElement("span");
        mid.className = "filter-count";
        mid.textContent = `${count} ${labels.projectsUse}`;
        const clear = document.createElement("button");
        clear.type = "button";
        clear.textContent = `${labels.clear} ×`;
        clear.addEventListener("click", () => apply(null));
        bar.replaceChildren(left, mid, clear);
        bar.hidden = false;
      };

      const onClick = (e: MouseEvent) => {
        const b = (e.target as Element).closest<HTMLElement>(".chip-btn[data-name]");
        if (!b) return;
        const name = b.dataset.name ?? "";
        if (!document.querySelector("[data-tech]")) {
          location.href = `/${locale}?tech=${encodeURIComponent(name)}#business`;
          return;
        }
        apply(active === name ? null : name);
        if (active && b.closest(".skill-group, .marquee")) {
          document.querySelector(".pcard[data-match='yes']")?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
        }
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && active) apply(null);
      };
      document.addEventListener("click", onClick);
      document.addEventListener("keydown", onKey);
      const fromUrl = new URLSearchParams(location.search).get("tech");
      if (fromUrl) apply(fromUrl);
      cleanups.push(() => {
        document.removeEventListener("click", onClick);
        document.removeEventListener("keydown", onKey);
        bar.remove();
      });
    }

    // Contact: the email copies with a short confirmation (a modified click still opens the mail app).
    // Experience: a click anywhere on a job opens or closes its details.
    {
      const onClick = (e: MouseEvent) => {
        const target = e.target as Element;
        const mail = target.closest<HTMLAnchorElement>('.contact-list a[href^="mailto:"]');
        if (mail && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0 && navigator.clipboard) {
          e.preventDefault();
          navigator.clipboard
            .writeText(mail.getAttribute("href")!.slice(7))
            .then(() => {
              const m = mail.querySelector<HTMLElement>(".m");
              if (!m) return;
              const original = m.dataset.orig ?? m.textContent ?? "";
              m.dataset.orig = original;
              m.textContent = labels.copied;
              mail.dataset.copied = "true";
              setTimeout(() => {
                m.textContent = original;
                delete mail.dataset.copied;
              }, 1800);
            })
            .catch(() => {
              location.href = mail.href;
            });
          return;
        }
        const job = target.closest<HTMLElement>(".job");
        if (job && !target.closest("details, a")) {
          const d = job.querySelector("details");
          if (d) d.open = !d.open;
        }
      };
      document.addEventListener("click", onClick);
      cleanups.push(() => document.removeEventListener("click", onClick));
    }

    // Project page: the layer in the middle of the screen lights its node in the diagram; the index bar follows the section.
    {
      const layers = document.querySelectorAll<HTMLElement>(".layer[data-node]");
      if (layers.length) {
        const send = (el: HTMLElement | null) => {
          layers.forEach((l) => (l.dataset.active = l === el ? "true" : "false"));
          const diagram = (el ?? layers[0]).dataset.diagram;
          dispatchEvent(new CustomEvent("diagram:focus", { detail: { diagram, node: el?.dataset.node ?? null } }));
        };
        let current: HTMLElement | null = null;
        const lio = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              const el = e.target as HTMLElement;
              if (e.isIntersecting) {
                current = el;
                send(el);
              } else if (current === el) {
                current = null;
                send(null);
              }
            }
          },
          { rootMargin: "-42% 0px -42% 0px" },
        );
        layers.forEach((l) => lio.observe(l));
        const over = (e: PointerEvent) => {
          const el = (e.target as Element).closest<HTMLElement>(".layer[data-node]");
          if (el) send(el);
        };
        document.addEventListener("pointerover", over);
        cleanups.push(() => {
          lio.disconnect();
          document.removeEventListener("pointerover", over);
        });
      }
      const links = [...document.querySelectorAll<HTMLAnchorElement>(".d-toc a")];
      if (links.length) {
        const targets = links
          .map((a) => document.querySelector<HTMLElement>(a.getAttribute("href") ?? ""))
          .map((h) => (h ? h.closest<HTMLElement>("section") ?? h : null))
          .filter((x): x is HTMLElement => !!x);
        const tio = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue;
              links.forEach((a) => {
                if (a.getAttribute("href") === `#${(e.target as HTMLElement).querySelector("[id]")?.id ?? (e.target as HTMLElement).id}`) a.setAttribute("aria-current", "true");
                else a.removeAttribute("aria-current");
              });
            }
          },
          { rootMargin: "-25% 0px -65% 0px" },
        );
        targets.forEach((t) => tio.observe(t));
        cleanups.push(() => tio.disconnect());
      }
    }

    return () => cleanups.forEach((fn) => fn());
  }, [pathname, locale, labels]);

  return null;
}
