import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { attachSessionCookie, getOrMintSession } from "@/lib/auth";
import { getAllStartups, readAppState, updateAppState } from "@/lib/database";
import {
  isBlockedStartupDomain,
  isSingleValidEmail,
  stripCrlf
} from "@/lib/validation";

let cachedEtherealAccount: Awaited<ReturnType<typeof nodemailer.createTestAccount>> | null =
  null;
let etherealInFlight: Promise<
  Awaited<ReturnType<typeof nodemailer.createTestAccount>>
> | null = null;

async function getEtherealAccount() {
  if (cachedEtherealAccount) return cachedEtherealAccount;
  if (!etherealInFlight) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    etherealInFlight = Promise.race([
      nodemailer.createTestAccount(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Ethereal timeout")), 8000);
      })
    ])
      .then((acc) => {
        cachedEtherealAccount = acc;
        return acc;
      })
      .finally(() => {
        if (timer) clearTimeout(timer);
        etherealInFlight = null;
      });
  }
  return etherealInFlight;
}

export async function POST(request: Request) {
  let body: {
    draftId?: string;
    testRecipientEmail?: string;
    mode?: "auto" | "ethereal" | "custom_smtp" | "simulated";
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body.draftId || typeof body.draftId !== "string") {
    return NextResponse.json({ error: "Missing draftId." }, { status: 400 });
  }

  const { session, isNew } = await getOrMintSession();
  const current = await readAppState(session.workspaceId);
  const draft = current.drafts.find((d) => d.id === body.draftId);
  if (!draft) {
    return NextResponse.json({ error: "Draft not found." }, { status: 404 });
  }

  const recipient = (
    body.testRecipientEmail ||
    current.profile.testRecipientEmail ||
    current.profile.email ||
    "test-inbox@ethereal.email"
  ).trim();

  if (!isSingleValidEmail(recipient)) {
    return NextResponse.json(
      {
        error:
          "Please enter a single valid test email address (no commas, spaces, or line breaks)."
      },
      { status: 400 }
    );
  }

  // Hard safety guard: NEVER allow sending to ANY startup domain (or subdomain) in our DB.
  const startups = await getAllStartups();
  const startupDomains = startups.map((s) => s.domain);
  if (
    isBlockedStartupDomain(recipient, [draft.domain, ...startupDomains])
  ) {
    return NextResponse.json(
      {
        error:
          "Safety Lock: Sending directly to a startup founder's domain is disabled during the assignment. Enter your own personal test email address."
      },
      { status: 400 }
    );
  }

  const hasCustomSmtp = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
  const requestedMode =
    body.mode === "auto" || !body.mode
      ? hasCustomSmtp
        ? "custom_smtp"
        : "ethereal"
      : body.mode;

  if (requestedMode === "custom_smtp" && !hasCustomSmtp) {
    return NextResponse.json(
      {
        error:
          "Gmail/Custom SMTP is not configured yet. Add SMTP_HOST, SMTP_USER, and SMTP_PASS (Gmail App Password) to .env.local and restart the server, or use Ethereal Preview."
      },
      { status: 400 }
    );
  }

  let deliveryMode: "ethereal_smtp" | "custom_smtp" | "simulated_outbox" =
    "simulated_outbox";
  let previewUrl: string | undefined;

  const safeFromName = stripCrlf(current.profile.name || "Candidate").replace(
    /["<>]/g,
    ""
  );
  const safeSubject = stripCrlf(
    `[TEST SEND for ${draft.companyName} / ${draft.founderName}] ${draft.subject}`
  ).slice(0, 240);
  const safeBody = `${draft.body}\n\n---\n[Assignment Safe-Mode Metadata]\nIntended Founder: ${draft.founderName} (${draft.intendedFounderEmail})\nActual Test Recipient: ${recipient}\nResume Attached: ${draft.attachResume ? current.profile.resumeFilename || "Yes" : "No"}`;

  if (requestedMode === "custom_smtp" && hasCustomSmtp) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_PORT === "465",
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      await transporter.sendMail({
        from: `"${safeFromName} via ScoutMail" <${process.env.SMTP_USER}>`,
        to: recipient,
        subject: safeSubject,
        text: safeBody
      });
      deliveryMode = "custom_smtp";
    } catch {
      deliveryMode = "simulated_outbox";
    }
  } else if (requestedMode === "ethereal") {
    try {
      const testAccount = await getEtherealAccount();
      const transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      const info = await transporter.sendMail({
        from: `"${safeFromName} via ScoutMail" <${testAccount.user}>`,
        to: recipient,
        subject: safeSubject,
        text: safeBody
      });
      const url = nodemailer.getTestMessageUrl(info);
      if (typeof url === "string") previewUrl = url;
      deliveryMode = "ethereal_smtp";
    } catch {
      cachedEtherealAccount = null;
      deliveryMode = "simulated_outbox";
    }
  }

  const now = new Date().toISOString();
  const nextState = await updateAppState(
    (latest) => ({
      ...latest,
      profile: {
        ...latest.profile,
        testRecipientEmail: recipient
      },
      drafts: latest.drafts.map((d) =>
        d.id === draft.id
          ? {
              ...d,
              status: "sent" as const,
              sentAt: now,
              testSendRecipient: recipient,
              previewUrl,
              deliveryMode,
              updatedAt: now
            }
          : d
      )
    }),
    session.workspaceId
  );

  const response = NextResponse.json({
    ok: true,
    deliveryMode,
    previewUrl,
    testSendRecipient: recipient,
    drafts: nextState.drafts
  });
  return isNew ? attachSessionCookie(response, session, request) : response;
}
