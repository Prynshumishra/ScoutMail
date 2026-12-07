import type { EducationEntry, UserProfile } from "./types";

const KNOWN_UNIVERSITIES: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bIIT\s*Bombay\b|\bIITB\b/i, label: "IIT Bombay" },
  { pattern: /\bIIT\s*Delhi\b|\bIITD\b/i, label: "IIT Delhi" },
  { pattern: /\bIIT\s*Madras\b|\bIITM\b/i, label: "IIT Madras" },
  { pattern: /\bIIT\s*Kanpur\b|\bIITK\b/i, label: "IIT Kanpur" },
  { pattern: /\bIIT\s*Kharagpur\b|\bIITKGP\b/i, label: "IIT Kharagpur" },
  { pattern: /\bIIT\s*Roorkee\b|\bIITR\b/i, label: "IIT Roorkee" },
  { pattern: /\bIIT\s*Guwahati\b|\bIITG\b/i, label: "IIT Guwahati" },
  { pattern: /\bIIT\s*Hyderabad\b|\bIITH\b/i, label: "IIT Hyderabad" },
  { pattern: /\bBITS\s*Pilani\b|\bBirla Institute of Technology/i, label: "BITS Pilani" },
  { pattern: /\bIIIT\s*Hyderabad\b/i, label: "IIIT Hyderabad" },
  { pattern: /\bIIIT\s*Allahabad\b/i, label: "IIIT Allahabad" },
  { pattern: /\bIIIT\s*Delhi\b/i, label: "IIIT Delhi" },
  { pattern: /\bIIIT\s*Bangalore\b/i, label: "IIIT Bangalore" },
  { pattern: /\bNIT\s*Trichy\b|\bNIT\s*Tiruchirappalli\b/i, label: "NIT Trichy" },
  { pattern: /\bNIT\s*Surathkal\b|\bNITK\b/i, label: "NIT Surathkal" },
  { pattern: /\bNIT\s*Warangal\b/i, label: "NIT Warangal" },
  { pattern: /\bNIT\s*Surat\b|\bSVNIT\b/i, label: "NIT Surat" },
  { pattern: /\bDTU\b|Delhi Technological University/i, label: "DTU" },
  { pattern: /\bNSUT\b|\bNSIT\b|Netaji Subhas/i, label: "NSUT / NSIT" },
  { pattern: /\bIISc\b|Indian Institute of Science/i, label: "IISc Bangalore" },
  { pattern: /\bPES\s*University\b/i, label: "PES University" },
  { pattern: /\bVIT\b|Vellore Institute/i, label: "VIT" },
  { pattern: /\bSRM\b/i, label: "SRM" },
  { pattern: /\bManipal\b|\bMIT\s*Manipal\b/i, label: "Manipal" },
  { pattern: /\bStanford\b/i, label: "Stanford University" },
  { pattern: /\bCarnegie Mellon\b|\bCMU\b/i, label: "Carnegie Mellon University" },
  { pattern: /\bIIM\s*(?:Ahmedabad|Bangalore|Calcutta|Lucknow|Indore|Kozhikode)\b/i, label: "IIM" },
  { pattern: /\bDelhi University\b|\bSRCC\b|\bSt\.?\s*Stephen/i, label: "Delhi University" },
  { pattern: /\bVJTI\b/i, label: "VJTI Mumbai" },
  { pattern: /\bCOEP\b/i, label: "COEP Pune" },
  { pattern: /\bJadavpur\b/i, label: "Jadavpur University" },
  { pattern: /\bAnna University\b|\bCEG\b/i, label: "Anna University / CEG" },
  {
    pattern: /\bMMMUT\b|Madan\s+Mohan\s+Malaviya\s+University(?:\s+of\s+Technology)?/i,
    label: "MMMUT Gorakhpur"
  },
  { pattern: /\bMNNIT\b|Motilal\s+Nehru\s+National\s+Institute/i, label: "MNNIT Allahabad" },
  { pattern: /\bThapar\b/i, label: "Thapar Institute" },
  { pattern: /\bRVCE\b|R\.?V\.?\s*College\s*of\s*Engineering/i, label: "RVCE Bengaluru" }
];

