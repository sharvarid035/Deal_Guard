export type Classification = "IN_SCOPE" | "TIMELINE_RISK" | "SCOPE_CREEP";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export interface AuditRequest {
  project_name: string;
  sow_text: string;
  chat_log: string;
  base_budget: number;
  base_days: number;
  included_revisions: number;
}

export interface DemoPreset extends AuditRequest {
  id: string;
  industry_tag: string;
}

export interface ExtractedClauseItem {
  request_summary: string;
  client_quote: string;
  sow_clause_reference: string;
  classification: Classification;
  reasoning: string;
  estimated_extra_hours: number;
  schedule_impact_days: number;
  is_revision_request?: boolean;
  hidden_dependencies?: string[];
}

export interface FinancialMetrics {
  derived_hourly_rate: number;
  effective_hourly_rate: number;
  total_extra_hours: number;
  unbilled_revenue_loss: number;
  margin_erosion_pct: number;
  projected_delay_days: number;
  revision_rounds_detected: number;
  revision_overrun_count: number;
  sla_health_score: number;
  risk_level: RiskLevel;
}

export interface AuditResponse {
  project_name: string;
  items: ExtractedClauseItem[];
  metrics: FinancialMetrics;
  draft_client_reply: string;
}
