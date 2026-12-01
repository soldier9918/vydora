import { beforeEach, describe, expect, it } from "vitest";
import { readAutopilotDraft, saveAutopilotDraft, clearAutopilotDraft, type AutopilotDraft } from "./autopilotDraft";

const draft: AutopilotDraft = {
  video: { topic: "Why stars shine", settings: { scenes: "5", length: "60", style: "Cinematic", voice: "Kore", speed: "1.2", useFacts: true } },
  createOn: "2026-12-10T12:00", publishOn: "2026-12-11T18:00", meta: "manual",
  metaTitle: "Stars", metaDescription: "Prepared description", metaTags: "space,stars", consent: true,
};
describe("Autopilot checkout drafts", () => {
  beforeEach(() => sessionStorage.clear());
  it("preserves the complete video, schedule, manual metadata and explicit upload choice across reload", () => {
    expect(saveAutopilotDraft("one", draft)).toBe(true);
    expect(readAutopilotDraft("one")).toEqual(draft);
  });
  it("isolates accounts and never saves a signed-out draft", () => {
    saveAutopilotDraft("one", draft);
    expect(readAutopilotDraft("two")).toBeNull();
    expect(readAutopilotDraft(undefined)).toBeNull();
    expect(saveAutopilotDraft(undefined, draft)).toBe(false);
  });
  it("ignores malformed drafts rather than authorising a schedule", () => {
    sessionStorage.setItem("vydora_autopilot_draft:one", "invalid JSON");
    expect(readAutopilotDraft("one")).toBeNull();
    sessionStorage.setItem("vydora_autopilot_draft:one", JSON.stringify({ ...draft, consent: "yes" }));
    expect(readAutopilotDraft("one")).toBeNull();
  });
  it("clears only the completed account's draft", () => {
    saveAutopilotDraft("one", draft); saveAutopilotDraft("two", draft);
    clearAutopilotDraft("one");
    expect(readAutopilotDraft("one")).toBeNull();
    expect(readAutopilotDraft("two")).toEqual(draft);
  });
});