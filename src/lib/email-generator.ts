import type { EmailAngle, RankedFounder, UserProfile } from "./types";

export interface GeneratedEmailResult {
  subject: string;
  body: string;
  groundedFacts: string[];
  generator: "grounded_template" | "ollama_local";
}

function firstName(fullName: string): string {
  const cleaned = fullName.replace(/^(dr\.?|prof\.?)\s+/i, "").trim();
  return cleaned.split(/\s+/)[0] || fullName;
}

function buildGroundedEmailTemplate(
  profile: UserProfile,
  ranked: RankedFounder,
  angle: EmailAngle
): GeneratedEmailResult {
  const { founder, startup, primaryConnection, breakdown } = ranked;
  const recipientFirst = firstName(founder.name);
  const senderFirst = firstName(profile.name);
  const school = profile.education[0]?.institution;
  const topRole = profile.targetRoles[0] || "Founding Engineer";
  const topSkill = profile.skills.slice(0, 3).join(", ");
  const hook = startup.productHooks[0] || startup.summary;
  const projectLine = profile.projects[0]
    ? `Recently, I ${profile.projects[0].charAt(0).toLowerCase()}${profile.projects[0].slice(1)}.`
    : `I work primarily with ${topSkill} and love shipping 0-to-1 products.`;

  const groundedFacts: string[] = [
    `Startup: ${startup.name} (${startup.sector}, ${startup.stage})`,
    `Product hook: ${hook}`,
    `Your skills: ${topSkill}`
  ];

  let connectionSentence = "";
  if (breakdown.education >= 25 && school) {
    connectionSentence = `Fellow ${school} alum/student here — I've been following what you and the ${startup.name} team are building on ${hook.toLowerCase()}.`;
    groundedFacts.push(`Shared education: ${school}`);
  } else if (breakdown.pastCompanies >= 18) {
    const sharedPast = profile.pastCompanies[0] || "similar engineering teams";
    connectionSentence = `Coming from ${sharedPast}, I noticed your background at ${founder.pastCompanies[0] || startup.name} and have been closely following ${startup.name}'s work on ${hook.toLowerCase()}.`;
    groundedFacts.push(`Shared experience: ${sharedPast}`);
  } else if (primaryConnection === "Open Source") {
    connectionSentence = `As an open-source contributor, I've really admired how ${startup.name} builds ${hook.toLowerCase()} in the open.`;
    groundedFacts.push(`Shared interest: Open Source`);
  } else {
    connectionSentence = `I've been following ${startup.name}'s work in ${startup.sector} — especially ${hook.toLowerCase()}.`;
    groundedFacts.push(`Domain fit: ${startup.sector}`);
  }

  if (profile.projects[0]) {
    groundedFacts.push(`Proof of work: ${profile.projects[0]}`);
  }

  let subject = `${primaryConnection} | ${profile.name} -> ${topRole} at ${startup.name}`;
  let body = "";

  if (angle === "shared_background") {
    subject = `${primaryConnection} connection | ${topRole} interested in ${startup.name}`;
    body = `Hi ${recipientFirst},

Hope your week is going well! My name is ${profile.name}${school ? ` (${school})` : ""}, and I'm exploring ${topRole} roles in ${startup.hqCity}.

${connectionSentence}

${projectLine} Given my experience in ${topSkill}, I'd love to contribute directly to ${startup.name}'s engineering velocity.

Would you be open to a quick 15-minute chat this week? I've attached my resume for context.

Best,
${senderFirst}`;
  } else if (angle === "builder_hook") {
    subject = `Quick note on ${startup.name} + ${topSkill} (${profile.name})`;
    body = `Hi ${recipientFirst},

I'm ${profile.name}, a builder focused on ${topSkill}${school ? ` from ${school}` : ""}.

I've been digging into ${startup.name} — specifically ${hook.toLowerCase()}. ${projectLine}

I'd love to bring that bias for shipping as a ${topRole} on your team. Open to a brief 15-minute call this week? Happy to share a quick demo or code sample beforehand.

Resume attached for reference.

Best,
${senderFirst}`;
  } else {
    subject = `${topRole} pitch for ${startup.name} | ${profile.name}`;
    body = `Hi ${recipientFirst},

Reaching out directly because I want to build at ${startup.name}. ${connectionSentence}

In short: I work across ${topSkill}. ${projectLine}

If you're looking for someone high-ownership to ship product end-to-end, I'd love 15 minutes on your calendar. Resume attached.

Thanks,
${senderFirst}`;
  }

  return {
    subject,
    body,
    groundedFacts,
    generator: "grounded_template"
  };
}

export async function generatePersonalizedEmail(
  profile: UserProfile,
  ranked: RankedFounder,
  angle: EmailAngle = "builder_hook"
): Promise<GeneratedEmailResult> {
  const fallback = buildGroundedEmailTemplate(profile, ranked, angle);
  const ollamaUrl = process.env.OLLAMA_URL;
  const ollamaModel = process.env.OLLAMA_MODEL || "llama3.2";

  if (!ollamaUrl) {
    return fallback;
  }

  try {
    const prompt = `Write a concise cold email (<120 words) from ${profile.name} to ${ranked.founder.name} (${ranked.founder.role} at ${ranked.startup.name}).
ONLY use these verified facts (do not invent any company, school, or claim):
${fallback.groundedFacts.map((f) => `- ${f}`).join("\n")}
Return valid JSON: {"subject": "...", "body": "..."}`;

    const res = await fetch(`${ollamaUrl.replace(/\/$/, "")}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: ollamaModel, prompt, stream: false, format: "json" }),
      signal: AbortSignal.timeout(4000)
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as { response?: string };
    if (!data.response) return fallback;
    const parsed = JSON.parse(data.response) as { subject?: string; body?: string };
    if (parsed.subject && parsed.body) {
      return {
        subject: parsed.subject.trim(),
        body: parsed.body.trim(),
        groundedFacts: fallback.groundedFacts,
        generator: "ollama_local"
      };
    }
    return fallback;
  } catch {
    return fallback;
  }
}
