"use client";

import { Children, useEffect, useRef, type ReactNode } from "react";

/**
 * Moves its children around a tilted ellipse centred on the hero portrait.
 *
 * Each child gets a depth from its angle on the ellipse: on the near half it
 * renders above the portrait (z 30); on the far half it drops behind the
 * portrait (z 5, still above the z-0 "MUHAMMAD" headline), slightly smaller
 * and dimmer. So the icons orbit *around* the subject, not just across it.
 *
 * Animation touches only transform, opacity and z-index (no layout). The
 * server render places items with left/top percentages so the first paint is
 * already correct; on mount they switch to left:0/top:0 + translate in px.
 *
 * Children must sit in the same stacking context as the portrait (z-10). This
 * wrapper is absolutely positioned with no z-index or transform, so it adds no
 * stacking context of its own.
 */
export interface HeroOrbitProps {
  children: ReactNode;
  /** Seconds per revolution. */
  period?: number;
  /** Ellipse centre, % of the container. */
  cx?: number;
  cy?: number;
  /** Ellipse radii, % of the container. */
  rx?: number;
  ry?: number;
  /** Ellipse tilt in degrees. */
  tilt?: number;
  /** Positions/sizes the orbit box (default: fill the parent). Must not set z-index or transform. */
  className?: string;
  /** Class for each icon slot (sets the icon width). */
  itemClassName?: string;
}

const Z_BACK = 5;
const Z_FRONT = 30;

type Ellipse = { cx: number; cy: number; rx: number; ry: number; tilt: number };

/** Position in % of the box plus depth-derived scale/opacity/z. */
function orbitPoint(angle: number, o: Ellipse) {
  const ex = o.rx * Math.cos(angle);
  const ey = o.ry * Math.sin(angle);
  const t = (o.tilt * Math.PI) / 180;
  const depth = Math.sin(angle); // -1 far, +1 near
  const near = (depth + 1) / 2;
  return {
    x: o.cx + ex * Math.cos(t) - ey * Math.sin(t),
    y: o.cy + ex * Math.sin(t) + ey * Math.cos(t),
    scale: 0.86 + 0.18 * near,
    opacity: 0.7 + 0.3 * near,
    z: depth > -0.05 ? Z_FRONT : Z_BACK,
  };
}

// Round so server-rendered and client-computed styles serialize identically.
const r = (n: number) => Math.round(n * 100) / 100;

/** Initial (SSR) style: percentage placement. */
function initialStyle(angle: number, o: Ellipse) {
  const p = orbitPoint(angle, o);
  return {
    left: `${r(p.x)}%`,
    top: `${r(p.y)}%`,
    transform: `translate(-50%, -50%) scale(${r(p.scale)})`,
    opacity: String(r(p.opacity)),
    zIndex: p.z,
  };
}

export function HeroOrbit({
  children,
  period = 56,
  cx = 50,
  cy = 46,
  rx = 40,
  ry = 20,
  tilt = -8,
  className = "absolute inset-0",
  itemClassName = "w-[clamp(72px,11vw,150px)]",
}: HeroOrbitProps) {
  const items = Children.toArray(children);
  const count = items.length;
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const opts = { cx, cy, rx, ry, tilt };

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const o = { cx, cy, rx, ry, tilt };
    let box = { w: wrap.clientWidth, h: wrap.clientHeight };
    const ro = new ResizeObserver(() => {
      box = { w: wrap.clientWidth, h: wrap.clientHeight };
    });
    ro.observe(wrap);

    // Switch from % placement to transform-only placement.
    refs.current.forEach((el) => {
      if (!el) return;
      el.style.left = "0px";
      el.style.top = "0px";
    });

    let raf = 0;
    let visible = true;
    let elapsed = 0;
    let last = performance.now();

    const tick = (now: number) => {
      elapsed += (now - last) / 1000;
      last = now;
      const base = (elapsed / period) * Math.PI * 2;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const p = orbitPoint(base + (i / count) * Math.PI * 2, o);
        const px = (p.x / 100) * box.w;
        const py = (p.y / 100) * box.h;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${p.scale.toFixed(3)})`;
        el.style.opacity = p.opacity.toFixed(3);
        el.style.zIndex = String(p.z);
      });
      raf = requestAnimationFrame(tick);
    };

    // Pause while the hero is off-screen.
    const io = new IntersectionObserver(([entry]) => {
      const next = entry.isIntersecting;
      if (next && !visible) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!next && visible) {
        cancelAnimationFrame(raf);
      }
      visible = next;
    });
    io.observe(wrap);

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [count, period, cx, cy, rx, ry, tilt]);

  return (
    <div ref={wrapRef} aria-hidden className={`pointer-events-none ${className}`}>
      {items.map((child, i) => (
        <div
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={`absolute will-change-transform ${itemClassName}`}
          style={initialStyle((i / count) * Math.PI * 2, opts)}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
