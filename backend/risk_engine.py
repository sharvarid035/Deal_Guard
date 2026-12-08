from backend.schemas import AuditRequest, ExtractedClauseItem, FinancialMetrics


def calculate_metrics(
    request: AuditRequest,
    items: list[ExtractedClauseItem],
) -> FinancialMetrics:
    """Compute deterministic financial leakage and SLA risk metrics from audit items."""
    derived_hourly_rate = round(request.base_budget / (request.base_days * 8), 2)

    out_of_scope_items = [
        item for item in items if item.classification != "IN_SCOPE"
    ]
    total_extra_hours = round(
        sum(item.estimated_extra_hours for item in out_of_scope_items),
        2,
    )
    unbilled_revenue_loss = round(total_extra_hours * derived_hourly_rate, 2)
    margin_erosion_pct = round(
        (unbilled_revenue_loss / request.base_budget) * 100,
        1,
    )
    projected_delay_days = sum(
        item.schedule_impact_days for item in out_of_scope_items
    )

    scope_creep_count = sum(
        1 for item in items if item.classification == "SCOPE_CREEP"
    )
    timeline_risk_count = sum(
        1 for item in items if item.classification == "TIMELINE_RISK"
    )

    raw_score = (
        100
        - (15 * scope_creep_count)
        - (8 * timeline_risk_count)
        - int(margin_erosion_pct * 0.5)
    )
    sla_health_score = max(0, min(100, raw_score))

    if sla_health_score < 55 or margin_erosion_pct >= 20.0:
        risk_level = "HIGH"
    elif sla_health_score < 80 or margin_erosion_pct >= 8.0:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return FinancialMetrics(
        derived_hourly_rate=derived_hourly_rate,
        total_extra_hours=total_extra_hours,
        unbilled_revenue_loss=unbilled_revenue_loss,
        margin_erosion_pct=margin_erosion_pct,
        projected_delay_days=projected_delay_days,
        sla_health_score=sla_health_score,
        risk_level=risk_level,
    )
