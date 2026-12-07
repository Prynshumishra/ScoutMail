import { NextResponse } from "next/server";
import { attachSessionCookie, getOrMintSession } from "@/lib/auth";
import {
  getAllFounders,
  getAllStartups,
  getDatasetMeta,
  getStartupMap,
  readAppState,
  resetAppState,
  updateAppState
} from "@/lib/database";
import { rankFoundersForUser } from "@/lib/matcher";
import { sanitizeProfilePatch, sanitizeSchedule } from "@/lib/validation";

export async function GET(request: Request) {
  const { session, isNew } = await getOrMintSession();
  const [state, founders, startups, startupMap, meta] = await Promise.all([
    readAppState(session.workspaceId),
    getAllFounders(),
    getAllStartups(),
    getStartupMap(),
    getDatasetMeta()
  ]);
  const rankedFounders = rankFoundersForUser(state.profile, founders, startupMap);

  const response = NextResponse.json({
    meta,
    session,
    profile: state.profile,
    drafts: state.drafts,
    schedule: state.schedule,
    startups,
    rankedFounders
  });
  return isNew ? attachSessionCookie(response, session, request) : response;
}

export async function PUT(request: Request) {
  let body: {
    profile?: unknown;
    schedule?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const { session, isNew } = await getOrMintSession();
  const profilePatch = sanitizeProfilePatch(body.profile);
  const schedulePatch = sanitizeSchedule(body.schedule);

  const [nextState, founders, startupMap] = await Promise.all([
    updateAppState(
      (current) => ({
        ...current,
        profile:
          Object.keys(profilePatch).length > 0
            ? {
                ...current.profile,
                ...profilePatch,
                updatedAt: new Date().toISOString()
              }
            : current.profile,
        schedule: schedulePatch ?? current.schedule
      }),
      session.workspaceId
    ),
    getAllFounders(),
    getStartupMap()
  ]);

  const rankedFounders = rankFoundersForUser(
    nextState.profile,
    founders,
    startupMap
  );

  const response = NextResponse.json({
    session,
    profile: nextState.profile,
    schedule: nextState.schedule,
    rankedFounders
  });
  return isNew ? attachSessionCookie(response, session, request) : response;
}

export async function DELETE(request: Request) {
  const { session, isNew } = await getOrMintSession();
  const { searchParams } = new URL(request.url);
  const sample = searchParams.get("sample") === "true";
  const preserveSent = searchParams.get("preserveSent") !== "false";
  const [freshState, founders, startups, startupMap, meta] = await Promise.all([
    resetAppState(sample, session.workspaceId, preserveSent),
    getAllFounders(),
    getAllStartups(),
    getStartupMap(),
    getDatasetMeta()
  ]);
  const rankedFounders = rankFoundersForUser(
    freshState.profile,
    founders,
    startupMap
  );

  const response = NextResponse.json({
    meta,
    session,
    profile: freshState.profile,
    drafts: freshState.drafts,
    schedule: freshState.schedule,
    startups,
    rankedFounders
  });
  return isNew ? attachSessionCookie(response, session, request) : response;
}
