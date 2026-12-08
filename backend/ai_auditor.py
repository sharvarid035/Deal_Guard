"""Gemini-powered SOW auditor with retry, model fallback, and local heuristics."""

import asyncio
import os
import re
from dataclasses import dataclass

from dotenv import load_dotenv
from google import genai
from google.genai import types

from backend.schemas import AuditRequest, ExtractedClauseItem, GeminiAuditExtraction

load_dotenv()

MODEL_NAME = "gemini-2.5-flash"
MODEL_FALLBACK_ORDER = ["gemini-2.5-flash", "gemini-2.5-flash-lite"]
MAX_ATTEMPTS_PER_MODEL = 2
RETRY_BACKOFF_SECONDS = 1.5

SYSTEM_INSTRUCTION = """You are DealGuard, an expert B2B Contract & Statement of Work (SOW) Auditor for Indian vendors, agencies, and service providers.

Your task is to audit a client communication thread (emails, chats, or meeting notes) against the signed Statement of Work (SOW) and contract parameters.

Rules:
1. Extract EVERY discrete client request, feedback round, approval, or proposed change in strict chronological order as they appear in `chat_log`.
2. Map each request directly against the SOW clauses, respecting the contracted `included_revisions` allowance, `base_days`, and deliverables.
3. Quote the exact relevant snippet from `chat_log` in `client_quote`.
4. Cite the exact matching or violated clause from `sow_text` in `sow_clause_reference` (or `"Not covered in SOW"` if absent from the SOW).
5. Detect **Cumulative Micro-Creep**: Do NOT ignore small 1–3 hour "quick tweaks" scattered across multi-day messages (e.g., extra animations, minor new sections, extra drop stops, ad-hoc reports). Extract each one separately with realistic `estimated_extra_hours` (`1.0` to `3.0`+ hours) if it falls outside the SOW or exceeds revision rounds.
6. Detect **Implicit / Hidden Dependencies**: Whenever a casual client request hides complex engineering, production, or operational sub-tasks (e.g., `"send GST invoice after booking"` -> `["Payment gateway integration", "Webhook listener", "GST tax calculation", "PDF invoice generator", "Automated email dispatch"]`), list each concrete hidden sub-task in `hidden_dependencies` and factor them into `estimated_extra_hours` and `schedule_impact_days`. Leave `hidden_dependencies` as `[]` if none exist.
7. Track **Chronological Revision Rounds**: Set `is_revision_request=True` for every discrete round of client copy, UI/layout, artwork, dieline, or route/SLA feedback. Set `is_revision_request=False` for brand-new feature requests, delivery compression asks, or operational scope expansions that are not feedback rounds. Keep items ordered chronologically so the downstream risk engine can enforce `included_revisions` deterministically.
8. Classify each item strictly as one of:
   - `"IN_SCOPE"`: Explicitly covered by the SOW and within the included revision rounds and contracted timeline. Set `estimated_extra_hours` to `0.0` and `schedule_impact_days` to `0`.
   - `"TIMELINE_RISK"`: Work or delivery date changes that compress the contracted `base_days` schedule, alter SLA windows/detention limits, or threaten delivery milestones without adding new features. Estimate realistic extra effort hours (`estimated_extra_hours >= 0`) and `schedule_impact_days >= 0` (use days compressed or delay days).
   - `"SCOPE_CREEP"`: New features, material/finish upgrades, extra deliverables, extra locations, manual workflows, micro-creep outside SOW, or revisions exceeding `included_revisions`. Estimate realistic `estimated_extra_hours > 0` and `schedule_impact_days >= 0`.
9. Provide concise, objective 1-2 sentence `reasoning` referencing the SOW terms.
10. Draft `draft_client_reply`: Write a polite, firm, executive-ready B2B email response addressed to the client contact (if named). Acknowledge in-scope items positively, cite specific SOW clauses (and any revision-cap overruns or hidden technical/operational dependencies) for every `TIMELINE_RISK` or `SCOPE_CREEP` item, and propose a clear Change Request (CR) / addendum with updated timeline and commercials without sounding hostile. If all items are `IN_SCOPE`, confirm that all requests are covered under the current SOW and timeline.
"""