const KNOWN_COMPANIES = [
  "Google",
  "Microsoft",
  "Amazon",
  "Flipkart",
  "Swiggy",
  "Zomato",
  "Razorpay",
  "BrowserStack",
  "Postman",
  "Freshworks",
  "Atlassian",
  "CRED",
  "Zepto",
  "Meesho",
  "Groww",
  "Zerodha",
  "Juspay",
  "Nutanix",
  "Dunzo",
  "Uber",
  "Adobe",
  "Oracle",
  "Goldman Sachs",
  "McKinsey",
  "Tata 1mg",
  "Hasura",
  "Appsmith",
  "SigNoz",
  "Sarvam",
  "Composio",
  "Setu",
  "Cashfree",
  "Cure.fit",
  "Urban Ladder",
  "Licious",
  "PayU",
  "InMobi",
  "Housing.com",
  "Thoughtworks",
  "Bosch",
  "Schlumberger",
  "Y Combinator"
];

const KNOWN_SKILLS = [
  "TypeScript",
  "JavaScript",
  "Next.js",
  "React",
  "React Native",
  "Node.js",
  "Python",
  "FastAPI",
  "Django",
  "Go",
  "Golang",
  "Rust",
  "Java",
  "C++",
  "Kotlin",
  "Swift",
  "PostgreSQL",
  "ClickHouse",
  "Redis",
  "Kafka",
  "Kubernetes",
  "Docker",
  "AWS",
  "GCP",
  "GraphQL",
  "PyTorch",
  "CUDA",
  "LLM",
  "AI Agents",
  "MCP",
  "RAG",
  "LangChain",
  "WebRTC",
  "WebSockets",
  "OpenTelemetry",
  "Tailwind CSS",
  "NestJS",
  "Spring Boot",
  "Haskell",
  "Open Source",
  "FFmpeg",
  "MLOps"
];

const KNOWN_INTERESTS = [
  {
    pattern:
      /\b(?:ai\s*&?\s*ml|ai\s*agent|agentic|llm|gen\s*ai|generative\s*ai|foundation\s*model|openai|gemini|claude|anthropic|tensorflow|pytorch|prompt\s*engineering|machine\s*learning)\b/i,
    label: "AI & ML"
  },
  {
    pattern: /\b(?:voice\s*ai|speech|tts|asr|audio|webrtc)\b/i,
    label: "Voice AI"
  },
  {
    pattern:
      /\b(?:devtools|developer\s*tools|sdk|cli|observability|telemetry|open[-\s]*source|ci\/cd|github\s*actions)\b/i,
    label: "DevTools & Open Source"
  },
  {
    pattern:
      /\b(?:fintech|payments|stripe|razorpay|upi|credit|banking|india\s*stack|wealth|lending|transactional)\b/i,
    label: "Fintech"
  },
  {
    pattern:
      /\b(?:distributed\s*systems|microservices|kafka|redis\s*distributed|high[-\s]*throughput|concurrent)\b/i,
    label: "Distributed Systems"
  },
  {
    pattern: /\b(?:saas|b2b|multi[-\s]*tenant|enterprise|crm|workflow|automation)\b/i,
    label: "B2B SaaS"
  },
  {
    pattern:
      /\b(?:consumer|d2c|quick\s*commerce|e-?commerce|marketplace|booking|reservation|recommendation)\b/i,
    label: "Consumer Tech"
  },
  {
    pattern: /\b(?:health|medtech|wearable|biotech|insurtech)\b/i,
    label: "HealthTech"
  },
  {
    pattern: /\b(?:deeptech|gpu|semiconductor|compiler|robotics|computer\s*vision)\b/i,
    label: "DeepTech"
  }
];

