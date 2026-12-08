# DealGuard — AI-Powered B2B Scope-Creep & SLA Risk Radar

DealGuard compares signed Statements of Work (SOWs) against messy client email and WhatsApp threads to detect unbilled scope creep, revision-cap overruns, hidden technical dependencies, and margin erosion before delivery begins. It pairs structured Gemini contract extraction with a deterministic financial risk engine to quantify rupee leakage and generate a polite, clause-cited Change Request reply.

---

## 1. Chosen Vertical

**Industries** — B2B Commercial Operations, MSMEs, Service Agencies & Supply Vendors

---

## 2. Problem Identified

Fixed-scope, fixed-budget B2B service agencies, custom manufacturers, and supply vendors routinely lose project margin without realizing it until delivery is complete:

- **Cumulative Micro-Creep ("Death by 1,000 Paper Cuts"):** Small 1–3 hour "quick tweaks" scattered across multi-day email and WhatsApp threads (extra widgets, mid-route stops, ad-hoc proof samples) silently erode delivery capacity and profitability.
- **Implicit / Hidden Dependencies:** Casual client phrasing (e.g., *"auto-send a GST-compliant PDF invoice after booking"*, *"unique batch QR codes linking to lab results"*, or *"WhatsApp temperature excursion alerts"*) hides multi-hour engineering or operational subtasks that violate fine-print SOW exclusions.
- **Lost Revision Cap Tracking:** Discrete feedback rounds spread across long communication threads exceed contracted revision limits (`included_revisions`) without triggering formal Change Requests.

---

## 3. Target Audience

- **Small & Mid-Sized IT, Web, and Design Agencies** managing fixed-fee web/software SOWs and staging feedback rounds.
- **Custom Packaging & Manufacturing Vendors** handling artwork/dieline sign-offs, print upgrades, and multi-warehouse dispatch terms.
- **B2B Logistics & Cold-Chain Contractors** enforcing loading/detention windows, route SLAs, and proof-of-delivery (POD) workflows.

---

## 4. Proposed Solution & Key Features

- **SaaS Landing Page (`/`) & Guided 3-Step Audit Workspace (`/audit`):**
  - Clean 4-scroll SaaS overview on `/` (`frontend/src/app/page.tsx`) with Light/Dark theme persistence (`frontend/src/components/ThemeProvider.tsx`) and sticky global navigation (`frontend/src/components/Navbar.tsx`).
  - Guided 3-step workspace on `/audit` (`frontend/src/app/audit/page.tsx`):
    - **Step 1 — Contract Baseline:** Editable project name, contract value (`₹`), timeline (days), and free revisions allowed.
    - **Step 2 — Dual Document Panels:** Side-by-side comparison of the **Signed Statement of Work (`2A`)** and **Client Emails & Chat Thread (`2B`)**, with direct **`.txt` / `.eml` file upload** support (`FileReader`) and raw email header normalization.
    - **Step 3 — Audit Verdict & Financial Impact:** KPI cards, clause-by-clause findings feed, and an editable Change Request reply box with one-click copy.
- **2 Pre-Loaded Raw-Thread B2B Scenarios (`backend/presets.py`):**
  - **Web Agency (Gmail Thread) (`web_agency`):** *FinServe Corporate Website & Portal* (`₹1,20,000`, `20 days`, `2` revisions) — forwarded Gmail thread with boilerplate routing headers, scattered revision rounds, floating widget micro-creep, launch compression, and buried Razorpay + GST PDF invoice dependencies.
  - **Packaging Vendor (WhatsApp Export) (`packaging_vendor`):** *EcoPack Custom Festive Corrugated Boxes* (`₹2,40,000`, `15 days`, `1` revision) — raw WhatsApp `.txt` export with revision cap overrun, Spot-UV metallic gold foiling upgrade, GS1 barcode stickering, and split 3-warehouse delivery within the original 15-day window.
