import dns from "node:dns/promises";

export interface EmailPatternCandidate {
  email: string;
  pattern: string;
  likelihood: "High" | "Medium" | "Fallback";
}

export interface DomainVerificationResult {
  domain: string;
  mxValid: boolean;
  mxHosts: string[];
  mxProvider: string;
  hasSpf: boolean;
  hasDmarc: boolean;
  catchAllRiskNote: string;
  candidates: EmailPatternCandidate[];
  verifiedAt: string;
}

const resolver = new dns.Resolver({ timeout: 3000, tries: 2 });
resolver.setServers(["1.1.1.1", "8.8.8.8"]);

interface DnsCacheEntry {
  expiresAt: number;
  mxHosts: string[];
  mxProvider: string;
  hasSpf: boolean;
  hasDmarc: boolean;
  catchAllRiskNote: string;
  verifiedAt: string;
}

const DNS_CACHE = new Map<string, DnsCacheEntry>();
const DNS_CACHE_TTL_MS = 10 * 60 * 1000;
const DNS_CACHE_MAX_ENTRIES = 500;
const DOMAIN_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

function withTimeout<T>(promise: Promise<T>, ms = 3500): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise.finally(() => {
      if (timer) clearTimeout(timer);
    }),
    new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), ms);
    })
  ]);
}

function detectProvider(mxHosts: string[]): string {
  const joined = mxHosts.join(" ").toLowerCase();
  if (!joined) return "No MX Record";
  if (joined.includes("google") || joined.includes("aspmx")) return "Google Workspace";
  if (joined.includes("outlook") || joined.includes("microsoft")) return "Microsoft 365";
  if (joined.includes("zoho")) return "Zoho Mail";
  if (joined.includes("mimecast") || joined.includes("pphosted") || joined.includes("barracuda")) {
    return "Enterprise Secure Email Gateway";
  }
  return `Custom MX (${mxHosts[0]})`;
}

export function generateFounderEmailCandidates(
  founderName: string,
  domain: string,
  stage = "Seed"
): EmailPatternCandidate[] {
  const cleanDomain = domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "").trim().toLowerCase();
  const parts = founderName
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?)\s+/i, "")
    .replace(/[^a-z\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0 || !cleanDomain) return [];

  const first = parts[0];
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  const f = first[0];
  const isGrowth = stage.toLowerCase().includes("growth") || stage.toLowerCase().includes("series c");

  const list: EmailPatternCandidate[] = [
    {
      email: `${first}@${cleanDomain}`,
      pattern: "{first}@domain",
      likelihood: isGrowth ? "Medium" : "High"
    }
  ];

  if (last) {
    list.push({
      email: `${first}.${last}@${cleanDomain}`,
      pattern: "{first}.{last}@domain",
      likelihood: isGrowth ? "High" : "Medium"
    });
    list.push({
      email: `${f}${last}@${cleanDomain}`,
      pattern: "{f}{last}@domain",
      likelihood: "Fallback"
    });
    list.push({
      email: `${f}.${last}@${cleanDomain}`,
      pattern: "{f}.{last}@domain",
      likelihood: "Fallback"
    });
  }

  return list;
}

export async function verifyDomainAndFindEmails(
  founderName: string,
  domain: string,
  stage = "Seed"
): Promise<DomainVerificationResult> {
  const cleanDomain = domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "").trim().toLowerCase();
  if (!DOMAIN_REGEX.test(cleanDomain)) {
    throw new Error("Please enter a valid domain name (e.g. composio.dev).");
  }

  const cached = DNS_CACHE.get(cleanDomain);
  if (cached && cached.expiresAt > Date.now()) {
    return {
      domain: cleanDomain,
      mxValid: cached.mxHosts.length > 0,
      mxHosts: cached.mxHosts,
      mxProvider: cached.mxProvider,
      hasSpf: cached.hasSpf,
      hasDmarc: cached.hasDmarc,
      catchAllRiskNote: cached.catchAllRiskNote,
      candidates: generateFounderEmailCandidates(founderName, cleanDomain, stage),
      verifiedAt: cached.verifiedAt
    };
  }

  const [mxRes, txtRes, dmarcRes] = await Promise.all([
    withTimeout(resolver.resolveMx(cleanDomain).catch(() => [])),
    withTimeout(resolver.resolveTxt(cleanDomain).catch(() => [])),
    withTimeout(resolver.resolveTxt(`_dmarc.${cleanDomain}`).catch(() => []))
  ]);

  const mxSorted = Array.isArray(mxRes) ? [...mxRes].sort((a, b) => a.priority - b.priority) : [];
  const mxHosts = mxSorted.map((m) => m.exchange);
  const mxProvider = detectProvider(mxHosts);
  const txtJoined = Array.isArray(txtRes) ? txtRes.map((c) => c.join("")) : [];
  const hasSpf = txtJoined.some((t) => t.toLowerCase().includes("v=spf1"));
  const hasDmarc = Array.isArray(dmarcRes)
    ? dmarcRes.some((c) => c.join("").toLowerCase().includes("v=dmarc1"))
    : false;

  const catchAllRiskNote =
    mxProvider === "Google Workspace" || mxProvider === "Microsoft 365"
      ? "Google/M365 often accept or tarpit unauthenticated RCPT TO checks; combine MX + public press/GitHub/SPF signals."
      : mxHosts.length > 0
      ? "MX active; SMTP RCPT TO verification recommended from clean warm IP."
      : "No active MX record detected — verify corporate domain.";

  const verifiedAt = new Date().toISOString();
  if (DNS_CACHE.size >= DNS_CACHE_MAX_ENTRIES) {
    const oldestKey = DNS_CACHE.keys().next().value;
    if (oldestKey) DNS_CACHE.delete(oldestKey);
  }
  DNS_CACHE.set(cleanDomain, {
    expiresAt: Date.now() + DNS_CACHE_TTL_MS,
    mxHosts,
    mxProvider,
    hasSpf,
    hasDmarc,
    catchAllRiskNote,
    verifiedAt
  });

  return {
    domain: cleanDomain,
    mxValid: mxHosts.length > 0,
    mxHosts,
    mxProvider,
    hasSpf,
    hasDmarc,
    catchAllRiskNote,
    candidates: generateFounderEmailCandidates(founderName, cleanDomain, stage),
    verifiedAt
  };
}