const KNOWN_ACTIVITIES = [
  "GSoC",
  "Google Summer of Code",
  "Open Source",
  "Hackathon",
  "ICPC",
  "Robotics",
  "Hyperloop",
  "Coding Club",
  "E-Cell",
  "Entrepreneurship Cell",
  "Product Club",
  "AI Club",
  "Finance Club",
  "Debate",
  "Lacrosse",
  "Cricket"
];

const INDIAN_CITIES = [
  "Bengaluru",
  "Bangalore",
  "Gurugram",
  "Gurgaon",
  "Delhi",
  "New Delhi",
  "Noida",
  "Mumbai",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Indore",
  "Chandigarh",
  "Kochi",
  "Lucknow",
  "Gorakhpur",
  "Remote"
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractEmail(text: string): string {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : "";
}

function extractName(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 1 && l.length < 60);

  for (const line of lines.slice(0, 6)) {
    if (
      !line.includes("@") &&
      !line.includes("http") &&
      !/\d{5,}/.test(line) &&
      !/^(resume|curriculum vitae|cv|profile|summary|education|experience|skills)$/i.test(line)
    ) {
      const cleaned = line.replace(/[^a-zA-Z.\s-]/g, "").trim();
      const words = cleaned.split(/\s+/).filter(Boolean);
      if (words.length >= 2 && words.length <= 4) {
        return words.join(" ");
      }
    }
  }
  return "";
}

function extractEducation(text: string): EducationEntry[] {
  const found: EducationEntry[] = [];
  const seen = new Set<string>();
  const degreeMatch = text.match(/\b(B\.?Tech|B\.?E\.?|M\.?Tech|M\.?S\.?|MBA|B\.?Sc|B\.?A\.?|Ph\.?D)\b[^,\n]*/i);
  const yearMatch = text.match(/\b(201\d|202\d|2030)\b/);

  for (const uni of KNOWN_UNIVERSITIES) {
    if (uni.pattern.test(text) && !seen.has(uni.label)) {
      seen.add(uni.label);
      found.push({
        institution: uni.label,
        degree: degreeMatch ? degreeMatch[0].trim().slice(0, 60) : "Engineering / CS",
        year: yearMatch ? yearMatch[0] : undefined
      });
    }
  }

  if (found.length === 0) {
    const generic = text.match(
      /(?:[A-Z][A-Za-z.&'-]+\s+){0,5}(?:University|Institute of Technology|College of Engineering|Institute of Engineering)(?:\s+of\s+[A-Z][A-Za-z&'-]+){0,3}/
    );
    if (generic) {
      const cleanedUni = generic[0]
        .replace(
          /\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}.*$/i,
          ""
        )
        .replace(/\s+\d{4}\s*[-–—].*$/, "")
        .trim();
      if (cleanedUni) {
        found.push({
          institution: cleanedUni,
          degree: degreeMatch ? degreeMatch[0].trim().slice(0, 60) : "Undergraduate"
        });
      }
    }
  }

  return found;
}

function extractLocation(text: string): string {
  const normalizeCity = (city: string) => {
    if (city.toLowerCase() === "bangalore") return "Bengaluru";
    if (city.toLowerCase() === "gurgaon") return "Gurugram";
    return city;
  };

  // 1. Prefer explicit "Location: ..." line if present
  const explicitMatch = text.match(/(?:^|\n)\s*(?:location|city|address|based\s+in)\s*[:\-]\s*([^\n]+)/i);
  if (explicitMatch) {
    for (const city of INDIAN_CITIES) {
      if (new RegExp(`\\b${escapeRegex(city)}\\b`, "i").test(explicitMatch[1])) {
        return normalizeCity(city);
      }
    }
  }

  // 2. Strip "IIT/NIT/IIIT/IIM <City>" campus tokens so alma mater city doesn't mask home city
  const withoutCampusCities = text.replace(
    /\b(?:IIT|NIT|IIIT|IIM|BITS)\s+[A-Za-z]+\b/gi,
    ""
  );
  for (const city of INDIAN_CITIES) {
    if (new RegExp(`\\b${escapeRegex(city)}\\b`, "i").test(withoutCampusCities)) {
      return normalizeCity(city);
    }
  }
  return "";
}

