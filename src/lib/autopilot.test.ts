import { describe, it, expect } from "vitest";
import { friendlyAutopilotError, autopilotLengthOk, AUTOPILOT_MAX_SECONDS, autopilotGenerationCost, autopilotRemainingCost } from "./autopilot";

describe("autopilot customer messages", () => {
  it("explains low credits with nothing charged", () => {
    expect(friendlyAutopilotError("Skipped: not enough credits. Top up and press Retry.")).toMatch(/Nothing was charged/);
  });
  it("explains the subscription requirement", () => {
    expect(friendlyAutopilotError("Skipped: automatic making needs an active Creator or Pro plan.")).toMatch(/Creator or Pro/);
  });
  it("explains the 3-attempt limit and refunds", () => {
    expect(friendlyAutopilotError("Stopped after 3 failed attempts: timeout")).toMatch(/3 times.*refunded/);
  });
  it("returns nothing when there is no error", () => {
    expect(friendlyAutopilotError(null)).toBeNull();
  });
});

describe("autopilot 20 Minute cap", () => {
  it("is 20 Minutes", () => expect(AUTOPILOT_MAX_SECONDS).toBe(1200));
  it("allows exactly 20 Minutes", () => expect(autopilotLengthOk(1200)).toBe(true));
  it("blocks anything longer", () => expect(autopilotLengthOk(1201)).toBe(false));
});

describe("Autopilot payment estimates", () => {
  it("includes the usual six credits for automatic title/tags and thumbnail", () => {
    expect(autopilotGenerationCost({ scenes: "5", meta: "auto" }, true)).toBe(33);
    expect(autopilotGenerationCost({ scenes: "5", meta: "manual" }, true)).toBe(27);
    expect(autopilotGenerationCost({ scenes: "5", meta: "auto", useFacts: true }, true)).toBe(35);
  });
  it("does not include automatic extras for manual Free-plan making", () => {
    expect(autopilotGenerationCost({ scenes: "5", meta: "auto" }, false)).toBe(27);
    expect(autopilotGenerationCost(null, false)).toBe(32);
  });
  it("estimates only missing work on a partially made video", () => {
    const scenes = [{ image_path: "image.png", clip_path: null, audio_path: "voice.mp3" }, { image_path: null, clip_path: null, audio_path: null }];
    expect(autopilotRemainingCost({ meta: "auto" }, scenes, { seo: null, thumbnail_path: null })).toBe(11);
    expect(autopilotRemainingCost({ meta: "auto" }, scenes, { seo: {}, thumbnail_path: "thumb.png" })).toBe(5);
  });
  it("does not estimate an image when a clip already fills the scene", () => {
    expect(autopilotRemainingCost({ meta: "auto" }, [{ image_path: null, clip_path: "clip.mp4", audio_path: null }], { seo: {}, thumbnail_path: "thumb.png" })).toBe(2);
  });
});
