import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AuditWorkspacePage from "@/app/audit/page";
import { FALLBACK_PRESETS } from "@/lib/presets";

describe("AuditWorkspacePage", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => FALLBACK_PRESETS,
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders both demo preset buttons and accessible form labels", async () => {
    render(<AuditWorkspacePage />);

    expect(
      await screen.findByRole("button", {
        name: /Load Web Agency \(Gmail Thread\) demo preset/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /Load Packaging Vendor \(WhatsApp Export\) demo preset/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/Project \/ Deal Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Contract Value \(₹\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Timeline \(Days\)/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Free Revisions Allowed/i)
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Signed Statement of Work \(SOW\)/i)
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Client Emails & Chat Thread/i)
    ).toBeInTheDocument();
  });

  it("uses spinner-free numeric text inputs and sanitizes non-digit characters", async () => {
    render(<AuditWorkspacePage />);
    await screen.findByRole("button", {
      name: /Load Web Agency \(Gmail Thread\) demo preset/i,
    });

    const budgetInput = screen.getByLabelText(
      /Contract Value \(₹\)/i
    ) as HTMLInputElement;
    const daysInput = screen.getByLabelText(
      /Timeline \(Days\)/i
    ) as HTMLInputElement;
    const revisionsInput = screen.getByLabelText(
      /Free Revisions Allowed/i
    ) as HTMLInputElement;

    expect(budgetInput.type).toBe("text");
    expect(budgetInput).toHaveAttribute("inputMode", "numeric");
    expect(daysInput.type).toBe("text");
    expect(daysInput).toHaveAttribute("inputMode", "numeric");
    expect(revisionsInput.type).toBe("text");
    expect(revisionsInput).toHaveAttribute("inputMode", "numeric");

    fireEvent.change(budgetInput, { target: { value: "₹1,50,000abc" } });
    expect(budgetInput.value).toBe("150000");

    fireEvent.change(daysInput, { target: { value: "25days" } });
    expect(daysInput.value).toBe("25");
  });

  it("provides .txt and .eml upload buttons and loads uploaded files into textareas", async () => {
    render(<AuditWorkspacePage />);
    await screen.findByRole("button", {
      name: /Load Web Agency \(Gmail Thread\) demo preset/i,
    });

    expect(
      screen.getByRole("button", {
        name: /Upload \.txt or \.eml file into Signed Statement of Work/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /Upload \.txt or \.eml file into Client Emails and Chat Thread/i,
      })
    ).toBeInTheDocument();

    const sowFileInput = screen.getByLabelText(
      /Upload \.txt or \.eml file for Signed Statement of Work/i
    ) as HTMLInputElement;

    const sampleFile = new File(
      ["Clause 1: Deliver 5-page marketing website within 15 days."],
      "contract.txt",
      { type: "text/plain" }
    );

    fireEvent.change(sowFileInput, { target: { files: [sampleFile] } });

    await waitFor(() => {
      const sowTextarea = screen.getByLabelText(
        /Signed Statement of Work \(SOW\)/i
      ) as HTMLTextAreaElement;
      expect(sowTextarea.value).toBe(
        "Clause 1: Deliver 5-page marketing website within 15 days."
      );
    });
  });
});
