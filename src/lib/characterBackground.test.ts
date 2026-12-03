import { describe, expect, it } from "vitest";
import { backgroundPrompt } from "../../supabase/functions/character-background/prompt";

describe("AI character backgrounds", () => {
  it("chooses a random setting for an empty description", () => {
    const first = backgroundPrompt("", () => 0);
    const last = backgroundPrompt("", () => 0.999);
    expect(first).toContain("sunlit enchanted forest");
    expect(last).toContain("peaceful lakeside garden");
    expect(first).not.toBe(last);
  });
  it("treats whitespace as a blank description", () => {
    expect(backgroundPrompt("  \n ", () => 0)).toBe(backgroundPrompt("", () => 0));
  });
  it("uses the user's custom description instead of a random setting", () => {
    expect(backgroundPrompt("  a snowy mountain village  ", () => { throw new Error("Must not choose randomly"); })).toContain("a snowy mountain village");
  });
  it("frames random and custom backgrounds without characters and with open foreground", () => {
    for (const description of ["", "a sunny beach"]) {
      const prompt = backgroundPrompt(description, () => 0);
      expect(prompt).toContain("no people, animals or characters");
      expect(prompt).toContain("open ground in the lower foreground");
    }
  });
});