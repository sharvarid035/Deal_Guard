import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  FileSearch,
  IndianRupee,
  MailCheck,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#0B1120] dark:text-slate-100">
      <main id="main-content">
      {/* SCROLL 1 — HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#0B1120]">
        {/* Subtle diagonal blue-to-emerald glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[520px] -rotate-12 rounded-full bg-gradient-to-br from-[#0077FF]/12 via-[#00A8C6]/10 to-[#00D084]/14 blur-3xl dark:from-[#0077FF]/20 dark:to-[#00D084]/15"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
          {/* Left Column: Headline, 2-sentence intro, CTAs */}
          <div className="lg:col-span-6">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#0077FF]/20 bg-[#0077FF]/5 px-3.5 py-1 text-xs font-semibold text-[#0062D1] dark:border-[#00D084]/30 dark:bg-[#0077FF]/15 dark:text-[#66B2FF]">
              <Sparkles className="h-3.5 w-3.5 text-[#00D084]" />
              Built for Indian Agencies, Vendors &amp; B2B Teams
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:leading-[1.12]">
              Stop Silent Scope Creep.
              <span className="mt-1 block bg-gradient-to-r from-[#0077FF] to-[#00D084] bg-clip-text text-transparent">
                Protect Every Deal.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              DealGuard compares your signed Statement of Work (SOW) against
              messy client emails and WhatsApp threads to catch unbilled extra
              work before you lose money. Get exact rupee leakage math and a
              polite, clause-backed Change Request reply in seconds.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/audit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0077FF] to-[#00D084] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#0077FF]/20 transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[#0077FF] focus:ring-offset-2 dark:focus:ring-offset-[#0B1120] sm:text-base"
              >
                Use DealGuard Now
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:text-base"
              >
                See How It Works
              </a>
            </div>
          </div>

          {/* Right Column: Slightly angled live UI preview card */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              {/* Diagonal gradient backing card */}
              <div
                aria-hidden="true"
                className="absolute -inset-2 -rotate-2 rounded-3xl bg-gradient-to-br from-[#0077FF]/25 via-[#00A8C6]/20 to-[#00D084]/25 blur-sm dark:from-[#0077FF]/30 dark:to-[#00D084]/25"
              />

              <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-xl transition-transform duration-300 lg:rotate-1 lg:hover:rotate-0 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                {/* Preview Card Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Live SOW vs. Email Audit
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      FinServe Corporate Website &amp; Portal
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/30">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Unbilled Scope Creep: +₹18,500 detected
                  </span>
                </div>

                {/* SOW vs Client Snippet Comparison */}
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0077FF] dark:text-[#66B2FF]">
                      Signed SOW — Clause 2 (Exclusions)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      &ldquo;One standard Contact Us form via SMTP. No payment
                      gateway, user authentication, or third-party integrations
                      included.&rdquo;
                    </p>
                  </div>

                  <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 p-3.5 dark:border-rose-900/60 dark:bg-rose-950/30">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                        Client Email Thread — Out-of-Scope Ask
                      </p>
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-900/60 dark:text-rose-200">
                        +24 hrs
                      </span>
                    </div>
                    <p className="mt-1 text-xs italic leading-relaxed text-slate-800 dark:text-slate-200">
                      &ldquo;...please integrate Razorpay payment gateway
                      checkout on the Advisory Services page before go-live so
                      we stay on budget.&rdquo;
                    </p>
                  </div>
                </div>

                {/* Mini Metrics Footer */}
                <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60">
                    <p className="text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                      Leakage
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-rose-600 dark:text-rose-400">
                      ₹18,500
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60">
                    <p className="text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                      Delay Risk
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-amber-700 dark:text-amber-300">
                      +4 Days
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60">
                    <p className="text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                      SLA Health
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                      62 / 100
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL 2 — HOW IT WORKS (DIAGONAL BLUE/GREEN ACCENT SECTION) */}
      <section
        id="how-it-works"
        className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-[#0077FF]/[0.05] via-white to-[#00D084]/[0.08] py-16 dark:border-slate-800 dark:from-[#0077FF]/10 dark:via-[#0B1120] dark:to-[#00D084]/10 sm:py-20"
      >
        {/* Diagonal accent stripe */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0077FF] to-[#00D084]"
        />

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Visual Card: 3 Status Badges */}
          <div className="order-2 lg:order-1 lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Every Client Ask Categorized
                </span>
                <span className="rounded-full bg-gradient-to-r from-[#0077FF]/10 to-[#00D084]/15 px-2.5 py-0.5 text-xs font-semibold text-[#0062D1] dark:text-[#66B2FF]">
                  3-Tier Classification
                </span>
              </div>

              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      In Scope
                    </span>
                    <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                      Minor copy &amp; footer SEBI registration update
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      Covered under Clause 4 (2 included revision rounds)
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    ₹0 extra
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/70 dark:text-amber-200">
                      <Clock className="h-3.5 w-3.5" />
                      Timeline Risk
                    </span>
                    <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                      Move production go-live up by 4 calendar days
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      Compresses Clause 3 (20-day delivery SLA)
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/70 dark:text-amber-200">
                    +4 days
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-900/60 dark:bg-rose-950/30">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800 dark:bg-rose-900/70 dark:text-rose-200">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Unbilled Scope Creep
                    </span>
                    <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                      Razorpay checkout &amp; full Marathi language toggle
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      Excluded under Clause 1 &amp; Clause 2
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800 dark:bg-rose-900/70 dark:text-rose-200">
                    +32 hrs
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Copy & 3 Checkmarked Bullets */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0077FF] dark:text-[#00D084]">
              How DealGuard Works
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              One Contract. Zero Unpaid Surprises.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Client requests rarely arrive as formal Change Requests—they hide
              inside casual emails and late-night WhatsApp messages. DealGuard
              turns messy threads into objective, clause-referenced audit
              evidence.
            </p>

            <ul className="mt-6 space-y-4">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0077FF] to-[#00D084] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-base">
                  Paste your signed SOW and messy client email or WhatsApp
                  thread
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0077FF] to-[#00D084] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-base">
                  Automatically spot out-of-scope requests, revision cap
                  overruns, and timeline risks
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0077FF] to-[#00D084] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-base">
                  Get exact rupee loss math and a polite, ready-to-send Change
                  Request reply
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* SCROLL 3 — BUILT FOR REAL B2B WORKFLOWS (3 COMPACT FEATURE CARDS) */}
      <section className="border-b border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-[#0B1120] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0077FF] dark:text-[#00D084]">
              Built for Real B2B Workflows
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              From Raw Threads to Margin Protection
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Designed for IT agencies, custom packaging suppliers, and B2B
              logistics teams managing tight SLAs.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Feature 1 */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0077FF] to-[#00A8C6] text-white shadow-sm">
                <FileSearch className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Clause-by-Clause AI Check
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Extracts every discrete client ask, quotes the exact message
                line, and pairs it with the matching or violated SOW clause and
                revision allowance.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0099FF] to-[#00D084] text-white shadow-sm">
                <Calculator className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Deterministic Margin &amp; Delay Math
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                No hallucinated numbers—our Python risk engine calculates
                derived INR hourly rates, unbilled revenue loss, margin erosion
                %, and SLA health score deterministically.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#00B894] to-[#00D084] text-white shadow-sm">
                <MailCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Instant Polite Pushback Email
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Generates a firm, diplomatic Change Request reply citing exact
                SOW clauses—editable in place with one-click copy so you keep
                client trust intact.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL 4 — BOTTOM CALL-TO-ACTION BANNER */}
      <section className="px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-[#0077FF] via-[#00A8C6] to-[#00D084] p-8 text-white shadow-xl sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                <IndianRupee className="h-3.5 w-3.5" />
                Ready with 3 Built-In Indian B2B Presets
              </div>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
                Catch hidden scope creep in under 30 seconds.
              </h2>
              <p className="mt-2 text-sm text-white/90 sm:text-base">
                Test a real Web Agency, Packaging Vendor, or Cold-Chain
                Logistics SLA—or paste your own contract and email thread right
                away.
              </p>
            </div>

            <Link
              href="/audit"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-slate-100 sm:text-base"
            >
              Open DealGuard Workspace
              <ArrowRight className="h-4 w-4 text-[#0077FF]" />
            </Link>
          </div>
        </div>
      </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-6 dark:border-slate-800 dark:bg-[#0B1120]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-600 dark:text-slate-300 sm:flex-row sm:px-6 lg:px-8">
          <p>DealGuard — B2B Contract &amp; Scope-Creep Radar</p>
          <p>Deterministic SLA &amp; INR Leakage Auditing</p>
        </div>
      </footer>
    </div>
  );
}
