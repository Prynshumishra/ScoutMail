export interface EducationEntry {
  institution: string;
  degree: string;
  year?: string;
}

export interface PastExperienceEntry {
  company: string;
  role: string;
  period: string;
  location?: string;
  focus?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  testRecipientEmail: string;
  headline: string;
  location: string;
  education: EducationEntry[];
  pastCompanies: string[];
  skills: string[];
  interests: string[];
  clubsAndActivities: string[];
  projects: string[];
  targetRoles: string[];
  targetStages: string[];
  targetLocations: string[];
  resumeFilename?: string;
  resumeRawText?: string;
  updatedAt: string;
}

export type EmailVerificationStatus =
  | "mx_verified"
  | "pattern_inferred"
  | "catch_all_risk"
  | "unverified";

export interface StartupInfo {
  id: string;
  name: string;
  domain: string;
  sector: string;
  stage: string;
  funding: string;
  investors: string[];
  hqCity: string;
  summary: string;
  productHooks: string[];
  techStack: string[];
  source: string;
}

export interface FounderRecord {
  id: string;
  name: string;
  role: string;
  companyId: string;
  companyName: string;
  domain: string;
  sector: string;
  stage: string;
  hqCity: string;
  university: string;
  degree?: string;
  pastCompanies: string[];
  topics: string[];
  bio: string;
  experience: PastExperienceEntry[];
  candidateEmails: string[];
  bestGuessEmail: string;
  emailPattern: string;
  mxProvider: string;
  mxHosts: string[];
  hasSpf: boolean;
  hasDmarc: boolean;
  verificationStatus: EmailVerificationStatus;
  verifiedAt?: string;
}

export interface ScoreBreakdown {
  education: number;
  pastCompanies: number;
  skills: number;
  domainAndStage: number;
  location: number;
}

export interface RankedFounder {
  rank: number;
  founder: FounderRecord;
  startup: StartupInfo;
  score: number;
  breakdown: ScoreBreakdown;
  primaryConnection: string;
  connectionTags: string[];
  relevanceReasons: string[];
}

export type EmailAngle = "builder_hook" | "shared_background" | "direct_pitch";

export type OutreachStatus =
  | "draft"
  | "scheduled"
  | "sent"
  | "replied"
  | "meeting_booked"
  | "follow_up"
  | "no_show";

export interface EmailDraft {
  id: string;
  founderId: string;
  founderName: string;
  founderRole: string;
  companyName: string;
  domain: string;
  intendedFounderEmail: string;
  subject: string;
  body: string;
  angle: EmailAngle;
  attachResume: boolean;
  groundedFacts: string[];
  status: OutreachStatus;
  scheduledFor?: string;
  sentAt?: string;
  testSendRecipient?: string;
  previewUrl?: string;
  deliveryMode?: "ethereal_smtp" | "custom_smtp" | "simulated_outbox";
  notes?: string;
  meetingAt?: string;
  updatedAt: string;
}

export interface ScheduleConfig {
  days: string[];
  startTime: string;
  endTime: string;
  timezone: string;
}

export interface AppState {
  profile: UserProfile;
  drafts: EmailDraft[];
  schedule: ScheduleConfig;
}
