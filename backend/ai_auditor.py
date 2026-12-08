import asyncio
import os

from dotenv import load_dotenv
from google import genai
from google.genai import types

from backend.schemas import AuditRequest, GeminiAuditExtraction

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


def _build_audit_prompt(request: AuditRequest) -> str:
    """Construct the structured user prompt for Gemini SOW auditing."""
    return (
        f"Project Name: {request.project_name}\n"
        f"Contracted Budget (INR): {request.base_budget:,.2f}\n"
        f"Contracted Duration (Days): {request.base_days}\n"
        f"Included Free Revisions: {request.included_revisions}\n\n"
        f"=== ORIGINAL SOW / CONTRACT CLAUSES ===\n"
        f"{request.sow_text}\n\n"
        f"=== CLIENT COMMUNICATION LOG ===\n"
        f"{request.chat_log}\n"
    )


def _is_transient_overload_error(exc: Exception) -> bool:
    """Return True if the exception reflects a temporary 503 / capacity spike."""
    msg = str(exc).lower()
    return "503" in msg or "unavailable" in msg or "overloaded" in msg


async def run_gemini_audit(request: AuditRequest) -> GeminiAuditExtraction:
    """Run structured Gemini contract audit comparing client chat log against SOW."""
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or not api_key.strip():
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Set GEMINI_API_KEY in your environment or .env file."
        )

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
                if not _is_transient_overload_error(exc):
                    raise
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
