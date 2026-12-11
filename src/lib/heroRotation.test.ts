import { describe, expect, it } from "vitest";
import { INITIAL_HERO, heroDuration, nextHero } from "./heroRotation";

describe("homepage hero rotation", () => {
  it("keeps the regular banner durations", () => {
    expect([0, 1, 2, 3, 4].map(heroDuration)).toEqual([12000, 8000, 8000, 9000, 9000]);
  });

  it("cycles through only the regular banners without returning to Black Friday", () => {
    let mode = INITIAL_HERO;
    const cycle: number[] = [];
    for (let i = 0; i < 12; i++) {
      cycle.push(mode);
      mode = nextHero(mode);
    }
    expect(cycle).toEqual([2, 3, 4, 0, 1, 2, 3, 4, 0, 1, 2, 3]);
  });
});