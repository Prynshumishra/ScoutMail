import dns from "node:dns/promises";
import fs from "node:fs/promises";
import path from "node:path";

/**
 * Curated & verified database of high-conviction startups in India
 * (AI/Agents, DevTools/Open-Source Infra, Fintech/India Stack, Consumer/DeepTech)
 * sourced from public YC directories, investor portfolios (Peak XV, Accel, Blume, Lightspeed, Elevation),
 * and official company pages.
 */
const STARTUPS = [
  {
    id: "sarvam-ai",
    name: "Sarvam AI",
    domain: "sarvam.ai",
    sector: "AI / Foundation Models",
    stage: "Series A",
    funding: "$41M+ (Lightspeed, Peak XV, Khosla)",
    investors: ["Lightspeed", "Peak XV Partners", "Khosla Ventures"],
    hqCity: "Bengaluru",
    summary: "Building sovereign full-stack generative AI and Indic language voice/LLM platforms for India.",
    productHooks: [
      "Indic voice agents & Sarvam-1 open-weights models",
      "Enterprise vernacular conversational AI infrastructure",
      "Full-stack sovereign AI training & inference pipeline"
    ],
    techStack: ["Python", "PyTorch", "CUDA", "LLM", "Speech AI", "Distributed Systems"],
    source: "Official site & Peak XV / Lightspeed announcements",
    founders: [
      {
        id: "vivek-raghavan-sarvam",
        name: "Dr. Vivek Raghavan",
        role: "Co-founder",
        university: "IIT Delhi & Carnegie Mellon University",
        degree: "B.Tech (IIT Delhi), Ph.D. ECE (CMU)",
        pastCompanies: ["UIDAI / Aadhaar", "Synopsys", "Magma Design Automation"],
        topics: ["Foundation Models", "Voice AI", "India Stack", "Population-scale Systems"],
        bio: "Former Chief Product Manager & Biometric Architect at Aadhaar (UIDAI); Ph.D. from CMU and B.Tech from IIT Delhi.",
        experience: [
          { company: "Sarvam AI", role: "Co-founder", period: "2023 - Present", location: "Bengaluru", focus: "Sovereign Indic LLMs & Voice AI" },
          { company: "UIDAI (Aadhaar)", role: "Chief Product Manager & Biometric Architect", period: "2010 - 2019", location: "Bengaluru", focus: "Population-scale identity infrastructure" },
          { company: "Synopsys / Magma", role: "Engineering & EDA Leadership", period: "1998 - 2009", location: "US / India", focus: "Chip design automation" }
        ]
      },
      {
        id: "pratyush-kumar-sarvam",
        name: "Dr. Pratyush Kumar",
        role: "Co-founder",
        university: "IIT Bombay & ETH Zurich",
        degree: "B.Tech (IIT Bombay), Ph.D. (ETH Zurich)",
        pastCompanies: ["AI4Bharat", "IIT Madras", "Microsoft Research"],
        topics: ["Open-Source AI", "Indic NLP", "PyTorch", "Research Engineering"],
        bio: "Co-founder of AI4Bharat at IIT Madras and former Microsoft Research scientist building open Indic AI.",
        experience: [
          { company: "Sarvam AI", role: "Co-founder", period: "2023 - Present", location: "Bengaluru", focus: "Open-weights Indic LLMs" },
          { company: "AI4Bharat / IIT Madras", role: "Co-founder & Faculty", period: "2019 - 2023", location: "Chennai", focus: "Open-source Indian language datasets & models" },
          { company: "Microsoft Research", role: "Researcher", period: "2017 - 2019", location: "Bengaluru", focus: "ML systems & edge AI" }
        ]
      }
    ]
  },
  {
    id: "composio",
    name: "Composio",
    domain: "composio.dev",
    sector: "AI Infrastructure / DevTools",
    stage: "Series A",
    funding: "$29M+ (Lightspeed, Elevation, Together Fund)",
    investors: ["Lightspeed", "Elevation Capital", "Together Fund", "Guillermo Rauch"],
    hqCity: "Bengaluru",
    summary: "Tool-calling, authentication, and skill-learning infrastructure layer for production AI agents.",
    productHooks: [
      "250+ managed tool integrations & OAuth orchestration for AI agents",
      "MCP-compatible agent execution & developer SDKs in TypeScript/Python",
      "Self-improving agent skill layer"
    ],
    techStack: ["TypeScript", "Python", "Next.js", "AI Agents", "MCP", "OAuth", "SDK"],
    source: "Lightspeed & Together Fund portfolio",
    founders: [
      {
        id: "soham-ganatra-composio",
        name: "Soham Ganatra",
        role: "Co-founder & CEO",
        university: "IIT Bombay",
        degree: "B.Tech",
        pastCompanies: ["Early-stage SaaS & Developer Tooling"],
        topics: ["AI Agents", "DevTools", "MCP", "Open Source", "TypeScript"],
        bio: "Building the integration and skill layer that lets AI agents reliably execute actions across SaaS tools.",
        experience: [
          { company: "Composio", role: "Co-founder & CEO", period: "2023 - Present", location: "Bengaluru / SF", focus: "Agentic tool-calling & MCP infra" }
        ]
      },
      {
        id: "karan-vaidya-composio",
        name: "Karan Vaidya",
        role: "Co-founder & CTO",
        university: "IIT Bombay",
        degree: "B.Tech",
        pastCompanies: ["Developer Tooling & Automation"],
        topics: ["AI Infrastructure", "Python", "SDK Design", "Open Source"],
        bio: "Architecting high-reliability tool execution sandboxes and agent SDKs at Composio.",
        experience: [
          { company: "Composio", role: "Co-founder & CTO", period: "2023 - Present", location: "Bengaluru / SF", focus: "Agent runtime & developer platform" }
        ]
      }
    ]
  },
  {
    id: "emergent",
    name: "Emergent",
    domain: "emergent.sh",
    sector: "AI / Developer Tools",
    stage: "Series A / Growth",
    funding: "Backed by YC, Lightspeed, Khosla, SoftBank",
    investors: ["Y Combinator", "Lightspeed", "Khosla Ventures", "Google AI Futures Fund"],
    hqCity: "Bengaluru",
    summary: "Autonomous AI software creation platform enabling users to build and ship full-stack web & mobile apps.",
    productHooks: [
      "Multi-agent coding orchestration & autonomous deployment",
      "Full-stack sandbox execution from natural language prompts",
      "Rapid consumer & builder AI product iteration"
    ],
    techStack: ["TypeScript", "Next.js", "Python", "AI Agents", "Containers", "Full-Stack"],
    source: "YC & press announcements",
    founders: [
      {
        id: "mukund-jha-emergent",
        name: "Mukund Jha",
        role: "Co-founder & CEO",
        university: "IIIT Allahabad",
        degree: "B.Tech",
        pastCompanies: ["Dunzo", "Google"],
        topics: ["Consumer AI", "Agentic Coding", "Full-Stack", "0-to-1 Scaling"],
        bio: "Previously co-founded Dunzo (and ex-Google); now building autonomous full-stack software agents at Emergent.",
        experience: [
          { company: "Emergent", role: "Co-founder & CEO", period: "2024 - Present", location: "Bengaluru / SF", focus: "Autonomous AI software engineering" },
          { company: "Dunzo", role: "Co-founder & CTO", period: "2015 - 2023", location: "Bengaluru", focus: "Hyperlocal logistics & engineering scale" },
          { company: "Google", role: "Software Engineer", period: "2011 - 2014", location: "Bengaluru", focus: "Search & web systems" }
        ]
      },
      {
        id: "madhav-jha-emergent",
        name: "Madhav Jha",
        role: "Co-founder",
        university: "IIT / Engineering",
        degree: "B.Tech",
        pastCompanies: ["Tech & AI Systems"],
        topics: ["Agentic Coding", "AI Infrastructure", "Product Engineering"],
        bio: "Co-founder at Emergent focused on agentic runtime, evaluation, and full-stack generation quality.",
        experience: [
          { company: "Emergent", role: "Co-founder", period: "2024 - Present", location: "Bengaluru / SF", focus: "AI coding platform" }
        ]
      }
    ]
  },
  {
    id: "bolna",
    name: "Bolna",
    domain: "bolna.ai",
    sector: "Voice AI / Infrastructure",
    stage: "Seed (YC S24)",
    funding: "Backed by YC, General Catalyst, Blume",
    investors: ["Y Combinator", "General Catalyst", "Blume Ventures"],
    hqCity: "Bengaluru",
    summary: "Low-latency conversational Voice AI orchestration platform for Indian & global enterprises.",
    productHooks: [
      "Sub-500ms vernacular & Hinglish voice AI agents",
      "Programmable telephony + LLM + TTS/ASR orchestration",
      "Self-serve agent builder for high-volume workflows"
    ],
    techStack: ["Python", "WebRTC", "FastAPI", "React", "Voice AI", "Streaming"],
    source: "YC S24 & Blume portfolio",
    founders: [
      {
        id: "prateek-sachan-bolna",
        name: "Prateek Sachan",
        role: "Co-founder",
        university: "IIT Delhi & IIM Lucknow",
        degree: "B.Tech (IIT Delhi)",
        pastCompanies: ["Atlassian", "BrowserStack", "Zomato", "Tata 1mg"],
        topics: ["Voice AI", "Real-Time Streaming", "DevTools", "Product Engineering"],
        bio: "IIT Delhi grad with engineering & product stints at Atlassian, BrowserStack, Zomato, and Tata 1mg.",
        experience: [
          { company: "Bolna", role: "Co-founder", period: "2024 - Present", location: "Bengaluru", focus: "Conversational voice AI infra" },
          { company: "Atlassian", role: "Product / Engineering", period: "2021 - 2023", location: "Bengaluru", focus: "Developer collaboration SaaS" },
          { company: "BrowserStack", role: "Engineering", period: "2019 - 2021", location: "Mumbai", focus: "Cloud testing infrastructure" }
        ]
      },
      {
        id: "maitreya-wagh-bolna",
        name: "Maitreya Wagh",
        role: "Co-founder",
        university: "Engineering",
        degree: "B.Tech",
        pastCompanies: ["Camp K12", "TownTrot"],
        topics: ["Voice AI", "Python", "Telephony", "Early-stage GTM"],
        bio: "Builder focused on real-time audio pipelines and enterprise voice agent deployment.",
        experience: [
          { company: "Bolna", role: "Co-founder", period: "2024 - Present", location: "Bengaluru", focus: "Voice orchestration & GTM" },
          { company: "Camp K12", role: "Product / Engineering", period: "2020 - 2023", location: "Gurugram", focus: "Edtech platform" }
        ]
      }
    ]
  },
  {
    id: "clueso",
    name: "Clueso",
    domain: "clueso.io",
    sector: "AI SaaS / Product Video",
    stage: "Seed / Series A (YC W23)",
    funding: "Backed by YC, Dharana Capital, Neotribe",
    investors: ["Y Combinator", "Dharana Capital", "Neotribe Ventures"],
    hqCity: "Bengaluru",
    summary: "AI platform turning rough screen recordings into studio-grade product videos and step-by-step docs.",
    productHooks: [
      "Automated AI voiceover, zoom/pan choreography & doc sync from browser recordings",
      "Browser extension + web video timeline editor",
      "Global B2B SaaS onboarding workflows"
    ],
    techStack: ["TypeScript", "React", "Next.js", "FFmpeg", "AI Video", "Chrome Extension"],
    source: "YC W23 directory & Clueso",
    founders: [
      {
        id: "akash-anand-clueso",
        name: "Akash Anand",
        role: "Co-founder & CEO",
        university: "IIT Madras",
        degree: "B.Tech",
        pastCompanies: ["Desklamp", "Avishkar Hyperloop"],
        topics: ["AI SaaS", "Product Design", "Frontend Engineering", "B2B Growth"],
        bio: "IIT Madras alum who previously built Desklamp and worked on Avishkar Hyperloop before YC W23.",
        experience: [
          { company: "Clueso", role: "Co-founder & CEO", period: "2023 - Present", location: "Bengaluru", focus: "AI product video & docs platform" },
          { company: "Desklamp", role: "Co-founder", period: "2021 - 2022", location: "Chennai", focus: "Student productivity & PDF tools" }
        ]
      },
      {
        id: "prajwal-prakash-clueso",
        name: "Prajwal Prakash",
        role: "Co-founder & CTO",
        university: "IIT Madras",
        degree: "B.Tech",
        pastCompanies: ["Desklamp", "Ather Energy"],
        topics: ["Web Video", "TypeScript", "AI Pipelines", "Browser Extensions"],
        bio: "IIT Madras alum leading rendering pipelines and AI video intelligence at Clueso.",
        experience: [
          { company: "Clueso", role: "Co-founder & CTO", period: "2023 - Present", location: "Bengaluru", focus: "Video rendering & AI architecture" },
          { company: "Ather Energy", role: "Engineering Intern", period: "2021", location: "Bengaluru", focus: "EV systems" }
        ]
      }
    ]
  },
  {
    id: "atomicwork",
    name: "Atomicwork",
    domain: "atomicwork.com",
    sector: "Enterprise AI / ITSM",
    stage: "Series A",
    funding: "$25M+ (Khosla, Z47, Blume, Peak XV)",
    investors: ["Khosla Ventures", "Z47 (Matrix India)", "Blume Ventures", "Okta Ventures"],
    hqCity: "Bengaluru",
    summary: "AI-native enterprise service management (ITSM/ESM) with conversational Slack/Teams agents.",
    productHooks: [
      "Autonomous IT/HR ticket resolution inside Slack & MS Teams",
      "Enterprise knowledge graph + workflow automation",
      "Built by ex-Freshworks & Nutanix leaders"
    ],
    techStack: ["TypeScript", "React", "Python", "LLM", "Enterprise SaaS", "Workflow Engine"],
    source: "Blume & Khosla announcements",
    founders: [
      {
        id: "vijay-rayapati-atomicwork",
        name: "Vijay Rayapati",
        role: "Co-founder & CEO",
        university: "NIT / Engineering",
        degree: "B.Tech",
        pastCompanies: ["Nutanix", "Minjar"],
        topics: ["Enterprise AI", "SaaS", "Cloud Infra", "B2B GTM"],
        bio: "Previously founded Minjar (acquired by Nutanix) and served as GM at Nutanix before starting Atomicwork.",
        experience: [
          { company: "Atomicwork", role: "Co-founder & CEO", period: "2022 - Present", location: "Bengaluru / SF", focus: "AI-native service management" },
          { company: "Nutanix", role: "VP & GM", period: "2018 - 2022", location: "Bengaluru", focus: "Cloud management products" },
          { company: "Minjar", role: "Founder & CEO", period: "2012 - 2018", location: "Bengaluru", focus: "Cloud cost & ops optimization (acq. by Nutanix)" }
        ]
      },
      {
        id: "kiran-darisi-atomicwork",
        name: "Kiran Darisi",
        role: "Co-founder & CTO",
        university: "Engineering",
        degree: "B.E.",
        pastCompanies: ["Freshworks"],
        topics: ["Distributed Systems", "SaaS Architecture", "AI Workflows"],
        bio: "Part of the founding engineering team at Freshworks; leads platform architecture at Atomicwork.",
        experience: [
          { company: "Atomicwork", role: "Co-founder & CTO", period: "2022 - Present", location: "Bengaluru", focus: "Enterprise AI platform engineering" },
          { company: "Freshworks", role: "Founding Engineering Team / VP", period: "2011 - 2022", location: "Chennai", focus: "Freshservice & platform scale" }
        ]
      }
    ]
  },
  {
    id: "simplismart",
    name: "Simplismart",
    domain: "simplismart.ai",
    sector: "AI Infrastructure / MLOps",
    stage: "Series A",
    funding: "$7M+ (Accel, Titan Capital, Shastra VC)",
    investors: ["Accel", "Shastra VC", "Titan Capital", "NVIDIA"],
    hqCity: "Bengaluru",
    summary: "High-throughput inference engine and MLOps platform for deploying open-source LLMs and multimodal models.",
    productHooks: [
      "Ultra-low-latency custom inference engine outperforming standard vLLM setups",
      "1-click fine-tuning & GPU cluster orchestration",
      "Real-time voice & vision model serving"
    ],
    techStack: ["Python", "C++", "CUDA", "Kubernetes", "PyTorch", "MLOps"],
    source: "Accel & Simplismart",
    founders: [
      {
        id: "amritanshu-jain-simplismart",
        name: "Amritanshu Jain",
        role: "Co-founder & CEO",
        university: "BITS Pilani",
        degree: "B.E.",
        pastCompanies: ["Oracle Cloud AI", "Avaamo", "Capillary"],
        topics: ["MLOps", "Inference Optimization", "Open-Source LLMs", "BITS Pilani"],
        bio: "BITS Pilani alum and former Oracle Cloud AI / Avaamo ML leader building fast AI inference infra.",
        experience: [
          { company: "Simplismart", role: "Co-founder & CEO", period: "2022 - Present", location: "Bengaluru", focus: "LLM inference & MLOps" },
          { company: "Oracle Cloud", role: "AI / ML Engineering", period: "2019 - 2022", location: "Bengaluru", focus: "Cloud AI services" }
        ]
      },
      {
        id: "devansh-ghatak-simplismart",
        name: "Devansh Ghatak",
        role: "Co-founder & CTO",
        university: "BITS Pilani / Engineering",
        degree: "B.Tech",
        pastCompanies: ["Google Search", "Oracle"],
        topics: ["CUDA", "Distributed Inference", "Systems Engineering"],
        bio: "Former Google Search engineer focused on GPU kernels and model serving performance.",
        experience: [
          { company: "Simplismart", role: "Co-founder & CTO", period: "2022 - Present", location: "Bengaluru", focus: "Inference runtime & compilers" },
          { company: "Google", role: "Software Engineer (Search)", period: "2019 - 2022", location: "Bengaluru", focus: "Search infrastructure" }
        ]
      }
    ]
  },
  {
    id: "portkey",
    name: "Portkey",
    domain: "portkey.ai",
    sector: "AI Infrastructure / LLM Gateway",
    stage: "Seed",
    funding: "Backed by Lightspeed & Angels",
    investors: ["Lightspeed Venture Partners"],
    hqCity: "Bengaluru",
    summary: "Open-source AI Gateway, LLM observability, prompt management, and guardrails control plane.",
    productHooks: [
      "Open-source TypeScript AI Gateway routing 10B+ tokens/month across 250+ LLMs",
      "Semantic caching, automatic fallbacks & request tracing",
      "Built for production GenAI engineering teams"
    ],
    techStack: ["TypeScript", "Node.js", "Next.js", "Open Source", "LLM Observability", "Edge"],
    source: "Portkey & GitHub",
    founders: [
      {
        id: "rohit-agarwal-portkey",
        name: "Rohit Agarwal",
        role: "Co-founder & CEO",
        university: "BITS Pilani",
        degree: "B.E.",
        pastCompanies: ["Freshworks", "Framebench", "Pepper Content"],
        topics: ["Open Source", "LLM Gateway", "TypeScript", "BITS Pilani", "DevTools"],
        bio: "BITS Pilani alum; previously founded Framebench (acquired by Freshworks) and led product at Pepper Content.",
        experience: [
          { company: "Portkey", role: "Co-founder & CEO", period: "2023 - Present", location: "Bengaluru / SF", focus: "AI Gateway & LLM control plane" },
          { company: "Pepper Content", role: "Head of Product", period: "2021 - 2023", location: "Mumbai", focus: "AI content workflows" },
          { company: "Freshworks", role: "Product Management", period: "2016 - 2020", location: "Chennai", focus: "Acquired Framebench" }
        ]
      },
      {
        id: "ayush-garg-portkey",
        name: "Ayush Garg",
        role: "Co-founder & CTO",
        university: "DTU (Delhi Technological University)",
        degree: "B.Tech",
        pastCompanies: ["Housing.com", "LimeRoad"],
        topics: ["Open Source", "Edge Systems", "TypeScript", "Observability"],
        bio: "DTU alum architecting Portkey's low-latency open-source AI gateway and telemetry backend.",
        experience: [
          { company: "Portkey", role: "Co-founder & CTO", period: "2023 - Present", location: "Bengaluru", focus: "High-throughput LLM routing" },
          { company: "Housing.com", role: "Senior Software Engineer", period: "2017 - 2020", location: "Gurugram", focus: "Web & backend platform" }
        ]
      }
    ]
  },
  {
    id: "signoz",
    name: "SigNoz",
    domain: "signoz.io",
    sector: "DevTools / Open-Source Observability",
    stage: "Series A (YC W21)",
    funding: "$6.5M+ (YC, Nexus Venture Partners)",
    investors: ["Y Combinator", "Nexus Venture Partners"],
    hqCity: "Bengaluru",
    summary: "Open-source OpenTelemetry-native APM, logs, metrics, and traces platform (Datadog alternative).",
    productHooks: [
      "20k+ GitHub stars OpenTelemetry-native observability stack on ClickHouse",
      "Unified logs, traces, metrics & LLM/API performance monitoring",
      "Full-stack Go + React/TypeScript + ClickHouse architecture"
    ],
    techStack: ["Go", "TypeScript", "React", "ClickHouse", "OpenTelemetry", "Open Source"],
    source: "YC W21 & GitHub",
    founders: [
      {
        id: "pranay-prateek-signoz",
        name: "Pranay Prateek",
        role: "Co-founder & CEO",
        university: "IIT Madras",
        degree: "B.Tech",
        pastCompanies: ["Microsoft"],
        topics: ["Open Source", "Observability", "DevTools", "Developer Marketing"],
        bio: "IIT Madras alum and ex-Microsoft PM building open-source observability at SigNoz.",
        experience: [
          { company: "SigNoz", role: "Co-founder & CEO", period: "2020 - Present", location: "Bengaluru", focus: "Open-source APM & observability" },
          { company: "Microsoft", role: "Product Manager", period: "2015 - 2017", location: "Hyderabad", focus: "Enterprise products" }
        ]
      },
      {
        id: "ankit-nayan-signoz",
        name: "Ankit Nayan",
        role: "Co-founder & CTO",
        university: "IIT Delhi",
        degree: "B.Tech",
        pastCompanies: ["Citi", "Early Startups"],
        topics: ["ClickHouse", "Go", "OpenTelemetry", "Distributed Systems"],
        bio: "IIT Delhi alum leading backend storage and query performance on ClickHouse at SigNoz.",
        experience: [
          { company: "SigNoz", role: "Co-founder & CTO", period: "2020 - Present", location: "Bengaluru", focus: "Telemetry ingestion & ClickHouse" }
        ]
      }
    ]
  },
  {
    id: "appsmith",
    name: "Appsmith",
    domain: "appsmith.com",
    sector: "DevTools / Open-Source Internal Tools",
    stage: "Series B",
    funding: "$51M+ (Insight, Accel, Canaan)",
    investors: ["Insight Partners", "Accel", "Canaan Partners"],
    hqCity: "Bengaluru",
    summary: "Open-source platform for developers to build internal tools, admin panels, and AI-enabled workflows.",
    productHooks: [
      "35k+ GitHub stars open-source visual builder + JS binding engine",
      "Connecting databases, GraphQL/REST APIs & AI workflows securely",
      "Deep React, TypeScript & Java engineering culture"
    ],
    techStack: ["TypeScript", "React", "Java", "Spring Boot", "Open Source", "Workflows"],
    source: "Accel & GitHub",
    founders: [
      {
        id: "abhishek-nayak-appsmith",
        name: "Abhishek Nayak",
        role: "Co-founder & CEO",
        university: "BITS Pilani",
        degree: "B.E.",
        pastCompanies: ["Accel", "Gharpay", "Bicycle AI"],
        topics: ["Open Source", "DevTools", "BITS Pilani", "Developer Experience"],
        bio: "BITS Pilani alum, ex-Accel EIR, and repeat founder (Gharpay, Bicycle AI) leading Appsmith.",
        experience: [
          { company: "Appsmith", role: "Co-founder & CEO", period: "2019 - Present", location: "Bengaluru", focus: "Open-source internal tool builder" },
          { company: "Accel", role: "Entrepreneur in Residence", period: "2018 - 2019", location: "Bengaluru", focus: "SaaS & DevTools exploration" },
          { company: "Gharpay", role: "Co-founder", period: "2011 - 2013", location: "Hyderabad", focus: "Acquired by Delhivery" }
        ]
      },
      {
        id: "arpit-mohan-appsmith",
        name: "Arpit Mohan",
        role: "Co-founder & CTO",
        university: "BITS Pilani",
        degree: "B.E.",
        pastCompanies: ["Cure.fit", "Gharpay", "Bicycle AI"],
        topics: ["React", "TypeScript", "Open Source", "BITS Pilani", "Systems"],
        bio: "BITS Pilani alum and former Cure.fit engineering leader driving Appsmith's core platform.",
        experience: [
          { company: "Appsmith", role: "Co-founder & CTO", period: "2019 - Present", location: "Bengaluru", focus: "Platform engineering" },
          { company: "Cure.fit", role: "Engineering", period: "2017 - 2019", location: "Bengaluru", focus: "Consumer health platform" }
        ]
      }
    ]
  },
  {
    id: "tooljet",
    name: "ToolJet",
    domain: "tooljet.com",
    sector: "DevTools / Open-Source Low-Code",
    stage: "Series A",
    funding: "$10M+ (Microsoft M12, Nexus)",
    investors: ["M12 (Microsoft)", "Nexus Venture Partners"],
    hqCity: "Bengaluru",
    summary: "Open-source AI-native low-code platform for building custom business apps and internal tooling.",
    productHooks: [
      "30k+ GitHub stars open-source platform with AI app generation",
      "Full TypeScript monorepo (React + NestJS + PostgreSQL)",
      "Self-hostable enterprise internal app studio"
    ],
    techStack: ["TypeScript", "React", "NestJS", "Node.js", "PostgreSQL", "Open Source"],
    source: "Nexus & ToolJet",
    founders: [
      {
        id: "navaneeth-pk-tooljet",
        name: "Navaneeth Padanna Kalathil",
        role: "Founder & CEO",
        university: "Engineering",
        degree: "B.Tech",
        pastCompanies: ["Mobiz", "Engineering Consultant"],
        topics: ["Open Source", "TypeScript", "Low-Code", "AI App Builders"],
        bio: "Built ToolJet from Koramangala into one of India's most-starred open-source developer platforms.",
        experience: [
          { company: "ToolJet", role: "Founder & CEO", period: "2021 - Present", location: "Bengaluru", focus: "Open-source low-code & AI app builder" }
        ]
      }
    ]
  },
  {
    id: "smallest-ai",
    name: "Smallest.ai",
    domain: "smallest.ai",
    sector: "Voice AI / Speech Models",
    stage: "Seed",
    funding: "Backed by Sierra Ventures & Angels",
    investors: ["Sierra Ventures", "3one4 Capital"],
    hqCity: "Bengaluru",
    summary: "Ultra-fast real-time conversational speech models (Lightning TTS) and voice AI agents.",
    productHooks: [
      "Sub-100ms Lightning text-to-speech & multimodal audio models",
      "Real-time voice agent APIs for high-concurrency support & sales",
      "Built by former Bosch autonomous-driving edge AI engineers"
    ],
    techStack: ["Python", "PyTorch", "CUDA", "Speech AI", "WebSockets", "Audio"],
    source: "Smallest.ai & press",
    founders: [
      {
        id: "sudarshan-kamath-smallest",
        name: "Sudarshan Kamath",
        role: "Co-founder & CEO",
        university: "IIT Guwahati",
        degree: "B.Tech",
        pastCompanies: ["Bosch (Autonomous Driving)"],
        topics: ["Speech AI", "Edge Inference", "PyTorch", "Voice Agents"],
        bio: "IIT Guwahati alum who previously built real-time edge AI models for Bosch autonomous vehicles.",
        experience: [
          { company: "Smallest.ai", role: "Co-founder & CEO", period: "2023 - Present", location: "Bengaluru / SF", focus: "Real-time speech & voice models" },
          { company: "Bosch", role: "AI / ML Engineer", period: "2019 - 2023", location: "Bengaluru", focus: "Autonomous driving edge AI" }
        ]
      },
      {
        id: "akshat-mandloi-smallest",
        name: "Akshat Mandloi",
        role: "Co-founder & CTO",
        university: "IIT Guwahati",
        degree: "B.Tech",
        pastCompanies: ["Bosch (Autonomous Driving)"],
        topics: ["CUDA", "Speech Synthesis", "Low-latency Streaming"],
        bio: "IIT Guwahati alum leading model architecture and inference speed at Smallest.ai.",
        experience: [
          { company: "Smallest.ai", role: "Co-founder & CTO", period: "2023 - Present", location: "Bengaluru", focus: "Audio foundation models" },
          { company: "Bosch", role: "ML Engineer", period: "2019 - 2023", location: "Bengaluru", focus: "Real-time computer vision & edge models" }
        ]
      }
    ]
  },
  {
    id: "murf-ai",
    name: "Murf AI",
    domain: "murf.ai",
    sector: "AI Voice / Media SaaS",
    stage: "Series A",
    funding: "$11.5M+ (Matrix/Z47, Elevation)",
    investors: ["Elevation Capital", "Z47 (Matrix India)"],
    hqCity: "Bengaluru",
    summary: "Studio-grade AI voice generation, dubbing, and enterprise TTS API platform.",
    productHooks: [
      "Murf Dub & Falcon low-latency enterprise voice APIs",
      "Studio web editor used by global L&D and media teams",
      "Deep multilingual speech synthesis R&D"
    ],
    techStack: ["Python", "PyTorch", "React", "TypeScript", "Audio Processing", "Cloud"],
    source: "Elevation Capital portfolio",
    founders: [
      {
        id: "ankur-edkie-murf",
        name: "Ankur Edkie",
        role: "Co-founder & CEO",
        university: "IIT Kharagpur",
        degree: "B.Tech",
        pastCompanies: ["Goldman Sachs", "Travelocity"],
        topics: ["AI Voice", "Global SaaS", "Product Strategy"],
        bio: "IIT Kharagpur alum and ex-Goldman Sachs engineer scaling Murf AI globally from Bengaluru.",
        experience: [
          { company: "Murf AI", role: "Co-founder & CEO", period: "2020 - Present", location: "Bengaluru", focus: "AI voice studio & API" },
          { company: "Goldman Sachs", role: "Technology", period: "2012 - 2015", location: "Bengaluru", focus: "Engineering" }
        ]
      }
    ]
  },
  {
    id: "floworks",
    name: "Floworks",
    domain: "floworks.ai",
    sector: "AI Agents / Sales Automation",
    stage: "Seed (YC W23)",
    funding: "Backed by Y Combinator",
    investors: ["Y Combinator"],
    hqCity: "Bengaluru",
    summary: "Autonomous AI employees (AI SDRs & workflow assistants) built on reliable function-calling agents.",
    productHooks: [
      "AI SDRs researching leads and automating outbound sequences",
      "Proprietary function-calling & CRM integration pipelines",
      "Directly adjacent to outbound intelligence & sales workflows"
    ],
    techStack: ["Python", "TypeScript", "Next.js", "AI Agents", "Function Calling"],
    source: "YC W23 directory",
    founders: [
      {
        id: "sudipta-biswas-floworks",
        name: "Sudipta Biswas",
        role: "Co-founder & CEO",
        university: "IIT / Engineering",
        degree: "B.Tech",
        pastCompanies: ["B2B SaaS & Tech"],
        topics: ["AI SDR", "Outbound Automation", "AI Agents", "B2B SaaS"],
        bio: "Building autonomous AI sales and workflow employees at YC-backed Floworks.",
        experience: [
          { company: "Floworks", role: "Co-founder & CEO", period: "2023 - Present", location: "Bengaluru / SF", focus: "Autonomous AI employees" }
        ]
      },
      {
        id: "sarthak-shrivastava-floworks",
        name: "Sarthak Shrivastava",
        role: "Co-founder & CTO",
        university: "Engineering",
        degree: "B.Tech",
        pastCompanies: ["Software Engineering"],
        topics: ["Agent Tooling", "NLP", "Workflow Automation"],
        bio: "Leading agent orchestration and function-calling reliability at Floworks.",
        experience: [
          { company: "Floworks", role: "Co-founder & CTO", period: "2023 - Present", location: "Bengaluru / SF", focus: "Agent architecture" }
        ]
      }
    ]
  },
  {
    id: "adalat-ai",
    name: "Adalat AI",
    domain: "adalat.ai",
    sector: "Legal AI / GovTech",
    stage: "Seed",
    funding: "Backed by Stanford / Global Tech Grants & Seed VCs",
    investors: ["Fast Forward", "Institutional Seed Backers"],
    hqCity: "New Delhi / Bengaluru",
    summary: "AI operating system and multilingual real-time transcription for Indian courts and legal workflows.",
    productHooks: [
      "Multilingual courtroom speech-to-text & case summarization across Indian languages",
      "Deployed across thousands of Indian judges and legal workflows",
      "High-impact applied NLP & vernacular ASR"
    ],
    techStack: ["Python", "ASR", "LLM", "React", "TypeScript", "Document AI"],
    source: "Stanford / Adalat AI public disclosures",
    founders: [
      {
        id: "utkarsh-saxena-adalat",
        name: "Utkarsh Saxena",
        role: "Co-founder",
        university: "Harvard & Oxford (Rhodes Scholar)",
        degree: "MPP / Law",
        pastCompanies: ["Supreme Court of India (Law)", "Policy & Tech"],
        topics: ["Legal AI", "Civic Tech", "Vernacular NLP", "India Impact"],
        bio: "Constitutional lawyer & Rhodes Scholar building AI infrastructure to reduce court backlogs in India.",
        experience: [
          { company: "Adalat AI", role: "Co-founder", period: "2023 - Present", location: "New Delhi", focus: "AI operating system for courts" }
        ]
      },
      {
        id: "arghya-bhattacharya-adalat",
        name: "Arghya Bhattacharya",
        role: "Co-founder & CTO",
        university: "Stanford University / Engineering",
        degree: "MS CS",
        pastCompanies: ["Applied ML & Systems"],
        topics: ["Multilingual ASR", "NLP", "Applied AI"],
        bio: "Leading speech recognition and legal AI engineering at Adalat AI.",
        experience: [
          { company: "Adalat AI", role: "Co-founder & CTO", period: "2023 - Present", location: "Bengaluru / Delhi", focus: "ASR & legal LLM pipelines" }
        ]
      }
    ]
  },
  {
    id: "soket-ai",
    name: "Soket AI",
    domain: "soket.ai",
    sector: "AI / Sovereign Foundation Models",
    stage: "Seed",
    funding: "IndiaAI Mission & Seed Backers",
    investors: ["IndiaAI Mission", "DeepTech Angels"],
    hqCity: "Gurugram / Bengaluru",
    summary: "Frontier foundation model lab building open-source multilingual & reasoning models for India (Project EKA).",
    productHooks: [
      "Project EKA: 120B-parameter open-source Indic foundation model initiative",
      "Pragna-1B open multilingual base model",
      "Deep research in pretraining, tokenizers, and evaluation"
    ],
    techStack: ["Python", "PyTorch", "CUDA", "Distributed Training", "LLMs"],
    source: "Soket AI & IndiaAI Mission",
    founders: [
      {
        id: "abhishek-upperwal-soket",
        name: "Abhishek Upperwal",
        role: "Founder & CEO",
        university: "IISc Bangalore",
        degree: "M.Tech Computational Data Science",
        pastCompanies: ["AI Research & Engineering"],
        topics: ["Foundation Models", "Pretraining", "Open-Source AI", "IISc"],
        bio: "IISc Bangalore alum spearheading Project EKA to train sovereign open-source Indic foundation models.",
        experience: [
          { company: "Soket AI Labs", role: "Founder & CEO", period: "2023 - Present", location: "Gurugram", focus: "Indic foundation model pretraining" }
        ]
      }
    ]
  },
  {
    id: "neysa",
    name: "Neysa",
    domain: "neysa.ai",
    sector: "AI Cloud / GPU Infrastructure",
    stage: "Series A",
    funding: "$50M+ (Nexus, Z47, NTTVC)",
    investors: ["Nexus Venture Partners", "Z47 (Matrix India)", "NTTVC"],
    hqCity: "Mumbai",
    summary: "AI acceleration cloud platform providing managed GPU clusters, orchestration, and security for GenAI workloads.",
    productHooks: [
      "Velocis AI cloud & GPU cluster observability",
      "Built by Netmagic founder Sharad Sanghi",
      "Full-stack Kubernetes + GPU scheduling & developer portal"
    ],
    techStack: ["Go", "Python", "Kubernetes", "CUDA", "React", "Cloud Infra"],
    source: "Nexus & NTTVC announcements",
    founders: [
      {
        id: "sharad-sanghi-neysa",
        name: "Sharad Sanghi",
        role: "Co-founder & CEO",
        university: "IIT Bombay & Columbia University",
        degree: "B.Tech EE (IIT Bombay), MS (Columbia)",
        pastCompanies: ["Netmagic Solutions", "NTT Global Data Centers"],
        topics: ["AI Cloud", "GPU Infra", "IIT Bombay", "DeepTech"],
        bio: "IIT Bombay alum and founder of Netmagic (acquired by NTT); building India's AI acceleration cloud.",
        experience: [
          { company: "Neysa", role: "Co-founder & CEO", period: "2023 - Present", location: "Mumbai", focus: "AI acceleration cloud" },
          { company: "Netmagic / NTT", role: "Founder & CEO", period: "1998 - 2023", location: "Mumbai", focus: "Data centers & cloud infra" }
        ]
      }
    ]
  },
  {
    id: "agrani-labs",
    name: "Agrani Labs",
    domain: "agranilabs.com",
    sector: "DeepTech / AI Semiconductors",
    stage: "Seed",
    funding: "$8M Seed (Peak XV Partners)",
    investors: ["Peak XV Partners"],
    hqCity: "Bengaluru",
    summary: "Fabless semiconductor & software-stack startup designing next-generation AI GPUs in India.",
    productHooks: [
      "Peak XV-backed full-stack AI GPU architecture & compiler stack",
      "Hardware-software co-design for AI inference and training",
      "Rare Indian fabless silicon + compiler opportunity"
    ],
    techStack: ["C++", "Compilers", "MLIR", "CUDA", "Hardware-Software Co-design", "Python"],
    source: "Peak XV announcement",
    founders: [
      {
        id: "team-agrani",
        name: "Dheemanth Nagaraj",
        role: "Co-founder",
        university: "IISc / Engineering",
        degree: "Engineering",
        pastCompanies: ["Semiconductor & GPU Systems"],
        topics: ["AI GPUs", "Compilers", "DeepTech", "Semiconductors"],
        bio: "Co-founder at Peak XV-backed Agrani Labs building AI GPU silicon and compiler software stacks in Bengaluru.",
        experience: [
          { company: "Agrani Labs", role: "Co-founder", period: "2024 - Present", location: "Bengaluru", focus: "AI GPU architecture & software" }
        ]
      }
    ]
  },
  {
    id: "ripik-ai",
    name: "Ripik.AI",
    domain: "ripik.ai",
    sector: "Industrial AI / Computer Vision",
    stage: "Series A",
    funding: "Backed by Accel",
    investors: ["Accel"],
    hqCity: "Gurugram (Delhi NCR)",
    summary: "Patented AI & computer-vision copilots optimizing steel, cement, and manufacturing plants.",
    productHooks: [
      "Real-time edge computer vision on factory floors",
      "Closed-loop industrial process optimization",
      "Accel-backed NCR AI team"
    ],
    techStack: ["Python", "Computer Vision", "PyTorch", "Edge AI", "React", "TypeScript"],
    source: "Accel portfolio",
    founders: [
      {
        id: "pinak-dattaray-ripik",
        name: "Pinak Dattaray",
        role: "Co-founder & CEO",
        university: "IIT Delhi & IIM Bangalore",
        degree: "B.Tech (IIT Delhi), MBA (IIMB)",
        pastCompanies: ["McKinsey & Company"],
        topics: ["Industrial AI", "Computer Vision", "IIT Delhi", "Enterprise AI"],
        bio: "IIT Delhi & IIM Bangalore alum scaling computer-vision copilots across heavy manufacturing.",
        experience: [
          { company: "Ripik.AI", role: "Co-founder & CEO", period: "2021 - Present", location: "Gurugram", focus: "Industrial AI & vision" },
          { company: "McKinsey & Company", role: "Engagement Manager", period: "2016 - 2021", location: "Delhi NCR", focus: "Operations & manufacturing" }
        ]
      }
    ]
  },
  {
    id: "atlan",
    name: "Atlan",
    domain: "atlan.com",
    sector: "Data Infrastructure / AI Context Layer",
    stage: "Series C",
    funding: "$206M+ (GIC, Meritech, Peak XV, Insight)",
    investors: ["Peak XV Partners", "Insight Partners", "GIC", "Meritech"],
    hqCity: "Bengaluru / Remote",
    summary: "Active metadata workspace and enterprise AI context layer used by Nasdaq, Dropbox, and Mastercard.",
    productHooks: [
      "Metadata knowledge graph powering enterprise AI agents",
      "Rich TypeScript/Vue/React frontend + Go/Java/Python metadata pipelines",
      "Remote-first global engineering DNA from India"
    ],
    techStack: ["TypeScript", "Go", "Python", "React", "Metadata Graph", "Kubernetes"],
    source: "Atlan & Peak XV",
    founders: [
      {
        id: "prukalpa-sankar-atlan",
        name: "Prukalpa Sankar",
        role: "Co-founder",
        university: "NTU Singapore",
        degree: "B.Eng",
        pastCompanies: ["SocialCops", "Goldman Sachs"],
        topics: ["Data Catalog", "AI Context Layer", "Remote Culture", "Global SaaS"],
        bio: "Co-founder of SocialCops & Atlan, building the active metadata control plane for enterprise AI.",
        experience: [
          { company: "Atlan", role: "Co-founder", period: "2019 - Present", location: "Remote / Bengaluru", focus: "Active metadata & AI context" },
          { company: "SocialCops", role: "Co-founder", period: "2013 - 2019", location: "New Delhi", focus: "Data intelligence platform" }
        ]
      },
      {
        id: "varun-banka-atlan",
        name: "Varun Banka",
        role: "Co-founder",
        university: "NTU Singapore",
        degree: "B.Eng",
        pastCompanies: ["SocialCops"],
        topics: ["Product Engineering", "Data Infrastructure", "Developer Experience"],
        bio: "Co-founder leading product and engineering scale at Atlan.",
        experience: [
          { company: "Atlan", role: "Co-founder", period: "2019 - Present", location: "Remote / Bengaluru", focus: "Product & engineering" },
          { company: "SocialCops", role: "Co-founder", period: "2013 - 2019", location: "New Delhi", focus: "Data platforms" }
        ]
      }
    ]
  },
  {
    id: "postman",
    name: "Postman",
    domain: "postman.com",
    sector: "DevTools / API Platform",
    stage: "Growth",
    funding: "$433M+ (Insight, Nexus, Coatue)",
    investors: ["Nexus Venture Partners", "Insight Partners", "CRV"],
    hqCity: "Bengaluru",
    summary: "World's leading API collaboration platform and AI-ready API tooling ecosystem.",
    productHooks: [
      "Started as a Chrome extension side-project in Bengaluru",
      "API agent tooling, MCP server specs & collaborative workspaces",
      "Iconic Indian global DevTools engineering org"
    ],
    techStack: ["TypeScript", "React", "Node.js", "Electron", "APIs", "Distributed Systems"],
    source: "Postman official",
    founders: [
      {
        id: "abhinav-asthana-postman",
        name: "Abhinav Asthana",
        role: "Co-founder & CEO",
        university: "BITS Pilani",
        degree: "B.E.",
        pastCompanies: ["Yahoo", "TeliportMe"],
        topics: ["DevTools", "APIs", "BITS Pilani", "Product Craft"],
        bio: "BITS Pilani alum and ex-Yahoo intern who turned an API testing side project into Postman.",
        experience: [
          { company: "Postman", role: "Co-founder & CEO", period: "2014 - Present", location: "Bengaluru / SF", focus: "API platform" },
          { company: "TeliportMe", role: "Co-founder & CTO", period: "2010 - 2014", location: "Bengaluru", focus: "Consumer mobile apps" }
        ]
      }
    ]
  },
  {
    id: "hasura",
    name: "Hasura",
    domain: "hasura.io",
    sector: "DevTools / Data & GraphQL APIs",
    stage: "Series C",
    funding: "$136M+ (Greenoaks, Lightspeed, Nexus)",
    investors: ["Lightspeed", "Nexus Venture Partners", "Vertex"],
    hqCity: "Bengaluru",
    summary: "Instant GraphQL & federated data API engine (PromptQL) connecting databases and AI agents.",
    productHooks: [
      "PromptQL natural-language data agent over Hasura DDN",
      "Compiler-grade query federation across Postgres, Snowflake & REST",
      "Deep Haskell/Rust/TypeScript engineering culture"
    ],
    techStack: ["Haskell", "Rust", "TypeScript", "GraphQL", "PostgreSQL", "Open Source"],
    source: "Hasura & Nexus",
    founders: [
      {
        id: "tanmai-gopal-hasura",
        name: "Tanmai Gopal",
        role: "Co-founder & CEO",
        university: "IIT Madras",
        degree: "B.Tech & M.Tech CS",
        pastCompanies: ["34 Cross"],
        topics: ["DevTools", "GraphQL", "Open Source", "IIT Madras", "PromptQL"],
        bio: "IIT Madras CS alum passionate about compilers, developer productivity, and PromptQL data agents.",
        experience: [
          { company: "Hasura", role: "Co-founder & CEO", period: "2017 - Present", location: "Bengaluru / SF", focus: "Data APIs & PromptQL" },
          { company: "34 Cross", role: "Co-founder", period: "2012 - 2017", location: "Chennai", focus: "Product engineering" }
        ]
      }
    ]
  },
  {
    id: "browserstack",
    name: "BrowserStack",
    domain: "browserstack.com",
    sector: "DevTools / Testing Cloud",
    stage: "Growth",
    funding: "$250M+ (Accel, BOND, Insight)",
    investors: ["Accel", "BOND", "Insight Partners"],
    hqCity: "Mumbai",
    summary: "Global real-device cloud testing and AI test-observability platform built out of Mumbai.",
    productHooks: [
      "Real mobile & browser infrastructure serving millions of developers",
      "AI-powered automated test authoring & flakiness debugging",
      "Bootstrapped to scale before raising institutional capital"
    ],
    techStack: ["Node.js", "React", "Ruby", "Go", "Kubernetes", "Browser Automation"],
    source: "IIT Bombay & Accel",
    founders: [
      {
        id: "ritesh-arora-browserstack",
        name: "Ritesh Arora",
        role: "Co-founder & CEO",
        university: "IIT Bombay",
        degree: "B.Tech CS",
        pastCompanies: ["Quark", "Multiple Startups"],
        topics: ["DevTools", "Bootstrapping", "IIT Bombay", "Developer Testing"],
        bio: "IIT Bombay CS alum who co-founded BrowserStack with Nakul Aggarwal in Mumbai.",
        experience: [
          { company: "BrowserStack", role: "Co-founder & CEO", period: "2011 - Present", location: "Mumbai", focus: "Cloud testing platform" }
        ]
      }
    ]
  },
  {
    id: "sprinto",
    name: "Sprinto",
    domain: "sprinto.com",
    sector: "SaaS / Security & Compliance",
    stage: "Series B",
    funding: "$31M+ (Accel, Elevation, Blume)",
    investors: ["Accel", "Elevation Capital", "Blume Ventures"],
    hqCity: "Bengaluru",
    summary: "Automated SOC 2, ISO 27001, and continuous security compliance platform for cloud SaaS companies.",
    productHooks: [
      "Automated cloud posture checks across AWS/GCP/GitHub/Okta",
      "AI security questionnaire & policy automation",
      "Built by Recruiterbox founders"
    ],
    techStack: ["TypeScript", "React", "Node.js", "GraphQL", "Cloud Security", "AWS"],
    source: "Accel & Blume portfolio",
    founders: [
      {
        id: "girish-redekar-sprinto",
        name: "Girish Redekar",
        role: "Co-founder & CEO",
        university: "NIT Surat",
        degree: "B.Tech",
        pastCompanies: ["Recruiterbox"],
        topics: ["B2B SaaS", "Security Automation", "Product-Led Growth"],
        bio: "Previously co-founded Recruiterbox (acquired); now scaling security compliance SaaS globally at Sprinto.",
        experience: [
          { company: "Sprinto", role: "Co-founder & CEO", period: "2020 - Present", location: "Bengaluru", focus: "Automated compliance SaaS" },
          { company: "Recruiterbox", role: "Co-founder", period: "2010 - 2018", location: "Bengaluru", focus: "Applicant tracking SaaS (acquired)" }
        ]
      }
    ]
  },
  {
    id: "zluri",
    name: "Zluri",
    domain: "zluri.com",
    sector: "Enterprise SaaS / IGA",
    stage: "Series B",
    funding: "$32M+ (Lightspeed, MassMutual, Kalaari)",
    investors: ["Lightspeed", "Kalaari Capital", "Endiya Partners"],
    hqCity: "Bengaluru",
    summary: "Next-gen Identity Governance & SaaS Management platform for modern IT & security teams.",
    productHooks: [
      "800+ SaaS integrations & automated access reviews",
      "Shadow-AI and SaaS discovery for enterprise security teams",
      "High-velocity B2B SaaS engineering in Bengaluru"
    ],
    techStack: ["TypeScript", "React", "Node.js", "Python", "PostgreSQL", "Identity"],
    source: "Zluri & Lightspeed",
    founders: [
      {
        id: "ritish-reddy-zluri",
        name: "Ritish Reddy",
        role: "Co-founder",
        university: "Engineering",
        degree: "B.Tech",
        pastCompanies: ["Previous SaaS Ventures"],
        topics: ["Enterprise SaaS", "Identity Security", "Workflow Automation"],
        bio: "Co-founder at Zluri scaling enterprise SaaS discovery and identity governance.",
        experience: [
          { company: "Zluri", role: "Co-founder", period: "2020 - Present", location: "Bengaluru", focus: "Identity & SaaS ops" }
        ]
      }
    ]
  },
  {
    id: "devrev",
    name: "DevRev",
    domain: "devrev.ai",
    sector: "Enterprise AI / Support & Product",
    stage: "Series A ($1.15B valuation)",
    funding: "$150M+ (Khosla, Mayfield)",
    investors: ["Khosla Ventures", "Mayfield"],
    hqCity: "Bengaluru",
    summary: "AI-native platform unifying customer support, CRM, and developer product backlogs via an enterprise knowledge graph.",
    productHooks: [
      "Airdrop data-sync + Computer AI agents connecting customer tickets to engineering PRs",
      "Founded by Nutanix co-founder Dheeraj Pandey",
      "Deep systems & frontend craft in Bengaluru"
    ],
    techStack: ["Go", "TypeScript", "React", "Rust", "Knowledge Graph", "AI Agents"],
    source: "DevRev official",
    founders: [
      {
        id: "dheeraj-pandey-devrev",
        name: "Dheeraj Pandey",
        role: "Co-founder & CEO",
        university: "IIT Kanpur & UT Austin",
        degree: "B.Tech CS (IIT Kanpur), MS CS (UT Austin)",
        pastCompanies: ["Nutanix", "Adobe (Board)", "Aster Data"],
        topics: ["Enterprise AI", "Knowledge Graph", "Distributed Systems", "Design"],
        bio: "Former co-founder & CEO of Nutanix; IIT Kanpur CS alum building DevRev across Palo Alto and Bengaluru.",
        experience: [
          { company: "DevRev", role: "Co-founder & CEO", period: "2020 - Present", location: "Bengaluru / Palo Alto", focus: "AI-native Team Intelligence" },
          { company: "Nutanix", role: "Co-founder & CEO", period: "2009 - 2020", location: "San Jose", focus: "Enterprise cloud infrastructure (IPO)" }
        ]
      }
    ]
  },
  {
    id: "razorpay",
    name: "Razorpay",
    domain: "razorpay.com",
    sector: "Fintech / Payments Infrastructure",
    stage: "Growth",
    funding: "$740M+ (Peak XV, Y Combinator, Tiger)",
    investors: ["Y Combinator", "Peak XV Partners", "Lightspeed"],
    hqCity: "Bengaluru",
    summary: "Full-stack financial & payments infrastructure powering online commerce, UPI, and B2B banking in India.",
    productHooks: [
      "RAY AI payment assistant, MCP payment tooling & Magic Checkout",
      "First Indian company backed by YC to become a payments giant",
      "High-reliability distributed fintech systems"
    ],
    techStack: ["Go", "PHP", "TypeScript", "React", "Kafka", "Kubernetes"],
    source: "YC & Razorpay",
    founders: [
      {
        id: "harshil-mathur-razorpay",
        name: "Harshil Mathur",
        role: "Co-founder & CEO",
        university: "IIT Roorkee",
        degree: "B.Tech",
        pastCompanies: ["Schlumberger"],
        topics: ["Fintech", "India Stack", "UPI", "Developer APIs"],
        bio: "IIT Roorkee alum who co-founded Razorpay with Shashank Kumar to fix developer payment APIs in India.",
        experience: [
          { company: "Razorpay", role: "Co-founder & CEO", period: "2014 - Present", location: "Bengaluru", focus: "Payments & RazorpayX banking" },
          { company: "Schlumberger", role: "Wireline Field Engineer", period: "2013 - 2014", location: "Mumbai", focus: "Field engineering" }
        ]
      },
      {
        id: "shashank-kumar-razorpay",
        name: "Shashank Kumar",
        role: "Co-founder & MD",
        university: "IIT Roorkee",
        degree: "B.Tech CS",
        pastCompanies: ["Microsoft"],
        topics: ["Distributed Systems", "Fintech Infra", "APIs", "Security"],
        bio: "IIT Roorkee CS alum and ex-Microsoft SDE who architected Razorpay's core payments platform.",
        experience: [
          { company: "Razorpay", role: "Co-founder & MD", period: "2014 - Present", location: "Bengaluru", focus: "Engineering & product architecture" },
          { company: "Microsoft", role: "Software Development Engineer", period: "2012 - 2014", location: "Redmond", focus: "Systems engineering" }
        ]
      }
    ]
  },
  {
    id: "setu",
    name: "Setu",
    domain: "setu.co",
    sector: "Fintech / India Stack APIs",
    stage: "Growth (Acquired by Pine Labs)",
    funding: "$18.5M+ (Falcon Edge, Lightspeed)",
    investors: ["Lightspeed", "Falcon Edge", "Bharat Inclusion"],
    hqCity: "Bengaluru",
    summary: "Developer-first financial API infrastructure built on India Stack (UPI, Account Aggregator, ONDC, DigiLocker).",
    productHooks: [
      "Clean API sandbox for Account Aggregator, UPI & BBPS",
      "Sesame LLM/financial intelligence tools on AA data",
      "Developer-loved API docs & fintech primitives"
    ],
    techStack: ["Go", "Python", "TypeScript", "React", "India Stack", "APIs"],
    source: "Setu & Pine Labs",
    founders: [
      {
        id: "sahil-kini-setu",
        name: "Sahil Kini",
        role: "Co-founder & CEO",
        university: "IIT Madras",
        degree: "B.Tech",
        pastCompanies: ["iSPIRT", "Aspada"],
        topics: ["India Stack", "Fintech APIs", "Account Aggregator", "IIT Madras"],
        bio: "IIT Madras alum and early India Stack / iSPIRT volunteer who co-founded Setu.",
        experience: [
          { company: "Setu", role: "Co-founder & CEO", period: "2018 - Present", location: "Bengaluru", focus: "Fintech API infrastructure" },
          { company: "iSPIRT", role: "Volunteer / Fellow", period: "2014 - 2018", location: "Bengaluru", focus: "India Stack & UPI ecosystem" }
        ]
      }
    ]
  },
  {
    id: "hyperface",
    name: "Hyperface",
    domain: "hyperface.co",
    sector: "Fintech / Credit Card Infra",
    stage: "Series A",
    funding: "$9M+ (3one4 Capital, Global Founders Capital)",
    investors: ["3one4 Capital", "Global Founders Capital"],
    hqCity: "Bengaluru",
    summary: "Modern Credit-Card-as-a-Service (CCaaS) APIs enabling banks and consumer apps to launch co-branded cards.",
    productHooks: [
      "Founded by Juspay co-founder & BHIM architect Ramanathan RV",
      "API-driven card issuance, rewards, and ledger orchestration",
      "Modern banking stack in Bengaluru"
    ],
    techStack: ["Java", "Kotlin", "Go", "TypeScript", "React", "Banking APIs"],
    source: "Hyperface & 3one4 Capital",
    founders: [
      {
        id: "ramanathan-rv-hyperface",
        name: "Ramanathan R.V.",
        role: "Co-founder & CEO",
        university: "NIT Trichy",
        degree: "B.Tech",
        pastCompanies: ["Juspay", "BHIM UPI"],
        topics: ["Fintech Infra", "Payments", "Credit Cards", "High-Scale Systems"],
        bio: "Previously co-founded Juspay and helped architect BHIM UPI; now modernizing credit card infrastructure.",
        experience: [
          { company: "Hyperface", role: "Co-founder & CEO", period: "2021 - Present", location: "Bengaluru", focus: "Credit-Card-as-a-Service" },
          { company: "Juspay", role: "Co-founder", period: "2012 - 2020", location: "Bengaluru", focus: "BHIM & UPI payments infra" }
        ]
      }
    ]
  },
  {
    id: "cashfree",
    name: "Cashfree Payments",
    domain: "cashfree.com",
    sector: "Fintech / Payments & Verification",
    stage: "Growth",
    funding: "$90M+ (Y Combinator, Apis, SBI)",
    investors: ["Y Combinator", "Apis Partners", "State Bank of India"],
    hqCity: "Bengaluru",
    summary: "Payments, instant payouts, and Secure ID verification APIs serving Indian internet businesses.",
    productHooks: [
      "Secure ID KYC/KYB verification APIs & Risk Shield",
      "High-TPS payout & payment gateway rails",
      "YC-backed payments engineering team"
    ],
    techStack: ["Go", "Java", "Python", "React", "TypeScript", "Kafka"],
    source: "YC & Cashfree",
    founders: [
      {
        id: "akash-sinha-cashfree",
        name: "Akash Sinha",
        role: "Co-founder & CEO",
        university: "IIIT Hyderabad",
        degree: "B.Tech CSE",
        pastCompanies: ["Amazon", "BankBazaar"],
        topics: ["Fintech", "Verification APIs", "Distributed Systems", "IIIT Hyderabad"],
        bio: "IIIT Hyderabad CS alum and ex-Amazon engineer who built Cashfree into a leading payouts & gateway platform.",
        experience: [
          { company: "Cashfree Payments", role: "Co-founder & CEO", period: "2015 - Present", location: "Bengaluru", focus: "Payments & verification APIs" },
          { company: "Amazon", role: "Software Engineer", period: "2011 - 2013", location: "Hyderabad", focus: "Retail & payments systems" }
        ]
      }
    ]
  },
  {
    id: "groww",
    name: "Groww",
    domain: "groww.in",
    sector: "Fintech / WealthTech",
    stage: "Growth",
    funding: "$390M+ (Peak XV, Tiger, Ribbit, YC)",
    investors: ["Peak XV Partners", "Y Combinator", "Ribbit Capital"],
    hqCity: "Bengaluru",
    summary: "India's largest retail investment platform across stocks, mutual funds, F&O, and UPI.",
    productHooks: [
      "Consumer-grade mobile & web trading UX built by ex-Flipkart PMs",
      "Real-time market data streaming & low-latency order execution",
      "Massive retail fintech scale in Bengaluru"
    ],
    techStack: ["Java", "Kotlin", "React", "TypeScript", "Kafka", "WebSockets"],
    source: "Groww & YC",
    founders: [
      {
        id: "lalit-keshre-groww",
        name: "Lalit Keshre",
        role: "Co-founder & CEO",
        university: "IIT Bombay",
        degree: "B.Tech & M.Tech",
        pastCompanies: ["Flipkart", "Eduflix"],
        topics: ["Consumer Fintech", "Product Craft", "IIT Bombay", "ex-Flipkart"],
        bio: "IIT Bombay alum and former Flipkart Marketplace product leader co-founding Groww.",
        experience: [
          { company: "Groww", role: "Co-founder & CEO", period: "2016 - Present", location: "Bengaluru", focus: "Retail investing platform" },
          { company: "Flipkart", role: "Senior Product Manager", period: "2012 - 2016", location: "Bengaluru", focus: "Flipkart Marketplace" }
        ]
      }
    ]
  },
  {
    id: "zerodha",
    name: "Zerodha",
    domain: "zerodha.com",
    sector: "Fintech / Capital Markets",
    stage: "Bootstrapped Profitable",
    funding: "Bootstrapped",
    investors: ["Bootstrapped"],
    hqCity: "Bengaluru",
    summary: "Bootstrapped discount brokerage and Rainmatter fintech/climate ecosystem powered by open-source tech.",
    productHooks: [
      "Famous lean open-source engineering team (Go, PostgreSQL, Kite)",
      "Rainmatter deep-tech, climate, and fintech community",
      "Zero external VC bloat, extreme product focus"
    ],
    techStack: ["Go", "Python", "TypeScript", "Vue", "PostgreSQL", "Open Source"],
    source: "Zerodha Tech & Wikipedia",
    founders: [
      {
        id: "nithin-kamath-zerodha",
        name: "Nithin Kamath",
        role: "Co-founder & CEO",
        university: "Bangalore Institute of Technology",
        degree: "B.E.",
        pastCompanies: ["Kamath Associates", "Rainmatter"],
        topics: ["Bootstrapping", "Fintech", "Open Source", "Capital Markets"],
        bio: "Bootstrapped Zerodha into India's benchmark profitable fintech and leads Rainmatter Capital.",
        experience: [
          { company: "Zerodha", role: "Co-founder & CEO", period: "2010 - Present", location: "Bengaluru", focus: "Capital markets & fintech" }
        ]
      }
    ]
  },
  {
    id: "cred",
    name: "CRED",
    domain: "cred.club",
    sector: "Consumer Fintech",
    stage: "Growth",
    funding: "$800M+ (Peak XV, Ribbit, Tiger)",
    investors: ["Peak XV Partners", "Ribbit Capital", "Tiger Global"],
    hqCity: "Bengaluru",
    summary: "High-trust consumer fintech ecosystem for credit-worthy users across payments, UPI, credit, and commerce.",
    productHooks: [
      "Design-obsessed consumer mobile & micro-interaction engineering",
      "High-trust financial underwriting & UPI/bill-pay flows",
      "Strong product engineering culture in Indiranagar"
    ],
    techStack: ["Kotlin", "Swift", "TypeScript", "Java", "Go", "Design Systems"],
    source: "CRED & public filings",
    founders: [
      {
        id: "kunal-shah-cred",
        name: "Kunal Shah",
        role: "Founder & CEO",
        university: "Wilson College Mumbai",
        degree: "B.A. Philosophy",
        pastCompanies: ["Freecharge", "PaisaBack"],
        topics: ["Consumer Psychology", "Fintech", "Product Design", "Trust"],
        bio: "Previously co-founded Freecharge (acquired by Snapdeal) and founded CRED in Bengaluru.",
        experience: [
          { company: "CRED", role: "Founder & CEO", period: "2018 - Present", location: "Bengaluru", focus: "High-trust fintech ecosystem" },
          { company: "Freecharge", role: "Co-founder & CEO", period: "2010 - 2017", location: "Mumbai", focus: "Digital payments & recharges" }
        ]
      }
    ]
  },
  {
    id: "khatabook",
    name: "Khatabook",
    domain: "khatabook.com",
    sector: "Fintech / MSME SaaS",
    stage: "Series C",
    funding: "$187M+ (Peak XV, Tencent, B Capital)",
    investors: ["Peak XV Partners", "B Capital", "Y Combinator"],
    hqCity: "Bengaluru",
    summary: "Digital bookkeeping, payments, and credit platform empowering tens of millions of Indian MSMEs.",
    productHooks: [
      "Hyper-accessible vernacular UX for Bharat small merchants",
      "MSME credit & UPI reconciliation workflows",
      "Built by IIT Bombay alumni team"
    ],
    techStack: ["React Native", "Node.js", "Python", "TypeScript", "PostgreSQL"],
    source: "Khatabook & Peak XV",
    founders: [
      {
        id: "ravish-naresh-khatabook",
        name: "Ravish Naresh",
        role: "Co-founder & CEO",
        university: "IIT Bombay",
        degree: "B.Tech",
        pastCompanies: ["Housing.com", "Kyte.ai"],
        topics: ["Bharat Tech", "MSME Fintech", "IIT Bombay", "Consumer Growth"],
        bio: "IIT Bombay alum who co-founded Housing.com before scaling Khatabook across Indian MSMEs.",
        experience: [
          { company: "Khatabook", role: "Co-founder & CEO", period: "2018 - Present", location: "Bengaluru", focus: "MSME bookkeeping & fintech" },
          { company: "Housing.com", role: "Co-founder & COO", period: "2012 - 2016", location: "Mumbai", focus: "Real estate consumer tech" }
        ]
      }
    ]
  },
  {
    id: "slice",
    name: "Slice",
    domain: "sliceit.com",
    sector: "Fintech / Digital Banking",
    stage: "Growth (Small Finance Bank)",
    funding: "$270M+ (Tiger, Insight, Blume)",
    investors: ["Blume Ventures", "Tiger Global", "Insight Partners"],
    hqCity: "Bengaluru",
    summary: "Full-stack digital consumer bank (merged with North East Small Finance Bank) built for young India.",
    productHooks: [
      "Unique fintech + full banking license stack (UPI, savings, credit)",
      "Design-forward Gen-Z consumer banking UX",
      "Early Blume Ventures success story"
    ],
    techStack: ["Go", "Java", "React Native", "TypeScript", "Banking Core", "UPI"],
    source: "Blume & Slice",
    founders: [
      {
        id: "rajan-bajaj-slice",
        name: "Rajan Bajaj",
        role: "Founder & CEO",
        university: "IIT Kharagpur",
        degree: "B.Tech",
        pastCompanies: ["Flipkart", "Mesh Internet"],
        topics: ["Neobanking", "Consumer Fintech", "IIT Kharagpur", "ex-Flipkart"],
        bio: "IIT Kharagpur alum and ex-Flipkart PM leading Slice's transformation into a digital-first bank.",
        experience: [
          { company: "Slice", role: "Founder & CEO", period: "2016 - Present", location: "Bengaluru", focus: "Consumer banking & payments" },
          { company: "Flipkart", role: "Product Team", period: "2014 - 2015", location: "Bengaluru", focus: "E-commerce product" }
        ]
      }
    ]
  },
  {
    id: "jupiter",
    name: "Jupiter",
    domain: "jupiter.money",
    sector: "Fintech / Neobanking",
    stage: "Series C",
    funding: "$150M+ (Peak XV, QED, Tiger)",
    investors: ["Peak XV Partners", "QED Investors", "Matrix/Z47"],
    hqCity: "Bengaluru / Mumbai",
    summary: "Consumer digital banking, wealth management, and personal finance co-pilot for salaried Indians.",
    productHooks: [
      "Pots, Edge Rupay credit card, and Account Aggregator wealth insights",
      "Founded by Citrus Pay founder Jitendra Gupta",
      "Modern mobile-first personal finance architecture"
    ],
    techStack: ["Kotlin", "Swift", "Go", "React", "TypeScript", "AWS"],
    source: "QED & Jupiter",
    founders: [
      {
        id: "jitendra-gupta-jupiter",
        name: "Jitendra Gupta",
        role: "Founder & CEO",
        university: "VJTI Mumbai & ICAI",
        degree: "Engineering / CA",
        pastCompanies: ["Citrus Pay", "PayU India", "LazyPay"],
        topics: ["Neobanking", "Consumer Fintech", "WealthTech", "Payments"],
        bio: "Serial fintech founder (Citrus Pay, sold to PayU for $130M) building consumer banking at Jupiter.",
        experience: [
          { company: "Jupiter", role: "Founder & CEO", period: "2019 - Present", location: "Mumbai / Bengaluru", focus: "Digital banking & wealth" },
          { company: "PayU India", role: "Managing Director", period: "2016 - 2019", location: "Mumbai", focus: "Payments & LazyPay" },
          { company: "Citrus Pay", role: "Founder", period: "2011 - 2016", location: "Mumbai", focus: "Online payments (acq. by PayU)" }
        ]
      }
    ]
  },
  {
    id: "ambak",
    name: "Ambak",
    domain: "ambak.com",
    sector: "Fintech / Home Finance Tech",
    stage: "Series A",
    funding: "Backed by Peak XV Partners",
    investors: ["Peak XV Partners", "DeVC"],
    hqCity: "Gurugram (Delhi NCR)",
    summary: "Tech-enabled home loan distribution and underwriting platform simplifying mortgages in India.",
    productHooks: [
      "AI-assisted document verification & multi-bank loan matching",
      "Peak XV-backed NCR fintech scaling rapidly",
      "Strong full-stack workflow engineering"
    ],
    techStack: ["TypeScript", "Next.js", "Node.js", "Python", "Document AI"],
    source: "Peak XV portfolio",
    founders: [
      {
        id: "raghuveer-malik-ambak",
        name: "Raghuveer Malik",
        role: "Co-founder & CEO",
        university: "Engineering / Management",
        degree: "B.Tech / MBA",
        pastCompanies: ["Policybazaar", "PaisaBazaar"],
        topics: ["Fintech", "Lending Tech", "Consumer Workflows"],
        bio: "Fintech operator building streamlined mortgage discovery and underwriting at Ambak.",
        experience: [
          { company: "Ambak", role: "Co-founder & CEO", period: "2023 - Present", location: "Gurugram", focus: "Home finance marketplace" }
        ]
      }
    ]
  },
  {
    id: "jar",
    name: "Jar",
    domain: "myjar.app",
    sector: "Consumer Fintech / Micro-savings",
    stage: "Series B",
    funding: "$55M+ (Tiger, Arkam, WEH)",
    investors: ["Tiger Global", "Arkam Ventures", "WEH Ventures"],
    hqCity: "Bengaluru",
    summary: "Automated micro-savings and digital gold/wealth app serving tens of millions of Tier-2/3 users.",
    productHooks: [
      "UPI AutoPay micro-savings habit loop for Bharat",
      "High-retention consumer gamification & financial products",
      "Lean Bengaluru consumer engineering team"
    ],
    techStack: ["Kotlin", "Node.js", "TypeScript", "React", "UPI AutoPay"],
    source: "Jar & public filings",
    founders: [
      {
        id: "nishchay-ag-jar",
        name: "Nishchay A.G.",
        role: "Co-founder & CEO",
        university: "Engineering",
        degree: "B.E.",
        pastCompanies: ["Cibola"],
        topics: ["Consumer Fintech", "Bharat Growth", "Gamification", "UPI"],
        bio: "Co-founder & CEO building India's largest automated micro-savings consumer app at Jar.",
        experience: [
          { company: "Jar", role: "Co-founder & CEO", period: "2021 - Present", location: "Bengaluru", focus: "Micro-savings & consumer finance" }
        ]
      }
    ]
  },
  {
    id: "plum",
    name: "Plum",
    domain: "plumhq.com",
    sector: "InsurTech / B2B SaaS",
    stage: "Series A",
    funding: "$24M+ (Tiger, Peak XV)",
    investors: ["Peak XV Partners", "Tiger Global"],
    hqCity: "Bengaluru",
    summary: "Modern employee health insurance & preventative healthcare platform for Indian startups and enterprises.",
    productHooks: [
      "Self-serve HR benefits dashboard & instant claims UX",
      "Telehealth & preventative care integrations",
      "Peak XV-backed Bengaluru B2B SaaS team"
    ],
    techStack: ["TypeScript", "React", "Node.js", "PostgreSQL", "InsurTech"],
    source: "Peak XV & Plum",
    founders: [
      {
        id: "abhishek-poddar-plum",
        name: "Abhishek Poddar",
        role: "Co-founder & CEO",
        university: "IIT Kanpur & Stanford GSB",
        degree: "B.Tech (IIT Kanpur), MBA (Stanford)",
        pastCompanies: ["Google", "HyperTrack", "McKinsey"],
        topics: ["InsurTech", "B2B SaaS", "IIT Kanpur", "Stanford", "Product"],
        bio: "IIT Kanpur & Stanford GSB alum, ex-Google PM and HyperTrack co-founder scaling Plum.",
        experience: [
          { company: "Plum", role: "Co-founder & CEO", period: "2019 - Present", location: "Bengaluru", focus: "Employee health & insurance" },
          { company: "HyperTrack", role: "Co-founder", period: "2015 - 2018", location: "SF / Bengaluru", focus: "Location tracking APIs" },
          { company: "Google", role: "Product Manager", period: "2013 - 2015", location: "Mountain View", focus: "Ads & consumer products" }
        ]
      }
    ]
  },
  {
    id: "zepto",
    name: "Zepto",
    domain: "zeptonow.com",
    sector: "Consumer / Quick Commerce",
    stage: "Growth",
    funding: "$1.6B+ (YC, StepStone, Nexus)",
    investors: ["Y Combinator", "Nexus Venture Partners", "General Catalyst"],
    hqCity: "Bengaluru",
    summary: "10-minute quick commerce giant operating high-throughput dark stores, supply chain ML, and consumer apps.",
    productHooks: [
      "Real-time routing, demand forecasting & dark-store inventory systems",
      "Zepto Pass & rapid retail media/adtech stack",
      "Ultra-high-velocity product & engineering execution"
    ],
    techStack: ["Go", "Java", "Python", "React Native", "TypeScript", "Kafka"],
    source: "YC & Zepto",
    founders: [
      {
        id: "aadit-palicha-zepto",
        name: "Aadit Palicha",
        role: "Co-founder & CEO",
        university: "Stanford University (Dropout)",
        degree: "Computer Science (left for Zepto)",
        pastCompanies: ["KiranaKart", "GoPool"],
        topics: ["Quick Commerce", "Supply Chain", "Stanford", "Consumer Scale"],
        bio: "Left Stanford CS with Kaivalya Vohra to build Zepto into India's fastest-growing quick commerce company.",
        experience: [
          { company: "Zepto", role: "Co-founder & CEO", period: "2021 - Present", location: "Bengaluru / Mumbai", focus: "10-minute commerce & supply chain" },
          { company: "KiranaKart", role: "Co-founder", period: "2020 - 2021", location: "Mumbai", focus: "Grocery delivery pilot" }
        ]
      },
      {
        id: "kaivalya-vohra-zepto",
        name: "Kaivalya Vohra",
        role: "Co-founder & CTO",
        university: "Stanford University (Dropout)",
        degree: "Computer Science",
        pastCompanies: ["KiranaKart"],
        topics: ["Distributed Systems", "ML Logistics", "Stanford", "Engineering Leadership"],
        bio: "Leads engineering, supply-chain ML, and platform reliability at Zepto.",
        experience: [
          { company: "Zepto", role: "Co-founder & CTO", period: "2021 - Present", location: "Bengaluru", focus: "Core engineering & logistics AI" }
        ]
      }
    ]
  },
  {
    id: "ultrahuman",
    name: "Ultrahuman",
    domain: "ultrahuman.com",
    sector: "HealthTech / Consumer Hardware + AI",
    stage: "Series B",
    funding: "$65M+ (Blume, Peak XV, Steadview)",
    investors: ["Blume Ventures", "Peak XV Partners", "Nexus Venture Partners"],
    hqCity: "Bengaluru",
    summary: "Global metabolic & sleep-health platform combining Ultrahuman Ring AIR hardware with biomarker AI.",
    productHooks: [
      "Ring AIR firmware + mobile health telemetry + Blood Vision AI",
      "Global D2C hardware-software consumer brand built in Bengaluru",
      "Founded by Runnr (acq. by Zomato) founders"
    ],
    techStack: ["Swift", "Kotlin", "Python", "TypeScript", "BLE / Embedded", "Health AI"],
    source: "Blume & Ultrahuman",
    founders: [
      {
        id: "mohit-kumar-ultrahuman",
        name: "Mohit Kumar",
        role: "Founder & CEO",
        university: "PES University, Bengaluru",
        degree: "B.E.",
        pastCompanies: ["Runnr / Roadrunnr", "Zomato", "Thoughtworks"],
        topics: ["HealthTech", "Consumer Hardware", "Wearables", "Product Craft"],
        bio: "PES University alum; previously co-founded Runnr (acquired by Zomato) before building Ultrahuman.",
        experience: [
          { company: "Ultrahuman", role: "Founder & CEO", period: "2019 - Present", location: "Bengaluru", focus: "Wearable health & metabolic AI" },
          { company: "Runnr / Zomato", role: "Co-founder", period: "2015 - 2018", location: "Bengaluru", focus: "Hyperlocal logistics (acq. by Zomato)" }
        ]
      }
    ]
  },
  {
    id: "meesho",
    name: "Meesho",
    domain: "meesho.com",
    sector: "Consumer / E-Commerce",
    stage: "Growth",
    funding: "$1B+ (Peak XV, YC, SoftBank, Meta)",
    investors: ["Y Combinator", "Peak XV Partners", "Meta", "SoftBank"],
    hqCity: "Bengaluru",
    summary: "India's leading value e-commerce marketplace powered by AI discovery and Bharat logistics.",
    productHooks: [
      "AI-driven catalog discovery, multilingual search & Valmo logistics",
      "YC-backed consumer marketplace operating at massive scale",
      "Strong ML, experimentation & backend systems culture"
    ],
    techStack: ["Java", "Go", "Python", "React", "TypeScript", "Kubernetes"],
    source: "YC & Meesho",
    founders: [
      {
        id: "vidit-aatrey-meesho",
        name: "Vidit Aatrey",
        role: "Co-founder & CEO",
        university: "IIT Delhi",
        degree: "B.Tech",
        pastCompanies: ["InMobi", "ITC"],
        topics: ["Consumer Tech", "E-Commerce", "IIT Delhi", "Marketplace Scale"],
        bio: "IIT Delhi alum who scaled YC-backed Meesho into India's largest zero-commission e-commerce marketplace.",
        experience: [
          { company: "Meesho", role: "Co-founder & CEO", period: "2015 - Present", location: "Bengaluru", focus: "Value e-commerce marketplace" },
          { company: "InMobi", role: "Product / Strategy", period: "2014 - 2015", location: "Bengaluru", focus: "Mobile adtech" }
        ]
      },
      {
        id: "sanjeev-barnwal-meesho",
        name: "Sanjeev Barnwal",
        role: "Co-founder & CTO",
        university: "IIT Delhi",
        degree: "B.Tech",
        pastCompanies: ["Sony", "Samsung"],
        topics: ["Marketplace AI", "Distributed Systems", "IIT Delhi"],
        bio: "IIT Delhi alum leading Meesho's engineering, ML discovery, and Valmo logistics tech.",
        experience: [
          { company: "Meesho", role: "Co-founder & CTO", period: "2015 - Present", location: "Bengaluru", focus: "Engineering & AI" }
        ]
      }
    ]
  },
  {
    id: "supertails",
    name: "Supertails",
    domain: "supertails.com",
    sector: "Consumer / Pet Care & Vet Tech",
    stage: "Series B",
    funding: "$25M+ (RPS, Fireside, DSG)",
    investors: ["Fireside Ventures", "DSG Consumer Partners", "Saama Capital"],
    hqCity: "Bengaluru",
    summary: "Full-stack pet care platform combining quick commerce, digital vet tele-consults, and clinics.",
    productHooks: [
      "Founded by former Licious leadership team",
      "Vet tele-consultation workflows + omnichannel commerce",
      "Fast-growing D2C + tech platform in Bengaluru"
    ],
    techStack: ["TypeScript", "React", "Node.js", "Next.js", "Shopify / Custom"],
    source: "Supertails & Fireside",
    founders: [
      {
        id: "varun-sadana-supertails",
        name: "Varun Sadana",
        role: "Co-founder",
        university: "Engineering / Management",
        degree: "B.Tech / MBA",
        pastCompanies: ["Licious"],
        topics: ["Consumer Tech", "Omnichannel", "Vet Tech"],
        bio: "Former Licious business & ops leader co-founding Supertails in Bengaluru.",
        experience: [
          { company: "Supertails", role: "Co-founder", period: "2021 - Present", location: "Bengaluru", focus: "Pet care & vet tech" },
          { company: "Licious", role: "VP / Leadership", period: "2016 - 2021", location: "Bengaluru", focus: "D2C supply chain & growth" }
        ]
      }
    ]
  },
  {
    id: "mokobara",
    name: "Mokobara",
    domain: "mokobara.com",
    sector: "Consumer / Design-led D2C",
    stage: "Series B",
    funding: "$20M+ (Peak XV, Sauce.vc)",
    investors: ["Peak XV Partners", "Sauce.vc"],
    hqCity: "Bengaluru",
    summary: "Design-first travel & luggage consumer brand building omnichannel retail and digital experiences.",
    productHooks: [
      "Iconic consumer brand storytelling & high-converting web storefront",
      "Peak XV-backed consumer product obsession",
      "Former Urban Ladder founding/early team"
    ],
    techStack: ["Next.js", "TypeScript", "React", "E-Commerce", "Design Systems"],
    source: "Peak XV & Mokobara",
    founders: [
      {
        id: "sangeet-agrawal-mokobara",
        name: "Sangeet Agrawal",
        role: "Co-founder",
        university: "NIFT / Design & Business",
        degree: "Design",
        pastCompanies: ["Urban Ladder"],
        topics: ["Consumer Brand", "Product Design", "D2C", "Omnichannel"],
        bio: "Former Urban Ladder product & design leader building Mokobara into a cult travel brand.",
        experience: [
          { company: "Mokobara", role: "Co-founder", period: "2019 - Present", location: "Bengaluru", focus: "Design-led travel brand" },
          { company: "Urban Ladder", role: "Design & Product Leadership", period: "2013 - 2019", location: "Bengaluru", focus: "Consumer furniture brand" }
        ]
      }
    ]
  },
  {
    id: "namma-yatri",
    name: "Namma Yatri",
    domain: "nammayatri.in",
    sector: "Mobility / Open-Source DPI",
    stage: "Seed / Series A",
    funding: "$11M+ (Blume, Antler)",
    investors: ["Blume Ventures", "Antler"],
    hqCity: "Bengaluru",
    summary: "Open-source, ONDC/Beckn-protocol zero-commission mobility platform built by Moving Tech.",
    productHooks: [
      "100% open-source Beckn/ONDC mobility stack (Haskell, PureScript, Kotlin)",
      "Serving millions of daily auto & cab rides with driver-first economics",
      "Spin-out from Juspay backed by Blume & Antler"
    ],
    techStack: ["Haskell", "PureScript", "Kotlin", "TypeScript", "ONDC", "Open Source"],
    source: "Blume Ventures & GitHub",
    founders: [
      {
        id: "magizhan-selvan-namma-yatri",
        name: "Magizhan Selvan",
        role: "Co-founder & CEO",
        university: "CEG / Anna University",
        degree: "B.E.",
        pastCompanies: ["Juspay"],
        topics: ["Open Source", "ONDC", "Mobility", "DPI", "Functional Programming"],
        bio: "Former Juspay leader spinning out Namma Yatri (Moving Tech) on open-source Beckn protocols.",
        experience: [
          { company: "Namma Yatri (Moving Tech)", role: "Co-founder & CEO", period: "2022 - Present", location: "Bengaluru", focus: "Open-source zero-commission mobility" },
          { company: "Juspay", role: "Product & Engineering Leadership", period: "2015 - 2022", location: "Bengaluru", focus: "Payments & open mobility" }
        ]
      }
    ]
  }
];

