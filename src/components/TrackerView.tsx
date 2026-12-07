"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  List,
  Mail,
  Paperclip,
  RotateCcw,
  Video,
  X
} from "lucide-react";
import type { EmailDraft, OutreachStatus } from "@/lib/types";
import { CompanyLogoSvg } from "./BrandSvg";

interface TrackerViewProps {
  drafts: EmailDraft[];
  onUpdateDraft: (draftId: string, updates: Partial<EmailDraft>) => Promise<void>;
  onOpenDraft: (founderId: string) => void;
  onCompleteAndReset: () => Promise<void>;
}

interface CalendarEvent {
  eventId: string;
  kind: "sent" | "meeting" | "scheduled";
  timeLabel: string;
  draft: EmailDraft;
}

const STATUS_META: Record<OutreachStatus, { label: string; badge: string }> = {
  draft: { label: "Draft", badge: "bg-slate-100 text-slate-700" },
  scheduled: { label: "Scheduled", badge: "bg-indigo-50 text-indigo-700" },
  sent: { label: "Test Sent", badge: "bg-blue-50 text-blue-700" },
  replied: { label: "Replied", badge: "bg-emerald-50 text-emerald-700" },
  meeting_booked: { label: "Meeting Booked", badge: "bg-violet-50 text-violet-700" },
  follow_up: { label: "Follow-up Due", badge: "bg-amber-50 text-amber-800" },
  no_show: { label: "No-show", badge: "bg-red-50 text-red-700" }
};

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

