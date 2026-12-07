import rawDataset from "@/data/indian-startups.json";
import { hashPassword, verifyPassword } from "./auth";
import { getMongoDb } from "./mongodb";
import type {
  AppState,
  FounderRecord,
  ScheduleConfig,
  StartupInfo,
  UserProfile
} from "./types";

interface RawDataset {
  generatedAt: string;
  totalStartups: number;
  totalFounders: number;
  startups: StartupInfo[];
  founders: FounderRecord[];
}

interface WorkspaceDoc {
  _id: string;
  profile: UserProfile;
  drafts: AppState["drafts"];
  schedule: ScheduleConfig;
  updatedAt: string;
}

interface UserAccountDoc {
  _id: string;
  email: string;
  salt: string;
  passwordHash: string;
  workspaceId: string;
  createdAt: string;
}

const dataset = rawDataset as RawDataset;

export const DEFAULT_USER_PROFILE: UserProfile = {
  id: "default-builder",
  name: "Aarav Sharma",
  email: "aarav.sharma@example.edu",
  testRecipientEmail: "",
  headline: "Full-Stack & AI Systems Builder (Next.js, TypeScript, Python)",
  location: "Bengaluru",
  education: [
    {
      institution: "BITS Pilani",
      degree: "B.E. Computer Science",
      year: "2026"
    }
  ],
  pastCompanies: ["BrowserStack (SWE Intern)", "Open Source Contributor"],
  skills: [
    "TypeScript",
    "Next.js",
    "React",
    "Python",
    "AI Agents",
    "MCP",
    "PostgreSQL",
    "Node.js",
    "Open Source"
  ],
  interests: ["AI Infrastructure", "DevTools", "Voice AI", "Fintech"],
  clubsAndActivities: ["Coding Club", "Hackathon Winner", "Open Source"],
  projects: [
    "Built an open-source MCP observability proxy in TypeScript",
    "Shipped a real-time Hinglish voice agent demo using WebRTC"
  ],
  targetRoles: ["Founding Engineer", "Full-Stack Intern", "AI Product Engineer"],
  targetStages: ["Seed", "Series A"],
  targetLocations: ["Bengaluru", "Remote", "Gurugram"],
  resumeFilename: "Aarav_Sharma_Resume.pdf",
  updatedAt: "2026-12-06T00:00:00.000Z"
};

export const EMPTY_USER_PROFILE: UserProfile = {
  id: "fresh-user",
  name: "",
  email: "",
  testRecipientEmail: "",
  headline: "Full-Stack & Product Builder",
  location: "",
  education: [],
  pastCompanies: [],
  skills: [],
  interests: [],
  clubsAndActivities: [],
  projects: [],
  targetRoles: ["Founding Engineer", "Full-Stack Intern"],
  targetStages: ["Seed", "Series A"],
  targetLocations: [],
  resumeFilename: undefined,
  updatedAt: "2026-12-07T00:00:00.000Z"
};

const DEFAULT_STATE: AppState = {
  profile: EMPTY_USER_PROFILE,
  drafts: [],
  schedule: {
    days: ["Tue", "Wed", "Thu"],
    startTime: "10:15",
    endTime: "14:15",
    timezone: "IST"
  }
};

const DEFAULT_WORKSPACE_ID = "default-workspace";

const memoryStates = new Map<string, AppState>();
const memoryUsers = new Map<string, UserAccountDoc>();
const workspaceLocks = new Map<string, Promise<void>>();
let seedPromise: Promise<void> | null = null;

function runExclusive<T>(
  workspaceId: string,
  task: () => Promise<T>
): Promise<T> {
  const prev = workspaceLocks.get(workspaceId) ?? Promise.resolve();
  const next = prev.then(task, task);
  const cleanup = next.then(
    () => undefined,
    () => undefined
  );
  workspaceLocks.set(workspaceId, cleanup);
  return next;
}

