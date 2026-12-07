import { NextResponse } from "next/server";
import { attachSessionCookie, getOrMintSession } from "@/lib/auth";
import { getAllFounders, getStartupMap, updateAppState } from "@/lib/database";
import { generatePersonalizedEmail } from "@/lib/email-generator";
import { rankFoundersForUser } from "@/lib/matcher";
import type { EmailAngle, EmailDraft } from "@/lib/types";

const MAX_BATCH_FOUNDERS = 100;
const GENERATION_CONCURRENCY = 6;

export async function POST(request: Request) {
  let body: { founderIds?: string[]; angle?: EmailAngle };
  try {
    body = (await request.json()) as { founderIds?: string[]; angle?: EmailAngle };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const founderIds = Array.isArray(body.founderIds)
    ? Array.from(new Set(body.founderIds)).slice(0, MAX_BATCH_FOUNDERS)
    : [];
  const angle: EmailAngle = body.angle || "builder_hook";

  if (founderIds.length === 0) {
    return NextResponse.json({ error: "Select at least one founder." }, { status: 400 });
  }

  let generatedCount = 0;

  const { session, isNew } = await getOrMintSession();

  const [founders, startupMap] = await Promise.all([
    getAllFounders(),
    getStartupMap()
  ]);

  const nextState = await updateAppState(async (current) => {
    const rankedAll = rankFoundersForUser(current.profile, founders, startupMap);
    const rankedMap = new Map(rankedAll.map((r) => [r.founder.id, r]));
    const existingByFounder = new Map(current.drafts.map((d) => [d.founderId, d]));

    const targets = founderIds
      .map((id) => rankedMap.get(id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r));

    for (let i = 0; i < targets.length; i += GENERATION_CONCURRENCY) {
      const slice = targets.slice(i, i + GENERATION_CONCURRENCY);
      const batchResults = await Promise.all(
        slice.map(async (ranked) => {
          const email = await generatePersonalizedEmail(current.profile, ranked, angle);
          return { ranked, email };
        })
      );

      for (const { ranked, email } of batchResults) {
        const existing = existingByFounder.get(ranked.founder.id);
        const draft: EmailDraft = {
          id: existing?.id || `draft-${ranked.founder.id}`,
          founderId: ranked.founder.id,
          founderName: ranked.founder.name,
          founderRole: ranked.founder.role,
          companyName: ranked.startup.name,
          domain: ranked.startup.domain,
          intendedFounderEmail: ranked.founder.bestGuessEmail,
          subject: email.subject,
          body: email.body,
          angle,
          attachResume: existing?.attachResume ?? true,
          groundedFacts: email.groundedFacts,
          status:
            existing?.status && existing.status !== "draft" ? existing.status : "draft",
          scheduledFor: existing?.scheduledFor,
          sentAt: existing?.sentAt,
          testSendRecipient: existing?.testSendRecipient,
          previewUrl: existing?.previewUrl,
          deliveryMode: existing?.deliveryMode,
          notes: existing?.notes,
          meetingAt: existing?.meetingAt,
          updatedAt: new Date().toISOString()
        };
        existingByFounder.set(ranked.founder.id, draft);
        generatedCount += 1;
      }
    }

    return {
      ...current,
      drafts: Array.from(existingByFounder.values())
    };
  }, session.workspaceId);

  const response = NextResponse.json({
    generatedCount,
    drafts: nextState.drafts
  });
  return isNew ? attachSessionCookie(response, session, request) : response;
}