function extractSectionText(text: string, headerPattern: RegExp): string {
  const lines = text.split(/\r?\n/);
  const stopPattern =
    /^(?:EDUCATION|TECHNICAL\s+SKILLS|SKILLS|PROJECTS|PERSONAL\s+PROJECTS|ACHIEVEMENTS|AWARDS|CERTIFICATIONS|PUBLICATIONS|EXTRACURRICULAR|ACTIVITIES|SUMMARY|OBJECTIVE)\b/i;

  let capturing = false;
  const captured: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (!capturing && headerPattern.test(line)) {
      capturing = true;
      continue;
    }

    if (capturing) {
      if (stopPattern.test(line) && line.length < 40) {
        break;
      }
      captured.push(line);
    }
  }

  return captured.join("\n");
}

function extractPastCompanies(text: string): string[] {
  const expText = extractSectionText(
    text,
    /^(?:WORK\s+EXPERIENCE|EXPERIENCE|INTERNSHIPS|EMPLOYMENT(?:\s+HISTORY)?|PROFESSIONAL\s+EXPERIENCE)\b/i
  );

  const companies: string[] = [];
  const seen = new Set<string>();

  const addCompany = (name: string) => {
    const clean = name.replace(/\s+/g, " ").trim();
    if (
      clean.length >= 2 &&
      clean.length <= 50 &&
      !seen.has(clean.toLowerCase()) &&
      !/^(remote|india|present|current|intern|full[- ]stack|software)$/i.test(clean)
    ) {
      seen.add(clean.toLowerCase());
      companies.push(clean);
    }
  };

  if (expText) {
    const expLines = expText.split(/\r?\n/).map((l) => l.trim());
    const dateRangeRegex =
      /\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}\s*[-–—]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|Present|Current).*$/i;
    const yearRangeRegex = /\s+\d{4}\s*[-–—]\s*(?:\d{4}|Present|Current).*$/i;

    for (let idx = 0; idx < expLines.length; idx += 1) {
      const line = expLines[idx];
      if (/^[•\-*]/.test(line)) continue;
      if (dateRangeRegex.test(line) || yearRangeRegex.test(line)) {
        const candidate = line
          .replace(dateRangeRegex, "")
          .replace(yearRangeRegex, "")
          .replace(/[|•·,]+$/, "")
          .trim();
        if (candidate && !/\b(intern|developer|engineer|analyst|manager)\b/i.test(candidate)) {
          addCompany(candidate);
        } else if (candidate.includes(" - ") || candidate.includes(" | ")) {
          const parts = candidate.split(/\s+[-|]\s+/);
          addCompany(parts[parts.length - 1] || candidate);
        } else if (idx > 0 && !/^[•\-*]/.test(expLines[idx - 1]) && expLines[idx - 1].length < 48) {
          addCompany(expLines[idx - 1]);
        }
      }
    }

    const nonBulletExpText = expLines
      .filter((l) => !/^[•\-*]/.test(l))
      .join("\n")
      .replace(/\bGoogle\s+(?:Gemini|Lighthouse|PageSpeed|Cloud|Maps|Analytics|Workspace|Drive|Colab)\b/gi, "");

    for (const company of KNOWN_COMPANIES) {
      if (new RegExp(`\\b${escapeRegex(company)}\\b`, "i").test(nonBulletExpText)) {
        addCompany(company);
      }
    }
  }

  // Fallback only if no experience section header was detected, avoiding tool names like Google Gemini/Lighthouse
  if (companies.length === 0 && !expText) {
    const sanitized = text
      .replace(/\bGoogle\s+(?:Gemini|Lighthouse|PageSpeed|Cloud|Maps|Analytics|Workspace|Drive|Colab)\b/gi, "")
      .replace(/\b(?:Maven|Docker|Git|GitHub|CI\/CD|Jenkins|Postman)\b/gi, "");

    for (const company of KNOWN_COMPANIES) {
      if (new RegExp(`\\b${escapeRegex(company)}\\b`, "i").test(sanitized)) {
        addCompany(company);
      }
    }
  }

  return companies;
}