@dataclass(frozen=True)
class _HeuristicRule:
    """Rule definition mapping client request patterns to SOW scope classifications."""

    summary: str
    keywords: tuple[str, ...]
    classification: str
    sow_hints: tuple[str, ...]
    extra_hours: float
    delay_days: int
    reasoning: str
    hidden_dependencies: tuple[str, ...] = ()
    is_revision: bool = False


_HEURISTIC_RULES: tuple[_HeuristicRule, ...] = (
    _HeuristicRule(
        summary="Payment gateway & automated GST invoicing integration",
        keywords=(
            "payment gateway",
            "razorpay",
            "gst invoice",
            "gst-compliant",
            "pdf invoice",
            "paid 1-on-1",
            "paid consultation",
            "checkout",
        ),
        classification="SCOPE_CREEP",
        sow_hints=("payment", "invoicing", "lead capture", "exclusions", "clause 2"),
        extra_hours=24.0,
        delay_days=4,
        reasoning=(
            "Online payment processing and automated GST invoice generation are outside "
            "the contracted deliverables and explicitly excluded in the SOW."
        ),
        hidden_dependencies=(
            "Payment gateway & checkout flow",
            "Webhook signature verification",
            "Automated GST tax calculation",
            "PDF invoice generator & SMTP dispatch",
        ),
    ),
    _HeuristicRule(
        summary="Third-party CRM / ERP sync integration",
        keywords=("zoho crm", "crm", "erp", "webhook", "sync every booking"),
        classification="SCOPE_CREEP",
        sow_hints=("crm", "erp", "integration", "exclusions", "clause 2"),
        extra_hours=10.0,
        delay_days=2,
        reasoning=(
            "Synchronizing lead or booking records with an external CRM/ERP requires "
            "API integration work not covered in the base SOW."
        ),
        hidden_dependencies=(
            "OAuth/API key integration",
            "Field mapping & retry queue",
        ),
    ),
    _HeuristicRule(
        summary="Multilingual localization / language toggle",
        keywords=("marathi", "multilingual", "language toggle", "translated"),
        classification="SCOPE_CREEP",
        sow_hints=("english only", "multilingual", "deliverables", "clause 1"),
        extra_hours=16.0,
        delay_days=3,
        reasoning=(
            "Adding a secondary language view across pages violates the English-only "
            "deliverable scope defined in the SOW."
        ),
        hidden_dependencies=(
            "i18n routing & locale switcher",
            "Multi-page translated layout QA",
        ),
    ),
    _HeuristicRule(
        summary="Spot-UV / metallic gold foiling or wet-proof finish upgrade",
        keywords=(
            "spot-uv",
            "foiling",
            "gold foil",
            "metallic",
            "wet-proof",
            "sample boxes",
        ),
        classification="SCOPE_CREEP",
        sow_hints=("matte", "finish", "artwork", "dieline", "clause 1", "clause 2"),
        extra_hours=12.0,
        delay_days=3,
        reasoning=(
            "Specialty embellishments and physical wet-proof samples go beyond the "
            "standard CMYK matte finish and digital proof specified in the SOW."
        ),
        hidden_dependencies=(
            "Custom Spot-UV & foil die tooling",
            "Secondary press calibration & curing",
        ),
    ),
    _HeuristicRule(
        summary="Batch QR code microsite & individual barcode stickering",
        keywords=("qr code", "lab-test", "barcode", "gs1", "sticker", "paste individual"),
        classification="SCOPE_CREEP",
        sow_hints=("qr", "barcode", "labeling", "stickering", "clause 2", "clause 4"),
        extra_hours=16.0,
        delay_days=3,
        reasoning=(
            "Variable QR/barcode generation, hosted verification pages, and manual SKU "
            "stickering are explicitly excluded from the base production contract."
        ),
        hidden_dependencies=(
            "Variable-data QR print plates",
            "Hosted lab-test authenticity page",
            "Manual SKU sticker application across batch",
        ),
    ),
    _HeuristicRule(
        summary="Split multi-location delivery or uncontracted route stops",
        keywords=(
            "split",
            "three locations",
            "warehouse",
            "multi-location",
            "re-route",
            "mid-route",
            "bhosari",
            "extra stop",
        ),
        classification="SCOPE_CREEP",
        sow_hints=("single-point", "delivery", "bhiwandi", "milk-run", "clause 3", "clause 4"),
        extra_hours=12.0,
        delay_days=2,
        reasoning=(
            "Multi-location drop-shipping or additional route stops deviate from the "
            "single-point delivery / fixed milk-run route in the SOW."
        ),
        hidden_dependencies=(
            "Multi-hub dispatch & manifest planning",
            "Additional transit & unloading coordination",
        ),
    ),
    _HeuristicRule(
        summary="Automated temperature telemetry alerts & crate POD scanning",
        keywords=(
            "temperature",
            "excursion",
            "alerts",
            "whatsapp every",
            "pod",
            "scan every",
            "crate barcode",
        ),
        classification="SCOPE_CREEP",
        sow_hints=("telemetry", "challan", "pod", "scanning", "clause 3", "clause 4"),
        extra_hours=14.0,
        delay_days=2,
        reasoning=(
            "Automated IoT excursion alerts and item-level barcode POD scanning violate "
            "the physical-challan and no-telemetry clauses in the SLA."
        ),
        hidden_dependencies=(
            "Reefer telemetry API polling",
            "Threshold alert & WhatsApp API setup",
            "Stop-level barcode scanning workflow",
        ),
    ),
    _HeuristicRule(
        summary="Extra return haul, weekend, or 24/7 operational coverage",
        keywords=("return trip", "evening return", "weekend", "24/7", "ad-hoc trip"),
        classification="SCOPE_CREEP",
        sow_hints=("morning milk-run", "return hauls", "clause 1", "clause 4"),
        extra_hours=16.0,
        delay_days=2,
        reasoning=(
            "Adding dedicated evening return trips or extended weekend/24/7 runs "
            "exceeds the single daily pickup loop contracted in the SLA."
        ),
        hidden_dependencies=(
            "Extended driver shift & reefer fuel",
            "Return-crate manifest reconciliation",
        ),
    ),
    _HeuristicRule(
        summary="Delivery timeline compression / accelerated deadline",
        keywords=(
            "move production launch",
            "move the production launch",
            "move launch",
            "launch up by",
            "still within the original",
            "express",
            "urgent",
            "prepone",
        ),
        classification="TIMELINE_RISK",
        sow_hints=("timeline", "calendar days", "go-live", "clause 3"),
        extra_hours=8.0,
        delay_days=4,
        reasoning=(
            "Compressing the contracted delivery window reduces QA/production buffers "
            "and puts the agreed SLA milestone at risk."
        ),
        hidden_dependencies=(
            "Compressed QA & staging sign-off",
            "Parallel overtime allocation",
        ),
    ),
    _HeuristicRule(
        summary="Warehouse detention penalty waiver / loading window extension",
        keywords=("detention", "waive", "4 hours", "loading window"),
        classification="TIMELINE_RISK",
        sow_hints=("detention", "loading", "window", "clause 2"),
        extra_hours=8.0,
        delay_days=2,
        reasoning=(
            "Doubling the permissible loading window and waiving standby detention fees "
            "erodes fleet turnaround and threatens downstream dispatch SLAs."
        ),
        hidden_dependencies=(
            "Unbilled reefer standby & fuel burn",
            "Downstream plant slot delay cascade",
        ),
    ),
    _HeuristicRule(
        summary="Additional UI/feature micro-tweak outside base scope",
        keywords=(
            "floating whatsapp",
            "whatsapp chat widget",
            "dashboard",
            "quick tweak",
            "css/link tweak",
            "widget",
            "mobile",
            "design",
        ),
        classification="SCOPE_CREEP",
        sow_hints=("deliverables", "revisions", "clause 1", "clause 4"),
        extra_hours=2.5,
        delay_days=0,
        reasoning=(
            "Even small incremental UI widgets or uncontracted design tweaks accumulate "
            "unbilled engineering effort outside the base SOW deliverables."
        ),
    ),
    _HeuristicRule(
        summary="Client revision / feedback round",
        keywords=(
            "revision round",
            "schedule revision",
            "revision",
            "rework",
            "feedback",
            "adjust",
            "swap",
            "update our",
            "shift the crease",
            "re-sequence",
            "gate entry",
        ),
        classification="IN_SCOPE",
        sow_hints=("revisions", "round", "dieline", "clause 4", "clause 2"),
        extra_hours=0.0,
        delay_days=0,
        reasoning=(
            "Logged as a discrete client revision/feedback round against the "
            "contracted revision allowance in the SOW."
        ),
        is_revision=True,
    ),
)

