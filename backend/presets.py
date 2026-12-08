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
            "Clause 2 (Lead Capture): Implementation of one (1) standard Contact Us inquiry form "
            "connected to client email via SMTP. No payment gateway, user authentication, or "
            "third-party ERP/CRM integrations are included in this phase.\n"
            "Clause 3 (Timeline): Total project duration is 20 calendar days from kickoff, "
            "targeting UAT sign-off on Day 17 and production go-live on Day 20.\n"
            "Clause 4 (Revisions): Includes up to two (2) consolidated rounds of minor copy and "
            "UI styling revisions on staging prior to sign-off. Additional features or languages "
            "require a formal Change Request (CR) with revised commercials and timeline."
        ),
        "chat_log": (
            "From: Rohan Kulkarni <rohan@finserveindia.in>\n"
            "Subject: Quick feedback + launch prep for FinServe site\n\n"
            "Hi Team,\n\n"
            "Thanks for sharing the staging link — the layout looks clean overall! A few updates "
            "from our leadership review today:\n\n"
            "1. On the About Us and Advisory Services pages, please update our SEBI registration "
            "number in the footer and swap two paragraph headings we highlighted in the Google Doc "
            "(this is our first round of text tweaks).\n"
            "2. Our MD is presenting at the Mumbai Fintech Conclave next Tuesday, so we need to "
            "move the production launch up by 4 days (from Day 20 to Day 16).\n"
            "3. Since prospects keep asking to book paid consultations directly, please integrate "
            "Razorpay payment gateway checkout on the Advisory Services page before go-live.\n"
            "4. Also, since we are expanding across Maharashtra, can we add a full Marathi "
            "language toggle across all 6 pages using clean translated views?\n\n"
            "Let's aim to wrap these up in this sprint so we stay on budget.\n\n"
            "Best regards,\n"
            "Rohan Kulkarni, VP Marketing - FinServe Advisors Pvt. Ltd."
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
            "and artwork sign-off prior to plate making. Any post-approval finish upgrades or "
            "manual labeling operations are excluded.\n"
            "Clause 3 (Delivery Terms): Ex-factory dispatch and single-point unloading at "
            "Client's Central Warehouse in Bhiwandi, Mumbai within 15 calendar days of PO and "
            "dieline approval.\n"
            "Clause 4 (Commercials): Fixed contract value of INR 2,40,000 + GST. Multi-location "
            "drop-shipping, secondary stickering, and specialty embellishments will be billed "
            "separately as an addendum."
        ),
        "chat_log": (
            "From: Meera Nair <meera.procurement@vedicherbals.co.in>\n"
            "Subject: Re: EcoPack Dieline Proof & Dispatch Plan\n\n"
            "Hi Vikram,\n\n"
            "We reviewed the digital dieline proof sent yesterday and formally approve the box "
            "dimensions and CMYK layout — please go ahead with the printing plates.\n\n"
            "Before you start the print run, our brand team wants three quick adjustments:\n"
            "- Please upgrade the front logo panel from standard matte to Spot-UV with metallic "
            "gold foiling so the Diwali gift boxes stand out on retail shelves.\n"
            "- Retail partners are asking for GS1 compliance, so please print and manually paste "
            "individual SKU barcode stickers on the bottom flap of all 5,000 boxes.\n"
            "- Instead of dropping all 5,000 boxes at our Bhiwandi warehouse, please split the "
            "dispatch across three locations: 2,000 units to Bhiwandi (Mumbai), 1,500 units to "
            "Andheri East hub, and 1,500 units to our Chakan warehouse in Pune.\n\n"
            "We still need everything delivered within the original 15-day window before our "
            "festive distributor meet.\n\n"
            "Thanks,\n"
            "Meera Nair, Head of Procurement - Vedic Herbals"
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
            "Clause 3 (Documentation): Driver will collect signed physical challan copies at each "
            "plant and hand over the consolidated batch at the final hub.\n"
            "Clause 4 (Scope Changes): Additional ad-hoc trips, return hauls, or digital/manual "
            "item-level POD scanning workflows require a revised monthly retainer addendum."
        ),
        "chat_log": (
            "From: Siddharth Deshmukh <s.deshmukh@nutrifreshfoods.in>\n"
            "Subject: Operational adjustments for this month's Chakan-Talegaon run\n\n"
            "Hi Team SwiftRoute,\n\n"
            "Confirmed on the 07:00 AM morning pickup slot starting tomorrow at Chakan Plant 1 — "
            "our gate security pass is ready for your reefer vehicle.\n\n"
            "Also, our plant operations team needs a few updates baked into this month's SLA:\n"
            "1. On Fridays, please add a dedicated evening return trip (06:00 PM - 10:00 PM) from "
            "the Talegaon hub back to Chakan Plant 2 to return empty insulated crates.\n"
            "2. Our new QA policy requires the driver to perform manual barcode POD scanning for "
            "every crate at all 4 stops and upload scans via WhatsApp before leaving each gate.\n"
            "3. Due to cold-room congestion during peak dispatch, our warehouse loading window "
            "frequently stretches to 4 hours — please waive detention penalties up to 4 hours per "
            "stop going forward.\n\n"
            "Please confirm these changes are active from Monday under the current monthly fee.\n\n"
            "Regards,\n"
            "Siddharth Deshmukh, Logistics Manager - NutriFresh Foods"
        ),
    },
]
