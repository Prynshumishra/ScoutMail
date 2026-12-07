"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FastForward,
  GraduationCap,
  Inbox,
  Mail,
  Paperclip,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Trash2
} from "lucide-react";
import type { EmailAngle, EmailDraft, RankedFounder, UserProfile } from "@/lib/types";
import { Avatar } from "./Avatar";
import { CompanyLogoSvg } from "./BrandSvg";

interface MessagesViewProps {
  profile: UserProfile;
  drafts: EmailDraft[];
  rankedFounders: RankedFounder[];
  focusedFounderId: string | null;
  onSelectFounder: (founderId: string | null) => void;
  onUpdateDraft: (draftId: string, updates: Partial<EmailDraft>) => Promise<void>;
  onDeleteDraft: (draftId: string) => Promise<void>;
  onRegenerateDraft: (founderId: string, angle: EmailAngle) => Promise<void>;
  onSendTestEmail: (
    draftId: string,
    recipient: string,
    mode: "auto" | "ethereal" | "custom_smtp" | "simulated"
  ) => Promise<{ previewUrl?: string; deliveryMode?: string; error?: string }>;
  onGoToPeople: () => void;
  onGoToOutreach: () => void;
}

export function MessagesView({
  profile,
  drafts,
  rankedFounders,
  focusedFounderId,
  onSelectFounder,
  onUpdateDraft,
  onDeleteDraft,
  onRegenerateDraft,
  onSendTestEmail,
  onGoToPeople,
  onGoToOutreach
}: MessagesViewProps) {
  const [subTab, setSubTab] = useState<"drafts" | "outbox">("drafts");
  const [activeIndex, setActiveIndex] = useState(0);
  const [testEmail, setTestEmail] = useState(
    profile.testRecipientEmail || profile.email || ""
  );
  const [sendMode, setSendMode] = useState<
    "auto" | "ethereal" | "custom_smtp" | "simulated"
  >("auto");
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [sendFeedback, setSendFeedback] = useState<{
    message: string;
    previewUrl?: string;
    isError?: boolean;
  } | null>(null);

  const rankedMap = useMemo(
    () => new Map(rankedFounders.map((r) => [r.founder.id, r])),
    [rankedFounders]
  );

  const draftQueue = useMemo(
    () => drafts.filter((d) => d.status === "draft" || d.status === "scheduled"),
    [drafts]
  );

  const outboxList = useMemo(
    () =>
      drafts.filter(
        (d) =>
          d.status === "sent" ||
          d.status === "replied" ||
          d.status === "meeting_booked" ||
          d.status === "follow_up"
      ),
    [drafts]
  );

  const focusedIdx = focusedFounderId
    ? draftQueue.findIndex((d) => d.founderId === focusedFounderId)
    : -1;

  const safeIndex =
    draftQueue.length === 0
      ? 0
      : focusedIdx >= 0
      ? focusedIdx
      : Math.min(activeIndex, draftQueue.length - 1);
  const activeDraft = draftQueue[safeIndex];
  const activeRanked = activeDraft ? rankedMap.get(activeDraft.founderId) : undefined;

  async function handleSave() {
    if (!activeDraft) return;
    setSaving(true);
    try {
      await onUpdateDraft(activeDraft.id, {
        subject: activeDraft.subject,
        body: activeDraft.body,
        attachResume: activeDraft.attachResume
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSend() {
    if (!activeDraft) return;
    setSending(true);
    setSendFeedback(null);
    try {
      const result = await onSendTestEmail(activeDraft.id, testEmail, sendMode);
      if (result.error) {
        setSendFeedback({ message: result.error, isError: true });
      } else {
        setSendFeedback({
          message: `Test send delivered via ${result.deliveryMode} to ${testEmail || "Ethereal test inbox"}. Real founder was not emailed.`,
          previewUrl: result.previewUrl
        });
      }
    } finally {
      setSending(false);
    }
  }

  async function handleRegenerate(angle: EmailAngle) {
    if (!activeDraft) return;
    setRegenerating(true);
    try {
      await onRegenerateDraft(activeDraft.founderId, angle);
    } finally {
      setRegenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-5 sm:px-6 sm:py-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Messages</h1>
          <p className="text-xs text-slate-500">
            Review & edit personalised emails alongside each founder&apos;s background. Safe test-send only.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-1 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:flex-initial">
            <span className="shrink-0 text-slate-400">Test to:</span>
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-w-[120px] text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none sm:w-40"
            />
          </div>

          <select
            value={sendMode}
            onChange={(e) =>
              setSendMode(
                e.target.value as "auto" | "ethereal" | "custom_smtp" | "simulated"
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            aria-label="Send mode"
          >
            <option value="auto">Auto (Gmail / Ethereal)</option>
            <option value="ethereal">Ethereal Preview</option>
            <option value="custom_smtp">Gmail SMTP (.env.local)</option>
            <option value="simulated">Simulated Outbox</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setSubTab("drafts")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                subTab === "drafts"
                  ? "bg-[#0B1B42] text-white"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Drafts ({draftQueue.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab("outbox")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                subTab === "outbox"
                  ? "bg-[#0B1B42] text-white"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Inbox className="h-3.5 w-3.5" />
              Outbox ({outboxList.length})
            </button>
          </div>
        </div>
      </div>

      {sendFeedback && (
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs ${
            sendFeedback.isError
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          <span>{sendFeedback.message}</span>
          <div className="flex items-center gap-3">
            {sendFeedback.previewUrl && (
              <a
                href={sendFeedback.previewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-700 underline"
              >
                View Ethereal Preview
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {!sendFeedback.isError && (
              <button
                type="button"
                onClick={onGoToOutreach}
                className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
              >
                Track in Outreach
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {subTab === "drafts" ? (
        !activeDraft ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <Mail className="mx-auto h-8 w-8 text-blue-200" />
            <h2 className="mt-3 text-sm font-semibold text-slate-900">
              {outboxList.length > 0 ? "All drafts sent!" : "No drafts yet"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {outboxList.length > 0
                ? "Head to Outreach to track replies and book follow-ups, or select more founders in People."
                : "Select founders in People and click “Generate emails”."}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onGoToPeople}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to People
              </button>
              {outboxList.length > 0 && (
                <button
                  type="button"
                  onClick={onGoToOutreach}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F245C] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Track Outreach
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.45fr_0.95fr]">
            {/* Left Pane: Email Editor */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
              <div className="flex items-center justify-between bg-[#0B1B42] px-5 py-3 text-sky-100">
                <span className="text-xs">
                  Draft for{" "}
                  <span className="font-mono font-medium text-white">
                    {activeDraft.intendedFounderEmail}
                  </span>
                </span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {safeIndex + 1} of {draftQueue.length}
                </span>
              </div>

              <div className="border-b border-slate-100 px-5 py-3">
                <label className="block text-[11px] font-medium text-slate-400">
                  Subject
                </label>
                <input
                  type="text"
                  value={activeDraft.subject}
                  onChange={(e) =>
                    void onUpdateDraft(activeDraft.id, { subject: e.target.value })
                  }
                  className="mt-0.5 w-full text-sm font-semibold text-slate-900 focus:outline-none"
                />
              </div>

              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-2">
                <select
                  value={activeDraft.angle}
                  onChange={(e) =>
                    void handleRegenerate(e.target.value as EmailAngle)
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:outline-none"
                >
                  <option value="builder_hook">Builder Hook</option>
                  <option value="shared_background">Shared Background</option>
                  <option value="direct_pitch">Direct Pitch</option>
                </select>

                <button
                  type="button"
                  disabled={regenerating}
                  onClick={() => void handleRegenerate(activeDraft.angle)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${regenerating ? "animate-spin" : ""}`}
                  />
                  Regenerate
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void onUpdateDraft(activeDraft.id, {
                      attachResume: !activeDraft.attachResume
                    })
                  }
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    activeDraft.attachResume
                      ? "bg-blue-700 text-white"
                      : "border border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  <Paperclip className="h-3 w-3" />
                  Resume
                </button>
              </div>

              <div className="flex-1 p-5">
                <textarea
                  rows={11}
                  value={activeDraft.body}
                  onChange={(e) =>
                    void onUpdateDraft(activeDraft.id, { body: e.target.value })
                  }
                  className="w-full resize-none text-sm leading-relaxed text-slate-800 focus:outline-none"
                />

                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                  {activeDraft.groundedFacts.map((fact) => (
                    <span
                      key={fact}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-200/70 bg-emerald-50/50 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      {fact}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-3">
                <button
                  type="button"
                  onClick={() => void onDeleteDraft(activeDraft.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete draft"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSave()}
                    disabled={saving}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : "Save"}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleSend()}
                    disabled={sending}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0F245C] to-[#1D4ED8] px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {sending ? "Sending..." : "Send Test"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectFounder(null);
                      setActiveIndex((prev) =>
                        draftQueue.length > 0 ? (prev + 1) % draftQueue.length : 0
                      );
                    }}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-50"
                    aria-label="Next draft"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Pane: Synchronized Profile View */}
            {activeRanked && (
              <div className="h-fit overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
                <div className="bg-gradient-to-r from-[#091536] via-[#0F245C] to-[#1E40AF] p-5 text-white">
                  <div className="flex items-start gap-3">
                    <Avatar name={activeRanked.founder.name} size="lg" />
                    <div>
                      <h2 className="text-sm font-semibold text-white">
                        {activeRanked.founder.name}
                      </h2>
                      <p className="text-xs text-sky-100">
                        {activeRanked.founder.role} at{" "}
                        <span className="font-semibold text-white">
                          {activeRanked.startup.name}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-sky-200/90">
                        {activeRanked.startup.hqCity} · {activeRanked.startup.stage}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap gap-1.5">
                    {activeRanked.connectionTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5">
                    <h3 className="text-xs font-semibold text-slate-900">
                      Experience
                    </h3>
                    <div className="mt-3 space-y-3.5 border-l-2 border-blue-100 pl-3.5">
                      {activeRanked.founder.experience.map((exp, idx) => (
                        <div
                          key={`${exp.company}-${idx}`}
                          className="flex items-start gap-2.5"
                        >
                          <CompanyLogoSvg name={exp.company} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900">
                              {exp.role}
                            </p>
                            <p className="text-xs text-slate-600">{exp.company}</p>
                            <p className="text-[11px] text-slate-400">
                              {exp.period}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
                    <div className="flex items-center gap-2 rounded-lg bg-indigo-50/60 px-2.5 py-2 text-indigo-900">
                      <GraduationCap className="h-4 w-4 shrink-0 text-indigo-600" />
                      <span className="font-medium">
                        {activeRanked.founder.university}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-emerald-50/60 px-2.5 py-2 text-emerald-800">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span className="font-medium">
                        {activeRanked.founder.mxProvider}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      ) : (
        /* Outbox */
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
          {outboxList.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No test emails sent yet. Open a draft and click &ldquo;Send Test&rdquo;.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#0B1B42] text-[11px] font-semibold text-sky-100">
                    <th className="px-4 py-3">Founder</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Test Recipient</th>
                    <th className="px-4 py-3">Preview</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {outboxList.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <CompanyLogoSvg name={item.companyName} size="sm" />
                          <div>
                            <p className="font-semibold text-slate-900">
                              {item.founderName}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {item.companyName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{item.subject}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        {item.testSendRecipient || "-"}
                      </td>
                      <td className="px-4 py-3">
                        {item.previewUrl ? (
                          <a
                            href={item.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-blue-700 underline"
                          >
                            Ethereal
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-slate-400">{item.deliveryMode}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {item.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
