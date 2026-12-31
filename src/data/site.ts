/**
 * All the text on the site lives in this file.
 *
 * Anything written in [square brackets] is a PLACEHOLDER. It shows on the page in amber with a
 * dashed outline so it is easy to spot. Replace it with your own details (drop the brackets).
 * Run `npm run placeholders` to list the ones that are left.
 *
 * Optional fields left as an empty string ("") are simply not shown.
 */

export const isPlaceholder = (value: string | undefined): boolean =>
  !!value && /^\[[^\]]*\]$/.test(value.trim());

export const site = {
  name: "Hannamariam Teshome",
  role: "Software Engineer",
  headline: "Software engineer building applications, machine learning systems and AI agents.",
  summary:
    "5+ years of experience in software engineering, applied AI, AI agent development and automation, and model evaluation and benchmarking, with Python at the core.",
  /** Optional, e.g. "Berlin, Germany". Empty = hidden. */
  location: "",
  /** Optional, e.g. "Open to new roles". Empty = hidden. */
  availability: "",
  email: "hannamariamteshome67@gmail.com",
  /** Shown as written; the call link uses the digits. Empty = hidden. */
  phone: "+251 955 214 470",
  github: "https://github.com/ha12401",
  linkedin: "https://www.linkedin.com/in/hannamariam-teshome-aa5900303",
  /** Optional: put the PDF in public/ and write "/resume.pdf". Empty = hidden. */
  resume: "",
  /** The line under the role at the top of the page. */
  focus: ["Applied AI", "AI agents", "Model evaluation", "Python"],
  /** The opening paragraph under your name. */
  intro:
    "I build applications, machine learning systems and AI agents: 5+ years across software engineering, applied AI, automation and model evaluation, with Python at the core.",
};

/** Words that keep their own capitals even in the big uppercase headings. */
export const keepCase = ["n8n"];

/**
 * `short` is used in the bottom bar on phones, where space is tight.
 * `file` is the editor-style tab shown above each section and in the status bar.
 */
export const nav = [
  { id: "home", label: "Home", short: "Home", file: "intro.py" },
  { id: "about", label: "About", short: "About", file: "about.md" },
  { id: "skills", label: "Skills", short: "Skills", file: "skills.yml" },
  { id: "projects", label: "Projects", short: "Work", file: "projects.json" },
  { id: "experience", label: "Experience", short: "Career", file: "experience.yml" },
  { id: "learning", label: "Learning", short: "Learn", file: "learning.md" },
  { id: "research", label: "Research", short: "R&D", file: "benchmarks.ipynb" },
  { id: "contact", label: "Contact", short: "Contact", file: "contact.sh" },
];

export const about = {
  paragraphs: [
    "I am a software engineer with more than five years of experience, working where application development meets machine learning: applied AI, AI agents and automation, and the evaluation of models.",
    "Much of my recent work is about measuring AI. On Project Eris I build machine learning benchmark challenges that AI agents read, attempt and are scored on automatically. Python is the language I reach for first.",
  ],
  facts: [
    { label: "Experience", value: "5+ years" },
    { label: "Focus", value: "Applied AI & AI agents" },
    { label: "Also", value: "Model evaluation & benchmarks" },
    { label: "Main language", value: "Python" },
    { label: "Education", value: "Software Engineering, Addis Ababa University" },
    { label: "Based in", value: site.location },
    { label: "Status", value: site.availability },
  ].filter((fact) => fact.value !== ""),
};

export type IconName = "code" | "brain" | "bot" | "gauge" | "terminal";

export const skills: { title: string; summary: string; icon: IconName; items: string[] }[] = [
  {
    title: "Software Engineering",
    summary: "Designing, building and maintaining applications.",
    icon: "code",
    items: ["Application development", "Software design", "Python"],
  },
  {
    title: "Machine Learning & Applied AI",
    summary: "Applying machine learning to practical problems.",
    icon: "brain",
    items: ["Machine learning", "Reinforcement learning", "Applied AI", "ML benchmarks"],
  },
  {
    title: "AI Agents & Automation",
    summary: "Building AI agents and automated workflows.",
    icon: "bot",
    items: ["AI agents", "Automation", "n8n"],
  },
  {
    title: "Model Evaluation & Benchmarking",
    summary: "Measuring how well models and agents perform.",
    icon: "gauge",
    items: ["LLM evaluation", "RL environments", "Reward modeling", "Automated verification", "Error analysis", "Benchmark engineering"],
  },
  {
    title: "Python & Intelligent Systems",
    summary: "Python as the core language for intelligent systems.",
    icon: "terminal",
    items: ["Python", "Intelligent systems", "Experimental design"],
  },
];

