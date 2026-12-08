"""Unit tests for DealGuard's deterministic financial and revision-cap risk engine."""

from backend.risk_engine import REVISION_CAP_NOTE, calculate_metrics
from backend.schemas import AuditRequest, ExtractedClauseItem


def _make_request(**overrides) -> AuditRequest:
    """Build a valid baseline AuditRequest with optional field overrides."""
    defaults = {
        "project_name": "Test B2B Engagement",
        "sow_text": (
            "Clause 1: Standard deliverables.\n"
            "Clause 2: Includes 2 revision rounds."
        ),
        "chat_log": "Client message requesting minor copy update and extra integration.",
        "base_budget": 120000.0,
        "base_days": 20,
        "included_revisions": 2,
    }
    defaults.update(overrides)
    return AuditRequest(**defaults)


def _make_item(**overrides) -> ExtractedClauseItem:
    """Build a valid ExtractedClauseItem with optional field overrides."""
    defaults = {
        "request_summary": "Sample client request",
        "client_quote": "Please update footer copy.",
        "sow_clause_reference": "Clause 2",
        "classification": "IN_SCOPE",
        "reasoning": "Covered by baseline SOW.",
        "estimated_extra_hours": 0.0,
        "schedule_impact_days": 0,
        "is_revision_request": False,
        "hidden_dependencies": [],
    }
    defaults.update(overrides)
    return ExtractedClauseItem(**defaults)


def test_financial_leakage_and_effective_rate_math():
    """Verify hourly rate collapse, unbilled revenue loss, margin erosion, and delay sums."""
    req = _make_request(base_budget=120000.0, base_days=20, included_revisions=2)
    items = [
        _make_item(classification="IN_SCOPE", estimated_extra_hours=0.0, schedule_impact_days=0),
        _make_item(classification="TIMELINE_RISK", estimated_extra_hours=8.0, schedule_impact_days=4),
        _make_item(classification="SCOPE_CREEP", estimated_extra_hours=24.0, schedule_impact_days=3),
    ]

    metrics = calculate_metrics(req, items)

    # 20 days * 8 hrs = 160 baseline hrs -> 120000 / 160 = 750.00/hr
    assert metrics.derived_hourly_rate == 750.0
    assert metrics.total_extra_hours == 32.0
    # 120000 / (160 + 32) = 625.00/hr
    assert metrics.effective_hourly_rate == 625.0
    assert metrics.unbilled_revenue_loss == 24000.0
    assert metrics.margin_erosion_pct == 20.0
    assert metrics.projected_delay_days == 7
    # 100 - 15 (1 scope creep) - 8 (1 timeline risk) - int(20.0 * 0.5) = 67
    assert metrics.sla_health_score == 67
    assert metrics.risk_level == "HIGH"


def test_sla_health_score_clamping_bounds():
    """Verify SLA health score stays clamped between 0 and 100 across extremes."""
    req = _make_request(base_budget=80000.0, base_days=10)

    # Pure IN_SCOPE -> 100, LOW risk, no rate drop
    low_metrics = calculate_metrics(req, [_make_item(classification="IN_SCOPE")])
    assert low_metrics.sla_health_score == 100
    assert low_metrics.risk_level == "LOW"
    assert low_metrics.effective_hourly_rate == low_metrics.derived_hourly_rate

    # Extreme scope creep -> clamped to 0, HIGH risk
    heavy_items = [
        _make_item(classification="SCOPE_CREEP", estimated_extra_hours=30.0, schedule_impact_days=2)
        for _ in range(8)
    ]
    high_metrics = calculate_metrics(req, heavy_items)
    assert high_metrics.sla_health_score == 0
    assert high_metrics.risk_level == "HIGH"


def test_chronological_revision_cap_enforcement():
    """Verify revision rounds beyond included_revisions flip to SCOPE_CREEP with >=3.0 hrs."""
    req = _make_request(base_budget=100000.0, base_days=10, included_revisions=2)
    items = [
        _make_item(
            request_summary="Revision 1",
            classification="IN_SCOPE",
            is_revision_request=True,
            estimated_extra_hours=0.0,
        ),
        _make_item(
            request_summary="Revision 2",
            classification="IN_SCOPE",
            is_revision_request=True,
            estimated_extra_hours=0.0,
        ),
        _make_item(
            request_summary="Revision 3 (overrun from 0 hrs)",
            classification="IN_SCOPE",
            is_revision_request=True,
            estimated_extra_hours=0.0,
        ),
        _make_item(
            request_summary="Revision 4 (overrun with existing 5 hrs)",
            classification="IN_SCOPE",
            is_revision_request=True,
            estimated_extra_hours=5.0,
        ),
    ]

    metrics = calculate_metrics(req, items)

    assert items[0].classification == "IN_SCOPE"
    assert items[1].classification == "IN_SCOPE"

    assert items[2].classification == "SCOPE_CREEP"
    assert items[2].estimated_extra_hours == 3.0
    assert REVISION_CAP_NOTE in items[2].reasoning

    assert items[3].classification == "SCOPE_CREEP"
    assert items[3].estimated_extra_hours == 5.0
    assert REVISION_CAP_NOTE in items[3].reasoning

    assert metrics.revision_rounds_detected == 4
    assert metrics.revision_overrun_count == 2
    assert metrics.total_extra_hours == 8.0