export function TrackerView({
  drafts,
  onUpdateDraft,
  onOpenDraft,
  onCompleteAndReset
}: TrackerViewProps) {
  const [view, setView] = useState<"list" | "calendar">("list");
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [inspectedDraft, setInspectedDraft] = useState<EmailDraft | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const summary = useMemo(() => {
    const contacted = drafts.filter(
      (d) => d.status !== "draft" && d.status !== "scheduled"
    ).length;
    const replied = drafts.filter((d) => d.status === "replied").length;
    const meetings = drafts.filter((d) => d.status === "meeting_booked").length;
    return { total: drafts.length, contacted, replied, meetings };
  }, [drafts]);

  const calendarDays = useMemo(() => {
    const today = new Date();
    const target = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
    const year = target.getFullYear();
    const month = target.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{
      day: number | null;
      isToday: boolean;
      events: CalendarEvent[];
    }> = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push({ day: null, isToday: false, events: [] });
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      const events: CalendarEvent[] = [];

      for (const item of drafts) {
        if (item.sentAt) {
          const dt = new Date(item.sentAt);
          if (
            dt.getFullYear() === year &&
            dt.getMonth() === month &&
            dt.getDate() === d
          ) {
            events.push({
              eventId: `${item.id}-sent`,
              kind: "sent",
              timeLabel: formatShortTime(item.sentAt),
              draft: item
            });
          }
        }
        if (item.meetingAt) {
          const dt = new Date(item.meetingAt);
          if (
            dt.getFullYear() === year &&
            dt.getMonth() === month &&
            dt.getDate() === d
          ) {
            events.push({
              eventId: `${item.id}-meeting`,
              kind: "meeting",
              timeLabel: formatShortTime(item.meetingAt),
              draft: item
            });
          }
        }
        if (item.scheduledFor && !item.sentAt) {
          const dt = new Date(item.scheduledFor);
          if (
            dt.getFullYear() === year &&
            dt.getMonth() === month &&
            dt.getDate() === d
          ) {
            events.push({
              eventId: `${item.id}-scheduled`,
              kind: "scheduled",
              timeLabel: formatShortTime(item.scheduledFor),
              draft: item
            });
          }
        }
      }

      const isToday =
        today.getFullYear() === year &&
        today.getMonth() === month &&
        today.getDate() === d;

      cells.push({ day: d, isToday, events });
    }

    return {
      monthLabel: target.toLocaleString("en-IN", {
        month: "long",
        year: "numeric"
      }),
      cells
    };
  }, [drafts, monthOffset]);

  const activeSelectedDraft = selectedEvent
    ? drafts.find((d) => d.id === selectedEvent.draft.id) ?? selectedEvent.draft
    : null;

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-5 sm:px-6 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Outreach</h1>
          <p className="text-xs text-slate-500">
            See who was contacted, view sent emails & meetings on the calendar, and track what happened next.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Outreach & Reset
          </button>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                view === "list"
                  ? "bg-[#0B1B42] text-white"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                view === "calendar"
                  ? "bg-[#0B1B42] text-white"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Calendar
            </button>
          </div>
        </div>
      </div>

      {/* Rich Color-Coded Summary Cards */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-gradient-to-br from-[#091536] to-[#132C69] p-4 text-white shadow-sm">
          <p className="text-[11px] font-medium text-sky-200">Total in Outreach</p>
          <p className="mt-1 text-2xl font-bold">{summary.total}</p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">
            Contacted (Test)
          </p>
          <p className="mt-1 text-2xl font-bold text-blue-700">
            {summary.contacted}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">Replied</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {summary.replied}
          </p>
        </div>
        <div className="rounded-xl border border-violet-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500">
            Meetings Booked
          </p>
          <p className="mt-1 text-2xl font-bold text-violet-700">
            {summary.meetings}
          </p>
        </div>
      </div>

      {view === "list" ? (
        <>
          {/* Mobile Cards (< md) */}
          <div className="mt-4 space-y-3 md:hidden">
            {drafts.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                No outreach yet. Generate emails from People to track them here.
              </div>
            ) : (
              drafts.map((item) => (
                <div
                  key={item.id}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <CompanyLogoSvg name={item.companyName} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {item.founderName}
                        </p>
                        <p className="text-xs text-slate-500">{item.companyName}</p>
                      </div>
                    </div>
                    <select
                      value={item.status}
                      onChange={(e) =>
                        void onUpdateDraft(item.id, {
                          status: e.target.value as OutreachStatus
                        })
                      }
                      className={`rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold ${
                        STATUS_META[item.status].badge
                      }`}
                    >
                      {Object.entries(STATUS_META).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-medium text-slate-700">
                        Subj: {item.subject}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={item.notes || ""}
                    onChange={(e) =>
                      void onUpdateDraft(item.id, { notes: e.target.value })
                    }
                    placeholder="What happened next? (notes)"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="date"
                      value={item.meetingAt ? item.meetingAt.slice(0, 10) : ""}
                      onChange={(e) =>
                        void onUpdateDraft(item.id, {
                          meetingAt: e.target.value
                            ? new Date(e.target.value).toISOString()
                            : undefined,
                          status: e.target.value ? "meeting_booked" : item.status
                        })
                      }
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectedDraft(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                      >
                        <Eye className="h-3 w-3" />
                        View Email
                      </button>
                      {item.previewUrl && (
                        <a
                          href={item.previewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                        >
                          Preview
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="mt-4 hidden md:block overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#0B1B42] text-[11px] font-semibold text-sky-100">
                  <th className="px-4 py-3">Founder & Company</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">What Happened Next</th>
                  <th className="px-4 py-3">Meeting Date</th>
                  <th className="px-4 py-3 text-right">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {drafts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      No outreach yet. Generate emails from People to track them here.
                    </td>
                  </tr>
                ) : (
                  drafts.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <CompanyLogoSvg name={item.companyName} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900">
                              {item.founderName}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {item.companyName}
                            </p>
                            <p className="mt-0.5 max-w-[260px] truncate text-[11px] text-slate-600">
                              Subj: {item.subject}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            void onUpdateDraft(item.id, {
                              status: e.target.value as OutreachStatus
                            })
                          }
                          className={`rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold ${
                            STATUS_META[item.status].badge
                          }`}
                        >
                          {Object.entries(STATUS_META).map(([key, meta]) => (
                            <option key={key} value={key}>
                              {meta.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={item.notes || ""}
                          onChange={(e) =>
                            void onUpdateDraft(item.id, { notes: e.target.value })
                          }
                          placeholder="e.g. Replied — intro call scheduled, or follow up Friday"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="date"
                          value={item.meetingAt ? item.meetingAt.slice(0, 10) : ""}
                          onChange={(e) =>
                            void onUpdateDraft(item.id, {
                              meetingAt: e.target.value
                                ? new Date(e.target.value).toISOString()
                                : undefined,
                              status: e.target.value ? "meeting_booked" : item.status
                            })
                          }
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700"
                        />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectedDraft(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                          >
                            <Eye className="h-3 w-3" />
                            View Email
                          </button>
                          {item.previewUrl ? (
                            <a
                              href={item.previewUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                            >
                              Preview
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenDraft(item.founderId)}
                              className="text-xs font-semibold text-slate-600 hover:text-blue-700 hover:underline"
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  {calendarDays.monthLabel}
                </h2>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setMonthOffset((m) => m - 1)}
                    className="rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-50"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMonthOffset(0)}
                    className="rounded-lg border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => setMonthOffset((m) => m + 1)}
                    className="rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-50"
                    aria-label="Next month"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  Test Email Sent
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-violet-600" />
                  Meeting Booked
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  Scheduled
                </span>
              </div>
            </div>

            <div className="grid min-w-[680px] grid-cols-7 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 text-xs">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((wd) => (
                <div
                  key={wd}
                  className="bg-[#0B1B42] px-2 py-2 text-center text-[11px] font-semibold text-sky-100"
                >
                  {wd}
                </div>
              ))}
              {calendarDays.cells.map((cell, idx) => (
                <div
                  key={idx}
                  className={`min-h-[96px] p-2 align-top ${
                    cell.isToday ? "bg-blue-50/40" : "bg-white"
                  }`}
                >
                  {cell.day !== null && (
                    <>
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                          cell.isToday
                            ? "bg-[#0B1B42] text-white"
                            : "text-slate-400"
                        }`}
                      >
                        {cell.day}
                      </span>
                      <div className="mt-1 space-y-1">
                        {cell.events.map((ev) => {
                          const pillClass =
                            ev.kind === "sent"
                              ? "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100"
                              : ev.kind === "meeting"
                              ? "border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100"
                              : "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100";
                          return (
                            <button
                              key={ev.eventId}
                              type="button"
                              onClick={() => setSelectedEvent(ev)}
                              className={`flex w-full items-center gap-1 truncate rounded-md border px-1.5 py-0.5 text-left text-[11px] font-semibold transition ${pillClass}`}
                              title={`${ev.kind === "sent" ? "Email Sent" : ev.kind === "meeting" ? "Meeting" : "Scheduled"}: ${ev.draft.founderName} (${ev.draft.companyName})`}
                            >
                              {ev.kind === "meeting" ? (
                                <Video className="h-3 w-3 shrink-0" />
                              ) : (
                                <Mail className="h-3 w-3 shrink-0" />
                              )}
                              <span className="truncate">
                                {ev.timeLabel ? `${ev.timeLabel} · ` : ""}
                                {ev.draft.founderName}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Selected Calendar Event Detail Card */}
          {selectedEvent && activeSelectedDraft && (
            <div className="rounded-2xl border border-blue-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CompanyLogoSvg name={activeSelectedDraft.companyName} size="md" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {activeSelectedDraft.founderName} ·{" "}
                        {activeSelectedDraft.companyName}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          selectedEvent.kind === "meeting"
                            ? "bg-violet-100 text-violet-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {selectedEvent.kind === "meeting"
                          ? "Meeting Booked"
                          : selectedEvent.kind === "sent"
                          ? "Test Email Sent"
                          : "Scheduled"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Subject: {activeSelectedDraft.subject}
                    </p>
                    {activeSelectedDraft.testSendRecipient && (
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Delivered to {activeSelectedDraft.testSendRecipient} (
                        {activeSelectedDraft.deliveryMode})
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {activeSelectedDraft.previewUrl && (
                    <a
                      href={activeSelectedDraft.previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      View Email Preview
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenDraft(activeSelectedDraft.founderId)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Open in Messages
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                    aria-label="Close event details"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Exact Email Content
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-900">
                  {activeSelectedDraft.subject}
                </p>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                  {activeSelectedDraft.body}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Exact Sent / Draft Email Inspector Modal */}
      {inspectedDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-[#091536] via-[#0F245C] to-[#1E40AF] px-5 py-4 text-white">
              <div className="flex items-center gap-3 min-w-0">
                <CompanyLogoSvg name={inspectedDraft.companyName} size="md" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-white">
                      {inspectedDraft.founderName} · {inspectedDraft.companyName}
                    </h3>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-sky-100">
                      {STATUS_META[inspectedDraft.status].label}
                    </span>
                  </div>
                  <p className="truncate text-xs text-sky-200/90">
                    Intended Founder: {inspectedDraft.intendedFounderEmail}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedDraft(null)}
                className="rounded-lg p-1 text-sky-200 hover:bg-white/10 hover:text-white"
                aria-label="Close email viewer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[11px] font-medium text-slate-400">
                    Delivery Target
                  </span>
                  <p className="font-semibold text-slate-800">
                    {inspectedDraft.testSendRecipient
                      ? `${inspectedDraft.testSendRecipient} (${inspectedDraft.deliveryMode || "smtp"})`
                      : "Not sent yet (draft saved in DB)"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-slate-400">
                    Timestamp & Attachment
                  </span>
                  <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                    {inspectedDraft.sentAt
                      ? new Date(inspectedDraft.sentAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short"
                        })
                      : inspectedDraft.scheduledFor
                      ? `Scheduled: ${new Date(inspectedDraft.scheduledFor).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short"
                        })}`
                      : "Draft"}
                    {inspectedDraft.attachResume && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                        <Paperclip className="h-2.5 w-2.5" />
                        CV
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Subject
                </p>
                <p className="mt-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900">
                  {inspectedDraft.subject}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Message Body
                </p>
                <pre className="mt-1 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/50 p-4 font-sans text-xs leading-relaxed text-slate-800">
                  {inspectedDraft.body}
                </pre>
              </div>

              {inspectedDraft.groundedFacts.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Grounded Facts Used
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {inspectedDraft.groundedFacts.map((fact) => (
                      <span
                        key={fact}
                        className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-800"
                      >
                        {fact}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
              {inspectedDraft.previewUrl && (
                <a
                  href={inspectedDraft.previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Open Ethereal Preview
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  const founderId = inspectedDraft.founderId;
                  setInspectedDraft(null);
                  onOpenDraft(founderId);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Edit in Messages
              </button>
              <button
                type="button"
                onClick={() => setInspectedDraft(null)}
                className="rounded-xl bg-[#0B1B42] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Clear Outreach & Reset Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start gap-3 border-b border-slate-100 bg-red-50/70 px-5 py-4">
              <div className="rounded-xl bg-red-100 p-2 text-red-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-slate-900">
                  Clear Outreach & Reset Workspace?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  This permanently deletes all drafts, sent emails, meeting dates, calendar events, and your current CV profile for this session. This cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-3.5">
              <button
                type="button"
                disabled={resetting}
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={async () => {
                  setResetting(true);
                  try {
                    await onCompleteAndReset();
                    setConfirmResetOpen(false);
                  } finally {
                    setResetting(false);
                  }
                }}
                className="rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {resetting ? "Clearing..." : "Yes, Clear Everything"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
