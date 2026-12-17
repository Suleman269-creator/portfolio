import type { LucideIcon } from "lucide-react";
import TiltedCard from "@/components/TiltedCard";
import { cn } from "@/lib/utils";

/**
 * Card shell modelled on the React Bits "ActivityRibbon" (micro) container:
 * 24px radius, no visible border (a 1px ring at 6% white), 20/22/18 padding,
 * 14/20 text with -0.02em tracking. Tabular figures only on readouts: on the whole card,
 * Inter's tnum also widens hyphens ("Multi - agent"). A header row with a
 * 16px muted icon + 13px medium label on the left and an optional chip on the
 * right; an optional large readout below.
 *
 * Nested radius: anything inset inside a Panel with 8px padding uses 16px.
 */

const ring = "shadow-[0_0_0_1px_var(--hairline)]";
/**
 * Copper outline (--copper-ring): permanent on `current`, "lit" for `interactive`.
 * `lit:` = hover on mouse devices, or `data-lit` on touch devices (set by PanelPointer
 * on the card crossing the middle of the screen), so phones get the same animation.
 */
const ringCopper = "shadow-[0_0_0_1px_var(--copper-ring)]";
/**
 * Hover: copper outline and the surface step, nothing else. The cursor spotlight, rising copper
 * wash, copper drop glow and top-edge light were removed: they read as generic AI-site styling.
 */
const ringHover = "lit:shadow-[0_0_0_1px_var(--copper-ring)] lit:bg-card-lit";
/** Text follows: titles and readouts turn light copper, the header icon copper. */
const textShift =
  "[&_h3]:transition-colors [&_h3]:duration-300 lit:[&_h3]:!text-copper-soft [&_[data-readout]]:transition-colors [&_[data-readout]]:duration-300 lit:[&_[data-readout]]:!text-copper-soft [&_[data-panel-icon]]:transition-colors [&_[data-panel-icon]]:duration-300 lit:[&_[data-panel-icon]]:!text-copper";

export function Panel({
  className,
  interactive = false,
  current = false,
  flush = false,
  tilt = true,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** Hover ring step for clickable/hoverable panels. */
  interactive?: boolean;
  /** The current/primary item (current role, primary focus): copper outline at rest. */
  current?: boolean;
  /** No padding (for panels whose content handles its own insets). */
  flush?: boolean;
  /**
   * Wrap in React Bits TiltedCard (fluid mode): the card tilts toward the cursor, with a faint
   * neutral edge light and a shadow that grows as it lifts. On by default for every card.
   */
  tilt?: boolean;
}) {
  const card = (
    <div
      className={cn(
        "relative rounded-[24px] bg-card text-sm leading-5 tracking-[-0.02em]",
        current ? ringCopper : ring,
        !flush && "px-[22px] pt-5 pb-[18px]",
        interactive &&
          cn(
            ringHover,
            textShift,
            "transition-[box-shadow,background-color] duration-150 ease-[var(--ease)]",
          ),
        tilt && "h-full",
        className,
      )}
      data-panel-interactive={interactive || undefined}
      {...props}
    >
      {children}
    </div>
  );
  if (!tilt) return card;
  return (
    <TiltedCard
      fluid
      containerHeight="100%"
      radius={24}
      rotateAmplitude={6}
      scaleOnHover={1.02}
      perspective={1000}
      glare={0.12}
      shadow={0.45}
      intro={false}
      gyroscope={false}
      showTooltip={false}
    >
      {card}
    </TiltedCard>
  );
}

export function PanelHeader({
  icon: Icon,
  label,
  chip,
  className,
}: {
  icon?: LucideIcon;
  label: React.ReactNode;
  chip?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <span className="flex min-w-0 items-center gap-2 text-[13px] leading-[22px] font-medium text-foreground">
        {Icon && (
          <Icon aria-hidden data-panel-icon className="size-4 shrink-0 text-icon-tint" strokeWidth={1.6} />
        )}
        <span className="truncate">{label}</span>
      </span>
      {chip}
    </div>
  );
}

/** Small status chip: background is its own text color at 10%. */
export function PanelChip({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "copper" | "up";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[color-mix(in_srgb,currentColor_10%,transparent)] px-2 py-[3px] text-xs leading-4 font-medium tracking-[-0.01em]",
        tone === "neutral" && "text-muted-foreground",
        tone === "copper" && "text-copper",
        tone === "up" && "text-positive",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Large readout: 34/40, medium, -0.055em. */
export function PanelReadout({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      data-readout
      className={cn("text-[34px] leading-10 font-medium tracking-[-0.055em] text-foreground tabular-nums", className)}
    >
      {children}
    </div>
  );
}
