import { DemoPreset } from "@/types/audit";

export const FALLBACK_PRESETS: DemoPreset[] = [
  {
    id: "web-agency",
    industry_tag: "IT & Digital Agency",
    project_name: "FinServe Corporate Website & Portal",
    base_budget: 85000,
    base_days: 20,
    included_revisions: 2,
    sow_text:
      "STATEMENT OF WORK — FINSERVE CORPORATE WEBSITE\n" +
      "Clause 1 (Deliverables): Design and development of a 6-page responsive corporate " +
      "website using Next.js (Home, About Us, Advisory Services, Leadership, Insights Blog " +
      "static layout, and Contact Us) in English only.\n" +
      "Clause 2 (Lead Capture & Exclusions): Implementation of one (1) standard Contact Us " +
      "inquiry form connected to client email via SMTP. No payment gateway, automated billing/" +
      "GST invoicing, CRM sync, user authentication, or multilingual localization is included.\n" +
      "Clause 3 (Timeline): Total project duration is 20 calendar days from kickoff, " +
      "targeting UAT sign-off on Day 17 and production go-live on Day 20.\n" +
      "Clause 4 (Revisions): Includes up to two (2) consolidated rounds of minor copy and " +
      "UI styling revisions on staging prior to sign-off. Additional revision rounds or new " +
      "features require a formal Change Request (CR) with revised commercials and timeline.",
    chat_log:
      "--- Message 1 (Day 4 | Email from Rohan Kulkarni, VP Marketing) ---\n" +
      "Hi Team, thanks for v1 staging! Revision Round 1: please update our SEBI " +
      "registration number in the footer and tighten the two subheadings on About Us.\n\n" +
      "--- Message 2 (Day 7 | WhatsApp from Rohan) ---\n" +
      "Quick Revision Round 2 from our Founder: swap the Leadership headshots order, " +
      "lighten the hero background gradient, and add a tiny floating WhatsApp chat widget " +
      "button on every page (should just be a 2-hour CSS/link tweak!).\n\n" +
      "--- Message 3 (Day 10 | Email from Rohan) ---\n" +
      "Revision Round 3: our compliance team reviewed the copy again — please rework the " +
      "Advisory Services bullet points and adjust the mobile card padding across all 6 pages. " +
      "Also, our MD is speaking at the Mumbai Fintech Conclave next week, so we need to " +
      "move production launch up by 4 days (Day 20 to Day 16).\n\n" +
      "--- Message 4 (Day 13 | Email from Rohan) ---\n" +
      "One last thing before launch: prospects want to book paid 1-on-1 consultations online " +
      "and automatically receive a GST-compliant PDF invoice right after paying, plus sync " +
      "every booking into our Zoho CRM. Let's wrap this inside the current sprint budget!",
  },
];

const PRESET_PILL_LABELS: Record<string, string> = {
  "web-agency": "Web Agency",
  "packaging-vendor": "Packaging Vendor",
  "logistics-sla": "Logistics SLA",
};

export function getPresetPillLabel(preset: DemoPreset): string {
  return PRESET_PILL_LABELS[preset.id] || preset.industry_tag || preset.project_name;
}
