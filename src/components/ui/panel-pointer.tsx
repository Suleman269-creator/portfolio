"use client";

import { useEffect } from "react";

/**
 * One document-level helper for every interactive Panel. Renders nothing.
 *
 * - Mouse devices: writes the pointer position into --mx / --my on the hovered
 *   panel, so its copper spotlight (see panel.tsx) follows the cursor.
 * - Touch devices (no hover): sets `data-lit` on the panel crossing the middle
 *   band of the screen while scrolling, which triggers the same `lit:` copper
 *   state that hover gives on desktop.
 */
export function PanelPointer() {
  useEffect(() => {
    let frame = 0;
    let last: PointerEvent | null = null;

    const apply = () => {
      frame = 0;
      if (!last) return;
      const target = (last.target as Element | null)?.closest?.<HTMLElement>("[data-panel-interactive]");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${last.clientX - rect.left}px`);
      target.style.setProperty("--my", `${last.clientY - rect.top}px`);
    };

    const onMove = (event: PointerEvent) => {
      last = event;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    document.addEventListener("pointermove", onMove, { passive: true });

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
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
      window.removeEventListener("load", start);
      window.clearTimeout(idle);
      observer?.disconnect();
    };
  }, []);

  return null;
}
