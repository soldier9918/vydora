import { estimateCredits } from "./credits";
import { MIN_SCENES } from "./sceneCount";
import { describe, it, expect } from "vitest";
import { needsWatermark, hasSubscription, balanceOf, used30d, STARTER_CREDITS, REFERRAL_BONUS } from "./account";
const r = (amount: number, reason: string) => ({ amount, reason, created_at: new Date().toISOString() });
describe("account rules", () => {
  it("new signups get 20 starter credits, short of the smallest video", () => { expect(STARTER_CREDITS).toBe(20); expect(STARTER_CREDITS).toBeLessThan(estimateCredits({ scenes: MIN_SCENES })); });
  it("automatic referral bonuses give 0 credits", () => expect(REFERRAL_BONUS).toBe(0));
  it("removing unused free credits is not counted as AI usage", () => expect(used30d([r(-30, "free_credit_removal"), r(-3, "scene_image")])).toBe(3));
  it("free accounts get the watermark", () => expect(needsWatermark([r(30, "starter"), r(50, "referral_joined")])).toBe(true));
  it("paid accounts export without watermark", () => expect(needsWatermark([r(30, "starter"), r(500, "topup")])).toBe(false));
  it("a coupon code is not a purchase, so the watermark stays", () => expect(needsWatermark([r(30, "starter"), r(100, "coupon")])).toBe(true));
  it("balance sums the ledger", () => expect(balanceOf([r(30, "starter"), r(-12, "video")])).toBe(18));
  it("a top-up alone does not unlock Pro", () => expect(hasSubscription([r(30, "starter"), r(500, "topup")])).toBe(false));
  it("a subscription unlocks Pro", () => expect(hasSubscription([r(30, "starter"), r(600, "subscription")])).toBe(true));
});

import { isActiveStatus } from "./account";
describe("subscription status", () => {
  it("active and trialing unlock Pro", () => { expect(isActiveStatus("active")).toBe(true); expect(isActiveStatus("trialing")).toBe(true); });
  it("cancelled or unpaid do not", () => { expect(isActiveStatus("canceled")).toBe(false); expect(isActiveStatus("past_due")).toBe(false); });
});
