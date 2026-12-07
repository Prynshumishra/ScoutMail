import { NextResponse } from "next/server";
import { attachSessionCookie, getOrMintSession } from "@/lib/auth";
import { updateAppState } from "@/lib/database";
import type { EmailDraft, OutreachStatus, ScheduleConfig } from "@/lib/types";
import {
  VALID_OUTREACH_STATUSES,
  sanitizeIsoDate,
  sanitizeSchedule,
  sanitizeString
} from "@/lib/validation";

export async function PATCH(request: Request) {
  let body: {
    action?: "schedule_batch";
    draftId?: string;
    draftIds?: string[];
    schedule?: ScheduleConfig;
    updates?: Record<string, unknown>;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const { session, isNew } = await getOrMintSession();

  if (body.action === "schedule_batch" && Array.isArray(body.draftIds)) {
    const cleanIds = body.draftIds.filter((id): id is string => typeof id === "string");
    const targetSet = new Set(cleanIds.slice(0, 200));
    const parsedSchedule = sanitizeSchedule(body.schedule);

    const nextState = await updateAppState((current) => {
      const schedule = parsedSchedule ?? current.schedule;
      const baseDate = new Date();
      let offsetIdx = 0;

      const updatedDrafts = current.drafts.map((d) => {
        if (!targetSet.has(d.id)) return d;
        const scheduled = new Date(baseDate.getTime() + (offsetIdx + 1) * 86400_000);
        const [hh, mm] = schedule.startTime.split(":").map(Number);
        scheduled.setHours(
          Number.isFinite(hh) ? hh : 10,
          Number.isFinite(mm) ? mm : 15,
          0,
          0
        );
        offsetIdx += 1;
        return {
          ...d,
          status: "scheduled" as OutreachStatus,
          scheduledFor: scheduled.toISOString(),
          updatedAt: new Date().toISOString()
        };
      });

      return {
        ...current,
        schedule,
        drafts: updatedDrafts
      };
    }, session.workspaceId);

    const res = NextResponse.json({
      drafts: nextState.drafts,
      schedule: nextState.schedule
    });
    return isNew ? attachSessionCookie(res, session, request) : res;
  }

  if (
    !body.draftId ||
    typeof body.draftId !== "string" ||
    !body.updates ||
    typeof body.updates !== "object"
  ) {
    return NextResponse.json({ error: "Missing draftId or updates." }, { status: 400 });
  }

  // Strict field whitelist — prevent overwriting id, founderId, domain, sentAt, etc.
  const rawUpdates = body.updates;
  const safeUpdates: Partial<EmailDraft> = {};

  const subject = sanitizeString(rawUpdates.subject, 240);
  if (subject !== undefined) safeUpdates.subject = subject;

  const draftBody = sanitizeString(rawUpdates.body, 8000);
  if (draftBody !== undefined) safeUpdates.body = draftBody;

  if (typeof rawUpdates.attachResume === "boolean") {
    safeUpdates.attachResume = rawUpdates.attachResume;
  }

  if (
    typeof rawUpdates.status === "string" &&
    VALID_OUTREACH_STATUSES.has(rawUpdates.status as OutreachStatus)
  ) {
    safeUpdates.status = rawUpdates.status as OutreachStatus;
  }

  const notes = sanitizeString(rawUpdates.notes, 2000);
  if (notes !== undefined) safeUpdates.notes = notes;

  if (rawUpdates.meetingAt === undefined || rawUpdates.meetingAt === null || rawUpdates.meetingAt === "") {
    if ("meetingAt" in rawUpdates) safeUpdates.meetingAt = undefined;
  } else {
    const cleanDate = sanitizeIsoDate(rawUpdates.meetingAt);
    if (cleanDate) safeUpdates.meetingAt = cleanDate;
  }

  const nextState = await updateAppState(
    (current) => ({
      ...current,
      drafts: current.drafts.map((d) =>
        d.id === body.draftId
          ? {
              ...d,
              ...safeUpdates,
              updatedAt: new Date().toISOString()
            }
          : d
      )
    }),
    session.workspaceId
  );

  const res = NextResponse.json({ drafts: nextState.drafts });
  return isNew ? attachSessionCookie(res, session, request) : res;
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const draftId = searchParams.get("draftId");
  if (!draftId) {
    return NextResponse.json({ error: "Missing draftId." }, { status: 400 });
  }

  const { session, isNew } = await getOrMintSession();
  const nextState = await updateAppState(
    (current) => ({
      ...current,
      drafts: current.drafts.filter((d) => d.id !== draftId)
    }),
    session.workspaceId
  );

  const res = NextResponse.json({ drafts: nextState.drafts });
  return isNew ? attachSessionCookie(res, session, request) : res;
}
