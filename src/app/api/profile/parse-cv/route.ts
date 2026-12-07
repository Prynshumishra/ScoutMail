import { NextResponse } from "next/server";
import { attachSessionCookie, getOrMintSession } from "@/lib/auth";
import { extractTextFromPdfBuffer, parseResumeText } from "@/lib/cv-parser";
import { getAllFounders, getStartupMap, updateAppState } from "@/lib/database";
import { rankFoundersForUser } from "@/lib/matcher";
import { sanitizeProfilePatch, sanitizeString } from "@/lib/validation";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_RAW_TEXT_CHARS = 150_000;

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let rawText = "";
    let filename: string | undefined;
    let rawOverrides: unknown = {};

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const textField = formData.get("rawText");
      const overridesField = formData.get("overrides");

      if (typeof overridesField === "string" && overridesField.trim()) {
        try {
          rawOverrides = JSON.parse(overridesField);
        } catch {
          return NextResponse.json(
            { error: "Invalid overrides JSON." },
            { status: 400 }
          );
        }
      }

      if (file instanceof File) {
        if (file.size > MAX_UPLOAD_BYTES) {
          return NextResponse.json(
            { error: "Resume file exceeds the 5 MB limit." },
            { status: 400 }
          );
        }
        filename = sanitizeString(file.name, 160);
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        if (file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf") {
          rawText = await extractTextFromPdfBuffer(buffer);
        } else {
          rawText = buffer.toString("utf8");
        }
      }

      if (typeof textField === "string" && textField.trim()) {
        rawText = `${rawText}\n${textField}`.trim();
      }
    } else {
      let json: {
        rawText?: unknown;
        filename?: unknown;
        overrides?: unknown;
      };
      try {
        json = (await request.json()) as typeof json;
      } catch {
        return NextResponse.json(
          { error: "Invalid JSON payload." },
          { status: 400 }
        );
      }
      rawText = typeof json.rawText === "string" ? json.rawText : "";
      filename = sanitizeString(json.filename, 160);
      rawOverrides = json.overrides ?? {};
    }

    rawText = rawText.slice(0, MAX_RAW_TEXT_CHARS);

    if (!rawText.trim()) {
      return NextResponse.json(
        {
          error:
            "Could not extract text from this file (it may be an image-only scan). Try a text-based PDF or paste your background text."
        },
        { status: 400 }
      );
    }

    const overrides = sanitizeProfilePatch(rawOverrides);
    const overrideTestEmail =
      overrides.testRecipientEmail && overrides.testRecipientEmail.trim()
        ? overrides.testRecipientEmail.trim()
        : undefined;

    const { session, isNew } = await getOrMintSession();

    const nextState = await updateAppState(
      (current) => {
        const parsedProfile = parseResumeText(
          rawText,
          {
            ...overrides,
            testRecipientEmail:
              overrideTestEmail ??
              (current.profile.testRecipientEmail || undefined)
          },
          filename
        );
        return {
          ...current,
          profile: parsedProfile,
          drafts: current.drafts.filter(
            (d) => d.status !== "draft" || Boolean(d.sentAt)
          )
        };
      },
      session.workspaceId
    );

    const [founders, startupMap] = await Promise.all([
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
      rankedFounders,
      extractedCharacters: rawText.length
    });
    return isNew ? attachSessionCookie(response, session, request) : response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to parse CV";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
