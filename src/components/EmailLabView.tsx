"use client";

import { useState } from "react";
import { CheckCircle2, Globe, Search, ShieldCheck, XCircle } from "lucide-react";
import type { DomainVerificationResult } from "@/lib/email-verifier";
import type { RankedFounder } from "@/lib/types";

export function EmailLabView({
  rankedFounders
}: {
  rankedFounders: RankedFounder[];
}) {
  const [founderName, setFounderName] = useState("Soham Ganatra");
  const [domain, setDomain] = useState("composio.dev");
  const [stage, setStage] = useState("Series A");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DomainVerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runCheck(nameArg = founderName, domainArg = domain, stageArg = stage) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/email/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          founderName: nameArg,
          domain: domainArg,
          stage: stageArg
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Check failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lookup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-5 sm:px-6 sm:py-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Email Finder & DNS Verification Lab
        </h1>
        <p className="text-xs text-slate-500">
          Zero-API-key pipeline: pattern permutation + live DNS MX/SPF/DMARC inspection + provider fingerprinting.
        </p>
      </div>

      {/* Interactive Verifier */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_140px_auto] items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Founder Name
            </label>
            <input
              type="text"
              value={founderName}
              onChange={(e) => setFounderName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Startup Domain
            </label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Stage
            </label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
            >
              <option value="Seed">Seed</option>
              <option value="Series A">Series A</option>
              <option value="Growth">Growth</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => void runCheck()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Search className="h-3.5 w-3.5" />
            {loading ? "Checking DNS..." : "Run Live Check"}
          </button>
        </div>

        {/* Quick presets from dataset */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400">Quick test:</span>
          {rankedFounders.slice(0, 6).map((r) => (
            <button
              key={r.founder.id}
              type="button"
              onClick={() => {
                setFounderName(r.founder.name);
                setDomain(r.startup.domain);
                setStage(r.startup.stage);
                void runCheck(r.founder.name, r.startup.domain, r.startup.stage);
              }}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
            >
              {r.startup.name}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        {result && (
          <div className="mt-5 grid gap-4 md:grid-cols-2 border-t border-slate-100 pt-5">
            <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-blue-600" />
                  Live DNS Telemetry ({result.domain})
                </span>
                {result.mxValid ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" /> MX Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-red-700 font-medium">
                    <XCircle className="h-3.5 w-3.5" /> No MX
                  </span>
                )}
              </div>
              <p className="text-slate-700">
                <strong>Mail Provider:</strong> {result.mxProvider}
              </p>
              <p className="text-slate-700">
                <strong>SPF:</strong> {result.hasSpf ? "Configured" : "Missing"} ·{" "}
                <strong>DMARC:</strong> {result.hasDmarc ? "Configured" : "Missing"}
              </p>
              <p className="text-[11px] text-slate-500">
                <strong>MX Hosts:</strong> {result.mxHosts.slice(0, 3).join(", ") || "None"}
              </p>
              <p className="rounded-lg bg-white border border-slate-200 p-2 text-[11px] text-slate-600">
                {result.catchAllRiskNote}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-xs">
              <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Ranked Email Candidates
              </p>
              <div className="mt-2 space-y-2">
                {result.candidates.map((c) => (
                  <div
                    key={c.email}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <div>
                      <p className="font-mono text-xs text-slate-900">{c.email}</p>
                      <p className="text-[11px] text-slate-400">{c.pattern}</p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        c.likelihood === "High"
                          ? "bg-emerald-50 text-emerald-700"
                          : c.likelihood === "Medium"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {c.likelihood}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cost per 1,000 Founders Comparison */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="text-sm font-semibold text-slate-900">
          Cost Per 1,000 Founders: Frugal Waterfall vs Commercial APIs
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#0B1B42] text-sky-100">
                <th className="px-3 py-2.5 font-semibold">Method / Tier</th>
                <th className="px-3 py-2.5 font-semibold">Coverage</th>
                <th className="px-3 py-2.5 font-semibold">Cost / 1,000 Founders</th>
                <th className="px-3 py-2.5 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-3 py-2.5 font-medium">
                  1. Public GitHub Commits + Press / Docs + DNS MX/SPF/DMARC
                </td>
                <td className="px-3 py-2.5">~55–65% exact/pattern</td>
                <td className="px-3 py-2.5 font-semibold text-emerald-700">$0.00</td>
                <td className="px-3 py-2.5">
                  Implemented live in this repo (`scripts/source_and_verify.mjs` & `/api/email/verify`).
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-medium">
                  2. Self-Hosted SMTP RCPT TO + Catch-all Probe (1 cheap VPS)
                </td>
                <td className="px-3 py-2.5">~70–80% non-catch-all</td>
                <td className="px-3 py-2.5 font-semibold text-blue-700">~$0.40 – $1.00</td>
                <td className="px-3 py-2.5">
                  Amortized $5/mo Hetzner/DO node with clean PTR/HELO; Google/M365 catch-all flagged separately.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-medium">
                  3. Waterfall Fallback (MillionVerifier / Reoon bulk verify on unknowns only)
                </td>
                <td className="px-3 py-2.5">~88–94% deliverable</td>
                <td className="px-3 py-2.5 font-semibold text-slate-900">~$1.20 – $2.50</td>
                <td className="px-3 py-2.5">
                  Only sends uncertain ~350/1,000 catch-all candidates to low-cost bulk verification.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 text-slate-500">
                  Reference Baseline: Commercial Enrichment (Apollo / Hunter)
                </td>
                <td className="px-3 py-2.5 text-slate-500">~85–92%</td>
                <td className="px-3 py-2.5 text-slate-500">$49 – $149+</td>
                <td className="px-3 py-2.5 text-slate-500">
                  20x–60x more expensive than frugal DNS + public-signal waterfall.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
