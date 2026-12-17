"use client";

import { useEffect } from "react";

/**
 * One document-level helper for every interactive Panel. Renders nothing.
 *
 * Touch devices (no hover): sets `data-lit` on the panel crossing the middle band of the
 * screen while scrolling, which triggers the same `lit:` copper state that hover gives on
 * desktop. (Mouse devices need nothing: `lit:` is a real hover there.)
 */
export function PanelPointer() {
  useEffect(() => {
    // Touch: light the panel(s) inside the middle 20% of the viewport.
    let observer: IntersectionObserver | null = null;
    let idle = 0;
    // Start only after load + an idle tick: tagging a panel before React has hydrated its
    // part of the page (later Suspense boundaries) causes a hydration mismatch on data-lit.
    const start = () => {
      idle = window.setTimeout(observeLit, 200);
    };
    const observeLit = () => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (entry.isIntersecting) el.dataset.lit = "";
            else delete el.dataset.lit;
          }
        },
        { rootMargin: "-40% 0px -40% 0px" },
      );
      document.querySelectorAll("[data-panel-interactive]").forEach((el) => observer?.observe(el));
    };
    const touch = window.matchMedia("(hover: none)").matches;
    if (touch) {
      if (document.readyState === "complete") start();
      else window.addEventListener("load", start, { once: true });
    }

    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(idle);
      observer?.disconnect();
    };
  }, []);

  return null;
}
