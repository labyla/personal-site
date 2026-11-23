export const about = {
  heading: "Beyond the code.",
  lead: "I build software where performance, reliability and curiosity meet.",
  paragraphs: [
    "I'm a software developer focused on backend engineering, real-time systems and the architecture behind complex applications.",
    "I enjoy exploring how systems work beneath the surface, understanding their limitations and finding elegant ways to make them faster, more reliable and easier to maintain.",
    "My interests span distributed systems, blockchain infrastructure, developer tooling and intelligent automation.",
  ],
  interests: ["Backend Engineering", "Distributed Systems", "Real-time Data Processing", "Blockchain Infrastructure", "AI & Automation"],
  principles: ["Understand before building.", "Simplicity over unnecessary complexity.", "Performance with purpose.", "Keep learning, keep experimenting."],
};

type Project = {
  title: string;
  category: string;
  description: string;
  stack: readonly string[];
  highlights: readonly string[];
  details: { overview: string; problem: string; architecture: string; challenges: string; results: string };
  media?: { src: string; alt: string; caption: string };
  repository?: string;
};

export const projectIntro = { heading: "Selected work.", lead: "Ideas transformed into working systems." };
export const projects: readonly Project[] = [
  {
    title: "Realtime Signal Engine", category: "Backend / Real-time Systems",
    description: "An event-driven backend designed to ingest, process and distribute high-frequency data streams with minimal latency.",
    stack: ["Go", "WebSocket", "PostgreSQL", "Docker"],
    highlights: ["Concurrent event processing", "Streaming data pipelines", "Fault-tolerant connections", "Low-latency architecture"],
    details: {
      overview: "A prototype for distributing incoming streams to live subscribers.",
      problem: "Bursty data and slow consumers can stall a shared delivery pipeline.",
      architecture: "Feed adapters hand normalized messages to bounded workers and a subscription hub. PostgreSQL stores replay checkpoints.",
      challenges: "Explore ordering, backpressure and how reconnecting clients catch up.",
      results: "The example outlines a delivery and replay design. Benchmarks and production results are pending.",
    },
  },
  {
    title: "Chain Event Monitor", category: "Blockchain Infrastructure",
    description: "A monitoring platform that transforms raw blockchain activity into structured, actionable real-time events.",
    stack: ["Go", "Solana", "WebSocket", "Redis"],
    highlights: ["On-chain event ingestion", "Transaction analysis", "Real-time filtering", "Distributed processing"],
    details: {
      overview: "A sample stream of normalized blockchain events.",
      problem: "Raw transaction payloads are difficult to filter and can arrive more than once.",
      architecture: "A feed listener decodes payloads and passes them through a deduplication and filtering stage before publishing.",
      challenges: "Handle reconnects, late messages and changes in confirmation status.",
      results: "The example specifies event formats and recovery paths. Deployment and measurements are pending.",
    },
  },
  {
    title: "Agent Workflow Studio", category: "AI / Developer Tools",
    description: "An experimental environment for automating development workflows through intelligent agents and structured tool interactions.",
    stack: ["TypeScript", "LLM APIs", "Docker"],
    highlights: ["Agent orchestration", "Workflow automation", "Tool integration", "Structured execution"],
    details: {
      overview: "A prototype for running repeatable developer workflows.",
      problem: "Multi-step automation needs clear boundaries and a record of what happened.",
      architecture: "A runner validates each step against a typed tool contract and records intermediate outputs.",
      challenges: "Keep retries repeatable and allow a person to review changes before execution.",
      results: "The example defines a workflow and review model. Product usage has not been measured.",
    },
  },
  {
    title: "Network Protocol Lab", category: "Systems Programming",
    description: "A collection of networking experiments exploring protocols, asynchronous communication and efficient software design.",
    stack: ["Go", "Rust", "TCP/IP"],
    highlights: ["Protocol implementation", "Network programming", "Performance experiments", "Systems architecture"],
    details: {
      overview: "A small lab for observing transport behavior under controlled conditions.",
      problem: "Fragmented writes and stalled peers expose assumptions in protocol implementations.",
      architecture: "Test peers send framed messages over a transport adapter with explicit connection and timeout states.",
      challenges: "Make experiments reproducible across latency, packet loss and shutdown conditions.",
      results: "The example describes scenarios for future measurements, without published performance claims.",
    },
  },
];

export const experienceIntro = { heading: "The journey.", lead: "An evolving path through software engineering." };
export const experience = [
  { dates: "2026 — PRESENT", title: "Backend & Systems Engineering", description: "Exploring real-time infrastructure, distributed processing and high-performance backend architecture." },
  { dates: "2025 — 2026", title: "Blockchain & Automation", description: "Building tools around blockchain data, automation pipelines and event-driven systems." },
  { dates: "2023 — 2025", title: "Independent Development", description: "Working on practical software projects, experimenting with networking, applications and developer tools." },
  { dates: "2021 — 2023", title: "First Experiments", description: "Learning programming fundamentals and discovering an interest in building software from first principles." },
] as const;

export const skills = [
  { label: "Languages", values: ["Go", "Rust", "TypeScript", "Python"] },
  { label: "Backend", values: ["REST", "gRPC", "WebSocket"] },
  { label: "Infrastructure", values: ["Docker", "Linux", "PostgreSQL", "Redis"] },
  { label: "Specialization", values: ["Real-time Systems", "Blockchain", "Automation"] },
  { label: "Current Exploration", values: ["LLMs", "AI Agents"] },
] as const;

type Contact = { label: string; href: string | null };
export const contact = {
  heading: "Let's build something.",
  lead: "Interesting ideas deserve thoughtful engineering.",
  description: "I'm always interested in meaningful engineering challenges, experimental ideas and opportunities to create useful software.",
  channels: [
    { label: "Email", href: null },
    { label: "GitHub", href: null },
    { label: "Telegram", href: null },
    { label: "LinkedIn", href: null },
  ] as readonly Contact[],
};
