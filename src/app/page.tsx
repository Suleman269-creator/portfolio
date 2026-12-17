import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Bot,
  BriefcaseBusiness,
  CalendarDays,
  ChartLine,
  FolderGit2,
  GraduationCap,
  Layers,
  PencilRuler,
  Users,
  type LucideIcon,
} from "lucide-react";
import CountUp from "@/components/CountUp";
import { TracePreview } from "@/components/TracePreview";
import { Button } from "@/components/ui/button";
import { Panel, PanelChip, PanelHeader, PanelReadout } from "@/components/ui/panel";
import { PanelPointer } from "@/components/ui/panel-pointer";
import { GithubIcon, InstagramIcon, LinkedinIcon } from "@/components/ui/social-icons";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SkillIcon, groupIcons } from "@/components/ui/skill-icon";
import SoftAurora from "@/components/SoftAurora";
import SwarmCursor from "@/components/SwarmCursor";
import AnimatedContent from "@/components/AnimatedContent";
import { HeroParallax } from "@/components/hero/HeroParallax";
import TechText from "@/components/TechText";
import { ResponsivePicture } from "@/components/ui/ResponsivePicture";
import { cn } from "@/lib/utils";
import type { ImageKey } from "@/lib/image-manifest";
import {
  certifications,
  competencies,
  education,
  experience,
  expertise,
  leadership,
  profile,
  projects,
  stats,
} from "@/content/cv";