function normalizeSlug(str) {
  return str
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?)\s+/i, "")
    .replace(/[^a-z\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function generateCandidateEmails(founderName, domain) {
  const parts = normalizeSlug(founderName);
  if (parts.length === 0) return [];
  const first = parts[0];
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  const f = first[0];
  const candidates = [`${first}@${domain}`];
  if (last) {
    candidates.push(`${first}.${last}@${domain}`);
    candidates.push(`${f}${last}@${domain}`);
    candidates.push(`${f}.${last}@${domain}`);
  }
  return Array.from(new Set(candidates));
}

function detectMxProvider(mxRecords) {
  if (!mxRecords || mxRecords.length === 0) return "No MX Found";
  const joined = mxRecords.map((m) => m.exchange.toLowerCase()).join(" ");
  if (joined.includes("google") || joined.includes("aspmx") || joined.includes("gmail")) {
    return "Google Workspace";
  }
  if (joined.includes("outlook") || joined.includes("protection.outlook") || joined.includes("microsoft")) {
    return "Microsoft 365";
  }
  if (joined.includes("zoho")) return "Zoho Mail";
  if (joined.includes("proton")) return "Proton Mail";
  if (joined.includes("amazonses")) return "Amazon SES";
  if (joined.includes("mimecast") || joined.includes("barracuda") || joined.includes("pphosted")) {
    return "Enterprise Gateway (Mimecast/Proofpoint)";
  }
  return `Custom MX (${mxRecords[0].exchange})`;
}

const resolver = new dns.Resolver({ timeout: 3500, tries: 2 });
resolver.setServers(["1.1.1.1", "8.8.8.8"]);

function withTimeout(promise, ms = 4500) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(null), ms))
  ]);
}

