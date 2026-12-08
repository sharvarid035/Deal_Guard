"""API and raw-thread normalization tests for the DealGuard FastAPI backend."""

from unittest.mock import AsyncMock, MagicMock, patch

from fastapi.testclient import TestClient

from backend.ai_auditor import _normalize_raw_thread
from backend.main import app

client = TestClient(app)


def test_normalize_raw_thread_strips_boilerplate_headers():
    """Verify .eml/routing headers are stripped while sender, timestamps, and body stay."""
    raw_email = (
        "Delivered-To: team@dealguard.in\n"
        "Received: by 2002:a05:6000:1a2:: with SMTP id xyz\n"
        "\tfor <team@dealguard.in>; Tue, 13 Oct 2026 10:42:00 +0530\n"
        "Message-ID: <CAPx91-finserve@mail.gmail.com>\n"
        "MIME-Version: 1.0\n"
        "Content-Type: multipart/alternative;\n"
        "\tboundary=\"000000000000abc123\"\n"
        "Content-Transfer-Encoding: quoted-printable\n"
        "X-Gm-Message-State: AOJu0Yw9kL2x8\n"
        "From: Rohan Kulkarni <rohan@finserveindia.in>\n"
        "Date: Tue, Oct 13, 2026 at 10:42 AM\n"
        "Subject: Fwd: Staging Feedback\n\n"
        "[14/10/2026, 11:18 AM] Meera Nair: Please add Razorpay checkout.\n"
        "> Revision Round 1: update footer text.\n"
    )

    cleaned = _normalize_raw_thread(raw_email)

    assert "Message-ID:" not in cleaned
    assert "MIME-Version:" not in cleaned
    assert "Content-Type:" not in cleaned
    assert "boundary=" not in cleaned
    assert "Content-Transfer-Encoding:" not in cleaned
    assert "X-Gm-Message-State:" not in cleaned
    assert "Delivered-To:" not in cleaned
    assert "Received:" not in cleaned

    assert "From: Rohan Kulkarni <rohan@finserveindia.in>" in cleaned
    assert "Date: Tue, Oct 13, 2026 at 10:42 AM" in cleaned
    assert "Subject: Fwd: Staging Feedback" in cleaned
    assert "[14/10/2026, 11:18 AM] Meera Nair: Please add Razorpay checkout." in cleaned
    assert "> Revision Round 1: update footer text." in cleaned


def test_health_endpoint():
    """Verify GET /health returns 200 OK."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_presets_endpoint_returns_two_raw_thread_presets():
    """Verify GET /api/presets returns the 2 expected Gmail and WhatsApp B2B presets."""
    response = client.get("/api/presets")
    assert response.status_code == 200
    presets = response.json()
    assert isinstance(presets, list)
    assert len(presets) == 2
    assert [p["id"] for p in presets] == ["web_agency", "packaging_vendor"]
    assert presets[0]["industry_tag"] == "Web Agency (Gmail Thread)"
    assert presets[1]["industry_tag"] == "Packaging Vendor (WhatsApp Export)"


def test_audit_endpoint_with_deterministic_fallback():
    """Verify POST /api/audit returns 200 via local fallback when Gemini fails."""
    presets = client.get("/api/presets").json()
    mock_client = MagicMock()
    mock_client.aio.models.generate_content = AsyncMock(
        side_effect=RuntimeError("429 RESOURCE_EXHAUSTED quota exceeded")
    )

    with patch.dict("os.environ", {"GEMINI_API_KEY": "dummy-key"}), patch(
        "backend.ai_auditor.genai.Client", return_value=mock_client
    ), patch("backend.ai_auditor.asyncio.sleep", new=AsyncMock()):
        for preset in presets:
            payload = {
                "project_name": preset["project_name"],
                "sow_text": preset["sow_text"],
                "chat_log": preset["chat_log"],
                "base_budget": preset["base_budget"],
                "base_days": preset["base_days"],
                "included_revisions": preset["included_revisions"],
            }
            response = client.post("/api/audit", json=payload)
            assert response.status_code == 200
            data = response.json()
            assert data["project_name"] == preset["project_name"]
            assert len(data["items"]) >= 3
            assert data["metrics"]["unbilled_revenue_loss"] > 0
            assert data["metrics"]["revision_overrun_count"] >= 1
            assert data["metrics"]["effective_hourly_rate"] < data["metrics"]["derived_hourly_rate"]
            assert data["draft_client_reply"]


def test_audit_endpoint_validation_error_returns_422():
    """Verify POST /api/audit rejects invalid payloads with HTTP 422."""
    invalid_payload = {
        "project_name": "A",
        "sow_text": "Too short",
        "chat_log": "Short",
        "base_budget": -500,
        "base_days": 0,
        "included_revisions": -1,
    }
    response = client.post("/api/audit", json=invalid_payload)
    assert response.status_code == 422
