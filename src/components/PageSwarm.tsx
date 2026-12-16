"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import SwarmCursor from "@/components/SwarmCursor";
import { useIsLight } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

/**
 * A subtle copper swarm behind every section between the hero and Contact.
 *
 * - One viewport-sized canvas, `fixed` at z -1: it never grows with the page, and the
 *   cards (opaque `bg-card`) and the dark bands (nav, hero, Contact) sit over it.
 * - Runs only while the hero and Contact are mostly off screen (Contact has its own,
 *   brighter swarm); otherwise `enabled={false}` stops its animation loop entirely.
 * - Fewer particles on phones. Light theme switches the swarm to its light-background mode.
 */

const phoneQuery = "(max-width: 767px)";
const subscribePhone = (onChange: () => void) => {
  const mq = window.matchMedia(phoneQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

export function PageSwarm() {
  const light = useIsLight();
  const phone = useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(phoneQuery).matches,
    () => false,
  );
  const [active, setActive] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("home");
    const contact = document.getElementById("contact");
    if (!hero || !contact) return;
    const shown = new Map<Element, boolean>([
      [hero, true],
      [contact, false],
    ]);
    // "Shown" = more than a third of the band is in view.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) shown.set(entry.target, entry.intersectionRatio > 0.33);
        setActive(!shown.get(hero) && !shown.get(contact));
      },
      { threshold: [0, 0.33, 0.34, 1] },
    );
    observer.observe(hero);
    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 transition-opacity duration-500 ease-[var(--ease)]",
        active ? (light ? "opacity-50" : "opacity-60") : "opacity-0",
      )}
    >
      <SwarmCursor
        enabled={active}
        lightMode={light}
        color={light ? "#b06f3b" : "#d4915e"}
        accentColor={light ? "#94572a" : "#f2c9a4"}
        count={phone ? 90 : 180}
        size={phone ? 2.4 : 2.8}
        spread={phone ? 70 : 110}
        swirl={0.5}
        tail={0.5}
        depth={0.35}
        idle="roam"
        clickEffect="burst"
      />
    </div>
  );
}
