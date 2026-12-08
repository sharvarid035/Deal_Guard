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
      "Clause 2 (Lead Capture): Implementation of one (1) standard Contact Us inquiry form " +
      "connected to client email via SMTP. No payment gateway, user authentication, or " +
      "third-party ERP/CRM integrations are included in this phase.\n" +
      "Clause 3 (Timeline): Total project duration is 20 calendar days from kickoff, " +
      "targeting UAT sign-off on Day 17 and production go-live on Day 20.\n" +
      "Clause 4 (Revisions): Includes up to two (2) consolidated rounds of minor copy and " +
      "UI styling revisions on staging prior to sign-off. Additional features or languages " +
      "require a formal Change Request (CR) with revised commercials and timeline.",
    chat_log:
      "From: Rohan Kulkarni <rohan@finserveindia.in>\n" +
      "Subject: Quick feedback + launch prep for FinServe site\n\n" +
      "Hi Team,\n\n" +
      "Thanks for sharing the staging link — the layout looks clean overall! A few updates " +
      "from our leadership review today:\n\n" +
      "1. On the About Us and Advisory Services pages, please update our SEBI registration " +
      "number in the footer and swap two paragraph headings we highlighted in the Google Doc " +
      "(this is our first round of text tweaks).\n" +
      "2. Our MD is presenting at the Mumbai Fintech Conclave next Tuesday, so we need to " +
      "move the production launch up by 4 days (from Day 20 to Day 16).\n" +
      "3. Since prospects keep asking to book paid consultations directly, please integrate " +
      "Razorpay payment gateway checkout on the Advisory Services page before go-live.\n" +
      "4. Also, since we are expanding across Maharashtra, can we add a full Marathi " +
      "language toggle across all 6 pages using clean translated views?\n\n" +
      "Let's aim to wrap these up in this sprint so we stay on budget.\n\n" +
      "Best regards,\n" +
      "Rohan Kulkarni, VP Marketing - FinServe Advisors Pvt. Ltd.",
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
