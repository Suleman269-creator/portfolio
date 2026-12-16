import type { ImageKey } from "@/lib/image-manifest";

/**
 * Single source of truth for site copy, taken from the CV.
 * Edit here, not in the page components.
 */

export const profile = {
  name: "Muhammad Suleman Nagri",
  shortName: "M.S",
  role: "AI Engineer",
  headline: "AI Engineer · Agentic AI and data intelligence · BI developer",
  location: "Karachi, Pakistan",
  email: "sulenagri@gmail.com",
  linkedin: "https://linkedin.com/in/muhammad-suleman-1b88261b5",
  github: "https://github.com/Suleman269-creator",
  /** TODO: real Instagram URL (user will send it). "#" until then. */
  instagram: "#",
  lead: "I build agentic and RAG systems that answer questions over enterprise data.",
  /** Hero role line under the names. */
  heroRoles: ["AI Engineer", "Agentic AI & Data Intelligence", "BI Developer"],
  summary:
    "AI Engineer specializing in agentic and RAG systems: multi-agent workflows, natural-language-to-SQL pipelines and context-aware chatbots over enterprise data. Full-stack foundation in Python, Node.js, React and PostgreSQL, LLM observability with LangSmith, and a data analytics background in Power BI and SSIS.",
};

export const expertise: { title: string; area: string; where: string; body: string; icon: ImageKey; glow: string }[] = [
  {
    title: "Agentic AI & RAG",
    area: "Primary focus",
    where: "Sixlogs",
    body: "Multi-agent workflows, retrieval-augmented generation, natural language to SQL and context-graph chatbots, traced with LangSmith.",
    icon: "assets/icon-ai-brain",
    glow: "rgba(96,165,250,0.2)",
  },
  {
    title: "Analytics & Business Intelligence",
    area: "Analytics",
    where: "Systems Limited",
    body: "Power BI and DAX dashboards, KPI reporting and SSIS ETL pipelines that turn raw data into decisions.",
    icon: "assets/icon-growth-chart",
    glow: "rgba(52,211,153,0.18)",
  },
  {
    title: "Training & Mentorship",
    area: "Community",
    where: "MSN Academy",
    body: "Program lead at MSN Academy and Microsoft Learn Student Ambassador, running workshops and data analytics training.",
    icon: "assets/icon-training-growth",
    glow: "rgba(251,146,60,0.16)",
  },
];

export const competencies: { group: string; items: string }[] = [
  { group: "Generative AI & RAG", items: "RAG, LLMs, Prompt Engineering, Context Graphs, NLP, LangSmith" },
  { group: "Agentic AI", items: "Multi-Agent System Design, Agent Orchestration, Agent Workflows" },
  { group: "Backend & Web", items: "Python, JavaScript, Node.js, Express.js, React, REST APIs" },
  { group: "Databases", items: "PostgreSQL, SQL Server, Query Optimization, Data Modeling, Multi-Source Integration" },
  { group: "Analytics & BI", items: "Power BI, DAX, KPI Dashboards, Data Visualization, EDA, Business Reporting" },
  { group: "Data Engineering", items: "SSIS, ETL Development, Data Cleaning & Transformation, Data Warehousing" },
  { group: "Machine Learning", items: "Pandas, NumPy, scikit-learn, Regression, Classification, Jupyter" },
  { group: "Tools & Delivery", items: "Git, GitHub, Jira, Notion, Trello, Microsoft Teams, Agile, Scrum" },
];

export const experience: {
  role: string;
  company: string;
  location: string;
  period: string;
  note?: string;
  points: string[];
}[] = [
  {
    role: "AI Engineer",
    company: "Sixlogs Technologies",
    location: "Karachi, Pakistan",
    period: "Dec 2026 – now",
    note: "Joined as an AI Engineer intern in Sep 2026, confirmed in Dec 2026",
    points: [
      "Built a Context Graph chatbot module for Cenario AI Data Intelligence that keeps conversational context and answers follow-up questions across multiple PostgreSQL databases.",
      "Implemented RAG workflows covering entity resolution, question planning, source routing and evidence-grounded responses with source traceability.",
      "Developed natural-language-to-SQL generation using independent read-only queries per database, with role-based access to data.",
      "Integrated the chatbot into the Node.js / Express backend and React frontend for production use.",
      "Added LangSmith tracing to monitor, debug and improve LLM workflows.",
    ],
  },
  {
    role: "Business Intelligence & Data Analytics Intern",
    company: "Systems Limited",
    location: "Karachi, Pakistan",
    period: "Mar 2025 – May 2025",
    points: [
      "Wrote SQL queries and transformed large datasets to support business intelligence reporting.",
      "Created interactive Power BI dashboards for KPI monitoring and operational insights.",
      "Engineered SSIS ETL workflows that automated data extraction, transformation and loading.",
      "Streamlined recurring data preparation with Python and Pandas.",
      "Gathered stakeholder requirements and translated operational needs into data-driven solutions.",
    ],
  },
];

