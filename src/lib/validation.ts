import type { EducationEntry, OutreachStatus, ScheduleConfig, UserProfile } from "./types";

export const VALID_OUTREACH_STATUSES = new Set<OutreachStatus>([
  "draft",
  "scheduled",
  "sent",
  "replied",
  "meeting_booked",
  "follow_up",
  "no_show"
]);

const SINGLE_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{1,253}\.[a-zA-Z]{2,24}$/;

export function stripCrlf(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function sanitizeString(value: unknown, maxLen = 200): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.replace(/\u0000/g, "").trim();
  return cleaned.slice(0, maxLen);
}

export function sanitizeStringArray(
  value: unknown,
  maxItems = 40,
  maxItemLen = 120
): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string") continue;
    const cleaned = item.replace(/\u0000/g, "").trim().slice(0, maxItemLen);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function sanitizeEducationArray(value: unknown): EducationEntry[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const out: EducationEntry[] = [];
  for (const entry of value.slice(0, 10)) {
    if (!entry || typeof entry !== "object") continue;
    const rec = entry as Record<string, unknown>;
    const institution = sanitizeString(rec.institution, 120);
    if (!institution) continue;
    out.push({
      institution,
      degree: sanitizeString(rec.degree, 80) || "Undergraduate",
      year: sanitizeString(rec.year, 16)
    });
  }
  return out;
}

export function sanitizeProfilePatch(raw: unknown): Partial<UserProfile> {
  if (!raw || typeof raw !== "object") return {};
  const obj = raw as Record<string, unknown>;
  const patch: Partial<UserProfile> = {};

  const name = sanitizeString(obj.name, 100);
  if (name !== undefined) patch.name = stripCrlf(name);

  const email = sanitizeString(obj.email, 254);
  if (email !== undefined) patch.email = email;

  const testRecipientEmail = sanitizeString(obj.testRecipientEmail, 254);
  if (testRecipientEmail !== undefined) patch.testRecipientEmail = testRecipientEmail;

  const headline = sanitizeString(obj.headline, 180);
  if (headline !== undefined) patch.headline = headline;

  const location = sanitizeString(obj.location, 80);
  if (location !== undefined) patch.location = location;

  const education = sanitizeEducationArray(obj.education);
  if (education !== undefined) patch.education = education;

  const pastCompanies = sanitizeStringArray(obj.pastCompanies, 25, 80);
  if (pastCompanies !== undefined) patch.pastCompanies = pastCompanies;

  const skills = sanitizeStringArray(obj.skills, 50, 60);
  if (skills !== undefined) patch.skills = skills;

  const interests = sanitizeStringArray(obj.interests, 30, 80);
  if (interests !== undefined) patch.interests = interests;

  const clubsAndActivities = sanitizeStringArray(obj.clubsAndActivities, 25, 80);
  if (clubsAndActivities !== undefined) patch.clubsAndActivities = clubsAndActivities;

  const projects = sanitizeStringArray(obj.projects, 15, 240);
  if (projects !== undefined) patch.projects = projects;

  const targetRoles = sanitizeStringArray(obj.targetRoles, 15, 80);
  if (targetRoles !== undefined) patch.targetRoles = targetRoles;

  const targetStages = sanitizeStringArray(obj.targetStages, 10, 40);
  if (targetStages !== undefined) patch.targetStages = targetStages;

  const targetLocations = sanitizeStringArray(obj.targetLocations, 15, 60);
  if (targetLocations !== undefined) patch.targetLocations = targetLocations;

  return patch;
}

export function sanitizeSchedule(raw: unknown): ScheduleConfig | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const days = sanitizeStringArray(obj.days, 7, 10);
  const startTime = sanitizeString(obj.startTime, 10);
  const endTime = sanitizeString(obj.endTime, 10);
  const timezone = sanitizeString(obj.timezone, 16);
  if (!days || !startTime || !endTime || !timezone) return undefined;
  return { days, startTime, endTime, timezone };
}

export function isSingleValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  if (/[\r\n,<>\s]/.test(email)) return false;
  return SINGLE_EMAIL_REGEX.test(email);
}

export function isBlockedStartupDomain(
  email: string,
  startupDomains: string[]
): boolean {
  const atIdx = email.lastIndexOf("@");
  if (atIdx < 0) return false;
  const emailDomain = email.slice(atIdx + 1).toLowerCase();
  return startupDomains.some((d) => {
    const clean = d.toLowerCase();
    return emailDomain === clean || emailDomain.endsWith(`.${clean}`);
  });
}

export function sanitizeIsoDate(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString();
}
