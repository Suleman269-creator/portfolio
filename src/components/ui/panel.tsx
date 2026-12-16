import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Card shell modelled on the React Bits "ActivityRibbon" (micro) container:
 * 24px radius, no visible border (a 1px ring at 6% white), 20/22/18 padding,
 * 14/20 text with -0.02em tracking and tabular figures. A header row with a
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
/** Hover: copper outline, a soft copper shadow under the lifted card, and the surface step. */
const ringHover =
  "lit:shadow-[0_0_0_1px_var(--copper-ring),0_18px_40px_-24px_var(--copper-drop)] lit:bg-card-lit lit:-translate-y-1 motion-reduce:lit:translate-y-0";
/**
 * Hover fill: a copper spotlight that follows the cursor (--mx/--my, set by
 * PanelPointer) over a copper wash; both rise from the bottom edge (clip-path reveal, so it
 * keeps the 24px corners). It sits on ::after at z -1 inside the panel's own
 * stacking context (`isolate`), so it paints above the card surface and below
 * the content.
 */
const fill =
  "isolate after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:bg-[radial-gradient(280px_circle_at_var(--mx,50%)_var(--my,100%),var(--copper-spot),transparent_70%),linear-gradient(to_top,var(--copper-wash),rgba(122,82,54,0.06)_60%,rgba(122,82,54,0.02))] after:[clip-path:inset(100%_0_0_0_round_24px)] after:transition-[clip-path] after:duration-500 after:ease-[var(--ease)] motion-reduce:after:transition-none lit:after:[clip-path:inset(0_0_0_0_round_24px)]";
/** Text follows the fill: titles and readouts turn light copper, icons copper, body text lifts. */
const textShift =
  "[&_h3]:transition-colors [&_h3]:duration-300 lit:[&_h3]:!text-copper-soft [&_[data-readout]]:transition-colors [&_[data-readout]]:duration-300 lit:[&_[data-readout]]:!text-copper-soft [&_[data-panel-icon]]:transition-colors [&_[data-panel-icon]]:duration-300 lit:[&_[data-panel-icon]]:!text-copper [&_.type-body]:transition-colors [&_.type-body]:duration-300 lit:[&_.type-body]:!text-foreground/85";
/** Faint copper light along the top edge, shown on hover. */
const topGlow =
  "before:pointer-events-none before:absolute before:inset-x-8 before:top-0 before:h-px before:bg-[linear-gradient(90deg,transparent,rgba(212,145,94,0.7),transparent)] before:opacity-0 before:transition-opacity before:duration-150 lit:before:opacity-100";

export function Panel({
  className,
  interactive = false,
  current = false,
  flush = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** Hover ring step for clickable/hoverable panels. */
  interactive?: boolean;
  /** The current/primary item (current role, primary focus): copper outline at rest. */
  current?: boolean;
  /** No padding (for panels whose content handles its own insets). */
  flush?: boolean;
}) {
  return (
    <div
      className={cn(
        // reveal: scroll fade in/out (globals.css)
        "reveal relative rounded-[24px] bg-card text-sm leading-5 tracking-[-0.02em] tabular-nums",
        current ? ringCopper : ring,
        !flush && "px-[22px] pt-5 pb-[18px]",
        interactive &&
          cn(
            ringHover,
            topGlow,
            fill,
            textShift,
            "transition-[box-shadow,background-color,translate] duration-300 ease-[var(--ease)]",
          ),
        className,
      )}
      data-panel-interactive={interactive || undefined}
      {...props}
    >
      {children}
    </div>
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
      className={cn("text-[34px] leading-10 font-medium tracking-[-0.055em] text-foreground", className)}
    >
      {children}
    </div>
  );
}
