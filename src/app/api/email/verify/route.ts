import { NextResponse } from "next/server";
import { verifyDomainAndFindEmails } from "@/lib/email-verifier";
import { sanitizeString } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    let body: {
      founderName?: unknown;
      domain?: unknown;
      stage?: unknown;
    };
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const founderName = sanitizeString(body.founderName, 120);
    const domain = sanitizeString(body.domain, 253);
    const stage = sanitizeString(body.stage, 40) || "Seed";

    if (!founderName || !domain) {
      return NextResponse.json(
        { error: "founderName and domain are required." },
        { status: 400 }
      );
    }

    const result = await verifyDomainAndFindEmails(founderName, domain, stage);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification failed";
    const status = message.includes("valid domain") ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
