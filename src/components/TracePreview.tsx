import { Workflow } from "lucide-react";
import { Panel, PanelChip, PanelHeader } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

/**
 * A code-built trace of the Context Graph chatbot (Sixlogs): the question is
 * resolved, planned, routed to read-only sources, queried and answered with
 * citations. Shows the pipeline the CV describes. Data is sample data and the
 * caption says so.
 *
 * Signature detail: the copper trace rail with step dots. It is used here and in
 * the experience timeline only.
 */

type Step = {
  name: string;
  ms: number;
  body: React.ReactNode;
  final?: boolean;
};

function Token({ children }: { children: React.ReactNode }) {
  return (
    <span className="hairline type-mono inline-flex items-center rounded-md bg-background px-1.5 py-0.5 !text-foreground/80">
      {children}
    </span>
  );
}

/**
 * Source marker after a claim: one small chip per claim ("1" or "1, 2"). Raised with
 * relative positioning, not vertical-align, so it never makes its line taller.
 */
function Cite({ n }: { n: number[] }) {
  return (
    <span
      aria-label={`source ${n.join(" and ")}`}
      className="hairline type-mono relative -top-[0.4em] ml-[3px] inline-block h-[15px] rounded-[4px] bg-background px-1 align-baseline !text-[10px] !leading-[15px] !text-foreground/80"
    >
      {n.join(", ")}
    </span>
  );
}

const steps: Step[] = [
  {
    name: "Question",
    ms: 120,
    body: (
      <p className="text-[15px] leading-6 text-foreground">
        Which regions missed their Q3 revenue target, and by how much?
      </p>
    ),
  },
  {
    name: "Entity resolution",
    ms: 310,
    body: (
      <div className="flex flex-wrap gap-1.5">
        <Token>Q3 → 2026-07-01…09-30</Token>
        <Token>revenue → orders.net_amount</Token>
        <Token>target → region_targets.q3</Token>
      </div>
    ),
  },
  {
    name: "Question plan",
    ms: 440,
    body: <p className="type-body !text-sm">2 sub-questions: actual revenue by region, target by region</p>,
  },
  {
    name: "Source routing",
    ms: 80,
    body: (
      <div className="flex flex-wrap items-center gap-1.5">
        <Token>sales_db</Token>
        <Token>planning_db</Token>
        <span className="type-label !text-xs">role analyst · read-only</span>
      </div>
    ),
  },
  {
    name: "SQL",
    ms: 1210,
    body: (
      <pre className="hairline type-mono overflow-x-auto rounded-lg bg-background p-3 !leading-5 !text-foreground/75">
        <code>
          <span className="text-faint">-- sales_db</span>
          {"\n"}SELECT region, SUM(net_amount) AS actual{"\n"}FROM orders{"\n"}WHERE order_date BETWEEN
          &apos;2026-07-01&apos; AND &apos;2026-09-30&apos;{"\n"}GROUP BY region;
          {"\n\n"}
          <span className="text-faint">-- planning_db</span>
          {"\n"}SELECT region, q3 AS target FROM region_targets;
        </code>
      </pre>
    ),
  },
  {
    name: "Answer",
    ms: 680,
    final: true,
    body: (
      <div className="flex flex-col gap-3">
        <p className="text-[15px] leading-6 text-foreground">
          Two regions missed. North came in at Rs 41.6M against a Rs 45.3M target, 8.2% short
          <Cite n={[1, 2]} />. Coastal missed by 3.1%
          <Cite n={[1]} />. The other four regions met target
          <Cite n={[2]} />.
        </p>
        <ol className="flex flex-col gap-1">
          {/* number column + source, so a wrapped line stays aligned with the source name */}
          <li className="type-mono grid grid-cols-[16px_1fr]">
            <span className="text-foreground/70">1</span>
            <span>sales_db.orders · 6 rows</span>
          </li>
          <li className="type-mono grid grid-cols-[16px_1fr]">
            <span className="text-foreground/70">2</span>
            <span>planning_db.region_targets · 6 rows</span>
          </li>
        </ol>
      </div>
    ),
  },
];

const totalMs = steps.reduce((s, x) => s + x.ms, 0);

export function TracePreview({ className }: { className?: string }) {
  return (
    <figure className={cn("flex flex-col gap-3", className)}>
      <Panel flush tilt={false} className="overflow-hidden">
        {/* header */}
        <div className="border-b px-[22px] pt-5 pb-4">
          <PanelHeader
            icon={Workflow}
            label="Context Graph chatbot"
            chip={
              <PanelChip tone="copper">
                {steps.length} steps · {(totalMs / 1000).toFixed(2)} s
              </PanelChip>
            }
          />
        </div>

        {/* steps on the trace rail */}
        <ol className="relative px-[22px] py-5">
          <span aria-hidden className="rail-star absolute top-8 bottom-10 left-[29.5px] w-px bg-copper/40 [--rail-dur:3.6s]" />
          {steps.map((step) => (
            <li key={step.name} className="relative grid grid-cols-[16px_1fr] gap-x-4 pb-5 last:pb-0">
              <span
                aria-hidden
                className={cn(
                  "relative z-10 mt-1 size-[9px] justify-self-center rounded-full",
                  step.final ? "bg-copper" : "border border-copper/70 bg-background",
                )}
              />
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="type-label !text-foreground/90">{step.name}</span>
                  <span className="type-mono">
                    {step.ms >= 1000 ? `${(step.ms / 1000).toFixed(2)} s` : `${step.ms} ms`}
                  </span>
                </div>
                {step.body}
              </div>
            </li>
          ))}
        </ol>
      </Panel>
      <figcaption className="type-label !text-xs !text-faint">
        Illustrative run with sample data. Traced in LangSmith.
      </figcaption>
    </figure>
  );
}