_NOISE_LINE_PATTERNS = (
    re.compile(r"^---.*---$"),
    re.compile(r"^-{3,}\s*forwarded message\s*-{3,}$", re.IGNORECASE),
    re.compile(r"^(from|subject|to|date|sent)\s*:", re.IGNORECASE),
    re.compile(r"^on\s+.+\bwrote:\s*$", re.IGNORECASE),
    re.compile(r"^(hi|hello|dear)\b[^.!?]*[,!]$", re.IGNORECASE),
    re.compile(r"^forwarding\s+the\s+.+:$", re.IGNORECASE),
    re.compile(r"^(regards|best regards|thanks|thank you|warm regards)[,.!]?$", re.IGNORECASE),
    re.compile(r"^rohan kulkarni\b.*$", re.IGNORECASE),
)

_BOILERPLATE_EMAIL_HEADER_RE = re.compile(
    r"^(?:message-id|mime-version|content-type|content-transfer-encoding|"
    r"return-path|delivered-to|received|dkim-signature|arc-[a-z0-9-]+|"
    r"authentication-results|x-[a-z0-9-]+)\s*:",
    re.IGNORECASE,
)

_WHATSAPP_PREFIX_RE = re.compile(
    r"^\[\d{1,2}/\d{1,2}/\d{2,4},\s*\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM|am|pm)?\]\s*"
    r"[^:]{1,60}:\s*"
)