async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const db = await getMongoDb();
      const startupsCol = db.collection<StartupInfo>("startups");
      const foundersCol = db.collection<FounderRecord>("founders");

      await Promise.all([
        startupsCol.createIndex({ id: 1 }, { unique: true }),
        startupsCol.createIndex({ hqCity: 1 }),
        foundersCol.createIndex({ id: 1 }, { unique: true }),
        foundersCol.createIndex({ companyId: 1 })
      ]);

      const [startupCount, founderCount] = await Promise.all([
        startupsCol.countDocuments(),
        foundersCol.countDocuments()
      ]);

      if (startupCount === 0 && dataset.startups.length > 0) {
        await startupsCol.bulkWrite(
          dataset.startups.map((s) => ({
            updateOne: {
              filter: { id: s.id },
              update: { $set: s },
              upsert: true
            }
          }))
        );
      }

      if (founderCount === 0 && dataset.founders.length > 0) {
        await foundersCol.bulkWrite(
          dataset.founders.map((f) => ({
            updateOne: {
              filter: { id: f.id },
              update: { $set: f },
              upsert: true
            }
          }))
        );
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

export async function getDatasetMeta() {
  try {
    await ensureSeeded();
    const db = await getMongoDb();
    const [totalStartups, totalFounders] = await Promise.all([
      db.collection("startups").countDocuments(),
      db.collection("founders").countDocuments()
    ]);
    return {
      generatedAt: dataset.generatedAt,
      totalStartups,
      totalFounders,
      storage: "mongodb" as const
    };
  } catch {
    return {
      generatedAt: dataset.generatedAt,
      totalStartups: dataset.totalStartups,
      totalFounders: dataset.totalFounders,
      storage: "json_fallback" as const
    };
  }
}

export async function getAllStartups(): Promise<StartupInfo[]> {
  try {
    await ensureSeeded();
    const db = await getMongoDb();
    const docs = await db
      .collection<StartupInfo>("startups")
      .find({}, { projection: { _id: 0 } })
      .toArray();
    return docs.length > 0 ? docs : dataset.startups;
  } catch {
    return dataset.startups;
  }
}

export async function getAllFounders(): Promise<FounderRecord[]> {
  try {
    await ensureSeeded();
    const db = await getMongoDb();
    const docs = await db
      .collection<FounderRecord>("founders")
      .find({}, { projection: { _id: 0 } })
      .toArray();
    return docs.length > 0 ? docs : dataset.founders;
  } catch {
    return dataset.founders;
  }
}

export async function getStartupMap(): Promise<Map<string, StartupInfo>> {
  const startups = await getAllStartups();
  return new Map(startups.map((s) => [s.id, s]));
}

async function readAppStateUnsafe(workspaceId: string): Promise<AppState> {
  const fallback =
    memoryStates.get(workspaceId) ?? structuredClone(DEFAULT_STATE);
  try {
    const db = await getMongoDb();
    const col = db.collection<WorkspaceDoc>("workspace_states");
    const doc = await col.findOne({ _id: workspaceId });
    if (!doc) {
      return fallback;
    }
    const state: AppState = {
      profile: doc.profile ?? EMPTY_USER_PROFILE,
      drafts: Array.isArray(doc.drafts) ? doc.drafts : [],
      schedule: doc.schedule ?? DEFAULT_STATE.schedule
    };
    memoryStates.set(workspaceId, state);
    return state;
  } catch {
    return fallback;
  }
}

async function writeAppStateUnsafe(
  next: AppState,
  workspaceId: string
): Promise<AppState> {
  memoryStates.set(workspaceId, next);
  try {
    const db = await getMongoDb();
    const col = db.collection<WorkspaceDoc>("workspace_states");
    await col.updateOne(
      { _id: workspaceId },
      {
        $set: {
          profile: next.profile,
          drafts: next.drafts,
          schedule: next.schedule,
          updatedAt: new Date().toISOString()
        }
      },
      { upsert: true }
    );
    return next;
  } catch {
    return next;
  }
}

export async function readAppState(
  workspaceId = DEFAULT_WORKSPACE_ID
): Promise<AppState> {
  return runExclusive(workspaceId, () => readAppStateUnsafe(workspaceId));
}

export async function writeAppState(
  next: AppState,
  workspaceId = DEFAULT_WORKSPACE_ID
): Promise<AppState> {
  return runExclusive(workspaceId, () => writeAppStateUnsafe(next, workspaceId));
}

export async function updateAppState(
  updater: (current: AppState) => AppState | Promise<AppState>,
  workspaceId = DEFAULT_WORKSPACE_ID
): Promise<AppState> {
  return runExclusive(workspaceId, async () => {
    const current = await readAppStateUnsafe(workspaceId);
    const next = await updater(current);
    return writeAppStateUnsafe(next, workspaceId);
  });
}

export async function resetAppState(
  useSample = false,
  workspaceId = DEFAULT_WORKSPACE_ID,
  preserveSent = true
): Promise<AppState> {
  return updateAppState((current) => {
    const preservedDrafts = preserveSent
      ? current.drafts.filter((d) => d.status !== "draft" || Boolean(d.sentAt))
      : [];

    return {
      profile: {
        ...(useSample ? DEFAULT_USER_PROFILE : EMPTY_USER_PROFILE),
        updatedAt: new Date().toISOString()
      },
      drafts: preservedDrafts,
      schedule: DEFAULT_STATE.schedule
    };
  }, workspaceId);
}

function hasMeaningfulState(state: AppState): boolean {
  return Boolean(
    state.profile.name ||
      state.profile.resumeFilename ||
      state.profile.skills.length > 0 ||
      state.drafts.length > 0
  );
}

export async function authenticateOrRegisterUser(params: {
  email: string;
  password: string;
  mode: "login" | "register";
  guestWorkspaceId?: string;
}): Promise<{
  email: string;
  workspaceId: string;
  state: AppState;
}> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const userWorkspaceId = `user:${normalizedEmail}`;

  let existingUser: UserAccountDoc | null = null;
  let useMongo = true;

  try {
    const db = await getMongoDb();
    const usersCol = db.collection<UserAccountDoc>("users");
    existingUser = await usersCol.findOne({ _id: normalizedEmail });

    if (params.mode === "register") {
      if (existingUser) {
        throw new Error("An account with this email already exists. Sign in instead.");
      }
      const { salt, hash } = hashPassword(params.password);
      const doc: UserAccountDoc = {
        _id: normalizedEmail,
        email: normalizedEmail,
        salt,
        passwordHash: hash,
        workspaceId: userWorkspaceId,
        createdAt: new Date().toISOString()
      };
      await usersCol.insertOne(doc);
    } else {
      if (!existingUser) {
        throw new Error("No account found for this email. Switch to Create Account.");
      }
      if (!verifyPassword(params.password, existingUser.salt, existingUser.passwordHash)) {
        throw new Error("Incorrect password. Please try again.");
      }
    }
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes("already exists") ||
        err.message.includes("No account found") ||
        err.message.includes("Incorrect password"))
    ) {
      throw err;
    }
    useMongo = false;
  }

  if (!useMongo) {
    const memUser = memoryUsers.get(normalizedEmail);
    if (params.mode === "register") {
      if (memUser) {
        throw new Error("An account with this email already exists. Sign in instead.");
      }
      const { salt, hash } = hashPassword(params.password);
      memoryUsers.set(normalizedEmail, {
        _id: normalizedEmail,
        email: normalizedEmail,
        salt,
        passwordHash: hash,
        workspaceId: userWorkspaceId,
        createdAt: new Date().toISOString()
      });
    } else {
      if (!memUser) {
        throw new Error("No account found for this email. Switch to Create Account.");
      }
      if (!verifyPassword(params.password, memUser.salt, memUser.passwordHash)) {
        throw new Error("Incorrect password. Please try again.");
      }
    }
  }

  // If user has unsaved guest work and their saved user workspace is empty, migrate it!
  let userState = await readAppState(userWorkspaceId);
  if (!hasMeaningfulState(userState) && params.guestWorkspaceId) {
    const guestState = await readAppState(params.guestWorkspaceId);
    if (hasMeaningfulState(guestState)) {
      userState = await writeAppState(
        {
          ...guestState,
          profile: {
            ...guestState.profile,
            email: guestState.profile.email || normalizedEmail,
            testRecipientEmail:
              guestState.profile.testRecipientEmail || normalizedEmail,
            updatedAt: new Date().toISOString()
          }
        },
        userWorkspaceId
      );
    }
  }

  return {
    email: normalizedEmail,
    workspaceId: userWorkspaceId,
    state: userState
  };
}