- **Clause-by-Clause AI Extraction + Deterministic Risk Engine:**
  - Surfaces **Unbilled Scope Creep (`₹`)**, **Margin Erosion (`%`)** with **Hourly Rate Collapse** (`Contracted Rate → Actual Effective Rate`), **Schedule Delay (Days)**, **SLA Health Score (`0–100`)**, **Revision Overrun Counts**, **Hidden Work Uncovered** dependency chips, and an editable **Polite Change Request Reply**.

---

## 5. Approach, Architecture & Underlying Logic

### System Architecture

```text
+-----------------------------------+        GET /api/presets        +-----------------------------------+
|      Next.js Frontend (App)       | -----------------------------> |      FastAPI Backend (API)        |
|  - / (SaaS Landing Page)          |                                |  - GET /health                    |
|  - /audit (3-Step Audit UI)       |        POST /api/audit         |  - GET /api/presets               |
|  - Light/Dark Theme + Navbar      | -----------------------------> |  - POST /api/audit                |
+-----------------------------------+ <----------------------------- +-----------------------------------+
                                           AuditResponse (JSON)                        |
                                                                                       v
                                                                     +-----------------------------------+
                                                                     |  Stage 1: Gemini AI Auditor       |
                                                                     |  (backend/ai_auditor.py)          |
                                                                     |  - gemini-2.5-flash               |
                                                                     |  - 2x retry + 503 fallback to     |
                                                                     |    gemini-2.5-flash-lite          |
                                                                     |  - Structured GeminiAuditExtraction|
                                                                     +-----------------------------------+
                                                                                       |
                                                                                       v
                                                                     +-----------------------------------+
                                                                     |  Stage 2: Deterministic Engine    |
                                                                     |  (backend/risk_engine.py)         |
                                                                     |  - Chronological revision cap     |
                                                                     |  - Rate collapse & leakage math   |
                                                                     |  - SLA Health Score & Risk Level  |
                                                                     +-----------------------------------+
```

### Stage 1 — Structured Clause & Dependency Extraction (`backend/ai_auditor.py`)

- Normalizes raw `.eml` / Gmail threads via `_normalize_raw_thread` (stripping boilerplate routing headers such as `Message-ID:`, `MIME-Version:`, `Content-Type:`, and `X-...` while keeping senders, timestamps, and message bodies).
- Uses the `google-genai` SDK (`gemini-2.5-flash`) with `response_mime_type="application/json"` and `response_schema=GeminiAuditExtraction` (`backend/schemas.py`).
- Resilient against transient `503 UNAVAILABLE`, `429 RESOURCE_EXHAUSTED`, or timeout spikes: tries `["gemini-2.5-flash", "gemini-2.5-flash-lite"]` with up to 2 attempts per model (`asyncio.sleep(1.5)`), and falls back gracefully to `_deterministic_fallback_audit` if all Gemini attempts fail.
- Extracts every discrete client request in strict chronological order with:
  - `request_summary`, exact `client_quote`, and matched/violated `sow_clause_reference`
  - `classification`: `"IN_SCOPE"`, `"TIMELINE_RISK"`, or `"SCOPE_CREEP"`
  - `is_revision_request` (`bool`) for feedback round tracking
  - `hidden_dependencies` (`list[str]`) for buried engineering/operational subtasks
  - `estimated_extra_hours` and `schedule_impact_days`

### Stage 2 — Stateful Deterministic Financial & SLA Engine (`backend/risk_engine.py`)

1. **Chronological Revision Cap Enforcement:** Iterates through extracted items in order, counting `is_revision_request == True`. Once the count exceeds `included_revisions`, any overrun item is automatically overridden to `"SCOPE_CREEP"`, assigned at least `3.0` hours if `estimated_extra_hours == 0`, and tagged with `"[Auto-flagged: Exceeds contracted revision cap]"`.
2. **Financial Leakage & Rate Collapse Formulas (8 hrs/day baseline):**
   - `derived_hourly_rate = round(base_budget / (base_days * 8), 2)`
   - `total_extra_hours = round(sum(estimated_extra_hours for items where classification != "IN_SCOPE"), 2)`
   - `unbilled_revenue_loss = round(total_extra_hours * derived_hourly_rate, 2)`
   - `margin_erosion_pct = round((unbilled_revenue_loss / base_budget) * 100, 1)`
   - `effective_hourly_rate = round(base_budget / ((base_days * 8) + total_extra_hours), 2)`
   - `projected_delay_days = sum(schedule_impact_days for items where classification != "IN_SCOPE")`
