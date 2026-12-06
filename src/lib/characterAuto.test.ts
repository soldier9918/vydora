import { describe, expect, it } from "vitest";
import { autoRunCost, pickVoice, voicesForGender } from "./characterAuto";

describe("automatic character videos", () => {
  it("offers only female voices for a female character", () => {
    expect(voicesForGender("female")).toContain("Kore");
    expect(voicesForGender("female")).not.toContain("Puck");
  });
  it("gives each character a different voice from the narrator and each other", () => {
    const a = pickVoice("male", [], "Puck");
    const b = pickVoice("male", [a], "Puck");
    expect(new Set(["Puck", a, b]).size).toBe(3);
  });
  it("charges 3 per AI character, 2 for the story, and 3 + 2 per scene", () => {
    expect(autoRunCost({ aiCharacters: 2, scenes: 4, animate: false })).toBe(6 + 2 + 20);
    expect(autoRunCost({ aiCharacters: 0, scenes: 1, animate: true })).toBe(2 + 3 + 2 + 25);
  });
});
