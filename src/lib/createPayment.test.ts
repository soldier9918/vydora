import { describe, expect, it } from "vitest";
import { additionalCredits, canStartCreateGeneration, recommendedCreateTopup } from "./createPayment";
import { TOP_UP_AMOUNTS, creditsFor, gbpAmount } from "./topups";
import { checkoutReturnUrls } from "../../supabase/functions/_shared/checkoutReturn";

describe("Create payment rules", () => {
  it("requires verified eligibility even with sufficient credits", () => {
    expect(canStartCreateGeneration({ canGenerate: false, balance: 200 }, 22)).toBe(false);
  });
  it("requires sufficient credits even after qualifying payment", () => {
    expect(canStartCreateGeneration({ canGenerate: true, balance: 21 }, 22)).toBe(false);
  });
  it("allows generation only when both checks pass", () => {
    expect(canStartCreateGeneration({ canGenerate: true, balance: 22 }, 22)).toBe(true);
  });
  it("fails closed when eligibility is unavailable", () => {
    expect(canStartCreateGeneration({ balance: 200 }, 22)).toBe(false);
  });
  it("shows the exact non-negative shortfall", () => {
    expect(additionalCredits(20, 22)).toBe(2);
    expect(additionalCredits(100, 22)).toBe(0);
  });
  it("keeps all six presets at 25 credits per £1", () => {
    expect(TOP_UP_AMOUNTS).toEqual([5, 10, 15, 20, 50, 100]);
    expect(TOP_UP_AMOUNTS.map(creditsFor)).toEqual([125, 250, 375, 500, 1250, 2500]);
  });
  it("defaults to £5 when it covers the shortfall or payment eligibility is missing", () => {
    expect(recommendedCreateTopup(20, 22)).toBe("5");
    expect(recommendedCreateTopup(200, 22)).toBe("5");
  });
  it("chooses the smallest sufficient preset, not always £5", () => {
    expect(recommendedCreateTopup(20, 146)).toBe("10");
    expect(recommendedCreateTopup(20, 520)).toBe("20");
    expect(recommendedCreateTopup(20, 521)).toBe("50");
  });
  it("uses a sufficient custom amount above the largest preset", () => {
    expect(recommendedCreateTopup(0, 2501)).toBe("100.04");
    expect(creditsFor(Number(recommendedCreateTopup(0, 2501)))).toBeGreaterThanOrEqual(2501);
  });
  it("custom top-ups still require at least £5 and at most two decimals", () => {
    expect(gbpAmount.safeParse("4.99").success).toBe(false);
    expect(gbpAmount.safeParse("5.001").success).toBe(false);
    expect(gbpAmount.safeParse("7.50").success).toBe(true);
  });
  it("returns only the Create checkout to the prepared video", () => {
    expect(checkoutReturnUrls("https://vydora.ai", "/create")).toEqual({
      success_url: "https://vydora.ai/create?checkout=success", cancel_url: "https://vydora.ai/create?checkout=cancelled",
    });
  });
  it("returns Series checkout to the prepared series without changing Billing", () => {
    expect(checkoutReturnUrls("https://vydora.ai", "/series")).toEqual({
      success_url: "https://vydora.ai/series?checkout=success", cancel_url: "https://vydora.ai/series?checkout=cancelled",
    });
    expect(checkoutReturnUrls("https://vydora.ai", "/series?next=other").success_url).toBe("https://vydora.ai/billing?checkout=success");
  });
  it("preserves existing Billing returns and rejects arbitrary redirect paths", () => {
    for (const path of [undefined, "/from-url?next=other", "https://external.example", "//external.example", "/create?next=other", "/ads?next=other"]) {
      expect(checkoutReturnUrls("https://vydora.ai", path)).toEqual({
        success_url: "https://vydora.ai/billing?checkout=success", cancel_url: "https://vydora.ai/billing?checkout=cancelled",
      });
    }
  });
  it("returns Product Ads checkout only to the prepared ad", () => {
    expect(checkoutReturnUrls("https://vydora.ai", "/ads")).toEqual({
      success_url: "https://vydora.ai/ads?checkout=success", cancel_url: "https://vydora.ai/ads?checkout=cancelled",
    });
  });
  it("returns Autopilot checkout only to the prepared plan", () => {
    expect(checkoutReturnUrls("https://vydora.ai", "/autopilot")).toEqual({
      success_url: "https://vydora.ai/autopilot?checkout=success", cancel_url: "https://vydora.ai/autopilot?checkout=cancelled",
    });
    expect(checkoutReturnUrls("https://vydora.ai", "/autopilot?next=other").success_url).toBe("https://vydora.ai/billing?checkout=success");
  });
  it("returns Character Studio checkout only to the prepared storyboard", () => {
    expect(checkoutReturnUrls("https://vydora.ai", "/character-studio/create").success_url).toBe("https://vydora.ai/character-studio/create?checkout=success");
    expect(checkoutReturnUrls("https://vydora.ai", "/character-studio/create?project=x").success_url).toBe("https://vydora.ai/billing?checkout=success");
  });
  it("returns Article checkout to the prepared article", () => {
    expect(checkoutReturnUrls("https://vydora.ai", "/from-url")).toEqual({
      success_url: "https://vydora.ai/from-url?checkout=success", cancel_url: "https://vydora.ai/from-url?checkout=cancelled",
    });
  });
});