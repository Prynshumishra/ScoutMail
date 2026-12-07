"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarCheck2,
  Check,
  ChevronRight,
  Database,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  UserCheck,
  Users,
  X
} from "lucide-react";
import type {
  EmailAngle,
  EmailDraft,
  RankedFounder,
  ScheduleConfig,
  UserProfile
} from "@/lib/types";
import { ScoutMailLogo } from "./BrandSvg";
import { EmailLabView } from "./EmailLabView";
import { MessagesView } from "./MessagesView";
import { OnboardingView } from "./OnboardingView";
import { PeopleView } from "./PeopleView";
import { TrackerView } from "./TrackerView";

type TabId = "background" | "people" | "messages" | "tracker";

interface SessionSummary {
  workspaceId: string;
  userEmail?: string;
  isLoggedIn: boolean;
}

interface StateResponse {
  meta: {
    generatedAt: string;
    totalStartups: number;
    totalFounders: number;
  };
  session?: SessionSummary;
  profile: UserProfile;
  drafts: EmailDraft[];
  schedule: ScheduleConfig;
  rankedFounders: RankedFounder[];
}

interface NavItemConfig {
  id: TabId;
  label: string;
  icon: typeof Users;
  badge?: number;
}

function SidebarBody({
  navItems,
  activeTab,
  totalStartups,
  profile,
  session,
  onSelectTab,
  onOpenEmailLab,
  onOpenAuth,
  onLogout,
  onNavigate
}: {
  navItems: NavItemConfig[];
  activeTab: TabId;
  totalStartups: number;
  profile: UserProfile;
  session: SessionSummary;
  onSelectTab: (tab: TabId) => void;
  onOpenEmailLab: () => void;
  onOpenAuth: (mode: "login" | "register") => void;
  onLogout: () => void;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#08122E] via-[#0B193D] to-[#0E2356] px-3.5 py-5 text-slate-100">
      <div className="flex items-center justify-between border-b border-white/10 px-2 pb-4">
        <div className="flex items-center gap-2.5">
          <ScoutMailLogo className="h-8 w-8 shrink-0 shadow-md shadow-blue-950/50" />
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">
              ScoutMail
            </p>
            <p className="text-[10px] font-medium text-sky-300/80">
              India Startups AI
            </p>
          </div>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="mt-5 flex-1 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onNavigate?.();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                active
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-950/40"
                  : "text-slate-300 hover:bg-white/8 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 ${active ? "text-sky-200" : "text-slate-400"}`}
                />
                {item.label}
              </span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white/10 text-sky-200"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="space-y-2.5 border-t border-white/10 pt-4 pb-8 lg:pb-10">
        <button
          type="button"
          onClick={() => {
            onOpenEmailLab();
            onNavigate?.();
          }}
          className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-medium text-sky-200 transition hover:bg-white/10 hover:text-white"
        >
          <span className="flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-sky-300" />
            {totalStartups} Startups · MX Lab
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectTab("background");
            onNavigate?.();
          }}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left transition hover:bg-white/10"
        >
          <p className="truncate text-xs font-semibold text-white">
            {profile.name || "No profile yet"}
          </p>
          <p className="truncate text-[10px] text-slate-300/80">
            {profile.education[0]?.institution || profile.location || "Upload CV to start"}
          </p>
        </button>

        {session.isLoggedIn ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-[11px]">
            <span className="truncate text-emerald-200" title={session.userEmail}>
              {session.userEmail}
            </span>
            <button
              type="button"
              onClick={() => {
                onLogout();
                onNavigate?.();
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 font-semibold text-white hover:bg-white/20"
            >
              <LogOut className="h-3 w-3" />
              Out
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              onOpenAuth("login");
              onNavigate?.();
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-blue-400/30 bg-blue-600/20 px-3 py-2 text-[11px] font-semibold text-sky-100 transition hover:bg-blue-600/35"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In / Save Profile
          </button>
        )}
      </div>
    </div>
  );
}

