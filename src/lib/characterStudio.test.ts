import { describe, expect, it } from "vitest";
import { characterVideoCost, checkCharacterImage, moveScene, placementBox } from "./characterStudio";

describe("character studio", () => {
  it("exact mode charges only voiceovers for scenes with narration", () => {
    expect(characterVideoCost([{ narration: "Hi" }, { narration: " " }, { narration: "Bye" }], "exact")).toBe(4);
  });
  it("AI mode adds one animation per scene", () => {
    expect(characterVideoCost([{ narration: "Hi" }, { narration: "" }], "ai")).toBe(2 + 50);
  });
  it("rejects wrong types, large files and tiny images", () => {
    expect(checkCharacterImage({ type: "image/gif", size: 10 }, 2000, 2000).error).toBeTruthy();
    expect(checkCharacterImage({ type: "image/png", size: 11 * 1024 * 1024 }, 2000, 2000).error).toBeTruthy();
    expect(checkCharacterImage({ type: "image/png", size: 10 }, 200, 900).error).toBeTruthy();
    expect(checkCharacterImage({ type: "image/png", size: 10 }, 600, 900).warning).toBeTruthy();
    expect(checkCharacterImage({ type: "image/png", size: 10 }, 1024, 1500)).toEqual({});
  });
  it("reorders scenes and ignores out-of-range moves", () => {
    expect(moveScene(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(moveScene(["a", "b"], 0, -1)).toEqual(["a", "b"]);
  });
  it("keeps the artwork's aspect ratio when placing it", () => {
    const b = placementBox({ characterId: "x", x: 50, y: 100, size: 50, flip: false }, 500, 1000, 1920, 1080);
    expect(b.w / b.h).toBeCloseTo(0.5);
    expect(b.y + b.h).toBe(1080);
  });
});