function extractProjects(text: string): string[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 20 && l.length < 180);
  const projectLines = lines.filter((l) =>
    /\b(built|shipped|architected|developed|created|launched|engineered|designed)\b/i.test(l)
  );
  return projectLines.slice(0, 4).map((l) => l.replace(/^[-•*]\s*/, ""));
}

export function parseResumeText(
  rawText: string,
  overrides?: Partial<UserProfile>,
  filename?: string
): UserProfile {
  const normalized = rawText.slice(0, 150_000).replace(/\u0000/g, " ").trim();
  const extractedName = extractName(normalized);
  const extractedEmail = extractEmail(normalized);
  const education = extractEducation(normalized);

  const pastCompanies = extractPastCompanies(normalized);

  const skills = KNOWN_SKILLS.filter((skill) =>
    new RegExp(`(?:^|[^a-zA-Z0-9])${escapeRegex(skill)}(?:$|[^a-zA-Z0-9])`, "i").test(normalized)
  );

  const interests = KNOWN_INTERESTS.filter((i) => i.pattern.test(normalized)).map((i) => i.label);
  const clubsAndActivities = KNOWN_ACTIVITIES.filter((act) => {
    const pattern =
      act.toLowerCase() === "open source"
        ? /\bopen[-\s]*source\b/i
        : new RegExp(`\\b${escapeRegex(act)}\\b`, "i");
    return pattern.test(normalized);
  });

  const location = extractLocation(normalized);
  const projects = extractProjects(normalized);

  const topSkills = skills.slice(0, 4).join(", ");
  const headline =
    overrides?.headline ||
    (topSkills ? `Builder & Engineer (${topSkills})` : "Full-Stack & Product Builder");

  return {
    id: overrides?.id || "user-profile",
    name: overrides?.name || extractedName || "Candidate Builder",
    email: overrides?.email || extractedEmail || "candidate@example.com",
    testRecipientEmail: overrides?.testRecipientEmail ?? (extractedEmail || ""),
    headline,
    location: overrides?.location || location,
    education: overrides?.education?.length ? overrides.education : education,
    pastCompanies: overrides?.pastCompanies?.length ? overrides.pastCompanies : pastCompanies,
    skills: overrides?.skills?.length
      ? overrides.skills
      : skills.length > 0
      ? skills
      : ["TypeScript", "React", "Python"],
    interests: overrides?.interests?.length
      ? overrides.interests
      : interests.length > 0
      ? interests
      : ["AI Infrastructure & Agents", "DevTools & Open Source"],
    clubsAndActivities: overrides?.clubsAndActivities?.length
      ? overrides.clubsAndActivities
      : clubsAndActivities,
    projects: overrides?.projects?.length ? overrides.projects : projects,
    targetRoles: overrides?.targetRoles?.length
      ? overrides.targetRoles
      : ["Founding Engineer", "Full-Stack Engineer", "Software Engineer Intern"],
    targetStages: overrides?.targetStages?.length
      ? overrides.targetStages
      : ["Seed", "Series A"],
    targetLocations: overrides?.targetLocations?.length
      ? overrides.targetLocations
      : location
      ? [location]
      : [],
    resumeFilename: filename || overrides?.resumeFilename,
    resumeRawText: normalized.slice(0, 12000),
    updatedAt: new Date().toISOString()
  };
}

export async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  const { extractText } = await import("unpdf");
  const uint8 = new Uint8Array(buffer);
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      extractText(uint8, { mergePages: true }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("PDF parsing timed out (corrupt or overly complex PDF).")),
          10_000
        );
      })
    ]);
    return typeof result.text === "string" ? result.text : "";
  } finally {
    if (timer) clearTimeout(timer);
  }
}
