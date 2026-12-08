import os

from dotenv import load_dotenv
from google import genai
from google.genai import types

from backend.schemas import AuditRequest, GeminiAuditExtraction

load_dotenv()

MODEL_NAME = "gemini-2.5-flash"

SYSTEM_INSTRUCTION = """You are DealGuard, an expert B2B Contract & Statement of Work (SOW) Auditor for Indian vendors, agencies, and service providers.

Your task is to audit a client communication thread (emails, chats, or meeting notes) against the signed Statement of Work (SOW) and contract parameters.

Rules:
1. Extract EVERY discrete client request, approval, or proposed change from the client communication log.
2. Map each request directly against the SOW clauses, respecting the contracted `included_revisions` allowance, `base_days`, and deliverables.
3. Quote the exact relevant snippet from `chat_log` in `client_quote`.
4. Cite the exact matching or violated clause from `sow_text` in `sow_clause_reference` (or `"Not covered in SOW"` if absent from the SOW).
5. Classify each item strictly as one of:
   - `"IN_SCOPE"`: Explicitly covered by the SOW and within the included revision rounds and contracted timeline. Set `estimated_extra_hours` to `0.0` and `schedule_impact_days` to `0`.
   - `"TIMELINE_RISK"`: Work or delivery date changes that compress the contracted `base_days` schedule, alter SLA windows/detention limits, or threaten delivery milestones without adding new features. Estimate realistic extra effort hours (`estimated_extra_hours >= 0`) and `schedule_impact_days >= 0` (use days compressed or delay days).
   - `"SCOPE_CREEP"`: New features, material/finish upgrades, extra deliverables, extra locations, manual workflows, or revisions exceeding `included_revisions` not covered by the original SOW. Estimate realistic `estimated_extra_hours > 0` and `schedule_impact_days >= 0`.
6. Provide concise, objective 1-2 sentence `reasoning` referencing the SOW terms.
7. Draft `draft_client_reply`: Write a polite, firm, executive-ready B2B email response addressed to the client contact (if named). Acknowledge in-scope items positively, cite specific SOW clauses for every `TIMELINE_RISK` or `SCOPE_CREEP` item, and propose a clear Change Request (CR) / addendum with updated timeline and commercials without sounding hostile. If all items are `IN_SCOPE`, confirm that all requests are covered under the current SOW and timeline.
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


async def run_gemini_audit(request: AuditRequest) -> GeminiAuditExtraction:
    """Run structured Gemini contract audit comparing client chat log against SOW."""
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or not api_key.strip():
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Set GEMINI_API_KEY in your environment or .env file."
        )

    client = genai.Client(api_key=api_key.strip())
    response = await client.aio.models.generate_content(
        model=MODEL_NAME,
        contents=_build_audit_prompt(request),
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            temperature=0.1,
            response_mime_type="application/json",
            response_schema=GeminiAuditExtraction,
        ),
    )

    if isinstance(response.parsed, GeminiAuditExtraction):
        return response.parsed
    if response.text:
        return GeminiAuditExtraction.model_validate_json(response.text)

    raise RuntimeError("Gemini returned an empty response during contract audit.")