export const projects: {
  title: string;
  summary: string;
  stack: string[];
  image?: ImageKey;
  period?: string;
  status?: string;
}[] = [
  {
    title: "Cenario AI — Context Graph Chatbot",
    summary:
      "Context-aware chatbot over multiple PostgreSQL databases with RAG, source routing, NL-to-SQL and evidence-grounded answers.",
    stack: ["RAG", "PostgreSQL", "Node.js", "React", "LangSmith"],
    image: "projects/cenario-ai-data-intelligence",
    period: "Sixlogs Technologies",
  },
  {
    title: "QuikBI Analyst — AI Customer Data Assistant",
    summary:
      "Analytics platform for ingestion, cleaning and KPI dashboards, with Groq AI for instant insights and natural-language data exploration.",
    stack: ["Python", "Pandas", "Streamlit", "Groq AI"],
    image: "projects/quickbi",
    period: "Jan 2026 – Apr 2026",
  },
  {
    title: "Enterprise Sales Analytics & BI Dashboard",
    summary:
      "End-to-end BI solution, from SSIS ETL pipelines to Power BI dashboards with DAX measures for revenue, profit and operational KPIs.",
    stack: ["SQL Server", "SSIS", "Power BI", "DAX", "Excel"],
    image: "projects/full-etl-sales-dashboard",
    period: "Mar 2025 – May 2025",
  },
  {
    title: "AgentOr — Human + AI Multi-Agent Platform",
    summary:
      "Final-year SaaS where specialized AI agents collaborate with human teams: LangGraph orchestration, Pinecone vector memory, Recall.ai meeting intelligence and LangSmith tracing.",
    stack: ["Python", "FastAPI", "LangGraph", "Pinecone", "LangSmith", "Next.js"],
    status: "Final year project, in design",
  },
];

export const leadership: { role: string; org: string; period: string; body: string }[] = [
  {
    role: "Microsoft Learn Student Ambassador (Associate)",
    org: "Microsoft",
    period: "Oct 2026 – now",
    body: "Run workshops, learning sessions and study groups on cloud and Microsoft tools, and grow a student developer community on campus.",
  },
  {
    role: "Program Lead & Operations Coordinator",
    org: "MSN Academy",
    period: "Jun 2024 – now",
    body: "Coordinate online training programs and virtual internships, manage cross-functional teams, and help deliver data analytics training.",
  },
  {
    role: "Campus Leader",
    org: "Teach for Pakistan",
    period: "Oct 2025 – Mar 2026",
    body: "Managed participant engagement, events and communications, and tracked progress across the campus community.",
  },
];

export const education = {
  degree: "BS Computer Science",
  school: "Muhammad Ali Jinnah University, Karachi",
  period: "Feb 2023 – Jun 2027 (expected)",
  cgpa: "3.4 / 4.0",
};

/** Issuer only where the CV names one. */
export const certifications: { title: string; issuer?: string }[] = [
  { title: "Google Data Analytics Professional Certificate", issuer: "Coursera" },
  { title: "Supervised Machine Learning: Regression and Classification", issuer: "Coursera & Stanford" },
  { title: "Generative AI: Supercharge Your Product Management Career" },
];

/** Facts only, all from the CV. Numbers animate with CountUp. */
export const stats: { value: number; decimals?: number; label: string; chip: string }[] = [
  { value: 2, label: "Industry roles", chip: "2025 – now" },
  { value: 4, label: "Projects", chip: "1 in design" },
  { value: 3, label: "Leadership roles", chip: "2 current" },
  { value: 3.4, decimals: 1, label: "CGPA", chip: "of 4.0" },
];