def _normalize_raw_thread(raw_text: str) -> str:
    """Strip boilerplate .eml/routing headers while keeping senders, timestamps, and text."""
    cleaned_lines: list[str] = []
    skipping_folded_header = False

    for line in raw_text.splitlines():
        stripped = line.lstrip()
        if skipping_folded_header:
            if line[:1] in (" ", "\t") and stripped:
                continue
            skipping_folded_header = False

        if _BOILERPLATE_EMAIL_HEADER_RE.match(stripped):
            skipping_folded_header = True
            continue

        cleaned_lines.append(line.rstrip())

    normalized = "\n".join(cleaned_lines)
    normalized = re.sub(r"\n{3,}", "\n\n", normalized)
    return normalized.strip()


def _build_audit_prompt(request: AuditRequest) -> str:
    """Construct the structured user prompt for Gemini SOW auditing."""
    normalized_chat = _normalize_raw_thread(request.chat_log)
    return (
        f"Project Name: {request.project_name}\n"
        f"Contracted Budget (INR): {request.base_budget:,.2f}\n"
        f"Contracted Duration (Days): {request.base_days}\n"
        f"Included Free Revisions: {request.included_revisions}\n\n"
        f"=== ORIGINAL SOW / CONTRACT CLAUSES ===\n"
        f"{request.sow_text}\n\n"
        f"=== CLIENT COMMUNICATION LOG ===\n"
        f"{normalized_chat}\n"
    )