export type Project = {
  title: string;
  /** Small label above the title, e.g. "Automation". */
  kind?: string;
  /** Optional "how it works" steps, shown as a small flow. */
  steps?: string[];
  /** Dates shown under the title, e.g. "Jan 2026 – present". */
  period?: string;
  /** Big letters on the card cover, and the dot pattern behind them. */
  badge?: string;
  cover?: "bars" | "peaks" | "nodes";
  /** Shown as a small amber note on the card, e.g. to confirm a detail. Remove when done. */
  note?: string;
  summary: string;
  tags: string[];
  github?: string;
  demo?: string;
};

export const projects: Project[] = [
  {
    title: "Eris",
    kind: "Benchmark design",
    period: "Jan 2026 – present",
    badge: "ER",
    cover: "bars",
    steps: ["The agent reads the challenge", "It attempts a solution", "It is scored automatically"],
    summary:
      "Machine learning benchmark challenges for AI agents, built for Project Eris on Shipd. Each challenge works like a data-science competition that an agent can read, attempt and be scored on automatically, testing how well it approaches a real ML problem. Challenges are original (no copied Kaggle competitions), use public datasets that allow commercial use, and contain no LLM-generated material.",
    tags: ["ML benchmarks", "Agent evaluation", "Machine learning", "Python"],
    github: "",
    demo: "",
  },
  {
    title: "Olympus",
    kind: "Benchmark design",
    badge: "OL",
    cover: "peaks",
    summary:
      "Benchmark work on Shipd in the same line as Eris, covering both machine learning and coding: challenges that AI agents attempt and are scored on automatically, so their abilities can be measured on realistic problems.",
    tags: ["ML benchmarks", "Coding challenges", "Agent evaluation", "Python"],
    github: "",
    demo: "",
  },
  {
    title: "n8n Automation Workflows",
    kind: "Automation",
    badge: "n8n",
    cover: "nodes",
    summary: "Workflow automation built with n8n, connecting apps and APIs into pipelines that run on their own.",
    tags: ["n8n", "Automation", "Workflows"],
    github: "",
    demo: "",
  },
];

export const experience = {
  intro:
    "5+ years across software engineering, machine learning, AI agents and model evaluation.",
  roles: [
    {
      title: "ML benchmark contributor",
      org: "Shipd · Eris and Olympus",
      period: "Jan 2026 – present",
      points: [
        "Eris: build evaluation challenges that test how AI agents approach real machine learning problems.",
        "Olympus: build machine learning and coding challenges for AI agents.",
        "Every challenge is scored automatically and has to pass review before it is accepted.",
        "Design and evaluate RL environments that benchmark advanced AI models on reasoning, coding, planning and tool use.",
        "Write reward functions, automated verifiers and evaluation pipelines that measure task completion and reliability.",
        "Analyse model trajectories and evaluation results to find failure patterns and make tasks resistant to reward hacking.",
        "Refine task specifications, reference solutions and verification logic so scoring stays correct, fair and reproducible.",
      ],
      tags: ["ML benchmarks", "RL environments", "Reward modeling", "LLM evaluation", "Python"],
    },
  ],
};

export const education = [
  {
    study: "Software Engineering",
    school: "Addis Ababa University",
    unit: "School of Software Engineering",
    period: "Graduate",
  },
];

export type LearningStatus = "Done" | "In progress" | "Next";

export const learning = {
  intro:
    "Alongside the benchmark work I am strengthening the foundations underneath it: algebra and calculus, probability and statistics, and machine learning, with deep learning next. The aim is to understand the models I evaluate from the maths up.",
  items: [
    { topic: "Algebra and calculus", status: "In progress" },
    { topic: "Probability and statistics", status: "In progress" },
    { topic: "Machine learning", status: "In progress" },
    { topic: "Python for data: NumPy and pandas", status: "Done" },
    { topic: "Deep learning", status: "Next" },
  ] as { topic: string; status: LearningStatus }[],
};

export const research = {
  intro: "Benchmark and evaluation work: measuring how well AI agents handle real machine learning problems.",
  items: [
    {
      kind: "Benchmark",
      title: "ML benchmark challenges for AI agents",
      venue: "Project Eris, Shipd",
      summary:
        "Original evaluation challenges in a competition format: an agent reads the challenge, attempts a solution and is scored automatically. Accepted challenges are used as training data for future AI models.",
      link: "",
    },
    {
      kind: "Benchmark",
      title: "ML and coding challenges for AI agents",
      venue: "Olympus, Shipd",
      summary:
        "Challenges that mix machine learning and coding, built so an agent's attempt can be checked and scored automatically.",
      link: "",
    },
  ],
};

export const contact = {
  title: "Let's build something",
  text: "Have a project, a role or a question about AI agents and model evaluation? Send a message.",
};
