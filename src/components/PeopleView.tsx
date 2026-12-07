"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  X
} from "lucide-react";
import type { DomainVerificationResult } from "@/lib/email-verifier";
import type { EmailAngle, RankedFounder } from "@/lib/types";
import { Avatar } from "./Avatar";
import { CompanyLogoSvg } from "./BrandSvg";

interface PeopleViewProps {
  rankedFounders: RankedFounder[];
  selectedIds: string[];
  draftCount: number;
  isGenerating: boolean;
  activeProfile: RankedFounder | null;
  onSelectProfile: (item: RankedFounder | null) => void;
  onToggleSelect: (founderId: string) => void;
  onSelectAll: (founderIds: string[]) => void;
  onClearSelection: () => void;
  onGenerateEmails: (founderIds: string[], angle: EmailAngle) => void;
  onOpenDrafts: () => void;
  onGoToBackground?: () => void;
}

function scoreBadgeClass(score: number): string {
  if (score >= 80) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (score >= 60) {
    return "border-blue-200 bg-blue-50 text-blue-700";
  }
  return "border-slate-200 bg-slate-50 text-slate-600";
}

function ProfileCardContent({
  item,
  liveMx,
  verifyingMx,
  onClose,
  onRunLiveMx,
  onGenerateEmail
}: {
  item: RankedFounder;
  liveMx: DomainVerificationResult | null;
  verifyingMx: boolean;
  onClose: () => void;
  onRunLiveMx: (item: RankedFounder) => void;
  onGenerateEmail: (founderId: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
      {/* Deep Navy Profile Header */}
      <div className="bg-gradient-to-r from-[#091536] via-[#0F245C] to-[#1E40AF] p-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar name={item.founder.name} size="lg" />
            <div>
              <h2 className="text-base font-semibold text-white">
                {item.founder.name}
              </h2>
              <p className="text-xs text-sky-100">
                {item.founder.role} at{" "}
                <span className="font-semibold text-white">
                  {item.startup.name}
                </span>
              </p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-sky-200/90">
                <MapPin className="h-3 w-3" />
                {item.startup.hqCity} · {item.startup.stage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-sky-200 hover:bg-white/10 hover:text-white"
            aria-label="Close profile view"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="p-5">
        {/* Why Relevant */}
        <div className="rounded-xl border border-blue-200/70 bg-blue-50/60 p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-900">
            <span>Why relevant to you</span>
            <span className="rounded-full bg-blue-700 px-2 py-0.5 text-[11px] font-semibold text-white">
              {item.score > 0 ? `#${item.rank} · ${item.score}%` : "Upload CV to score"}
            </span>
          </div>
          <ul className="space-y-1.5">
            {item.relevanceReasons.map((reason) => (
              <li
                key={reason}
                className="flex items-start gap-2 text-xs text-slate-700"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Experience & Background */}
        <div className="mt-5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
            <Briefcase className="h-3.5 w-3.5 text-blue-700" />
            Experience & Background
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            {item.founder.bio}
          </p>

          <div className="mt-3.5 space-y-3 border-l-2 border-blue-100 pl-3.5">
            {item.founder.experience.map((exp, idx) => (
              <div key={`${exp.company}-${idx}`} className="flex items-start gap-2.5">
                <CompanyLogoSvg name={exp.company} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">
                    {exp.role} · {exp.company}
                  </p>
                  <p className="text-[11px] text-slate-400">{exp.period}</p>
                  {exp.focus && (
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {exp.focus}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/50 px-3 py-2 text-xs text-indigo-900">
            <GraduationCap className="h-4 w-4 shrink-0 text-indigo-600" />
            <span className="font-medium">{item.founder.university}</span>
          </div>
        </div>

        {/* Startup & DNS Verification */}
        <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-start gap-2.5">
            <CompanyLogoSvg name={item.startup.name} size="sm" />
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {item.startup.name} ({item.startup.domain})
              </p>
              <p className="mt-0.5 text-slate-600">{item.startup.summary}</p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-emerald-900">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                {liveMx ? liveMx.mxProvider : item.founder.mxProvider}
              </span>
              <button
                type="button"
                onClick={() => onRunLiveMx(item)}
                disabled={verifyingMx}
                className="text-[11px] font-semibold text-blue-700 hover:underline disabled:opacity-50"
              >
                {verifyingMx ? "Checking..." : "Re-verify MX"}
              </button>
            </div>
            <p className="mt-1 font-mono text-[11px] text-emerald-800">
              Best guess: {item.founder.bestGuessEmail}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onGenerateEmail(item.founder.id)}
          className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F245C] to-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-95"
        >
          Review & Personalise Email
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

const PAGE_SIZE = 10;

export function PeopleView({
  rankedFounders,
  selectedIds,
  draftCount,
  isGenerating,
  activeProfile,
  onSelectProfile,
  onToggleSelect,
  onSelectAll,
  onClearSelection,
  onGenerateEmails,
  onOpenDrafts,
  onGoToBackground
}: PeopleViewProps) {
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [liveMx, setLiveMx] = useState<DomainVerificationResult | null>(null);
  const [verifyingMx, setVerifyingMx] = useState(false);

  const hasMatchScores = useMemo(
    () => rankedFounders.some((r) => r.score > 0),
    [rankedFounders]
  );

  const cities = useMemo(() => {
    const set = new Set(rankedFounders.map((r) => r.startup.hqCity));
    return ["All", ...Array.from(set)];
  }, [rankedFounders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rankedFounders.filter((r) => {
      if (cityFilter !== "All" && r.startup.hqCity !== cityFilter) return false;
      if (!q) return true;
      return (
        r.founder.name.toLowerCase().includes(q) ||
        r.startup.name.toLowerCase().includes(q) ||
        r.founder.role.toLowerCase().includes(q) ||
        r.relevanceReasons.join(" ").toLowerCase().includes(q) ||
        r.startup.sector.toLowerCase().includes(q)
      );
    });
  }, [rankedFounders, search, cityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const paginated = useMemo(
    () => filtered.slice(startIdx, startIdx + PAGE_SIZE),
    [filtered, startIdx]
  );

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allPageSelected =
    paginated.length > 0 && paginated.every((r) => selectedSet.has(r.founder.id));

  async function handleRunLiveMx(item: RankedFounder) {
    setVerifyingMx(true);
    try {
      const res = await fetch("/api/email/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          founderName: item.founder.name,
          domain: item.startup.domain,
          stage: item.startup.stage
        })
      });
      if (res.ok) {
        setLiveMx((await res.json()) as DomainVerificationResult);
      }
    } finally {
      setVerifyingMx(false);
    }
  }

  if (isGenerating) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-blue-200 bg-white p-7 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Your emails are generating
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Matching shared facts & startup context...
              </p>
            </div>
            <Sparkles className="h-4 w-4 animate-pulse text-blue-700" />
          </div>
          <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-4/5 animate-pulse rounded-full bg-gradient-to-r from-[#0F245C] to-[#2563EB]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-[1380px] px-4 py-5 pb-24 sm:px-6 sm:py-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">People</h1>
          <p className="text-xs text-slate-500">
            {filtered.length} founders at Indian startups ranked by relevance
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDrafts}
          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-800 shadow-2xs hover:bg-blue-50"
        >
          <Mail className="h-3.5 w-3.5 text-blue-700" />
          Review drafts ({draftCount})
        </button>
      </div>

      {/* Missing CV / Empty Profile Notice */}
      {!hasMatchScores && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <span>
            No CV or profile facts added yet — scores stay blank until you upload a resume or add skills/interests.
          </span>
          {onGoToBackground && (
            <button
              type="button"
              onClick={onGoToBackground}
              className="rounded-lg bg-amber-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-950"
            >
              Upload CV in Background
            </button>
          )}
        </div>
      )}

      {/* Search & Filter */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search founders, startups, sectors, or reasons..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <select
          value={cityFilter}
          onChange={(e) => {
            setCityFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          {cities.map((c) => (
            <option key={c} value={c}>
              {c === "All" ? "All cities" : c}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile & Tablet Card List (< md) */}
      <div className="mt-4 space-y-3 md:hidden">
        {paginated.map((item) => {
          const checked = selectedSet.has(item.founder.id);
          return (
            <div
              key={item.founder.id}
              onClick={() => {
                setLiveMx(null);
                onSelectProfile(item);
              }}
              className={`rounded-2xl border bg-white p-4 shadow-2xs transition ${
                checked ? "border-blue-500 ring-1 ring-blue-100" : "border-slate-200/90"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => onToggleSelect(item.founder.id)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700"
                    aria-label={`Select ${item.founder.name}`}
                  />
                  <Avatar name={item.founder.name} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-blue-800">
                      #{item.rank} {item.founder.name}
                    </p>
                    <p className="truncate text-xs text-slate-600">
                      {item.founder.role} · {item.startup.name}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${scoreBadgeClass(
                    item.score
                  )}`}
                >
                  {item.score > 0 ? `${item.score}%` : "—"}
                </span>
              </div>
              <p className="mt-2.5 text-xs text-slate-600 line-clamp-2">
                {item.relevanceReasons[0]}
              </p>
            </div>
          );
        })}
      </div>

      {/* Tablet / Desktop Synchronized Split Layout (>= md) */}
      <div
        className={`mt-4 hidden md:grid gap-5 ${
          activeProfile ? "lg:grid-cols-[1.35fr_0.95fr]" : "grid-cols-1"
        }`}
      >
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#0B1B42] text-[11px] font-semibold text-sky-100">
                  <th className="w-9 px-3 py-3">
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={() =>
                        allPageSelected
                          ? onClearSelection()
                          : onSelectAll(paginated.map((r) => r.founder.id))
                      }
                      className="h-3.5 w-3.5 rounded border-slate-400 text-blue-600"
                      aria-label="Select all founders on page"
                    />
                  </th>
                  <th className="w-10 px-2 py-3">#</th>
                  <th className="px-3 py-3">Person</th>
                  <th className="px-3 py-3">Role & Company</th>
                  {!activeProfile && <th className="px-3 py-3">Why Relevant</th>}
                  <th className="px-3 py-3 text-right">Match</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map((item) => {
                  const checked = selectedSet.has(item.founder.id);
                  const isFocused = activeProfile?.founder.id === item.founder.id;
                  return (
                    <tr
                      key={item.founder.id}
                      onClick={() => {
                        setLiveMx(null);
                        onSelectProfile(item);
                      }}
                      className={`cursor-pointer transition ${
                        isFocused
                          ? "bg-blue-50/90"
                          : checked
                          ? "bg-blue-50/40 hover:bg-blue-50/60"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <td
                        className="px-3 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleSelect(item.founder.id)}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700"
                          aria-label={`Select ${item.founder.name}`}
                        />
                      </td>
                      <td className="px-2 py-3 font-semibold text-slate-400">
                        {item.rank}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={item.founder.name} size="sm" />
                          <div>
                            <p className="font-semibold text-blue-800 whitespace-nowrap">
                              {item.founder.name}
                            </p>
                            {activeProfile && (
                              <p className="text-[11px] text-slate-400 line-clamp-1">
                                {item.primaryConnection}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <CompanyLogoSvg name={item.startup.name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 whitespace-nowrap">
                              {item.startup.name}
                            </p>
                            <p className="text-[11px] text-slate-500 whitespace-nowrap">
                              {item.founder.role} · {item.startup.hqCity}
                            </p>
                          </div>
                        </div>
                      </td>
                      {!activeProfile && (
                        <td className="px-3 py-3 text-slate-600 max-w-md">
                          <span className="line-clamp-1">
                            {item.relevanceReasons[0]}
                          </span>
                        </td>
                      )}
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${scoreBadgeClass(
                            item.score
                          )}`}
                        >
                          {item.score > 0 ? `${item.score}%` : "—"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Desktop Inline Profile View */}
        {activeProfile && (
          <div className="hidden lg:block sticky top-6 h-fit">
            <ProfileCardContent
              item={activeProfile}
              liveMx={liveMx}
              verifyingMx={verifyingMx}
              onClose={() => onSelectProfile(null)}
              onRunLiveMx={(item) => void handleRunLiveMx(item)}
              onGenerateEmail={(id) => onGenerateEmails([id], "builder_hook")}
            />
          </div>
        )}
      </div>

      {/* Pagination Bar (10 per page) */}
      {filtered.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-xs shadow-2xs">
          <span className="text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-900">
              {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, filtered.length)}
            </span>{" "}
            of <span className="font-semibold text-slate-900">{filtered.length}</span>{" "}
            founders
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>

            <div className="hidden sm:flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setPage(pageNum)}
                  className={`h-7 min-w-7 rounded-lg px-2 text-xs font-semibold transition ${
                    pageNum === currentPage
                      ? "bg-[#0B1B42] text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {pageNum}
                </button>
              ))}
            </div>

            <span className="px-2 text-[11px] font-medium text-slate-600 sm:hidden">
              Page {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile & Tablet Slide-over Profile View (< lg) */}
      {activeProfile && (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-950/50 backdrop-blur-xs lg:hidden">
          <div className="h-full w-full max-w-md overflow-y-auto bg-slate-100 p-3 sm:p-4">
            <ProfileCardContent
              item={activeProfile}
              liveMx={liveMx}
              verifyingMx={verifyingMx}
              onClose={() => onSelectProfile(null)}
              onRunLiveMx={(item) => void handleRunLiveMx(item)}
              onGenerateEmail={(id) => onGenerateEmails([id], "builder_hook")}
            />
          </div>
        </div>
      )}

      {/* Floating Selection Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-16 right-4 z-30 flex items-center gap-2.5 rounded-xl border border-blue-900/20 bg-[#0B1B42] px-4 py-2.5 text-white shadow-xl lg:bottom-5 lg:right-6">
          <span className="text-xs font-semibold text-sky-100">
            {selectedIds.length} selected
          </span>
          <button
            type="button"
            onClick={onClearSelection}
            className="rounded-lg px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => onGenerateEmails(selectedIds, "builder_hook")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Generate emails
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
