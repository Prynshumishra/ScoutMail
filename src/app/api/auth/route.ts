import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  readServerSession,
  type SessionInfo
} from "@/lib/auth";
import {
  authenticateOrRegisterUser,
  getAllFounders,
  getStartupMap,
  readAppState
} from "@/lib/database";
import { rankFoundersForUser } from "@/lib/matcher";
import { isSingleValidEmail } from "@/lib/validation";

export async function POST(request: Request) {
  let body: {
    action?: "login" | "register" | "logout";
    email?: unknown;
    password?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (body.action === "logout") {
    const freshGuest: SessionInfo = {
      workspaceId: `guest:${crypto.randomUUID()}`,
      isLoggedIn: false
    };
    const [state, founders, startupMap] = await Promise.all([
      readAppState(freshGuest.workspaceId),
      getAllFounders(),
      getStartupMap()
    ]);
    const rankedFounders = rankFoundersForUser(state.profile, founders, startupMap);

    const res = NextResponse.json({
      session: freshGuest,
      profile: state.profile,
      drafts: state.drafts,
      schedule: state.schedule,
      rankedFounders
    });
    return attachSessionCookie(res, freshGuest, request);
  }

  const mode = body.action === "register" ? "register" : "login";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!isSingleValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (password.length < 4 || password.length > 128) {
    return NextResponse.json(
      { error: "Password/PIN must be 4–128 characters." },
      { status: 400 }
    );
  }

  try {
    const currentSession = await readServerSession();
    const guestWorkspaceId =
      currentSession && !currentSession.isLoggedIn
        ? currentSession.workspaceId
        : undefined;

    const authResult = await authenticateOrRegisterUser({
      email,
      password,
      mode,
      guestWorkspaceId
    });

    const [founders, startupMap] = await Promise.all([
      getAllFounders(),
      getStartupMap()
    ]);
    const rankedFounders = rankFoundersForUser(
      authResult.state.profile,
      founders,
      startupMap
    );

    const nextSession: SessionInfo = {
      workspaceId: authResult.workspaceId,
      userEmail: authResult.email,
      isLoggedIn: true
    };

    const res = NextResponse.json({
      session: nextSession,
      profile: authResult.state.profile,
      drafts: authResult.state.drafts,
      schedule: authResult.state.schedule,
      rankedFounders
    });
    return attachSessionCookie(res, nextSession, request);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication failed";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
