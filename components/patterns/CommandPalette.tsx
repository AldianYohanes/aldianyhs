"use client";

// Press K (or / , or Ctrl+K) to jump to a sheet or a project, or run a small action. Keyboard first:
// arrows move, Enter runs, Escape closes, and focus returns to where it was.

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export interface PaletteItem {
  id: string;
  group: string;
  label: string;
  /** A link to follow. */
  href?: string;
  /** Or a built-in action. */
  run?: "theme" | "language" | "email";
}

interface Props {
  locale: string;
  other: string;
  email: string;
  items: PaletteItem[];
  labels: { hint: string; placeholder: string; empty: string };
}

export default function CommandPalette({ locale, other, email, items, labels }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const back = useRef<HTMLElement | null>(null);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((i) => !s || `${i.label} ${i.group}`.toLowerCase().includes(s));
  }, [q, items]);

  const show = () => {
    back.current = document.activeElement as HTMLElement | null;
    setQ("");
    setSel(0);
    setOpen(true);
  };
  const hide = () => {
    setOpen(false);
    back.current?.focus?.();
  };

  const run = (item: PaletteItem) => {
    setOpen(false);
    if (item.run === "theme") {
      const cur = document.documentElement.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("th", next);
      } catch {
        /* a saved choice is a nicety */
      }
    } else if (item.run === "language") {
      router.push(pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${other}`));
    } else if (item.run === "email") {
      navigator.clipboard?.writeText(email).catch(() => undefined);
    } else if (item.href) {
      if (/^https?:/.test(item.href)) window.open(item.href, "_blank", "noopener,noreferrer");
      else router.push(item.href);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable='true']");
      const k = e.key.toLowerCase();
      if (k === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (open) hide();
        else show();
      } else if (!typing && !open && !e.metaKey && !e.ctrlKey && !e.altKey && (k === "k" || k === "/")) {
        e.preventDefault();
        show();
      } else if (k === "escape" && open) {
        hide();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [sel, shown]);

  const onInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => Math.min(shown.length - 1, s + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => Math.max(0, s - 1));
    } else if (e.key === "Enter" && shown[sel]) {
      e.preventDefault();
      run(shown[sel]);
    }
  };

  return (
    <>
      <button type="button" className="pal-hint" onClick={show} aria-haspopup="dialog" aria-keyshortcuts="K">
        <kbd>K</kbd> {labels.hint}
      </button>
      {open && (
        <div
          className="pal"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) hide();
          }}
        >
          <div className="pal-box" role="dialog" aria-modal="true" aria-label={labels.hint}>
            <input
              ref={input}
              className="pal-input"
              role="combobox"
              aria-expanded="true"
              aria-controls="pal-list"
              aria-activedescendant={shown[sel] ? `pal-${shown[sel].id}` : undefined}
              value={q}
              placeholder={labels.placeholder}
              onChange={(e) => {
                setQ(e.target.value);
                setSel(0);
              }}
              onKeyDown={onInput}
              spellCheck={false}
              autoComplete="off"
            />
            <ul id="pal-list" ref={list} className="pal-list" role="listbox">
              {shown.length === 0 && <li className="pal-empty">{labels.empty}</li>}
              {shown.map((i, n) => {
                const head = n === 0 || shown[n - 1].group !== i.group;
                return (
                  <li key={i.id} role="presentation">
                    {head && <p className="pal-group">{i.group}</p>}
                    <div
                      id={`pal-${i.id}`}
                      role="option"
                      aria-selected={n === sel}
                      className="pal-item"
                      onMouseEnter={() => setSel(n)}
                      onClick={() => run(i)}
                    >
                      {i.label}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