def _is_retryable_gemini_error(exc: Exception) -> bool:
    """Return True for transient 503 overload, 429 rate-limit, or timeout errors."""
    msg = str(exc).lower()
    return any(
        token in msg
        for token in (
            "503",
            "unavailable",
            "overloaded",
            "429",
            "resource_exhausted",
            "quota",
            "rate limit",
            "timeout",
            "timed out",
        )
    )


def _extract_sow_clauses(sow_text: str) -> list[str]:
    """Split SOW text into individual clause lines or sentences."""
    clauses = [line.strip() for line in sow_text.splitlines() if line.strip()]
    return clauses or [sow_text.strip()]


def _find_matching_sow_clause(
    sow_clauses: list[str],
    hints: tuple[str, ...],
) -> str:
    """Return the best-matching SOW clause reference based on keyword overlap."""
    best_clause = ""
    best_score = 0
    for clause in sow_clauses:
        lowered = clause.lower()
        score = sum(1 for hint in hints if hint in lowered)
        if score > best_score:
            best_score = score
            best_clause = clause
    if best_score == 0 or not best_clause:
        return "Not covered in SOW"
    match = re.match(r"^(Clause\s+\d+(?:\s*\([^)]+\))?)", best_clause, re.IGNORECASE)
    if match:
        return match.group(1)
    return best_clause[:110].rstrip() + ("..." if len(best_clause) > 110 else "")


def _split_client_segments(chat_log: str) -> list[str]:
    """Break a normalized email or WhatsApp log into clean, actionable message segments."""
    raw_lines = [line.strip() for line in chat_log.splitlines() if line.strip()]
    filtered_lines: list[str] = []
    for line in raw_lines:
        unquoted = re.sub(r"^(?:>\s*)+", "", line).strip()
        if not unquoted or any(pattern.match(unquoted) for pattern in _NOISE_LINE_PATTERNS):
            continue
        without_wa = _WHATSAPP_PREFIX_RE.sub("", unquoted).strip()
        cleaned = re.sub(r"^(?:\d+[.)]\s*|[-•*]\s*)", "", without_wa).strip()
        if len(cleaned) >= 12:
            filtered_lines.append(cleaned)

    segments: list[str] = []
    for line in filtered_lines:
        # Split multi-request sentences separated by clear transition markers
        parts = re.split(
            r"(?<=[.!?])\s+(?=Also,|Finally,|Additionally,|One last thing|Plus\b)",
            line,
        )
        for part in parts:
            subparts = re.split(
                r",\s+(?=and\s+(?:waive|paste|print|split|move|integrate|sync))",
                part,
                flags=re.IGNORECASE,
            )
            for subpart in subparts:
                text = subpart.strip()
                if len(text) >= 12:
                    segments.append(text)
    return segments


def _extract_days_from_text(segment: str, default_days: int) -> int:
    """Extract an explicit schedule shift in days (e.g., 'by 4 days') or return default."""
    match = re.search(r"\bby\s+(\d+)\s*days?\b", segment, re.IGNORECASE)
    if match:
        return max(1, int(match.group(1)))
    return default_days


