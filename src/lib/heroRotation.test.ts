import { describe, expect, it } from "vitest";
import { BLACK_FRIDAY_HERO, DREAM_HERO, INITIAL_HERO, heroDuration, nextHero } from "./heroRotation";

describe("homepage hero rotation", () => {
  it("shows Black Friday for 5 seconds each time", () => {
    expect(heroDuration(BLACK_FRIDAY_HERO)).toBe(5000);
  });

  it("automatically returns to Black Friday after all other heroes", () => {
    let mode = INITIAL_HERO;
    const cycle: number[] = [];
    for (let i = 0; i < 14; i++) {
      cycle.push(mode);
      mode = nextHero(mode);
    }
    expect(cycle).toEqual([5, 6, 2, 3, 4, 0, 1, 5, 6, 2, 3, 4, 0, 1]);
  });

  it("includes the teal Vydora hero without removing any existing hero", () => {
    expect(nextHero(BLACK_FRIDAY_HERO)).toBe(DREAM_HERO);
    expect(nextHero(DREAM_HERO)).toBe(2);
  });
});