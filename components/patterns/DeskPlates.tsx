"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties, type MouseEvent, type PointerEvent } from "react";

export interface DeskItem {
  slug: string;
  name: string;
  href: string;
  src: string;
  w: number;
  h: number;
  stage: string;
  tech: string;
}

/**
 * Plates lying on a desk. Drag one like a sheet of paper; the one you touch goes to the top.
 * A press that barely moves is still a click and opens the project. Positions are CSS variables written
 * straight to the element, so dragging never re-renders React.
 */
export default function DeskPlates({ items, drag }: { items: DeskItem[]; drag: string }) {
  const top = useRef(items.length + 1);
  const hold = useRef<{ el: HTMLElement; x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null);

  const down = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    top.current += 1;
    el.style.zIndex = String(top.current);
    hold.current = {
      el,
      x: e.clientX,
      y: e.clientY,
      ox: parseFloat(el.style.getPropertyValue("--dx")) || 0,
      oy: parseFloat(el.style.getPropertyValue("--dy")) || 0,
      moved: false,
    };
  };
  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    const h = hold.current;
    if (!h) return;
    const dx = e.clientX - h.x;
    const dy = e.clientY - h.y;
    if (!h.moved && Math.hypot(dx, dy) > 5) {
      h.moved = true;
      h.el.dataset.drag = "true";
    }
    if (h.moved) {
      const clamp = (v: number) => Math.max(-320, Math.min(320, v));
      h.el.style.setProperty("--dx", `${clamp(h.ox + dx)}px`);
      h.el.style.setProperty("--dy", `${clamp(h.oy + dy)}px`);
    }
  };
  const up = () => {
    const h = hold.current;
    hold.current = null;
    if (!h) return;
    delete h.el.dataset.drag;
    if (h.moved) {
      h.el.dataset.moved = "true";
      setTimeout(() => delete h.el.dataset.moved, 0);
    }
  };
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.currentTarget.dataset.moved) e.preventDefault();
  };

  return (
    <div className="desk">
      {items.map((p, i) => (
        <Link
          key={p.slug}
          href={p.href}
          className="desk-plate"
          draggable={false}
          data-tech={p.tech}
          data-cursor={drag}
          style={{ "--i": i, "--stage": p.stage } as CSSProperties}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClick={click}
        >
          <Image src={p.src} width={p.w} height={p.h} alt="" draggable={false} sizes="(min-width: 58rem) 28rem, 70vw" priority={i === 0} />
          <span className="desk-cap">{p.name}</span>
        </Link>
      ))}
    </div>
  );
}