def _deterministic_fallback_audit(request: AuditRequest) -> GeminiAuditExtraction:
    """Local heuristic SOW-vs-message extractor used when Gemini API calls fail."""
    normalized_chat = _normalize_raw_thread(request.chat_log)
    sow_clauses = _extract_sow_clauses(request.sow_text)
    segments = _split_client_segments(normalized_chat)
    items: list[ExtractedClauseItem] = []

    for segment in segments:
        lowered = segment.lower()

        # Skip pure sign-off / wrap-up fluff with no actionable keywords
        if (
            any(
                phrase in lowered
                for phrase in ("let's wrap this", "stay on budget", "thanks for sharing")
            )
            and not any(
                kw in lowered
                for rule in _HEURISTIC_RULES
                for kw in rule.keywords
            )
        ):
            continue

        matched_rules = [
            rule
            for rule in _HEURISTIC_RULES
            if any(kw in lowered for kw in rule.keywords)
        ]

        if not matched_rules:
            # Routine status confirmation or in-scope approval
            if any(
                word in lowered
                for word in ("approve", "confirm", "ready", "accepted", "covered")
            ):
                items.append(
                    ExtractedClauseItem(
                        request_summary="Routine client confirmation / approval",
                        client_quote=segment,
                        sow_clause_reference=_find_matching_sow_clause(
                            sow_clauses, ("clause 1", "clause 2", "clause 3")
                        ),
                        classification="IN_SCOPE",
                        reasoning="Routine confirmation aligned with contracted deliverables and schedule.",
                        estimated_extra_hours=0.0,
                        schedule_impact_days=0,
                        is_revision_request=False,
                        hidden_dependencies=[],
                    )
                )
            continue

        # Handle a revision round that also embeds a micro-creep or scope ask
        revision_rule = next((r for r in matched_rules if r.is_revision), None)
        non_revision_rules = [r for r in matched_rules if not r.is_revision]

        if revision_rule and non_revision_rules:
            items.append(
                ExtractedClauseItem(
                    request_summary=revision_rule.summary,
                    client_quote=segment,
                    sow_clause_reference=_find_matching_sow_clause(
                        sow_clauses, revision_rule.sow_hints
                    ),
                    classification="IN_SCOPE",
                    reasoning=revision_rule.reasoning,
                    estimated_extra_hours=0.0,
                    schedule_impact_days=0,
                    is_revision_request=True,
                    hidden_dependencies=[],
                )
            )
            for extra_rule in non_revision_rules[:2]:
                delay = (
                    _extract_days_from_text(segment, extra_rule.delay_days)
                    if extra_rule.classification == "TIMELINE_RISK"
                    else extra_rule.delay_days
                )
                items.append(
                    ExtractedClauseItem(
                        request_summary=extra_rule.summary,
                        client_quote=segment,
                        sow_clause_reference=_find_matching_sow_clause(
                            sow_clauses, extra_rule.sow_hints
                        ),
                        classification=extra_rule.classification,
                        reasoning=extra_rule.reasoning,
                        estimated_extra_hours=extra_rule.extra_hours,
                        schedule_impact_days=delay,
                        is_revision_request=False,
                        hidden_dependencies=list(extra_rule.hidden_dependencies),
                    )
                )
        elif revision_rule:
            items.append(
                ExtractedClauseItem(
                    request_summary=revision_rule.summary,
                    client_quote=segment,
                    sow_clause_reference=_find_matching_sow_clause(
                        sow_clauses, revision_rule.sow_hints
                    ),
                    classification="IN_SCOPE",
                    reasoning=revision_rule.reasoning,
                    estimated_extra_hours=0.0,
                    schedule_impact_days=0,
                    is_revision_request=True,
                    hidden_dependencies=[],
                )
            )
        else:
            # Prefer specific rules over generic tweak/mobile/design fallback
            specific = [
                r
                for r in non_revision_rules
                if "micro-tweak" not in r.summary.lower()
            ]
            chosen_rules = specific[:2] if specific else non_revision_rules[:1]
            for rule in chosen_rules:
                delay = (
                    _extract_days_from_text(segment, rule.delay_days)
                    if rule.classification == "TIMELINE_RISK"
                    else rule.delay_days
                )
                items.append(
                    ExtractedClauseItem(
                        request_summary=rule.summary,
                        client_quote=segment,
                        sow_clause_reference=_find_matching_sow_clause(
                            sow_clauses, rule.sow_hints
                        ),
                        classification=rule.classification,
                        reasoning=rule.reasoning,
                        estimated_extra_hours=rule.extra_hours,
                        schedule_impact_days=delay,
                        is_revision_request=False,
                        hidden_dependencies=list(rule.hidden_dependencies),
                    )
                )

    if not items:
        items.append(
            ExtractedClauseItem(
                request_summary="General client communication review",
                client_quote=request.chat_log.strip()[:180],
                sow_clause_reference=_find_matching_sow_clause(
                    sow_clauses, ("clause 1",)
                ),
                classification="IN_SCOPE",
                reasoning="No explicit out-of-scope triggers detected against the SOW.",
                estimated_extra_hours=0.0,
                schedule_impact_days=0,
                is_revision_request=False,
                hidden_dependencies=[],
            )
        )

    flagged: list[tuple[ExtractedClauseItem, float]] = []
    rev_seen = 0
    for item in items:
        if item.is_revision_request:
            rev_seen += 1
            if rev_seen > request.included_revisions:
                flagged.append((item, max(item.estimated_extra_hours, 3.0)))
                continue
        if item.classification != "IN_SCOPE":
            flagged.append((item, item.estimated_extra_hours))

    if flagged:
        bullets = "\n".join(
            f"- {item.request_summary} ({item.sow_clause_reference}; est. +{hrs} hrs)"
            for item, hrs in flagged
        )
        draft_reply = (
            f"Hi Team,\n\n"
            f"Thank you for sharing your latest updates on {request.project_name}. "
            f"We are glad to proceed with all items covered under our signed Statement of Work.\n\n"
            f"Upon reviewing your thread against our agreed SOW clauses (including the "
            f"{request.included_revisions}-round revision allowance and {request.base_days}-day timeline), "
            f"the following items fall outside the original scope or impact the delivery SLA:\n"
            f"{bullets}\n\n"
            f"To keep delivery quality intact without delaying core milestones, we recommend issuing "
            f"a quick Change Request (CR) addendum covering the incremental effort and adjusted timeline. "
            f"Please let us know if you would like us to send the CR estimate today.\n\n"
            f"Best regards,\nDelivery Team"
        )
    else:
        draft_reply = (
            f"Hi Team,\n\n"
            f"Thank you for the updates on {request.project_name}. We have reviewed your requests "
            f"against our signed Statement of Work and confirm they are covered within our agreed "
            f"scope and {request.base_days}-day delivery schedule.\n\n"
            f"Best regards,\nDelivery Team"
        )

    return GeminiAuditExtraction(items=items, draft_client_reply=draft_reply)