export function ScoutMailApp({ initialData }: { initialData: StateResponse }) {
  const [activeTab, setActiveTab] = useState<TabId>("background");
  const [activeProfile, setActiveProfile] = useState<RankedFounder | null>(null);
  const [focusedFounderId, setFocusedFounderId] = useState<string | null>(null);
  const [showEmailLab, setShowEmailLab] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [session, setSession] = useState<SessionSummary>(
    initialData.session ?? { workspaceId: "", isLoggedIn: false }
  );
  const [authModalMode, setAuthModalMode] = useState<"login" | "register" | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authInputsReady, setAuthInputsReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  function openAuthModal(mode: "login" | "register") {
    setAuthError(null);
    setAuthEmail("");
    setAuthPassword("");
    setAuthInputsReady(false);
    setAuthModalMode(mode);
  }

  function closeAuthModal() {
    setAuthModalMode(null);
    setAuthEmail("");
    setAuthPassword("");
    setAuthError(null);
    setAuthInputsReady(false);
  }

  const [profile, setProfile] = useState<UserProfile>(initialData.profile);
  const [rankedFounders, setRankedFounders] = useState<RankedFounder[]>(
    initialData.rankedFounders
  );
  const [drafts, setDrafts] = useState<EmailDraft[]>(initialData.drafts);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const patchTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );
  const pendingUpdatesRef = useRef<Map<string, Partial<EmailDraft>>>(new Map());

  useEffect(() => {
    if (!initialData.session?.workspaceId) {
      void refreshState();
    }
    const timers = patchTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refreshState() {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as StateResponse;
    if (data.session) setSession(data.session);
    setProfile(data.profile);
    setRankedFounders(data.rankedFounders);
    setDrafts(data.drafts);
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!authModalMode) return;
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: authModalMode,
          email: authEmail.trim(),
          password: authPassword
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }
      if (data.session) setSession(data.session);
      setProfile(data.profile);
      setRankedFounders(data.rankedFounders);
      setDrafts(data.drafts);
      setSelectedIds([]);
      setActiveProfile(null);
      setFocusedFounderId(null);
      closeAuthModal();
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" })
    });
    if (!res.ok) return;
    const data = (await res.json()) as StateResponse;
    if (data.session) setSession(data.session);
    setProfile(data.profile);
    setRankedFounders(data.rankedFounders);
    setDrafts(data.drafts);
    setSelectedIds([]);
    setActiveProfile(null);
    setFocusedFounderId(null);
    setActiveTab("background");
  }

  async function handleResetSession(useSample = false, clearOutreach = false) {
    for (const timer of patchTimersRef.current.values()) {
      clearTimeout(timer);
    }
    patchTimersRef.current.clear();
    pendingUpdatesRef.current.clear();

    const preserveSent = clearOutreach ? "false" : "true";
    const res = await fetch(
      `/api/state?sample=${useSample ? "true" : "false"}&preserveSent=${preserveSent}`,
      {
        method: "DELETE"
      }
    );
    if (!res.ok) return;
    const data = (await res.json()) as StateResponse;
    if (data.session) setSession(data.session);
    setProfile(data.profile);
    setRankedFounders(data.rankedFounders);
    setDrafts(data.drafts);
    setSelectedIds([]);
    setActiveProfile(null);
    setFocusedFounderId(null);
    if (!useSample) {
      setActiveTab("background");
    }
  }

  async function handleGenerateEmails(founderIds: string[], angle: EmailAngle) {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/drafts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ founderIds, angle })
      });
      if (res.ok) {
        const data = (await res.json()) as { drafts: EmailDraft[] };
        setDrafts(data.drafts);
        setSelectedIds([]);
        setFocusedFounderId(founderIds[0] || null);
        setActiveTab("messages");
      }
    } finally {
      setIsGenerating(false);
    }
  }

  async function flushDraftPatch(draftId: string, immediateUpdates?: Partial<EmailDraft>) {
    const existingTimer = patchTimersRef.current.get(draftId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      patchTimersRef.current.delete(draftId);
    }
    const merged = {
      ...(pendingUpdatesRef.current.get(draftId) || {}),
      ...(immediateUpdates || {})
    };
    pendingUpdatesRef.current.delete(draftId);
    if (Object.keys(merged).length === 0) return;

    const res = await fetch("/api/drafts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draftId, updates: merged })
    });
    if (res.ok) {
      const data = (await res.json()) as { drafts: EmailDraft[] };
      setDrafts(
        data.drafts.map((serverDraft) => {
          const unsaved = pendingUpdatesRef.current.get(serverDraft.id);
          return unsaved ? { ...serverDraft, ...unsaved } : serverDraft;
        })
      );
    }
  }

  async function handleUpdateDraft(draftId: string, updates: Partial<EmailDraft>) {
    setDrafts((prev) =>
      prev.map((d) => (d.id === draftId ? { ...d, ...updates } : d))
    );

    const isTextEditOnly =
      Object.keys(updates).every(
        (k) => k === "subject" || k === "body" || k === "notes"
      ) && !("status" in updates);

    if (!isTextEditOnly) {
      await flushDraftPatch(draftId, updates);
      return;
    }

    pendingUpdatesRef.current.set(draftId, {
      ...(pendingUpdatesRef.current.get(draftId) || {}),
      ...updates
    });
    const existingTimer = patchTimersRef.current.get(draftId);
    if (existingTimer) clearTimeout(existingTimer);

    const timer = setTimeout(() => {
      void flushDraftPatch(draftId);
    }, 450);
    patchTimersRef.current.set(draftId, timer);
  }

  async function handleDeleteDraft(draftId: string) {
    const timer = patchTimersRef.current.get(draftId);
    if (timer) {
      clearTimeout(timer);
      patchTimersRef.current.delete(draftId);
    }
    pendingUpdatesRef.current.delete(draftId);

    const res = await fetch(`/api/drafts?draftId=${encodeURIComponent(draftId)}`, {
      method: "DELETE"
    });
    if (res.ok) {
      const data = (await res.json()) as { drafts: EmailDraft[] };
      setDrafts(data.drafts);
    }
  }

  async function handleRegenerateDraft(founderId: string, angle: EmailAngle) {
    const res = await fetch("/api/drafts/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ founderIds: [founderId], angle })
    });
    if (res.ok) {
      const data = (await res.json()) as { drafts: EmailDraft[] };
      setDrafts(data.drafts);
    }
  }

  async function handleSendTestEmail(
    draftId: string,
    recipient: string,
    mode: "auto" | "ethereal" | "custom_smtp" | "simulated"
  ) {
    await flushDraftPatch(draftId);
    const res = await fetch("/api/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draftId, testRecipientEmail: recipient, mode })
    });
    const data = await res.json();
    if (!res.ok) {
      return { error: data.error || "Send failed" };
    }
    setDrafts(data.drafts);
    return {
      previewUrl: data.previewUrl,
      deliveryMode: data.deliveryMode
    };
  }

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: typeof Users;
    badge?: number;
  }> = [
    { id: "background", label: "Background", icon: UserCheck },
    { id: "people", label: "People", icon: Users, badge: rankedFounders.length },
    { id: "messages", label: "Messages", icon: Mail, badge: drafts.length },
    { id: "tracker", label: "Outreach", icon: CalendarCheck2 }
  ];

  const sentCount = drafts.filter(
    (d) =>
      d.status === "sent" ||
      d.status === "replied" ||
      d.status === "meeting_booked" ||
      d.status === "follow_up"
  ).length;

  const flowSteps = [
    {
      label: "1. Background",
      shortLabel: "1. CV",
      active: activeTab === "background",
      done: activeTab !== "background",
      onClick: () => setActiveTab("background")
    },
    {
      label: "2. Find People",
      shortLabel: "2. People",
      active: activeTab === "people" && !activeProfile,
      done:
        activeTab === "messages" ||
        activeTab === "tracker" ||
        Boolean(activeProfile),
      onClick: () => {
        setActiveProfile(null);
        setActiveTab("people");
      }
    },
    {
      label: "3. Profile View",
      shortLabel: "3. Profile",
      active: activeTab === "people" && Boolean(activeProfile),
      done: activeTab === "messages" || activeTab === "tracker",
      onClick: () => {
        if (!activeProfile && rankedFounders[0]) {
          setActiveProfile(rankedFounders[0]);
        }
        setActiveTab("people");
      }
    },
    {
      label: "4. Review & Send",
      shortLabel: "4. Email",
      active: activeTab === "messages",
      done: sentCount > 0 && activeTab === "tracker",
      onClick: () => setActiveTab("messages")
    },
    {
      label: "5. Track Outreach",
      shortLabel: "5. Track",
      active: activeTab === "tracker",
      done: false,
      onClick: () => setActiveTab("tracker")
    }
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5FB] lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* Desktop Deep Navy Sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">
        <SidebarBody
          navItems={navItems}
          activeTab={activeTab}
          totalStartups={initialData.meta.totalStartups}
          profile={profile}
          session={session}
          onSelectTab={setActiveTab}
          onOpenEmailLab={() => setShowEmailLab(true)}
          onOpenAuth={openAuthModal}
          onLogout={() => void handleLogout()}
        />
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] shadow-2xl">
            <SidebarBody
              navItems={navItems}
              activeTab={activeTab}
              totalStartups={initialData.meta.totalStartups}
              profile={profile}
              session={session}
              onSelectTab={setActiveTab}
              onOpenEmailLab={() => setShowEmailLab(true)}
              onOpenAuth={openAuthModal}
              onLogout={() => void handleLogout()}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Rich Dark-Navy Accent Top Header + Synchronized Flow Stepper */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/90 bg-white/95 px-4 py-2.5 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0">
              {flowSteps.map((step, idx) => (
                <div key={step.label} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={step.onClick}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                      step.active
                        ? "bg-[#0B1B42] text-white shadow-xs"
                        : step.done
                        ? "bg-blue-50 text-blue-800 hover:bg-blue-100"
                        : "text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {step.done && !step.active && (
                      <Check className="h-3 w-3 text-blue-600" />
                    )}
                    <span className="hidden sm:inline">{step.label}</span>
                    <span className="sm:hidden">{step.shortLabel}</span>
                  </button>
                  {idx < flowSteps.length - 1 && (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {session.isLoggedIn ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                title={`Signed in as ${session.userEmail}`}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="hidden sm:inline max-w-[140px] truncate">
                  {session.userEmail}
                </span>
                <LogOut className="h-3 w-3 text-slate-500" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-800 hover:bg-blue-100"
              >
                <LogIn className="h-3 w-3" />
                <span>Sign In / Save</span>
              </button>
            )}

            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Test-send safe mode
            </span>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-6">
          {activeTab === "background" && (
            <OnboardingView
              key={profile.updatedAt}
              profile={profile}
              onProfileUpdated={(nextProfile, nextRanked) => {
                setProfile(nextProfile);
                if (nextRanked) {
                  setRankedFounders(nextRanked);
                } else {
                  void refreshState();
                }
              }}
              onResetSession={handleResetSession}
              onContinueToPeople={() => setActiveTab("people")}
            />
          )}

          {activeTab === "people" && (
            <PeopleView
              rankedFounders={rankedFounders}
              selectedIds={selectedIds}
              draftCount={drafts.length}
              isGenerating={isGenerating}
              activeProfile={activeProfile}
              onSelectProfile={setActiveProfile}
              onToggleSelect={(id) =>
                setSelectedIds((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                )
              }
              onSelectAll={(ids) => setSelectedIds(ids)}
              onClearSelection={() => setSelectedIds([])}
              onGenerateEmails={(ids, angle) =>
                void handleGenerateEmails(ids, angle)
              }
              onOpenDrafts={() => setActiveTab("messages")}
              onGoToBackground={() => setActiveTab("background")}
            />
          )}

          {activeTab === "messages" && (
            <MessagesView
              profile={profile}
              drafts={drafts}
              rankedFounders={rankedFounders}
              focusedFounderId={focusedFounderId}
              onSelectFounder={setFocusedFounderId}
              onUpdateDraft={handleUpdateDraft}
              onDeleteDraft={handleDeleteDraft}
              onRegenerateDraft={handleRegenerateDraft}
              onSendTestEmail={handleSendTestEmail}
              onGoToPeople={() => setActiveTab("people")}
              onGoToOutreach={() => setActiveTab("tracker")}
            />
          )}

          {activeTab === "tracker" && (
            <TrackerView
              drafts={drafts}
              onUpdateDraft={handleUpdateDraft}
              onOpenDraft={(founderId) => {
                setFocusedFounderId(founderId);
                setActiveTab("messages");
              }}
              onCompleteAndReset={() => handleResetSession(false, true)}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (< lg) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-slate-200 bg-[#0B193D] px-2 py-1.5 text-white lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px] font-medium transition ${
                active ? "text-sky-300" : "text-slate-300"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="absolute -top-0.5 right-1 rounded-full bg-blue-500 px-1 text-[9px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Account Login / Register Modal */}
      {authModalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-[#091536] via-[#0F245C] to-[#1D4ED8] px-5 py-4 text-white">
              <div>
                <h2 className="text-base font-semibold">
                  {authModalMode === "register"
                    ? "Save Your Profile & Outreach"
                    : "Sign In to Your Saved Profile"}
                </h2>
                <p className="mt-0.5 text-xs text-sky-100/90">
                  {authModalMode === "register"
                    ? "Links your current session CV, ranked matches, and sent emails to MongoDB."
                    : "Reload your saved CV, drafts, and outreach calendar from any browser."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeAuthModal}
                className="rounded-lg p-1 text-sky-200 hover:bg-white/10 hover:text-white"
                aria-label="Close sign in dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleAuthSubmit(e)}
              autoComplete="off"
              className="space-y-4 p-5"
            >
              <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthModalMode("register");
                  }}
                  className={`rounded-lg py-1.5 transition ${
                    authModalMode === "register"
                      ? "bg-white text-[#0B1B42] shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Save New Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthModalMode("login");
                  }}
                  className={`rounded-lg py-1.5 transition ${
                    authModalMode === "login"
                      ? "bg-white text-[#0B1B42] shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Sign In
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  name="scoutmail-account-email"
                  autoComplete="off"
                  readOnly={!authInputsReady}
                  onFocus={() => setAuthInputsReady(true)}
                  onPointerDown={() => setAuthInputsReady(true)}
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Password or PIN (min 4 characters)
                </label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="password"
                    name="scoutmail-account-passcode"
                    autoComplete="new-password"
                    readOnly={!authInputsReady}
                    onFocus={() => setAuthInputsReady(true)}
                    onPointerDown={() => setAuthInputsReady(true)}
                    required
                    minLength={4}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Enter password or PIN"
                    className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-3 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {authError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {authError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={closeAuthModal}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F245C] to-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-50"
                >
                  {authSubmitting
                    ? "Saving..."
                    : authModalMode === "register"
                    ? "Create Account & Save"
                    : "Sign In & Load Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Database & Email Verification Modal */}
      {showEmailLab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6">
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowEmailLab(false)}
              className="sticky float-right right-4 top-4 z-10 m-3 rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 shadow-xs hover:text-slate-900"
              aria-label="Close Email Lab"
            >
              <X className="h-4 w-4" />
            </button>
            <EmailLabView rankedFounders={rankedFounders} />
          </div>
        </div>
      )}
    </div>
  );
}
