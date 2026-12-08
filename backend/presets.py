"""Realistic Indian B2B demo presets for DealGuard scope-creep audits."""

DEMO_PRESETS: list[dict] = [
    {
        "id": "web-agency",
        "industry_tag": "IT & Digital Agency",
        "project_name": "FinServe Corporate Website & Portal",
        "base_budget": 85000.0,
        "base_days": 20,
        "included_revisions": 2,
        "sow_text": (
            "STATEMENT OF WORK — FINSERVE CORPORATE WEBSITE\n"
            "Clause 1 (Deliverables): Design and development of a 6-page responsive corporate "
            "website using Next.js (Home, About Us, Advisory Services, Leadership, Insights Blog "
            "static layout, and Contact Us) in English only.\n"
            "Clause 2 (Lead Capture & Exclusions): Implementation of one (1) standard Contact Us "
            "inquiry form connected to client email via SMTP. No payment gateway, automated billing/"
            "GST invoicing, CRM sync, user authentication, or multilingual localization is included.\n"
            "Clause 3 (Timeline): Total project duration is 20 calendar days from kickoff, "
            "targeting UAT sign-off on Day 17 and production go-live on Day 20.\n"
            "Clause 4 (Revisions): Includes up to two (2) consolidated rounds of minor copy and "
            "UI styling revisions on staging prior to sign-off. Additional revision rounds or new "
            "features require a formal Change Request (CR) with revised commercials and timeline."
        ),
        "chat_log": (
            "--- Message 1 (Day 4 | Email from Rohan Kulkarni, VP Marketing) ---\n"
            "Hi Team, thanks for v1 staging! Revision Round 1: please update our SEBI "
            "registration number in the footer and tighten the two subheadings on About Us.\n\n"
            "--- Message 2 (Day 7 | WhatsApp from Rohan) ---\n"
            "Quick Revision Round 2 from our Founder: swap the Leadership headshots order, "
            "lighten the hero background gradient, and add a tiny floating WhatsApp chat widget "
            "button on every page (should just be a 2-hour CSS/link tweak!).\n\n"
            "--- Message 3 (Day 10 | Email from Rohan) ---\n"
            "Revision Round 3: our compliance team reviewed the copy again — please rework the "
            "Advisory Services bullet points and adjust the mobile card padding across all 6 pages. "
            "Also, our MD is speaking at the Mumbai Fintech Conclave next week, so we need to "
            "move production launch up by 4 days (Day 20 to Day 16).\n\n"
            "--- Message 4 (Day 13 | Email from Rohan) ---\n"
            "One last thing before launch: prospects want to book paid 1-on-1 consultations online "
            "and automatically receive a GST-compliant PDF invoice right after paying, plus sync "
            "every booking into our Zoho CRM. Let's wrap this inside the current sprint budget!"
        ),
    },
    {
        "id": "packaging-vendor",
        "industry_tag": "Manufacturing & Packaging",
        "project_name": "EcoPack Custom Festive Corrugated Boxes",
        "base_budget": 240000.0,
        "base_days": 15,
        "included_revisions": 1,
        "sow_text": (
            "SUPPLY AGREEMENT — FESTIVE CORRUGATED PACKAGING\n"
            "Clause 1 (Product Specification): Manufacture and supply of 5,000 units of 3-ply "
            "E-flute corrugated gift boxes (12x10x4 inches), 4-color CMYK offset print with "
            "standard aqueous matte finish.\n"
            "Clause 2 (Artwork & Dieline): Includes one (1) pre-production digital dieline proof "
            "and artwork revision sign-off prior to plate making. Physical wet-proof samples, "
            "post-approval finish upgrades, variable QR/barcode printing, or manual labeling are excluded.\n"
            "Clause 3 (Delivery Terms): Ex-factory dispatch and single-point unloading at "
            "Client's Central Warehouse in Bhiwandi, Mumbai within 15 calendar days of PO and "
            "dieline approval.\n"
            "Clause 4 (Commercials): Fixed contract value of INR 2,40,000 + GST. Multi-location "
            "drop-shipping, secondary stickering, and specialty embellishments will be billed "
            "separately as an addendum."
        ),
        "chat_log": (
            "--- Message 1 (Day 2 | Email from Meera Nair, Head of Procurement) ---\n"
            "Hi Vikram, Revision Round 1: we reviewed the digital dieline proof — please shift "
            "the crease margin by 2mm on the top tuck flap and confirm plate layout.\n\n"
            "--- Message 2 (Day 5 | Email from Meera Nair) ---\n"
            "Revision Round 2 from our Brand Director: before full production, please courier "
            "3 physical wet-proof sample boxes to our Lower Parel office and tweak the brand "
            "tagline font weight on the front panel.\n\n"
            "--- Message 3 (Day 8 | WhatsApp from Meera Nair) ---\n"
            "Also two quick additions: upgrade the front logo from matte to Spot-UV metallic gold "
            "foiling, and print a unique batch-verified QR code on all 5,000 boxes that opens a "
            "hosted lab-test authenticity page when scanned.\n\n"
            "--- Message 4 (Day 10 | Email from Meera Nair) ---\n"
            "Finally, please split the 5,000-box delivery across three locations (2,000 Bhiwandi, "
            "1,500 Andheri East, 1,500 Chakan Pune) and paste individual GS1 barcode stickers on "
            "each box — still within the original 15-day timeline."
        ),
    },
    {
        "id": "logistics-sla",
        "industry_tag": "B2B Logistics & Cold-Chain",
        "project_name": "SwiftRoute B2B Cold-Chain Distribution",
        "base_budget": 150000.0,
        "base_days": 30,
        "included_revisions": 1,
        "sow_text": (
            "SERVICE LEVEL AGREEMENT — CHAKAN/TALEGAON COLD-CHAIN MILK-RUN\n"
            "Clause 1 (Route & Frequency): Dedicated 14-ft reefer truck (2°C to 8°C) operating "
            "one (1) daily morning milk-run pickup loop (07:00 AM - 01:00 PM) covering four (4) "
            "designated plants across Chakan MIDC and Talegaon Industrial Area for 30 days.\n"
            "Clause 2 (Loading Window & Detention): Maximum permissible loading/unloading window "
            "is two (2) hours per plant/hub. Detention beyond 2 hours attracts INR 650/hour "
            "standby charges and may impact subsequent dispatch SLAs.\n"
            "Clause 3 (Documentation & Telemetry): Driver will collect signed physical challan "
            "copies at each plant and hand over the consolidated batch at the final hub. Live "
            "API telemetry integration or automated messaging alerts are excluded.\n"
            "Clause 4 (Scope & Schedule Revisions): Includes one (1) initial route-timing schedule "
            "adjustment in Week 1. Extra trips, return hauls, extra stops, or item-level scanning "
            "workflows require a revised monthly retainer addendum."
        ),
        "chat_log": (
            "--- Message 1 (Day 2 | Email from Siddharth Deshmukh, Logistics Manager) ---\n"
            "Hi Team SwiftRoute, Schedule Revision 1: please shift the morning Plant 1 gate entry "
            "from 07:00 AM to 07:15 AM starting tomorrow (covered in our Week 1 slot tweak).\n\n"
            "--- Message 2 (Day 6 | WhatsApp from Siddharth) ---\n"
            "Schedule Revision 2: our Bhosari cold-store wants a quick 20-minute mid-route stop "
            "every Wednesday, plus please re-sequence Plant 3 and Plant 4 pickup order.\n\n"
            "--- Message 3 (Day 9 | Email from Siddharth) ---\n"
            "Our QA team now needs live temperature excursion alerts sent automatically to our "
            "QA head on WhatsApp every 30 minutes whenever the reefer crosses 6°C, plus the driver "
            "must scan every individual crate barcode at all stops.\n\n"
            "--- Message 4 (Day 11 | Email from Siddharth) ---\n"
            "Also, please add a Friday evening return trip (06:00 PM - 10:00 PM) for empty crates "
            "and waive warehouse detention penalties up to 4 hours per stop under the current fee."
        ),
    },
]