async def run_gemini_audit(request: AuditRequest) -> GeminiAuditExtraction:
    """Run structured Gemini contract audit with retry, model fallback, and local heuristic fallback."""
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or not api_key.strip():
        return _deterministic_fallback_audit(request)

    try:
        client = genai.Client(api_key=api_key.strip())
        prompt = _build_audit_prompt(request)
        config = types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            temperature=0.1,
            response_mime_type="application/json",
            response_schema=GeminiAuditExtraction,
        )

        last_error: Exception | None = None
        response = None

        for model_name in MODEL_FALLBACK_ORDER:
            for attempt in range(1, MAX_ATTEMPTS_PER_MODEL + 1):
                try:
                    response = await client.aio.models.generate_content(
                        model=model_name,
                        contents=prompt,
                        config=config,
                    )
                    break
                except Exception as exc:
                    last_error = exc
                    if not _is_retryable_gemini_error(exc):
                        break
                    if attempt < MAX_ATTEMPTS_PER_MODEL:
                        await asyncio.sleep(RETRY_BACKOFF_SECONDS)
            if response is not None:
                break

        if response is None:
            if last_error is not None:
                raise last_error
            raise RuntimeError("Gemini failed to return a response during contract audit.")

        if isinstance(response.parsed, GeminiAuditExtraction):
            return response.parsed
        if response.text:
            return GeminiAuditExtraction.model_validate_json(response.text)

        raise RuntimeError("Gemini returned an empty response during contract audit.")
    except Exception:
        return _deterministic_fallback_audit(request)
