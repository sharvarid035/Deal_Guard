"""Pydantic v2 request, extraction, financial metric, and response schemas."""

from typing import Literal

from pydantic import BaseModel, Field


class AuditRequest(BaseModel):
    """Input payload for running a contract and scope-creep audit."""

    project_name: str = Field(
        ...,
        min_length=2,
        max_length=120,
        description="Name of the B2B project or engagement",
    )
    sow_text: str = Field(
        ...,
        min_length=20,
        description="Original Statement of Work / Contract clauses",
    )
    chat_log: str = Field(
        ...,
        min_length=10,
        description="Client email or message thread",
    )
    base_budget: float = Field(
        ...,
        gt=0,
        description="Contracted project budget in INR",
    )
    base_days: int = Field(
        ...,
        gt=0,
        description="Contracted delivery duration in days",
    )
    included_revisions: int = Field(
        default=2,
        ge=0,
        description="Number of free revision rounds included in SOW",
    )


class ExtractedClauseItem(BaseModel):
    """Single client request or change item extracted from communication logs."""

    request_summary: str = Field(
        ...,
        description="Short 1-line summary of what the client asked for",
    )
    client_quote: str = Field(
        ...,
        description="Exact snippet from chat_log",
    )
    sow_clause_reference: str = Field(
        ...,
        description="Exact matching or violated clause from sow_text, or 'Not covered in SOW'",
    )
    classification: Literal["IN_SCOPE", "TIMELINE_RISK", "SCOPE_CREEP"] = Field(
        ...,
        description="Scope classification relative to the contracted SOW",
    )
    reasoning: str = Field(
        ...,
        description="1-2 sentences explaining why it falls into this category",
    )
    estimated_extra_hours: float = Field(
        ...,
        ge=0,
        description="Estimated unbilled hours; 0.0 if strictly IN_SCOPE within revision limits",
    )
    schedule_impact_days: int = Field(
        ...,
        ge=0,
        description="Extra days required or days compressed against the baseline schedule",
    )
    is_revision_request: bool = Field(
        default=False,
        description="True if the client ask constitutes a revision or feedback round",
    )
    hidden_dependencies: list[str] = Field(
        default_factory=list,
        description=(
            "Implicit technical or operational tasks buried inside casual client phrasing"
        ),
    )


class GeminiAuditExtraction(BaseModel):
    """Structured output schema passed to Gemini response_schema."""

    items: list[ExtractedClauseItem] = Field(
        default_factory=list,
        description="List of extracted client requests mapped against SOW clauses",
    )
    draft_client_reply: str = Field(
        ...,
        description=(
            "Polite, professional email response citing specific SOW clauses for any "
            "TIMELINE_RISK or SCOPE_CREEP items, proposing a clear Change Request add-on "
            "without sounding hostile"
        ),
    )


class FinancialMetrics(BaseModel):
    """Deterministic financial and SLA risk metrics derived from the audit."""

    derived_hourly_rate: float = Field(..., ge=0)
    effective_hourly_rate: float = Field(..., ge=0)
    total_extra_hours: float = Field(..., ge=0)
    unbilled_revenue_loss: float = Field(..., ge=0)
    margin_erosion_pct: float = Field(..., ge=0)
    projected_delay_days: int = Field(..., ge=0)
    revision_rounds_detected: int = Field(..., ge=0)
    revision_overrun_count: int = Field(..., ge=0)
    sla_health_score: int = Field(..., ge=0, le=100)
    risk_level: Literal["LOW", "MEDIUM", "HIGH"]


class AuditResponse(BaseModel):
    """Complete API response returned by the audit endpoint."""

    project_name: str
    items: list[ExtractedClauseItem]
    metrics: FinancialMetrics
    draft_client_reply: str