3. **SLA Health Score (`0–100`) & Risk Level:**
   - Starts at `100`, deducts `15` per `SCOPE_CREEP` item, `8` per `TIMELINE_RISK` item, and `int(margin_erosion_pct * 0.5)`, clamped to `[0, 100]`.
   - `"HIGH"` if `sla_health_score < 55` or `margin_erosion_pct >= 20.0`; `"MEDIUM"` if `sla_health_score < 80` or `margin_erosion_pct >= 8.0`; `"LOW"` otherwise.

### Stage 3 — Commercial Pushback Drafting

- Generates `draft_client_reply`: a polite, firm B2B response acknowledging in-scope items positively, citing specific SOW clauses (plus revision overruns and hidden dependencies) for out-of-scope or timeline-risk asks, and proposing a clear Change Request addendum.

---

## 6. Technology Stack

- **Frontend:** Next.js `16.5.1` (App Router), React `19`, TypeScript, Tailwind CSS v4, Lucide React (`lucide-react`)
- **Backend:** Python, FastAPI, Pydantic v2, Uvicorn, `python-dotenv`
- **AI Layer:** Google Gemini API (`google-genai`, `gemini-2.5-flash` / `gemini-2.5-flash-lite`)
- **Hosting:** Vercel (Frontend) & Render (Backend)

---

## 7. Live Deployment Links

- **Live Web Application (Vercel):** https://deal-guard-pink.vercel.app
- **Backend API Health Check (Render):** https://deal-guard-9d8k.onrender.com/health
- **Interactive API Docs (Swagger UI):** https://deal-guard-9d8k.onrender.com/docs
- **GitHub Repository:** https://github.com/sharvarid035/Deal_Guard

---

## 8. Local Setup & Deployment Instructions

### Local Development

#### 1. Backend (FastAPI)

Run from the repository root (`Deal_Gaurd/`):

```bash
pip install -r backend/requirements.txt
```

Create a `.env` file in the repository root (never commit `.env`):

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the FastAPI server:

```bash
python -m uvicorn backend.main:app --reload --port 8000
```

Verify health check at `http://localhost:8000/health` (`{"status": "ok"}`).

#### 2. Frontend (Next.js)

In a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env.local` (optional if using the default `http://localhost:8000`):

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the Next.js development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

#### 3. Running Automated Tests

Backend (`pytest` + `httpx`):

```bash
pytest backend/tests
```

Frontend (`Vitest` + Testing Library):

```bash
npm --prefix frontend test
```

---

### Production Deployment (Render + Vercel)

#### Render (Backend Web Service)
- **Root Directory:** `.` (repository root)
- **Build Command:** `pip install -r backend/requirements.txt`
- **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/health`
- **Environment Variable:** `GEMINI_API_KEY`

#### Vercel (Frontend)
- **Root Directory:** `frontend`
- **Framework Preset:** Next.js
- **Build Command:** `npm run build`
- **Environment Variable:** `NEXT_PUBLIC_API_URL=https://<your-render-service>.onrender.com`

---

## 9. Assumptions & Limitations

- Uses a standard **8-hour productive workday** baseline (`base_days * 8`) to derive contracted and effective hourly burn rates.
- Defaults to **Indian Rupees (`₹` / INR)** for MSME, agency, and supply-vendor contract pricing.
- Render free-tier web services may spin down when idle, causing a ~30-second cold start on the first API request (the frontend includes a built-in fallback demo preset so the workspace remains interactive immediately).
- Auto-drafted Change Request replies are designed for **human-in-the-loop review and editing** in the workspace before sending to clients.
