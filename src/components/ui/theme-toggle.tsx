"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/**
 * Dark (default) / light theme switch. The theme is a class on <html> ("dark" or
 * "light"), saved in localStorage under "theme" and applied before first paint by
 * the inline script in layout.tsx. The nav, hero and Contact stay dark in both
 * themes (they carry their own "dark" class).
 */

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isLight = () => document.documentElement.classList.contains("light");

/** True while the light theme is on. Server render and hydration assume dark, the default. */
export function useIsLight() {
  return useSyncExternalStore(subscribe, isLight, () => false);
}

export function ThemeToggle({ className, boxed }: { className?: string; boxed?: boolean }) {
  const light = useIsLight();

  const toggle = () => {
    const root = document.documentElement.classList;
    const next = light ? "dark" : "light";
    root.remove(light ? "light" : "dark");
    root.add(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // private mode: the choice just isn't remembered
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      aria-pressed={light}
      className={cn(
        "flex items-center justify-center rounded-lg text-muted-foreground transition-[color,background-color,box-shadow] duration-150 ease-[var(--ease)] hover:bg-secondary hover:text-copper focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none active:scale-[0.98]",
        boxed
          ? "size-10 bg-card/80 text-foreground/80 shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:shadow-[0_0_0_1px_var(--copper-ring)]"
          : "size-9",
        className,
      )}
    >
      {light ? (
        <Moon aria-hidden className="size-[18px]" strokeWidth={1.6} />
      ) : (
        <Sun aria-hidden className="size-[18px]" strokeWidth={1.6} />
      )}
    </button>
  );
}
