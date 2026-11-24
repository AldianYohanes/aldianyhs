"use client";

// Loads the field after the page has painted, so it never competes with LCP (CLAUDE.md rule 17).

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const AsciiField = dynamic(() => import("./AsciiField"), { ssr: false });

export default function AsciiFieldLoader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(() => setReady(true), { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(id);
  }, []);

  return ready ? <AsciiField /> : null;
}
