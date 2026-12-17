"use client";

import { useEffect, useRef } from "react";

/**
 * Hero depth: writes the cursor position into --hx / --hy (-1..1, eased) on the hero stage.
 * globals.css turns them into a per-layer `translate` (back name 6px, portrait 12px,
 * front name 20px, icons 30px), so the layers separate as the cursor moves.
 * Also writes --lx / --ly: the unit direction from the portrait's centre to the cursor, which
 * places the copper rim light (.hero-rim) on the side of the silhouette facing the cursor.
 * It keeps the last direction when the cursor leaves. Touch devices get a CSS drift instead.
 * Mouse only, paused while the hero is off-screen, off under prefers-reduced-motion.
 */
export function HeroParallax() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = ref.current?.parentElement;
    if (!stage) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const portrait = stage.querySelector<HTMLElement>(".hero-portrait");
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    // light direction: starts top-right, as the CSS fallback does
    const light = { x: 0.7, y: -0.7 };
    const lightNow = { x: 0.7, y: -0.7 };
    let raf = 0;
    let visible = true;

    const tick = () => {
      raf = 0;
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      lightNow.x += (light.x - lightNow.x) * 0.1;
      lightNow.y += (light.y - lightNow.y) * 0.1;
      stage.style.setProperty("--hx", now.x.toFixed(4));
      stage.style.setProperty("--hy", now.y.toFixed(4));
      stage.style.setProperty("--lx", lightNow.x.toFixed(4));
      stage.style.setProperty("--ly", lightNow.y.toFixed(4));
      const moving =
        Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.001 ||
        Math.abs(light.x - lightNow.x) + Math.abs(light.y - lightNow.y) > 0.001;
      if (moving) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (portrait) {
        const r = portrait.getBoundingClientRect();
        // the face sits in the upper part of the cutout
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.35);
        const len = Math.hypot(dx, dy);
        if (len > 1) {
          light.x = dx / len;
          light.y = dy / len;
        }
      }
      wake();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      wake();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    observer.observe(stage);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <span ref={ref} hidden />;
}
