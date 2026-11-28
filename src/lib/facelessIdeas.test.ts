import { describe, expect, it } from "vitest";
import { FACELESS_IDEAS, filterFacelessIdeas, facelessIdeaHref } from "./facelessIdeas";
import { STYLES, TONES } from "./videoApi";
import { readCreateDraft, saveCreateDraft } from "./createDraft";

describe("faceless directory", () => {
  it("filters by topic and category together", () => {
    expect(filterFacelessIdeas("  black hole  ", "Nature & Science").map((item) => item.id)).toEqual(["space"]);
    expect(filterFacelessIdeas("black hole", "Mindset & Life")).toEqual([]);
  });
  it("hands every complete idea and supported settings to Create", () => {
    for (const item of FACELESS_IDEAS) {
      const url = new URL(facelessIdeaHref(item), "https://vydora.ai");
      expect(url.pathname).toBe("/create");
      expect(url.searchParams.get("idea")).toBe(item.idea);
      expect(JSON.parse(url.searchParams.get("settings") ?? "{}")).toEqual({ tone: item.tone, style: item.style });
      expect(TONES.some((tone) => tone.id === item.tone)).toBe(true);
      expect(STYLES.some((style) => style === item.style)).toBe(true);
    }
  });
  it("retains the chosen idea and settings for signup", () => {
    const item = FACELESS_IDEAS[0];
    const draft = { topic: item.idea, settings: { tone: item.tone, style: item.style } };
    saveCreateDraft(draft);
    expect(readCreateDraft()).toEqual(draft);
  });
});