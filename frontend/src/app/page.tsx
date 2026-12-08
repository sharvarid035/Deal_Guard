"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  IndianRupee,
  Loader2,
  Mail,
  MessageSquare,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
} from "lucide-react";

import { FALLBACK_PRESETS, getPresetPillLabel } from "@/lib/presets";
import {
  AuditRequest,
  AuditResponse,
  Classification,
  DemoPreset,
  RiskLevel,
} from "@/types/audit";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const DEFAULT_PRESET = FALLBACK_PRESETS[0];

const formatInr = (value: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const CLASSIFICATION_STYLES: Record<
  Classification,
  {
    label: string;
    badgeClass: string;
    borderAccent: string;
  }
> = {
  IN_SCOPE: {
    label: "In Scope",
    badgeClass:
      "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
    borderAccent: "border-l-emerald-500",
  },
  TIMELINE_RISK: {
    label: "Timeline Risk",
    badgeClass:
      "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25",
    borderAccent: "border-l-amber-500",
  },
  SCOPE_CREEP: {
    label: "Unbilled Scope Creep",
    badgeClass: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
    borderAccent: "border-l-rose-500",
  },
};

const RISK_BADGE_STYLES: Record<RiskLevel, string> = {
  LOW: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  MEDIUM: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25",
  HIGH: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
};

export default function DealGuardWorkspace() {
  const [presets, setPresets] = useState<DemoPreset[]>(FALLBACK_PRESETS);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    DEFAULT_PRESET.id
  );
  const [usingFallbackPresets, setUsingFallbackPresets] = useState(false);

  const [projectName, setProjectName] = useState(DEFAULT_PRESET.project_name);
  const [baseBudget, setBaseBudget] = useState(
    String(DEFAULT_PRESET.base_budget)
  );
  const [baseDays, setBaseDays] = useState(String(DEFAULT_PRESET.base_days));
  const [includedRevisions, setIncludedRevisions] = useState(
    String(DEFAULT_PRESET.included_revisions)
  );
  const [sowText, setSowText] = useState(DEFAULT_PRESET.sow_text);
  const [chatLog, setChatLog] = useState(DEFAULT_PRESET.chat_log);

  const [isAuditing, setIsAuditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResponse | null>(null);
  const [draftReply, setDraftReply] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadPresets() {
      try {
        const res = await fetch(`${API_URL}/api/presets`);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data: unknown = await res.json();
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setPresets(data as DemoPreset[]);
          setUsingFallbackPresets(false);
        }
      } catch {
        if (!cancelled) {
          setPresets(FALLBACK_PRESETS);
          setUsingFallbackPresets(true);
        }
      }
    }

    loadPresets();
    return () => {
      cancelled = true;
    };
  }, []);

  function applyPreset(preset: DemoPreset) {
    setActivePresetId(preset.id);
    setProjectName(preset.project_name);
    setBaseBudget(String(preset.base_budget));
    setBaseDays(String(preset.base_days));
    setIncludedRevisions(String(preset.included_revisions));
    setSowText(preset.sow_text);
    setChatLog(preset.chat_log);
    setAuditResult(null);
    setDraftReply("");
    setErrorMessage(null);
    setCopied(false);
  }

  function validateInputs(): AuditRequest | null {
    const trimmedName = projectName.trim();
    const trimmedSow = sowText.trim();
    const trimmedChat = chatLog.trim();
    const parsedBudget = Number(baseBudget);
    const parsedDays = Number(baseDays);
    const parsedRevisions = Number(includedRevisions);

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setErrorMessage(
        "Project Name must be between 2 and 120 characters."
      );
      return null;
    }
    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      setErrorMessage("Contract Budget (₹) must be greater than 0.");
      return null;
    }
    if (!Number.isInteger(parsedDays) || parsedDays <= 0) {
      setErrorMessage("Duration (Days) must be a whole number greater than 0.");
      return null;
    }
    if (!Number.isInteger(parsedRevisions) || parsedRevisions < 0) {
      setErrorMessage(
        "Included Revisions must be a whole number (0 or greater)."
      );
      return null;
    }
    if (trimmedSow.length < 20) {
      setErrorMessage(
        "Original Statement of Work (SOW) must be at least 20 characters."
      );
      return null;
    }
    if (trimmedChat.length < 10) {
      setErrorMessage(
        "Client Email / Message Thread must be at least 10 characters."
      );
      return null;
    }

    return {
      project_name: trimmedName,
      sow_text: trimmedSow,
      chat_log: trimmedChat,
      base_budget: parsedBudget,
      base_days: parsedDays,
      included_revisions: parsedRevisions,
    };
  }

  async function handleRunAudit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setCopied(false);

    const payload = validateInputs();
    if (!payload) {
      return;
    }

    setIsAuditing(true);
    try {
      const response = await fetch(`${API_URL}/api/audit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let detail = `Audit request failed (HTTP ${response.status}).`;
        try {
          const errJson = (await response.json()) as { detail?: unknown };
          if (typeof errJson.detail === "string" && errJson.detail.trim()) {
            detail = errJson.detail;
          } else if (Array.isArray(errJson.detail)) {
            detail = errJson.detail
              .map((entry) =>
                typeof entry === "object" && entry && "msg" in entry
                  ? String((entry as { msg: unknown }).msg)
                  : JSON.stringify(entry)
              )
              .join("; ");
          }
        } catch {
          // Keep HTTP status fallback message
        }
        throw new Error(detail);
      }

      const data = (await response.json()) as AuditResponse;
      setAuditResult(data);
      setDraftReply(data.draft_client_reply);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to reach the DealGuard API. Check that the backend server is running.";
      setErrorMessage(message);
    } finally {
      setIsAuditing(false);
    }
  }

  async function handleCopyReply() {
    if (!draftReply.trim()) {
      return;
    }
    try {
      await navigator.clipboard.writeText(draftReply);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage(
        "Clipboard access was blocked by the browser. You can copy the text directly from the reply box."
      );
    }
  }

  const scopeCreepCount =
    auditResult?.items.filter((i) => i.classification === "SCOPE_CREEP")
      .length ?? 0;
  const timelineRiskCount =
    auditResult?.items.filter((i) => i.classification === "TIMELINE_RISK")
      .length ?? 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header & Quick-Load Demo Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
                DealGuard{" "}
                <span className="font-normal text-slate-400">—</span>{" "}
                <span className="font-medium text-indigo-600">
                  B2B Contract &amp; Scope-Creep Radar
                </span>
              </h1>
              <p className="text-xs text-slate-500">
                Compare client threads against signed SOW clauses, quantify
                margin leakage, and draft Change Requests.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500 mr-1">
              Quick-Load Demo:
            </span>
            {presets.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {getPresetPillLabel(preset)}
                </button>
              );
            })}
            {usingFallbackPresets && (
              <span className="text-[11px] text-amber-600 font-medium">
                (Offline fallback)
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Error Alert Banner */}
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 shadow-sm"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div className="flex-1">
              <p className="font-semibold text-rose-900">
                Unable to complete audit
              </p>
              <p className="mt-0.5 text-rose-700">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Project Parameters & Dual Input Panel */}
        <form
          onSubmit={handleRunAudit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="project-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Project Name
              </label>
              <input
                id="project-name"
                type="text"
                value={projectName}
                onChange={(e) => {
                  setProjectName(e.target.value);
                  setActivePresetId(null);
                }}
                placeholder="e.g. FinServe Corporate Website"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="contract-budget"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Contract Budget (₹)
              </label>
              <input
                id="contract-budget"
                type="number"
                min={1}
                step="any"
                value={baseBudget}
                onChange={(e) => {
                  setBaseBudget(e.target.value);
                  setActivePresetId(null);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="duration-days"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Duration (Days)
              </label>
              <input
                id="duration-days"
                type="number"
                min={1}
                step={1}
                value={baseDays}
                onChange={(e) => {
                  setBaseDays(e.target.value);
                  setActivePresetId(null);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="included-revisions"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Included Revisions
              </label>
              <input
                id="included-revisions"
                type="number"
                min={0}
                step={1}
                value={includedRevisions}
                onChange={(e) => {
                  setIncludedRevisions(e.target.value);
                  setActivePresetId(null);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="sow-text"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  <FileText className="h-4 w-4 text-indigo-600" />
                  Original Statement of Work (SOW)
                </label>
                <span className="text-xs font-mono text-slate-400">
                  {sowText.length.toLocaleString()} chars
                </span>
              </div>
              <textarea
                id="sow-text"
                rows={11}
                value={sowText}
                onChange={(e) => {
                  setSowText(e.target.value);
                  setActivePresetId(null);
                }}
                placeholder="Paste contracted deliverables, revision limits, SLA windows, and commercial exclusions..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="chat-log"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  <MessageSquare className="h-4 w-4 text-indigo-600" />
                  Client Email / Message Thread
                </label>
                <span className="text-xs font-mono text-slate-400">
                  {chatLog.length.toLocaleString()} chars
                </span>
              </div>
              <textarea
                id="chat-log"
                rows={11}
                value={chatLog}
                onChange={(e) => {
                  setChatLog(e.target.value);
                  setActivePresetId(null);
                }}
                placeholder="Paste the client's latest email, WhatsApp thread, or meeting notes..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-col items-stretch justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              AI extracts every discrete client ask and maps it against your
              SOW using deterministic INR leakage math.
            </p>
            <button
              type="submit"
              disabled={isAuditing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isAuditing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Auditing Clauses &amp; SLA...
                </>
              ) : (
                <>
                  <Scale className="h-4 w-4" />
                  Run Scope &amp; SLA Audit
                </>
              )}
            </button>
          </div>
        </form>

        {/* Audit Results Dashboard */}
        {auditResult && (
          <section
            aria-label="Audit Results Dashboard"
            className="space-y-6 pb-8"
          >
            {/* 4 Top KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* 1. Unbilled Scope Creep */}
              <div
                className={`rounded-2xl border bg-white p-5 shadow-sm ${
                  auditResult.metrics.unbilled_revenue_loss > 0
                    ? "border-rose-200 bg-gradient-to-br from-white to-rose-50/40"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Unbilled Scope Creep
                  </span>
                  <IndianRupee
                    className={`h-4 w-4 ${
                      auditResult.metrics.unbilled_revenue_loss > 0
                        ? "text-rose-600"
                        : "text-slate-400"
                    }`}
                  />
                </div>
                <p
                  className={`mt-2 text-2xl font-bold tracking-tight ${
                    auditResult.metrics.unbilled_revenue_loss > 0
                      ? "text-rose-700"
                      : "text-slate-900"
                  }`}
                >
                  {formatInr(auditResult.metrics.unbilled_revenue_loss)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Derived rate:{" "}
                  {formatInr(auditResult.metrics.derived_hourly_rate)}/hr
                </p>
              </div>

              {/* 2. Margin Erosion */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Margin Erosion
                  </span>
                  <TrendingDown
                    className={`h-4 w-4 ${
                      auditResult.metrics.margin_erosion_pct >= 20
                        ? "text-rose-600"
                        : auditResult.metrics.margin_erosion_pct >= 8
                          ? "text-amber-600"
                          : "text-emerald-600"
                    }`}
                  />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <p className="text-2xl font-bold tracking-tight text-slate-900">
                    {auditResult.metrics.margin_erosion_pct}%
                  </p>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    +{auditResult.metrics.total_extra_hours} hrs
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {scopeCreepCount} scope creep, {timelineRiskCount} timeline
                  risk
                </p>
              </div>

              {/* 3. Timeline Impact */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Timeline Impact
                  </span>
                  <Clock
                    className={`h-4 w-4 ${
                      auditResult.metrics.projected_delay_days > 0
                        ? "text-amber-600"
                        : "text-emerald-600"
                    }`}
                  />
                </div>
                <p
                  className={`mt-2 text-2xl font-bold tracking-tight ${
                    auditResult.metrics.projected_delay_days > 0
                      ? "text-amber-700"
                      : "text-emerald-700"
                  }`}
                >
                  {auditResult.metrics.projected_delay_days > 0
                    ? `+${auditResult.metrics.projected_delay_days} ${
                        auditResult.metrics.projected_delay_days === 1
                          ? "Day"
                          : "Days"
                      }`
                    : "On Schedule"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {auditResult.metrics.projected_delay_days > 0
                    ? "Schedule slip / compression detected"
                    : "Within contracted delivery window"}
                </p>
              </div>

              {/* 4. SLA Health Score */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    SLA Health Score
                  </span>
                  <ShieldAlert className="h-4 w-4 text-indigo-600" />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-2xl font-bold tracking-tight text-slate-900">
                    {auditResult.metrics.sla_health_score}{" "}
                    <span className="text-sm font-medium text-slate-400">
                      / 100
                    </span>
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      RISK_BADGE_STYLES[auditResult.metrics.risk_level]
                    }`}
                  >
                    {auditResult.metrics.risk_level} RISK
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      auditResult.metrics.risk_level === "HIGH"
                        ? "bg-rose-500"
                        : auditResult.metrics.risk_level === "MEDIUM"
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                    }`}
                    style={{
                      width: `${auditResult.metrics.sla_health_score}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Findings Feed + Drafted Reply Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Clause-by-Clause Findings Feed */}
              <div className="space-y-4 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    Clause-by-Clause Findings ({auditResult.items.length})
                  </h2>
                  <span className="text-xs text-slate-500">
                    Project: {auditResult.project_name}
                  </span>
                </div>

                {auditResult.items.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                    No discrete requests were extracted from the client thread.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {auditResult.items.map((item, idx) => {
                      const style = CLASSIFICATION_STYLES[item.classification];
                      return (
                        <article
                          key={`${item.request_summary}-${idx}`}
                          className={`rounded-2xl border border-slate-200 border-l-4 ${style.borderAccent} bg-white p-5 shadow-sm`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900">
                              {item.request_summary}
                            </h3>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.badgeClass}`}
                              >
                                {item.classification === "IN_SCOPE" ? (
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                ) : (
                                  <AlertTriangle className="h-3.5 w-3.5" />
                                )}
                                {style.label}
                              </span>
                              {item.estimated_extra_hours > 0 && (
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                                  +{item.estimated_extra_hours} hrs
                                </span>
                              )}
                              {item.schedule_impact_days > 0 && (
                                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
                                  +{item.schedule_impact_days}{" "}
                                  {item.schedule_impact_days === 1
                                    ? "day"
                                    : "days"}
                                </span>
                              )}
                            </div>
                          </div>

                          <blockquote className="mt-3 rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs italic text-slate-700">
                            &ldquo;{item.client_quote}&rdquo;
                          </blockquote>

                          <div className="mt-3 space-y-1.5 text-xs">
                            <p className="text-slate-600">
                              <span className="font-semibold text-slate-800">
                                SOW Reference:{" "}
                              </span>
                              <span className="font-medium text-indigo-700">
                                {item.sow_clause_reference}
                              </span>
                            </p>
                            <p className="leading-relaxed text-slate-600">
                              {item.reasoning}
                            </p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Auto-Drafted Change Request Reply Card */}
              <div className="lg:col-span-5">
                <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-indigo-600" />
                      <h2 className="text-base font-semibold text-slate-900">
                        Drafted Change Request Reply
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyReply}
                      disabled={!draftReply.trim()}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        copied
                          ? "bg-emerald-600 text-white"
                          : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200"
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Client Reply
                        </>
                      )}
                    </button>
                  </div>

                  <p className="mb-3 text-xs text-slate-500">
                    Review or customize the SOW-backed client response before
                    sending.
                  </p>

                  <textarea
                    aria-label="Editable drafted client reply"
                    rows={16}
                    value={draftReply}
                    onChange={(e) => {
                      setDraftReply(e.target.value);
                      setCopied(false);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
