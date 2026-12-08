"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eraser,
  FileText,
  IndianRupee,
  Loader2,
  Mail,
  MessageSquare,
  Scale,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  Upload,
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
      "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30",
    borderAccent: "border-l-emerald-500",
  },
  TIMELINE_RISK: {
    label: "Timeline Risk",
    badgeClass:
      "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30",
    borderAccent: "border-l-amber-500",
  },
  SCOPE_CREEP: {
    label: "Unbilled Scope Creep",
    badgeClass:
      "bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/30",
    borderAccent: "border-l-rose-500",
  },
};

const RISK_BADGE_STYLES: Record<RiskLevel, string> = {
  LOW: "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30",
  MEDIUM:
    "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30",
  HIGH: "bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/30",
};

export default function AuditWorkspacePage() {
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

  const resultsRef = useRef<HTMLElement | null>(null);
  const sowFileInputRef = useRef<HTMLInputElement | null>(null);
  const chatFileInputRef = useRef<HTMLInputElement | null>(null);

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

  function handleFileUpload(
    event: React.ChangeEvent<HTMLInputElement>,
    target: "sow" | "chat"
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".txt") && !lowerName.endsWith(".eml")) {
      setErrorMessage("Please upload a .txt or .eml file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      if (!content.trim()) {
        setErrorMessage("The uploaded file appears to be empty.");
        return;
      }
      setErrorMessage(null);
      setActivePresetId(null);
      if (target === "sow") {
        setSowText(content);
      } else {
        setChatLog(content);
      }
    };
    reader.onerror = () => {
      setErrorMessage("Unable to read the selected file.");
    };
    reader.readAsText(file);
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
        "Project / Deal Name must be between 2 and 120 characters."
      );
      return null;
    }
    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      setErrorMessage("Contract Value (₹) must be greater than 0.");
      return null;
    }
    if (!Number.isInteger(parsedDays) || parsedDays <= 0) {
      setErrorMessage("Timeline (Days) must be a whole number greater than 0.");
      return null;
    }
    if (
      includedRevisions.trim() === "" ||
      !Number.isInteger(parsedRevisions) ||
      parsedRevisions < 0
    ) {
      setErrorMessage(
        "Free Revisions Allowed must be a whole number (0 or greater)."
      );
      return null;
    }
    if (trimmedSow.length < 20) {
      setErrorMessage(
        "Signed Statement of Work (SOW) must be at least 20 characters."
      );
      return null;
    }
    if (trimmedChat.length < 10) {
      setErrorMessage(
        "Client Emails & Chat Thread must be at least 10 characters."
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

      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 80);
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

  const allowedRevisionsFromResult = auditResult
    ? Math.max(
        0,
        auditResult.metrics.revision_rounds_detected -
          auditResult.metrics.revision_overrun_count
      )
    : 0;

  return (
    <div className="min-h-screen bg-slate-50/80 text-slate-900 transition-colors dark:bg-[#0B1120] dark:text-slate-100">
      <main
        id="main-content"
        className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8"
      >
        {/* Error Alert Banner */}
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800 shadow-sm dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div className="flex-1">
              <p className="font-semibold text-rose-900 dark:text-rose-100">
                Unable to complete audit
              </p>
              <p className="mt-0.5 text-rose-700 dark:text-rose-300">
                {errorMessage}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleRunAudit} className="space-y-6">
          {/* STEP 1 CARD — Contract Baseline & Quick Demo Selector */}
          <section
            aria-label="Step 1: Contract Baseline"
            className="rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-col gap-4 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0077FF] to-[#00D084] text-sm font-bold text-white shadow-xs">
                  1
                </span>
                <div>
                  <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                    Contract Baseline
                  </h1>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Select a sample B2B scenario or enter your signed deal terms
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Demo Presets:
                </span>
                {presets.map((preset) => {
                  const isSelected = activePresetId === preset.id;
                  const label = getPresetPillLabel(preset);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      aria-label={`Load ${label} demo preset`}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        isSelected
                          ? "bg-gradient-to-r from-[#0077FF] to-[#00D084] text-white shadow-sm"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0077FF]/40 hover:bg-[#0077FF]/5 hover:text-[#0062D1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#00D084]/40 dark:hover:text-[#00D084]"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {label}
                    </button>
                  );
                })}
                {usingFallbackPresets && (
                  <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                    (Offline fallback)
                  </span>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800" />

            {/* 4-Column Baseline Parameter Inputs (Spinner-free numeric inputs) */}
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
              <div className="sm:col-span-2 lg:col-span-1">
                <label
                  htmlFor="project-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200"
                >
                  Project / Deal Name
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
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-500 transition focus:border-[#0077FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0077FF]/25 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:bg-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="contract-budget"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200"
                >
                  Contract Value (₹)
                </label>
                <input
                  id="contract-budget"
                  type="text"
                  inputMode="numeric"
                  value={baseBudget}
                  onChange={(e) => {
                    setBaseBudget(e.target.value.replace(/\D/g, ""));
                    setActivePresetId(null);
                  }}
                  placeholder="e.g. 120000"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-500 transition focus:border-[#0077FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0077FF]/25 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:bg-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="duration-days"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200"
                >
                  Timeline (Days)
                </label>
                <input
                  id="duration-days"
                  type="text"
                  inputMode="numeric"
                  value={baseDays}
                  onChange={(e) => {
                    setBaseDays(e.target.value.replace(/\D/g, ""));
                    setActivePresetId(null);
                  }}
                  placeholder="e.g. 20"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-500 transition focus:border-[#0077FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0077FF]/25 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:bg-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="included-revisions"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200"
                >
                  Free Revisions Allowed
                </label>
                <input
                  id="included-revisions"
                  type="text"
                  inputMode="numeric"
                  value={includedRevisions}
                  onChange={(e) => {
                    setIncludedRevisions(e.target.value.replace(/\D/g, ""));
                    setActivePresetId(null);
                  }}
                  placeholder="e.g. 2"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-500 transition focus:border-[#0077FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0077FF]/25 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:bg-slate-900"
                />
              </div>
            </div>
          </section>

          {/* STEP 2 — Two Distinct Side-by-Side Document Panels */}
          <section
            aria-label="Step 2: Contract and Client Thread Documents"
            className="grid grid-cols-1 gap-6 lg:grid-cols-2"
          >
            {/* Left Panel Card (Blue Accent Header): 2A */}
            <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-t-2xl border-b border-slate-100 bg-blue-50/50 px-5 py-4 dark:border-slate-800 dark:bg-[#0077FF]/[0.08]">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0077FF] text-xs font-bold text-white shadow-xs">
                    2A
                  </span>
                  <div>
                    <label
                      htmlFor="sow-text"
                      className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white sm:text-base"
                    >
                      <FileText
                        className="h-4 w-4 text-[#0077FF]"
                        aria-hidden="true"
                      />
                      Signed Statement of Work (SOW)
                    </label>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Your baseline scope, deliverables &amp; exclusions
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="sow-file-upload" className="sr-only">
                    Upload .txt or .eml file for Signed Statement of Work
                  </label>
                  <input
                    ref={sowFileInputRef}
                    id="sow-file-upload"
                    type="file"
                    accept=".txt,.eml,text/plain,message/rfc822"
                    onChange={(e) => handleFileUpload(e, "sow")}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => sowFileInputRef.current?.click()}
                    aria-label="Upload .txt or .eml file into Signed Statement of Work"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-[#0077FF]/50 hover:text-[#0062D1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#0077FF]/60 dark:hover:text-[#66B2FF]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Upload .txt / .eml
                  </button>
                  <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                    {sowText.length.toLocaleString()} chars
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSowText("");
                      setActivePresetId(null);
                    }}
                    disabled={!sowText}
                    aria-label="Clear Signed Statement of Work text"
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
              </div>

              <div className="flex-1 p-5">
                <textarea
                  id="sow-text"
                  value={sowText}
                  onChange={(e) => {
                    setSowText(e.target.value);
                    setActivePresetId(null);
                  }}
                  placeholder="Paste contracted deliverables, revision limits, SLA windows, and commercial exclusions..."
                  className="min-h-[280px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 placeholder-slate-500 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200 dark:placeholder-slate-400 dark:focus:bg-slate-950"
                />
              </div>
            </div>

            {/* Right Panel Card (Emerald Accent Header): 2B */}
            <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-t-2xl border-b border-slate-100 bg-emerald-50/50 px-5 py-4 dark:border-slate-800 dark:bg-[#00D084]/[0.08]">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#00D084] text-xs font-bold text-slate-950 shadow-xs">
                    2B
                  </span>
                  <div>
                    <label
                      htmlFor="chat-log"
                      className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white sm:text-base"
                    >
                      <MessageSquare
                        className="h-4 w-4 text-emerald-700 dark:text-[#00D084]"
                        aria-hidden="true"
                      />
                      Client Emails &amp; Chat Thread
                    </label>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Paste raw client requests, WhatsApp messages, or feedback
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="chat-file-upload" className="sr-only">
                    Upload .txt or .eml file for Client Emails and Chat Thread
                  </label>
                  <input
                    ref={chatFileInputRef}
                    id="chat-file-upload"
                    type="file"
                    accept=".txt,.eml,text/plain,message/rfc822"
                    onChange={(e) => handleFileUpload(e, "chat")}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => chatFileInputRef.current?.click()}
                    aria-label="Upload .txt or .eml file into Client Emails and Chat Thread"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-emerald-500/60 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#00D084]/60 dark:hover:text-[#00D084]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Upload .txt / .eml
                  </button>
                  <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                    {chatLog.length.toLocaleString()} chars
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setChatLog("");
                      setActivePresetId(null);
                    }}
                    disabled={!chatLog}
                    aria-label="Clear Client Emails and Chat Thread text"
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
              </div>

              <div className="flex-1 p-5">
                <textarea
                  id="chat-log"
                  value={chatLog}
                  onChange={(e) => {
                    setChatLog(e.target.value);
                    setActivePresetId(null);
                  }}
                  placeholder="Paste the client's latest email, WhatsApp thread, or meeting notes..."
                  className="min-h-[280px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 placeholder-slate-500 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200 dark:placeholder-slate-400 dark:focus:bg-slate-950"
                />
              </div>
            </div>
          </section>

          {/* ACTION BAR CARD */}
          <div className="flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0077FF]/15 to-[#00D084]/20 text-[#0077FF] dark:text-[#00D084]">
                <Scale className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                DealGuard compares every client ask in{" "}
                <span className="font-semibold text-emerald-700 dark:text-[#00D084]">
                  2B
                </span>{" "}
                against your SOW rules in{" "}
                <span className="font-semibold text-[#0062D1] dark:text-[#66B2FF]">
                  2A
                </span>
              </p>
            </div>

            <button
              type="submit"
              disabled={isAuditing}
              aria-label="Run Scope and SLA Audit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0077FF] to-[#00D084] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#0077FF]/20 transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[#0077FF] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 dark:focus:ring-offset-slate-900"
            >
              {isAuditing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Auditing Clauses &amp; SLA...
                </>
              ) : (
                <>
                  Run Scope &amp; SLA Audit
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* STEP 3 — Audit Verdict & Financial Impact Dashboard */}
        {auditResult && (
          <section
            ref={resultsRef}
            aria-label="Step 3: Audit Verdict and Financial Impact"
            className="scroll-mt-24 space-y-6 border-t border-slate-200/90 pt-6 pb-10 dark:border-slate-800"
          >
            {/* Step 3 Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-6">
              <div className="flex items-center gap-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0077FF] to-[#00D084] text-sm font-bold text-white shadow-xs">
                  3
                </span>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                    Audit Verdict &amp; Financial Impact
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Project:{" "}
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {auditResult.project_name}
                    </span>
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold tracking-wide ${
                  RISK_BADGE_STYLES[auditResult.metrics.risk_level]
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {auditResult.metrics.risk_level} RISK
              </span>
            </div>

            {/* 4 Distinct KPI Stat Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* 1. Unbilled Scope Creep */}
              <div
                className={`rounded-2xl border border-l-4 p-5 shadow-sm ${
                  auditResult.metrics.unbilled_revenue_loss > 0
                    ? "border-slate-200/90 border-l-rose-500 bg-white dark:border-slate-800 dark:border-l-rose-500 dark:bg-slate-900"
                    : "border-slate-200/90 border-l-emerald-500 bg-white dark:border-slate-800 dark:border-l-emerald-500 dark:bg-slate-900"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    Unbilled Scope Creep
                  </span>
                  <IndianRupee
                    aria-hidden="true"
                    className={`h-4 w-4 ${
                      auditResult.metrics.unbilled_revenue_loss > 0
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  />
                </div>
                <p
                  className={`mt-2 text-2xl font-extrabold tracking-tight ${
                    auditResult.metrics.unbilled_revenue_loss > 0
                      ? "text-rose-700 dark:text-rose-300"
                      : "text-slate-900 dark:text-white"
                  }`}
                >
                  {formatInr(auditResult.metrics.unbilled_revenue_loss)}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Derived rate:{" "}
                  {formatInr(auditResult.metrics.derived_hourly_rate)}/hr
                </p>
              </div>

              {/* 2. Margin Erosion */}
              <div className="rounded-2xl border border-slate-200/90 border-l-4 border-l-amber-500 bg-white p-5 shadow-sm dark:border-slate-800 dark:border-l-amber-500 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    Margin Erosion
                  </span>
                  <TrendingDown
                    aria-hidden="true"
                    className={`h-4 w-4 ${
                      auditResult.metrics.margin_erosion_pct >= 20
                        ? "text-rose-600 dark:text-rose-400"
                        : auditResult.metrics.margin_erosion_pct >= 8
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {auditResult.metrics.margin_erosion_pct}%
                  </p>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    +{auditResult.metrics.total_extra_hours} hrs
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                  Rate:{" "}
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {formatInr(auditResult.metrics.derived_hourly_rate)}/hr
                  </span>{" "}
                  →{" "}
                  <span
                    className={`font-semibold ${
                      auditResult.metrics.effective_hourly_rate <
                      auditResult.metrics.derived_hourly_rate
                        ? "text-rose-700 dark:text-rose-300"
                        : "text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {formatInr(auditResult.metrics.effective_hourly_rate)}/hr
                  </span>{" "}
                  effective
                </p>
              </div>

              {/* 3. Schedule Delay */}
              <div className="rounded-2xl border border-slate-200/90 border-l-4 border-l-[#0077FF] bg-white p-5 shadow-sm dark:border-slate-800 dark:border-l-[#0077FF] dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    Schedule Delay
                  </span>
                  <Clock
                    aria-hidden="true"
                    className={`h-4 w-4 ${
                      auditResult.metrics.projected_delay_days > 0
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  />
                </div>
                <p
                  className={`mt-2 text-2xl font-extrabold tracking-tight ${
                    auditResult.metrics.projected_delay_days > 0
                      ? "text-amber-800 dark:text-amber-300"
                      : "text-emerald-700 dark:text-emerald-300"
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
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {auditResult.metrics.projected_delay_days > 0
                    ? "Schedule slip / compression detected"
                    : "Within contracted delivery window"}
                </p>
              </div>

              {/* 4. SLA Health Score */}
              <div className="rounded-2xl border border-slate-200/90 border-l-4 border-l-[#00D084] bg-white p-5 shadow-sm dark:border-slate-800 dark:border-l-[#00D084] dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    SLA Health Score
                  </span>
                  <ShieldAlert
                    className="h-4 w-4 text-[#0077FF]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {auditResult.metrics.sla_health_score}{" "}
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      / 100
                    </span>
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      RISK_BADGE_STYLES[auditResult.metrics.risk_level]
                    }`}
                  >
                    {auditResult.metrics.risk_level}
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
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
                {auditResult.metrics.revision_overrun_count > 0 && (
                  <p className="mt-2 text-xs font-medium text-amber-800 dark:text-amber-300">
                    Revisions: {auditResult.metrics.revision_rounds_detected}{" "}
                    used / {allowedRevisionsFromResult} allowed
                  </p>
                )}
              </div>
            </div>

            {/* Two-Column Output Split: 7 Cols Findings + 5 Cols Reply */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left 7 Columns — Clause-by-Clause Findings */}
              <div className="space-y-4 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Clause-by-Clause Findings ({auditResult.items.length})
                  </h3>
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    Mapped against signed SOW
                  </span>
                </div>

                {auditResult.items.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-6 text-center text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                    No discrete requests were extracted from the client thread.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {auditResult.items.map((item, idx) => {
                      const style = CLASSIFICATION_STYLES[item.classification];
                      return (
                        <article
                          key={`${item.request_summary}-${idx}`}
                          className={`rounded-2xl border border-slate-200/90 border-l-4 ${style.borderAccent} bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                              {item.request_summary}
                            </h4>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.badgeClass}`}
                              >
                                {item.classification === "IN_SCOPE" ? (
                                  <CheckCircle2
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <AlertTriangle
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                )}
                                {style.label}
                              </span>
                              {item.is_revision_request && (
                                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-600/20 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-500/30">
                                  Revision Round
                                </span>
                              )}
                              {item.estimated_extra_hours > 0 && (
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                  +{item.estimated_extra_hours} hrs
                                </span>
                              )}
                              {item.schedule_impact_days > 0 && (
                                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30">
                                  +{item.schedule_impact_days}{" "}
                                  {item.schedule_impact_days === 1
                                    ? "day"
                                    : "days"}
                                </span>
                              )}
                            </div>
                          </div>

                          <blockquote className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs italic text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
                            &ldquo;{item.client_quote}&rdquo;
                          </blockquote>

                          <div className="mt-3 space-y-1.5 text-xs">
                            <p className="text-slate-600 dark:text-slate-300">
                              <span className="font-semibold text-slate-800 dark:text-slate-100">
                                SOW Reference:{" "}
                              </span>
                              <span className="font-medium text-[#0062D1] dark:text-[#66B2FF]">
                                {item.sow_clause_reference}
                              </span>
                            </p>
                            <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                              {item.reasoning}
                            </p>
                            {item.hidden_dependencies &&
                              item.hidden_dependencies.length > 0 && (
                                <div className="pt-1.5">
                                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                                    Hidden Work Uncovered:
                                  </p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {item.hidden_dependencies.map(
                                      (dep, depIdx) => (
                                        <span
                                          key={`${dep}-${depIdx}`}
                                          className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                        >
                                          {dep}
                                        </span>
                                      )
                                    )}
                                  </div>
                                </div>
                              )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right 5 Columns — Ready-to-Send Client Reply Card */}
              <div className="lg:col-span-5">
                <div className="sticky top-20 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0077FF]/10 text-[#0077FF] dark:bg-[#0077FF]/20 dark:text-[#66B2FF]">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Polite Change Request Reply
                      </h3>
                    </div>
                  </div>

                  <p className="mb-3 text-xs text-slate-600 dark:text-slate-300">
                    Review or customize this SOW-cited client response before
                    sending.
                  </p>

                  <label htmlFor="draft-client-reply" className="sr-only">
                    Editable drafted client reply
                  </label>
                  <textarea
                    id="draft-client-reply"
                    rows={15}
                    value={draftReply}
                    onChange={(e) => {
                      setDraftReply(e.target.value);
                      setCopied(false);
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm leading-relaxed text-slate-800 transition focus:border-[#0077FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0077FF]/25 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200 dark:focus:bg-slate-950"
                  />

                  <button
                    type="button"
                    onClick={handleCopyReply}
                    disabled={!draftReply.trim()}
                    aria-label="Copy drafted client reply to clipboard"
                    className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      copied
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-gradient-to-r from-[#0077FF] to-[#00D084] text-white shadow-sm hover:opacity-95"
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        Copy Email Reply
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-5 dark:border-slate-800 dark:bg-[#0B1120]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-600 dark:text-slate-300 sm:flex-row sm:px-6 lg:px-8">
          <p>DealGuard — Audit Workspace</p>
          <p>Supports .txt &amp; .eml SOW and communication uploads</p>
        </div>
      </footer>
    </div>
  );
}