const nav = [
  { label: "Home", href: "#home" },
  { label: "Expertise", href: "#expertise" },
  { label: "Experience", href: "#experience" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

const socials = [
  { label: "Instagram", href: profile.instagram, Icon: InstagramIcon },
  { label: "LinkedIn", href: profile.linkedin, Icon: LinkedinIcon },
  { label: "GitHub", href: profile.github, Icon: GithubIcon },
];

/**
 * Floating 3D icons around the hero: fixed spots (% of the stage), each with
 * its own tilt, duration and phase so they never move in sync.
 */
const heroIcons: {
  key: ImageKey;
  x: string;
  y: string;
  /** phone/tablet position (below md): three above MUHAMMAD, two beside the face; empty = hidden */
  xm: string;
  ym: string;
  r0: string;
  r1: string;
  dur: string;
  delay: string;
}[] = [
  {
    key: "assets/icon-ai-brain",
    x: "11%",
    y: "22%",
    xm: "15%",
    ym: "12%",
    r0: "-6deg",
    r1: "3deg",
    dur: "7s",
    delay: "0s",
  },
  {
    key: "assets/icon-growth-chart",
    x: "7%",
    y: "50%",
    xm: "11%",
    ym: "47%",
    r0: "-4deg",
    r1: "4deg",
    dur: "8s",
    delay: "-2s",
  },
  {
    key: "assets/icon-quality-checklist",
    x: "14%",
    y: "77%",
    xm: "50%",
    ym: "8%",
    r0: "-10deg",
    r1: "-2deg",
    dur: "6.5s",
    delay: "-4s",
  },
  {
    key: "assets/icon-donut-chart",
    x: "89%",
    y: "24%",
    xm: "85%",
    ym: "12%",
    r0: "6deg",
    r1: "-3deg",
    dur: "7.5s",
    delay: "-1s",
  },
  {
    key: "assets/icon-training-growth",
    x: "87%",
    y: "72%",
    xm: "89%",
    ym: "47%",
    r0: "4deg",
    r1: "-4deg",
    dur: "8.5s",
    delay: "-3s",
  },
];

/** Instagram, LinkedIn and GitHub icon links (header from md, hero foot below md). */
function SocialLinks({ className, boxed }: { className?: string; boxed?: boolean }) {
  return (
    <ul aria-label="Social links" className={cn("items-center", boxed ? "gap-2" : "gap-1", className)}>
      {socials.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={cn(
              "flex items-center justify-center rounded-lg text-muted-foreground transition-[color,background-color,box-shadow] duration-150 ease-[var(--ease)] hover:bg-secondary hover:text-copper focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none active:scale-[0.98]",
              // boxed (hero, below md): a card-surface key with a hairline, copper hairline on hover
              boxed
                ? "size-10 bg-card/80 text-foreground/80 shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:shadow-[0_0_0_1px_rgba(212,145,94,0.35)]"
                : "size-9",
            )}
          >
            <Icon className="size-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Total skills listed in the Toolkit (derived from cv.ts). */
const skillCount = competencies.reduce((n, c) => n + c.items.split(", ").length, 0);

const expertiseIcons: LucideIcon[] = [Bot, ChartLine, GraduationCap];
const statIcons: LucideIcon[] = [BriefcaseBusiness, FolderGit2, Users, GraduationCap];

/** Shared horizontal rhythm for every non-hero section. */
const container = "mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12";
/** ~64px between sections on phones, ~120px on desktop; no hairlines. */
const section = "py-8 md:py-[60px]";

/* Scroll entrance for every block after the hero (React Bits AnimatedContent, GSAP
   ScrollTrigger): a 40px rise and fade, both ways. Scrolling down a block rises in from below
   and lifts out at the top; scrolling up it drops in from above and sinks out at the bottom.
   Lists and grids stagger their items. Static under prefers-reduced-motion. */
const rise = { distance: 40, duration: 0.8, ease: "power3.out", once: false } as const;
const riseEach = { ...rise, stagger: 0.08 } as const;

function SectionHeading({ index, title, children }: { index: string; title: string; children?: React.ReactNode }) {
  return (
    <AnimatedContent
      {...rise}
      className={cn(children && "grid gap-4 lg:grid-cols-[1fr_1.2fr] lg:gap-12")}
    >
      <div className="flex flex-col gap-3">
        <p className="type-label flex items-center gap-2">
          <span className="type-mono">{index}</span>
          {title.split("|")[0]}
        </p>
        <h2 className="type-h2">{title.split("|")[1]}</h2>
      </div>
      {/* intro starts level with the heading (label 20px + gap 12px above it) */}
      {children && <div className="lg:pt-8">{children}</div>}
    </AnimatedContent>
  );
}

function Stack({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <li key={s} className="type-mono rounded-lg bg-foreground/[0.05] px-2 py-1 !text-foreground/70">
          {s}
        </li>
      ))}
    </ul>
  );
}

/* React Bits TechText on the hero names (canvas wordmarks in Anton at --F): letters assemble
   from copper specks on load; the letter under the cursor turns into a dashed outline inside a
   copper selection frame; letters can be dragged or clicked (they spring back). MUHAMMAD also
   sweeps on its own while the cursor is away. */
const nameTech = {
  fontSize: "inherit",
  fontWeight: 400,
  letterSpacing: -0.04,
  color: "#F2EFEA",
  accentColor: "#d4915e",
  reveal: "letter",
  dashLength: 4,
  dashGap: 2,
  specks: 15,
  intro: "assemble",
  introDuration: 1.8,
  clickKick: true,
  guides: false,
} as const;

export default function Home() {
  return (
    <div className="relative flex-1">
      {/* NAV (height = --nav-h, used by the hero math) */}
      <PanelPointer />
      {/* nav, hero and Contact carry "dark": they stay the dark studio in both themes */}
      <header className="dark relative z-50 h-[var(--nav-h)] bg-background text-foreground">
        {/* logo, top left: links home; on phones it stands in for the "Home" tab */}
        <a
          href="#home"
          aria-label="Muhammad Suleman Nagri, home"
          className="absolute top-1/2 left-5 z-10 flex -translate-y-1/2 rounded-md transition-opacity duration-150 ease-[var(--ease)] hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none sm:left-8 lg:left-12"
        >
          <ResponsivePicture image="assets/logo" alt="" sizes="40px" priority className="h-6 w-auto" />
        </a>
        {/* phones: tabs sit right of the logo ("Home" hidden); from md: centred */}
        <nav
          aria-label="Primary"
          className={`${container} flex h-full items-center justify-end gap-3 min-[400px]:gap-4 sm:gap-8 md:justify-center`}
        >
          {nav.map((item, i) => (
            <a
              key={item.label}
              href={item.href}
              aria-current={i === 0 ? "page" : undefined}
              className={cn(
                i === 0 && "max-md:hidden",
                "type-label rounded-sm max-[399px]:!text-[12px] transition-colors duration-150 ease-[var(--ease)] hover:!text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none aria-[current=page]:!text-foreground",
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>
        {/* social links, top right from md; below md they sit under the hero role line */}
        <div className="absolute top-1/2 right-5 hidden -translate-y-1/2 items-center gap-1 sm:right-8 md:flex lg:right-12">
          <SocialLinks className="flex" />
          <span aria-hidden className="mx-1 h-5 w-px bg-border" />
          <ThemeToggle />
        </div>
      </header>

      {/* Hero band: dark in both themes. The aurora sits first so the hero paints over it.
          Light theme: the band ends in a clean rounded edge (aurora glowing along the inside)
          instead of a muddy dark-to-paper gradient. */}
      <div className="dark relative bg-background text-foreground [.light_&]:overflow-hidden [.light_&]:rounded-b-[32px]">
        {/* section edge: a soft copper aurora straddling the line where the hero hands over to the
          next section (brightest right on the boundary). Lives outside the hero so the hero's
          overflow clip does not cut it; window-level pointer listeners, so it takes no clicks. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-[-96px] z-0 hidden h-[45%] md:block [mask-image:linear-gradient(to_bottom,transparent,black_40%,black_80%,transparent)]"
        >
          <SoftAurora
            color1="#d4915e"
            color2="#7a5236"
            spectrum={0}
            speed={0.4}
            scale={1.4}
            brightness={0.8}
            bandHeight={0.24}
            bandSpread={0.75}
            noiseAmplitude={0.8}
            layerOffset={0.6}
            opacity={0.75}
            enableMouseInteraction
            mouseInfluence={0.2}
          />
        </div>
        {/* HERO: one screen. Portrait, stacked names, text block, floating icons. */}
        <section
          id="home"
          className="relative isolate flex min-h-[calc(100svh-var(--nav-h))] flex-col justify-center overflow-hidden"
        >
          <div className="hero-stage relative h-[calc(100svh-var(--nav-h))] min-h-[520px] w-full md:h-[min(calc(100svh-var(--nav-h)),130vw)] md:min-h-[420px]">
            {/* cursor depth: --hx/--hy for the per-layer parallax (globals.css) */}
            <HeroParallax />
            {/* studio lamp behind the portrait */}
            <div
              aria-hidden
              className="absolute inset-x-[12%] top-0 bottom-[10%] bg-[radial-gradient(42%_50%_at_50%_40%,rgba(140,84,38,0.5),rgba(60,34,16,0.28)_55%,transparent_80%)]"
            />

            {/* z-0: "MUHAMMAD", partly hidden by the head */}
            <h1 className="sr-only">
              {profile.name}, {profile.role}
            </h1>
            <div aria-hidden className="hero-name-back font-display z-0 text-[#F2EFEA]">
              <TechText text="MUHAMMAD" {...nameTech} sweep speed={0.8} occluder=".hero-portrait img" />
            </div>

            {/* z-10: portrait cutout */}
            <div className="hero-portrait z-10">
              <ResponsivePicture
                image="assets/hero-portrait-cutout"
                alt={profile.name}
                sizes="min(1040px, 94vw, 88vh)"
                priority
                className="w-full"
              />
              {/* copper rim light on the silhouette edge, on the cursor's side (globals.css: hero-rim) */}
              <div
                aria-hidden
                className="hero-rim"
                style={{
                  maskImage:
                    "url(/images/assets/hero-portrait-cutout-1280.webp), url(/images/assets/hero-portrait-cutout-1280.webp)",
                  WebkitMaskImage:
                    "url(/images/assets/hero-portrait-cutout-1280.webp), url(/images/assets/hero-portrait-cutout-1280.webp)",
                }}
              />
            </div>

            {/* z-20: "SULEMAN" in front of the body */}
            <div
              aria-hidden
              className="hero-name-front font-display z-20 text-[#F2EFEA] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]"
            >
              <TechText text="SULEMAN" {...nameTech} sweep={false} />
            </div>

            {/* z-30: floating 3D icons */}
            <div aria-hidden className="pointer-events-none absolute inset-0 z-30">
              {heroIcons.map((icon) => (
                <div
                  key={icon.key}
                  className={cn("hero-icon", !icon.ym && "max-md:hidden")}
                  style={
                    {
                      "--x": icon.x,
                      "--y": icon.y,
                      "--xm": icon.xm,
                      "--ym": icon.ym,
                      "--r0": icon.r0,
                      "--r1": icon.r1,
                      "--dur": icon.dur,
                      "--delay": icon.delay,
                    } as React.CSSProperties
                  }
                >
                  <ResponsivePicture image={icon.key} alt="" sizes="190px" priority className="w-full" />
                </div>
              ))}
            </div>

            {/* z-20: text block under the names */}
            <div className="hero-foot z-20 flex flex-col items-center gap-4 px-5 text-center sm:gap-2">
              {/* phones: roles as chips, the primary role in copper (PanelChip tones) */}
              <ul aria-label="Roles" className="flex max-w-[400px] flex-wrap justify-center gap-2 sm:hidden">
                {profile.heroRoles.map((r, i) => (
                  <li
                    key={r}
                    className={cn(
                      "flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[12px] leading-5 font-medium min-[400px]:h-8 min-[400px]:gap-2 min-[400px]:px-3 min-[400px]:text-[13px]",
                      i === 0
                        ? "bg-copper/10 text-[#f2c9a4] shadow-[0_0_0_1px_rgba(212,145,94,0.35)]"
                        : "bg-card/80 text-foreground shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
                    )}
                  >
                    {i === 0 && <span aria-hidden className="size-1.5 rounded-full bg-copper" />}
                    {r}
                  </li>
                ))}
              </ul>
              {/* wider: the role line as a TechText wordmark (types in, outlines the letter under the
                  cursor). The canvas box is 64px tall for the frame and label; -18px margins keep
                  the line's own 28px in the layout. */}
              <p className="sr-only">{profile.heroRoles.join(" · ")}</p>
              <div
                aria-hidden
                className="-my-[18px] hidden h-16 w-[min(560px,90vw)] text-[clamp(0.9375rem,0.85rem+0.3vw,1.125rem)] font-medium text-foreground sm:block"
              >
                <TechText
                  text={profile.heroRoles.join(" · ")}
                  fontSize="inherit"
                  fontWeight={500}
                  letterSpacing={-0.01}
                  color="#FAFAFA"
                  accentColor="#d4915e"
                  reveal="letter"
                  dashLength={2}
                  dashGap={1.5}
                  strokeWidth={1}
                  specks={8}
                  intro="type"
                  introDuration={1.4}
                  sweep={false}
                />
              </div>
              <div className="flex items-center gap-2 md:hidden">
                <SocialLinks boxed className="flex" />
                <ThemeToggle boxed />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* EXPERTISE */}
      {/* relative: paints above the aurora that spills over the boundary */}
      <section id="expertise" className={`relative ${section}`}>
        <div className={container}>
          <SectionHeading index="01" title="What I do|Specialized expertise">
            <p className="type-body max-w-[60ch]">{profile.summary}</p>
          </SectionHeading>

          <AnimatedContent {...riseEach} className="mt-12 grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
            {expertise.map((item, i) => (
              <Panel key={item.title} interactive current={i === 0} className="flex flex-col">
                <PanelHeader
                  icon={expertiseIcons[i]}
                  label={item.area}
                  chip={<PanelChip tone={i === 0 ? "copper" : "neutral"}>{item.where}</PanelChip>}
                />
                {/* icon sits out of flow, centred on the title, so the title-to-body gap is the same in every card */}
                <div className="relative mt-6 pr-[72px]">
                  <h3 className="text-[22px] leading-7 font-medium tracking-[-0.035em] text-foreground">
                    {item.title}
                  </h3>
                  <ResponsivePicture
                    image={item.icon}
                    alt=""
                    sizes="64px"
                    className="absolute top-1/2 right-0 size-16 -translate-y-1/2"
                  />
                </div>
                <p className="type-body mt-3">{item.body}</p>
              </Panel>
            ))}
          </AnimatedContent>

          {/* Toolkit: one card per area; every skill is a chip with its tool mark (simple-icons)
              or a lucide icon for what it does. Chips light copper on hover. */}
          <AnimatedContent {...rise} className="mt-12 flex items-end justify-between gap-4">
            <h3 className="type-h3 flex items-center gap-2">
              <Layers aria-hidden className="size-[18px] text-icon-tint" strokeWidth={1.6} />
              Toolkit
            </h3>
            <p className="type-mono">
              {competencies.length} areas · {skillCount} skills
            </p>
          </AnimatedContent>
          <AnimatedContent {...riseEach} className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {competencies.map((c) => {
              const items = c.items.split(", ");
              return (
                <Panel key={c.group} interactive className="flex flex-col">
                  <PanelHeader
                    icon={groupIcons[c.group]}
                    label={c.group}
                    chip={<PanelChip>{items.length}</PanelChip>}
                  />
                  <ul aria-label={c.group} className="mt-4 flex flex-wrap gap-2">
                    {items.map((skill) => (
                      <li
                        key={skill}
                        className="group/chip flex h-8 items-center gap-2 rounded-lg bg-foreground/[0.04] px-2.5 text-[13px] leading-5 text-foreground/85 shadow-[0_0_0_1px_var(--hairline)] transition-[color,background-color,box-shadow] duration-150 ease-[var(--ease)] hover:bg-copper/10 hover:text-copper-soft hover:shadow-[0_0_0_1px_var(--copper-ring)]"
                      >
                        <SkillIcon
                          name={skill}
                          className="size-3.5 text-icon-tint transition-colors duration-150 group-hover/chip:text-copper"
                        />
                        {skill}
                      </li>
                    ))}
                  </ul>
                </Panel>
              );
            })}
          </AnimatedContent>
        </div>
      </section>

      {/* EXPERIENCE: timeline on the copper trace rail */}
      <section id="experience" className={section}>
        <div className={container}>
          <SectionHeading index="02" title="Experience|Where I've worked" />
          <ol className="relative mt-12 flex flex-col gap-12">
            <span aria-hidden className="rail-star absolute top-2 bottom-2 left-[4px] w-px bg-copper/40 [--rail-dur:7s]" />
            {experience.map((job, i) => (
              <li key={job.company} className="relative grid gap-6 pl-8 lg:grid-cols-[320px_1fr] lg:gap-12">
                <span
                  aria-hidden
                  className={`absolute top-1.5 left-0 size-[9px] rounded-full ${
                    i === 0 ? "bg-copper" : "border border-copper/70 bg-background"
                  }`}
                />
                <AnimatedContent {...rise} className="flex flex-col gap-1">
                  <span className="type-mono">{job.period}</span>
                  <h3 className="type-h3 mt-1">{job.role}</h3>
                  <p className="text-sm text-foreground/85">
                    {job.company} <span className="text-muted-foreground">· {job.location}</span>
                  </p>
                  {job.note && <p className="type-label mt-2 max-w-[36ch]">{job.note}</p>}
                </AnimatedContent>
                <div className="flex flex-col gap-8">
                  <AnimatedContent as="ul" {...riseEach} className="flex flex-col gap-3">
                    {job.points.map((p) => (
                      <li key={p} className="type-body grid grid-cols-[12px_1fr] gap-3">
                        <span aria-hidden className="mt-3 h-px w-3 bg-muted-foreground/50" />
                        {p}
                      </li>
                    ))}
                  </AnimatedContent>
                  {i === 0 && (
                    <AnimatedContent {...rise}>
                      <TracePreview className="max-w-[720px]" />
                    </AnimatedContent>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="work" className={section}>
        <div className={container}>
          <SectionHeading index="03" title="Selected work|Recent projects" />
          <AnimatedContent {...riseEach} className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects
              .filter((p) => p.image)
              .map((p) => (
                <Panel key={p.title} flush interactive className="group flex flex-col p-2">
                  {/* screenshot floats a little above the card face as it tilts (TiltedCard parallax) */}
                  <div
                    className="tilted-card__float overflow-hidden rounded-[16px] shadow-[0_0_0_1px_var(--hairline)]"
                    style={{ "--tc-depth": 24 } as React.CSSProperties}
                  >
                    <ResponsivePicture
                      image={p.image!}
                      alt={`${p.title} screenshot`}
                      sizes="(min-width: 1440px) 450px, (min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-[14px] pt-4 pb-[10px]">
                    <PanelHeader icon={CalendarDays} label={p.period} />
                    <h3 className="mt-3 text-[20px] leading-7 font-medium tracking-[-0.035em] text-foreground">
                      {p.title}
                    </h3>
                    <p className="type-body mt-2">{p.summary}</p>
                    <div className="mt-auto pt-5">
                      <Stack items={p.stack} />
                    </div>
                  </div>
                </Panel>
              ))}
          </AnimatedContent>

          {projects
            .filter((p) => !p.image)
            .map((p) => (
              <AnimatedContent key={p.title} {...rise} className="mt-4">
              <Panel interactive className="grid gap-6 md:grid-cols-[1fr_1.3fr] md:gap-12">
                <div className="flex flex-col gap-3">
                  <PanelHeader
                    icon={PencilRuler}
                    label="Final year project"
                    chip={<PanelChip tone="copper">In design</PanelChip>}
                  />
                  <h3 className="text-[22px] leading-7 font-medium tracking-[-0.035em] text-foreground">{p.title}</h3>
                </div>
                <div className="flex flex-col gap-4 md:pt-[34px]">
                  <p className="type-body">{p.summary}</p>
                  <Stack items={p.stack} />
                </div>
              </Panel>
              </AnimatedContent>
            ))}
        </div>
      </section>

      {/* LEADERSHIP */}
      <section id="leadership" className={section}>
        <div className={container}>
          <SectionHeading index="04" title="Leadership|Teaching and community" />
          <AnimatedContent as="ul" {...riseEach} className="mt-12 grid gap-4 md:grid-cols-3">
            {leadership.map((l) => {
              const current = l.period.endsWith("now");
              return (
                <li key={l.role}>
                  <Panel interactive current={current} className="flex h-full flex-col">
                    <PanelHeader
                      icon={Users}
                      label={l.org}
                      chip={<PanelChip tone={current ? "copper" : "neutral"}>{current ? "Current" : "Past"}</PanelChip>}
                    />
                    <h3 className="mt-6 text-[20px] leading-7 font-medium tracking-[-0.035em] text-foreground">
                      {l.role}
                    </h3>
                    <p className="type-mono mt-1">{l.period}</p>
                    <p className="type-body mt-4">{l.body}</p>
                  </Panel>
                </li>
              );
            })}
          </AnimatedContent>
        </div>
      </section>

      {/* EDUCATION + FACTS: heading, one row of stats, then education beside certifications */}
      <section id="about" className={section}>
        <div className={`${container} flex flex-col gap-8`}>
          <SectionHeading index="05" title="About|Turning enterprise data into answers" />
          <AnimatedContent as="dl" {...riseEach} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Panel key={s.label} interactive>
                <dt>
                  {/* phones: chip sits under the label in every half-width card */}
                  <PanelHeader
                    icon={statIcons[i]}
                    label={s.label}
                    chip={<PanelChip>{s.chip}</PanelChip>}
                    className="max-sm:flex-col max-sm:items-start max-sm:gap-2"
                  />
                </dt>
                <dd className="mt-3">
                  <span className="sr-only">{s.value}</span>
                  <PanelReadout>
                    <span aria-hidden>
                      <CountUp
                        to={s.value}
                        decimals={s.decimals}
                        duration={1.1}
                        mode="roll"
                        easing="spring"
                        replayOnHover
                      />
                    </span>
                  </PanelReadout>
                </dd>
              </Panel>
            ))}
          </AnimatedContent>
          <AnimatedContent {...riseEach} className="grid gap-3 md:grid-cols-[1fr_2fr]">
            <Panel className="flex flex-col">
              <PanelHeader icon={GraduationCap} label="Education" />
              <h3 className="mt-6 text-[18px] leading-6 font-medium tracking-[-0.02em] text-foreground">
                {education.degree}
              </h3>
              <p className="type-body mt-1">{education.school}</p>
              <p className="type-mono mt-auto pt-4">{education.period}</p>
            </Panel>
            <Panel>
              <PanelHeader
                icon={BadgeCheck}
                label="Certifications"
                chip={<PanelChip>{certifications.length}</PanelChip>}
              />
              <ul className="mt-3">
                {certifications.map((c) => (
                  <li
                    key={c.title}
                    className="grid grid-cols-[16px_1fr] gap-3 border-t py-3 first:border-t-0 last:pb-0"
                  >
                    <Award aria-hidden className="mt-1 size-4 text-copper" strokeWidth={1.6} />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[15px] leading-6 text-foreground">{c.title}</span>
                      {c.issuer && <span className="type-label">{c.issuer}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          </AnimatedContent>
        </div>
      </section>

      {/* CONTACT */}
      <section
        id="contact"
        className="dark bg-background pt-8 pb-8 text-foreground md:pt-[60px] [.light_&]:mt-8 [.light_&]:rounded-t-[32px] md:[.light_&]:mt-[60px]"
      >
        {/* copper swarm follows the cursor here only, and pours around the buttons and links on hover */}
        <SwarmCursor
          color="#eaa36c"
          accentColor="#ffe4c8"
          count={400}
          size={3.6}
          spread={80}
          swirl={0.5}
          tail={0.5}
          depth={0.35}
          idle="roam"
          clickEffect="burst"
        >
          <AnimatedContent
            {...riseEach}
            className={`${container} flex flex-col items-center gap-8 py-8 text-center md:py-16`}
          >
            <div className="flex flex-col items-center gap-3">
              <p className="type-label flex items-center gap-2">
                <span className="type-mono">06</span>
                Contact
              </p>
              <h2 className="type-h1">Let&apos;s work together</h2>
            </div>
            <p className="type-lead max-w-[36ch]">
              Open to roles and projects in agentic AI, RAG and business intelligence.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="hero">
                <a href={`mailto:${profile.email}`}>
                  {profile.email} <ArrowRight className="size-4" strokeWidth={1.5} />
                </a>
              </Button>
              <Button asChild size="hero" variant="outline">
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn <ArrowUpRight className="size-4" strokeWidth={1.5} />
                </a>
              </Button>
            </div>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="type-label inline-flex items-center gap-1 transition-colors duration-150 hover:!text-foreground"
            >
              GitHub <ArrowUpRight className="size-4" strokeWidth={1.5} />
            </a>
          </AnimatedContent>
        </SwarmCursor>
      </section>
    </div>
  );
}