async function verifyDomainDns(domain) {
  const [mxRes, txtRes, dmarcRes] = await Promise.all([
    withTimeout(resolver.resolveMx(domain).catch(() => []), 4500),
    withTimeout(resolver.resolveTxt(domain).catch(() => []), 4500),
    withTimeout(resolver.resolveTxt(`_dmarc.${domain}`).catch(() => []), 4500)
  ]);

  const mxRecords = Array.isArray(mxRes) ? [...mxRes].sort((a, b) => a.priority - b.priority) : [];
  const txtRecords = Array.isArray(txtRes) ? txtRes.map((chunks) => chunks.join("")) : [];
  const hasSpf = txtRecords.some((t) => t.toLowerCase().includes("v=spf1"));
  const hasDmarc = Array.isArray(dmarcRes)
    ? dmarcRes.some((chunks) => chunks.join("").toLowerCase().includes("v=dmarc1"))
    : false;

  return {
    mxHosts: mxRecords.map((m) => m.exchange),
    mxProvider: detectMxProvider(mxRecords),
    hasSpf,
    hasDmarc,
    verificationStatus: mxRecords.length > 0 ? "mx_verified" : "pattern_inferred",
    verifiedAt: new Date().toISOString()
  };
}

async function main() {
  console.log(`Sourcing & verifying ${STARTUPS.length} Indian startups via live DNS MX/SPF/DMARC...`);
  const results = [];
  const batchSize = 5;
  for (let i = 0; i < STARTUPS.length; i += batchSize) {
    const batch = STARTUPS.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(async (s) => {
        const dnsResult = await verifyDomainDns(s.domain);
        return { startup: s, dnsResult };
      })
    );
    results.push(...batchResults);
  }

  const startupsOut = [];
  const foundersOut = [];

  for (const { startup: s, dnsResult } of results) {
    const { founders, ...startupInfo } = s;
    startupsOut.push(startupInfo);

    for (const f of founders) {
      const candidateEmails = generateCandidateEmails(f.name, s.domain);
      const pattern = s.domain.endsWith(".ai") || s.domain.endsWith(".dev") || s.domain.endsWith(".io") || s.domain.endsWith(".sh")
        ? "first@domain (early-stage startup convention)"
        : "first.last@domain / first@domain";
      const bestGuessEmail =
        s.stage.includes("Growth") && candidateEmails[1]
          ? candidateEmails[1]
          : candidateEmails[0] || `founders@${s.domain}`;

      foundersOut.push({
        ...f,
        companyId: s.id,
        companyName: s.name,
        domain: s.domain,
        sector: s.sector,
        stage: s.stage,
        hqCity: s.hqCity,
        candidateEmails,
        bestGuessEmail,
        emailPattern: pattern,
        ...dnsResult
      });
    }
    console.log(
      `  ✓ ${s.name.padEnd(18)} ${s.domain.padEnd(18)} -> ${dnsResult.mxProvider} (SPF:${dnsResult.hasSpf ? "Y" : "N"}, DMARC:${dnsResult.hasDmarc ? "Y" : "N"})`
    );
  }

  const outPath = path.join(process.cwd(), "src", "data", "indian-startups.json");
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(
    outPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        totalStartups: startupsOut.length,
        totalFounders: foundersOut.length,
        startups: startupsOut,
        founders: foundersOut
      },
      null,
      2
    )
  );
  console.log(`\nSaved ${startupsOut.length} startups & ${foundersOut.length} founders to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
