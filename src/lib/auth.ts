import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "scoutmail_session";

export interface SessionInfo {
  workspaceId: string;
  userEmail?: string;
  isLoggedIn: boolean;
}

function getSigningSecret(): Buffer {
  const raw =
    process.env.SESSION_SECRET?.trim() ||
    process.env.MONGODB_URI?.trim() ||
    "scoutmail-local-session-secret";
  return crypto.createHash("sha256").update(raw).digest();
}

export function signSession(payload: SessionInfo): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionInfo | null {
  if (!token || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as Partial<SessionInfo>;
    if (
      typeof parsed.workspaceId !== "string" ||
      !parsed.workspaceId ||
      typeof parsed.isLoggedIn !== "boolean"
    ) {
      return null;
    }
    return {
      workspaceId: parsed.workspaceId,
      userEmail: typeof parsed.userEmail === "string" ? parsed.userEmail : undefined,
      isLoggedIn: parsed.isLoggedIn
    };
  } catch {
    return null;
  }
}

export async function readServerSession(): Promise<SessionInfo | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

export async function getOrMintSession(): Promise<{
  session: SessionInfo;
  isNew: boolean;
}> {
  const existing = await readServerSession();
  if (existing) {
    return { session: existing, isNew: false };
  }
  return {
    session: {
      workspaceId: `guest:${crypto.randomUUID()}`,
      isLoggedIn: false
    },
    isNew: true
  };
}

export function attachSessionCookie(
  response: NextResponse,
  session: SessionInfo,
  request?: Request
): NextResponse {
  const forwardedProto = request?.headers.get("x-forwarded-proto");
  const isHttps =
    forwardedProto === "https" ||
    (request?.url?.startsWith("https://") ?? false);

  response.cookies.set(SESSION_COOKIE_NAME, signSession(session), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps,
    maxAge: 60 * 60 * 24 * 30
  });
  return response;
}

export function hashPassword(password: string, existingSalt?: string): {
  salt: string;
  hash: string;
} {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}
