import { beforeEach, describe, expect, it } from "vitest";
import { readSeriesDraft, saveSeriesDraft, remainingSeriesCost, type SeriesDraft } from "./seriesDraft";

const draft: SeriesDraft = {
  topic: "The Cold War", parts: 3, style: "Documentary", tone: "history", voice: "Charon", scenes: "6", length: "60",
  plan: { title: "Cold War", logline: "A shared story", visualMotif: "Maps", episodes: Array.from({ length: 3 }, (_, i) => ({ title: `Part ${i + 1}`, hook: "Opening", synopsis: "Edited summary" })) },
  made: { 0: "aabfe3ab-6a20-4da3-b5d9-bdbdc84fd352" },
};
describe("Series checkout drafts", () => {
  beforeEach(() => sessionStorage.clear());
  it("preserves settings, edited outline and completed episode IDs across reload", () => {
    expect(saveSeriesDraft("user-one", draft)).toBe(true);
    expect(readSeriesDraft("user-one")).toEqual(draft);
  });
  it("never restores another account's series", () => {
    saveSeriesDraft("user-one", draft);
    expect(readSeriesDraft("user-two")).toBeNull();
    expect(readSeriesDraft(undefined)).toBeNull();
    expect(saveSeriesDraft(undefined, draft)).toBe(false);
  });
  it("ignores malformed drafts rather than starting generation", () => {
    sessionStorage.setItem("vydora_series_draft:user-one", "not JSON");
    expect(readSeriesDraft("user-one")).toBeNull();
    sessionStorage.setItem("vydora_series_draft:user-one", JSON.stringify({ ...draft, parts: 9 }));
    expect(readSeriesDraft("user-one")).toBeNull();
  });
  it("estimates only episodes still to generate", () => {
    expect(remainingSeriesCost(27, 3, {})).toBe(81);
    expect(remainingSeriesCost(27, 3, draft.made)).toBe(54);
    expect(remainingSeriesCost(27, 3, { 0: "a", 1: "b", 2: "c" })).toBe(0);
    expect(remainingSeriesCost(27, 3, { 9: "not an episode" })).toBe(81);
  });
});