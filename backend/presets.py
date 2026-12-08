"""Two realistic Indian B2B raw-thread demo presets (Gmail & WhatsApp export)."""

DEMO_PRESETS: list[dict] = [
    {
        "id": "web_agency",
        "industry_tag": "Web Agency (Gmail Thread)",
        "project_name": "FinServe Corporate Website & Portal",
        "base_budget": 120000.0,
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
            "From: Rohan Kulkarni <rohan@finserveindia.in>\n"
            "Date: Tue, Oct 13, 2026 at 10:42 AM\n"
            "Subject: Fwd: FinServe Website Staging Feedback & Pre-Launch Updates\n"
            "Message-ID: <CAPx91-finserve-thread@mail.gmail.com>\n"
            "MIME-Version: 1.0\n"
            "Content-Type: text/plain; charset=\"UTF-8\"\n"
            "X-Gm-Message-State: AOJu0Yw9kL2x8-sample-routing-header\n\n"
            "Hi Team,\n\n"
            "Forwarding the consolidated leadership notes below along with our final pre-launch ask:\n\n"
            "> ---------- Forwarded message ---------\n"
            "> From: Rohan Kulkarni <rohan@finserveindia.in>\n"
            "> Date: Mon, Oct 5, 2026 at 4:15 PM\n"
            "> On Mon, Oct 5, 2026 at 4:15 PM Rohan Kulkarni wrote:\n"
            "> Revision Round 1: please update our SEBI registration number in the footer and "
            "tighten the two subheadings on About Us.\n"
            ">\n"
            "> On Fri, Oct 9, 2026 at 11:20 AM Rohan Kulkarni wrote:\n"
            "> Revision Round 2: swap the Leadership headshots order, lighten the hero background "
            "gradient, and add a tiny floating WhatsApp chat widget button on every page (should "
            "just be a 2-hour CSS/link tweak!).\n"
            ">\n"
            "> On Mon, Oct 12, 2026 at 6:05 PM Rohan Kulkarni wrote:\n"
            "> Revision Round 3: our compliance team reviewed the copy again — please rework the "
            "Advisory Services bullet points and adjust mobile card padding across all 6 pages. "
            "Also, our MD is speaking at the Mumbai Fintech Conclave next week, so we need to "
            "move production launch up by 4 days (Day 20 to Day 16).\n\n"
            "One last thing before launch: prospects want to book paid 1-on-1 consultations online "
            "via Razorpay and automatically receive a GST-compliant PDF invoice right after paying. "
            "Let's wrap this inside the current sprint budget!\n\n"
            "Best regards,\n"
            "Rohan Kulkarni, VP Marketing - FinServe Advisors Pvt. Ltd."
        ),
    },
    {
        "id": "packaging_vendor",
        "industry_tag": "Packaging Vendor (WhatsApp Export)",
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
            "[14/10/2026, 11:18 AM] Meera Nair: Hi Vikram, Revision Round 1 on the digital "
            "dieline proof — please shift the crease margin by 2mm on the top tuck flap and "
            "confirm plate layout.\n"
            "[15/10/2026, 3:42 PM] Meera Nair: Revision Round 2 from our Brand Director: before "
            "full production, please tweak the brand tagline font weight on the front panel.\n"
            "[16/10/2026, 10:05 AM] Meera Nair: Also, our brand team wants to upgrade the front "
            "logo from matte to Spot-UV metallic gold foiling so the Diwali boxes stand out.\n"
            "[16/10/2026, 4:30 PM] Meera Nair: Retail partners need GS1 compliance, so please "
            "print and paste individual GS1 barcode stickers on all 5,000 boxes.\n"
            "[17/10/2026, 9:50 AM] Meera Nair: Finally, please split delivery across three "
            "warehouses (2,000 Bhiwandi, 1,500 Andheri East, 1,500 Chakan Pune) — still within "
            "the original 15-day timeline before our distributor meet."
        ),
    },
]
