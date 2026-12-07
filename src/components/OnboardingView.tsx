"use client";

import { useRef, useState } from "react";
import { ArrowRight, CheckCircle2, FileText, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import type { RankedFounder, UserProfile } from "@/lib/types";
import { ResumeUploadSvg } from "./BrandSvg";

interface OnboardingViewProps {
  profile: UserProfile;
  onProfileUpdated: (next: UserProfile, nextRanked?: RankedFounder[]) => void;
  onResetSession: (useSample?: boolean) => Promise<void>;
  onContinueToPeople: () => void;
}

const CARD_THEMES = {
  indigo: {
    box: "border-indigo-200/80 bg-indigo-50/40",
    pill: "border-indigo-200 bg-white text-indigo-800",
    badge: "bg-indigo-100 text-indigo-700"
  },
  blue: {
    box: "border-blue-200/80 bg-blue-50/40",
    pill: "border-blue-200 bg-white text-blue-800",
    badge: "bg-blue-100 text-blue-700"
  },
  cyan: {
    box: "border-cyan-200/80 bg-cyan-50/40",
    pill: "border-cyan-200 bg-white text-cyan-900",
    badge: "bg-cyan-100 text-cyan-800"
  },
  violet: {
    box: "border-violet-200/80 bg-violet-50/40",
    pill: "border-violet-200 bg-white text-violet-800",
    badge: "bg-violet-100 text-violet-700"
  }
} as const;

function FactCard({
  label,
  theme,
  items,
  placeholder,
  onChange
}: {
  label: string;
  theme: keyof typeof CARD_THEMES;
  items: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const palette = CARD_THEMES[theme];

  function addItem() {
    const clean = draft.trim();
    if (!clean) return;
    if (!items.includes(clean)) {
      onChange([...items, clean]);
    }
    setDraft("");
  }

  return (
    <div className={`rounded-xl border p-3.5 ${palette.box}`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-800">{label}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${palette.badge}`}
        >
          {items.length}
        </span>
      </div>
      <div className="mb-2.5 flex min-h-[26px] flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium shadow-2xs ${palette.pill}`}
          >
            {item}
            <button
              type="button"
              onClick={() => onChange(items.filter((i) => i !== item))}
              className="opacity-60 hover:opacity-100"
              aria-label={`Remove ${item}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        {items.length === 0 && (
          <span className="text-xs text-slate-400">None extracted yet</span>
        )}
      </div>
      <div className="flex gap-1.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
        />
        <button
          type="button"
          onClick={addItem}
          className="inline-flex shrink-0 items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          aria-label={`Add to ${label}`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function OnboardingView({
  profile,
  onProfileUpdated,
  onResetSession,
  onContinueToPeople
}: OnboardingViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "done">(
    "idle"
  );
  const [showQuestions, setShowQuestions] = useState(false);
  const [rawText, setRawText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [formProfile, setFormProfile] = useState<UserProfile>(profile);

  async function handleFileUpload(file: File) {
    setError(null);
    setUploadState("uploading");
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (formProfile.testRecipientEmail) {
        formData.append(
          "overrides",
          JSON.stringify({ testRecipientEmail: formProfile.testRecipientEmail })
        );
      }

      const res = await fetch("/api/profile/parse-cv", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to parse CV");

      setFormProfile(data.profile);
      onProfileUpdated(data.profile, data.rankedFounders);
      setUploadState("done");
    } catch (err) {
      setUploadState("idle");
      setError(err instanceof Error ? err.message : "Upload failed");
    }
  }

  async function handleTextExtract() {
    if (!rawText.trim()) return;
    setError(null);
    setUploadState("uploading");
    try {
      const res = await fetch("/api/profile/parse-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText,
          filename: "Profile_Notes.txt",
          overrides: {
            name: formProfile.name,
            location: formProfile.location,
            testRecipientEmail: formProfile.testRecipientEmail
          }
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to extract facts");

      setFormProfile(data.profile);
      onProfileUpdated(data.profile, data.rankedFounders);
      setUploadState("done");
      setShowQuestions(false);
    } catch (err) {
      setUploadState("idle");
      setError(err instanceof Error ? err.message : "Extraction failed");
    }
  }

  async function handleSaveAndContinue() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: formProfile })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save profile");
      onProfileUpdated(data.profile, data.rankedFounders);
      onContinueToPeople();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-7">
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        {/* Rich Dark-Blue Hero Banner */}
        <div className="bg-gradient-to-r from-[#091536] via-[#0F245C] to-[#1D4ED8] px-5 py-6 text-white sm:px-8 sm:py-7">
          <div className="mx-auto max-w-xl text-center">
            <h1 className="text-lg font-semibold tracking-tight sm:text-2xl">
              Hey, upload your resume.
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-sky-100/90 sm:text-sm">
              Upload a CV or paste quick profile notes. ScoutMail extracts your education, past companies, skills, and interests locally — zero API keys needed.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {/* Upload Dropzone */}
          <div className="mx-auto max-w-xl">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void handleFileUpload(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-xl border-2 border-dashed px-4 py-4 transition sm:px-5 ${
                isDragging
                  ? "border-blue-600 bg-blue-50/70"
                  : "border-blue-200 bg-slate-50/70 hover:border-blue-500 hover:bg-blue-50/40"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md"
                className="hidden"
                onClick={(e) => {
                  e.currentTarget.value = "";
                }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.currentTarget.value = "";
                  if (file) void handleFileUpload(file);
                }}
              />
              <div className="flex items-center gap-3.5 text-left">
                <ResumeUploadSvg className="h-10 w-10 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {formProfile.resumeFilename || "Drag and drop anywhere or upload"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {uploadState === "uploading"
                      ? "Extracting resume facts..."
                      : uploadState === "done" || formProfile.resumeFilename
                      ? "Parsed 100% — click to replace with another CV"
                      : "Supports .pdf, .txt, .md"}
                  </p>
                </div>
                {(uploadState === "done" || formProfile.resumeFilename) && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setShowQuestions((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
              >
                <FileText className="h-3.5 w-3.5" />
                {showQuestions ? "Hide text input" : "Or paste profile & answers"}
              </button>

              {formProfile.resumeFilename || formProfile.skills.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setUploadState("idle");
                    void onResetSession(false);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear resume & start fresh
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setUploadState("done");
                    void onResetSession(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Load sample profile
                </button>
              )}
            </div>

            {showQuestions && (
              <div className="mt-4 space-y-2 text-left">
                <textarea
                  rows={4}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Example: IIT Delhi CS 2026, interned at Flipkart, built TypeScript & Next.js AI agent tools, interested in DevTools & Fintech in Bengaluru..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleTextExtract}
                    className="rounded-lg bg-[#0F245C] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Extract Facts
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}
          </div>

          {/* Extracted Facts */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Extracted Facts
                </h2>
                <p className="text-xs text-slate-500">
                  Used to rank Indian startup founders and ground personalised emails.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={formProfile.name}
                  onChange={(e) =>
                    setFormProfile({ ...formProfile, name: e.target.value })
                  }
                  placeholder="Your name"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none sm:w-40"
                />
                <input
                  type="text"
                  value={formProfile.location}
                  onChange={(e) =>
                    setFormProfile({
                      ...formProfile,
                      location: e.target.value,
                      targetLocations: Array.from(
                        new Set([e.target.value, ...formProfile.targetLocations])
                      )
                    })
                  }
                  placeholder="City"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none sm:w-28"
                />
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <FactCard
                label="Education"
                theme="indigo"
                items={formProfile.education
                  .map((e) => e.institution)
                  .filter(Boolean)}
                placeholder="e.g. BITS Pilani, IIT Bombay"
                onChange={(schools) =>
                  setFormProfile({
                    ...formProfile,
                    education: schools.map((institution, idx) => ({
                      institution,
                      degree: formProfile.education[idx]?.degree || "Undergraduate"
                    }))
                  })
                }
              />

              <FactCard
                label="Past Companies"
                theme="blue"
                items={formProfile.pastCompanies}
                placeholder="e.g. BrowserStack, Flipkart"
                onChange={(pastCompanies) =>
                  setFormProfile({ ...formProfile, pastCompanies })
                }
              />

              <FactCard
                label="Skills"
                theme="cyan"
                items={formProfile.skills}
                placeholder="e.g. TypeScript, Python, AI Agents"
                onChange={(skills) => setFormProfile({ ...formProfile, skills })}
              />

              <FactCard
                label="Interests"
                theme="violet"
                items={formProfile.interests}
                placeholder="e.g. DevTools, Fintech, Voice AI"
                onChange={(interests) =>
                  setFormProfile({ ...formProfile, interests })
                }
              />
            </div>

            {/* Footer Action Bar */}
            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                <span className="text-xs font-medium text-slate-600">
                  Your test inbox:
                </span>
                <input
                  type="email"
                  value={formProfile.testRecipientEmail}
                  onChange={(e) =>
                    setFormProfile({
                      ...formProfile,
                      testRecipientEmail: e.target.value
                    })
                  }
                  placeholder="you@example.com (for safe test sends)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveAndContinue}
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F245C] to-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60 sm:w-auto"
              >
                {saving ? "Ranking founders..." : "Save & Find People"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
