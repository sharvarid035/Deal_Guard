import { describe, expect, it } from "vitest";

import { FALLBACK_PRESETS, getPresetPillLabel } from "@/lib/presets";

describe("B2B Demo Presets", () => {
  it("contains exactly two realistic raw-thread presets", () => {
    expect(FALLBACK_PRESETS).toHaveLength(2);
    expect(FALLBACK_PRESETS.map((p) => p.id)).toEqual([
      "web_agency",
      "packaging_vendor",
    ]);
  });

  it("validates preset baseline metrics and raw thread markers", () => {
    const [webAgency, packagingVendor] = FALLBACK_PRESETS;

    expect(getPresetPillLabel(webAgency)).toBe("Web Agency (Gmail Thread)");
    expect(webAgency.base_budget).toBe(120000);
    expect(webAgency.base_days).toBe(20);
    expect(webAgency.included_revisions).toBe(2);
    expect(webAgency.chat_log).toContain("From:");
    expect(webAgency.chat_log).toContain("Message-ID:");

    expect(getPresetPillLabel(packagingVendor)).toBe(
      "Packaging Vendor (WhatsApp Export)"
    );
    expect(packagingVendor.base_budget).toBe(240000);
    expect(packagingVendor.base_days).toBe(15);
    expect(packagingVendor.included_revisions).toBe(1);
    expect(packagingVendor.chat_log).toContain("[14/10/2026, 11:18 AM] Meera Nair:");
  });
});
