import {
  Activity,
  ArrowRightLeft,
  Bot,
  Braces,
  Brain,
  ChartColumnBig,
  ChartPie,
  Cpu,
  Database,
  Eraser,
  FileChartColumn,
  FileSearch,
  Gauge,
  IterationCw,
  Kanban,
  Languages,
  LayoutDashboard,
  Merge,
  MessageSquareText,
  Network,
  ScanSearch,
  Shapes,
  Sigma,
  Tags,
  TrendingUp,
  Users,
  Warehouse,
  Waypoints,
  Workflow,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  siExpress,
  siGit,
  siGithub,
  siJavascript,
  siJira,
  siJupyter,
  siNodedotjs,
  siNotion,
  siNumpy,
  siPandas,
  siPostgresql,
  siPython,
  siReact,
  siScikitlearn,
  siTrello,
  type SimpleIcon,
} from "simple-icons";
import { cn } from "@/lib/utils";

/**
 * Icons for the Toolkit skills (names exactly as in `competencies` in cv.ts).
 * Tools with a public brand mark use simple-icons (CC0); concepts, and Microsoft
 * products (their marks are not in simple-icons), use a lucide icon for what they do.
 * Every icon is single-colour (currentColor), so it follows the text and hover colour.
 */
const brand: Record<string, SimpleIcon> = {
  Python: siPython,
  JavaScript: siJavascript,
  "Node.js": siNodedotjs,
  "Express.js": siExpress,
  React: siReact,
  PostgreSQL: siPostgresql,
  Pandas: siPandas,
  NumPy: siNumpy,
  "scikit-learn": siScikitlearn,
  Jupyter: siJupyter,
  Git: siGit,
  GitHub: siGithub,
  Jira: siJira,
  Notion: siNotion,
  Trello: siTrello,
};

const concept: Record<string, LucideIcon> = {
  RAG: FileSearch,
  LLMs: Brain,
  "Prompt Engineering": MessageSquareText,
  "Context Graphs": Network,
  NLP: Languages,
  LangSmith: Activity,
  "Multi-Agent System Design": Bot,
  "Agent Orchestration": Waypoints,
  "Agent Workflows": Workflow,
  "REST APIs": Braces,
  "SQL Server": Database,
  "Query Optimization": Gauge,
  "Data Modeling": Shapes,
  "Multi-Source Integration": Merge,
  "Power BI": ChartColumnBig,
  DAX: Sigma,
  "KPI Dashboards": LayoutDashboard,
  "Data Visualization": ChartPie,
  EDA: ScanSearch,
  "Business Reporting": FileChartColumn,
  SSIS: ArrowRightLeft,
  "ETL Development": Workflow,
  "Data Cleaning & Transformation": Eraser,
  "Data Warehousing": Warehouse,
  Regression: TrendingUp,
  Classification: Tags,
  "Microsoft Teams": Users,
  Agile: IterationCw,
  Scrum: Kanban,
};

/** One icon per Toolkit group, in the order of `competencies`. */
export const groupIcons: Record<string, LucideIcon> = {
  "Generative AI & RAG": Brain,
  "Agentic AI": Bot,
  "Backend & Web": Braces,
  Databases: Database,
  "Analytics & BI": ChartColumnBig,
  "Data Engineering": Workflow,
  "Machine Learning": Cpu,
  "Tools & Delivery": Wrench,
};

export function SkillIcon({ name, className }: { name: string; className?: string }) {
  const mark = brand[name];
  if (mark) {
    return (
      <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={cn("shrink-0", className)}>
        <path d={mark.path} />
      </svg>
    );
  }
  const Icon = concept[name] ?? Dot;
  return <Icon aria-hidden strokeWidth={1.6} className={cn("shrink-0", className)} />;
}

/** Fallback for a skill added to cv.ts without an icon yet: a neutral dot. */
function Dot({ className }: { className?: string; strokeWidth?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}
