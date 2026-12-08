"""FastAPI application entrypoint for the DealGuard B2B Scope & SLA API."""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from backend.ai_auditor import run_gemini_audit
from backend.presets import DEMO_PRESETS
from backend.risk_engine import calculate_metrics
from backend.schemas import AuditRequest, AuditResponse

app = FastAPI(title="DealGuard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
    """Liveness check endpoint."""
    return {"status": "ok"}


@app.get("/api/presets")
def get_presets() -> list[dict]:
    """Return built-in Indian B2B demo contract presets."""
    return DEMO_PRESETS


@app.post("/api/audit", response_model=AuditResponse)
async def audit_contract(request: AuditRequest) -> AuditResponse:
    """Audit client communications against SOW clauses and calculate risk metrics."""
    try:
        extraction = await run_gemini_audit(request)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Contract audit failed: {exc}",
        ) from exc

    metrics = calculate_metrics(request, extraction.items)
    return AuditResponse(
        project_name=request.project_name,
        items=extraction.items,
        metrics=metrics,
        draft_client_reply=extraction.draft_client_reply,
    )
