import { describe, expect, it } from "vitest";
import { characterVideoCost, checkCharacterImage, moveScene, newScene, placementBox, resizeFromScene, setSceneFlow } from "./characterStudio";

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
  it("a character's size set in one scene carries to every later scene, not earlier ones", () => {
    const at = (size: number) => [{ characterId: "zeb", x: 30, y: 92, size, flip: false }, { characterId: "zara", x: 70, y: 92, size: 60, flip: false }];
    const scenes = [0, 1, 2].map((n) => ({ ...newScene(n), characters: at(60) }));
    const fromFirst = resizeFromScene(scenes, 0, "zeb", 85);
    expect(fromFirst.map((s) => s.characters[0].size)).toEqual([85, 85, 85]);
    expect(fromFirst.map((s) => s.characters[1].size)).toEqual([60, 60, 60]);
    expect(resizeFromScene(scenes, 1, "zeb", 40).map((s) => s.characters[0].size)).toEqual([60, 40, 40]);
  });
  it("continuing keeps the previous scene's background; a new place keeps its own", () => {
    const a = { ...newScene(0), background: { kind: "image" as const, path: "u/river.png" } };
    const b = { ...newScene(1), background: { kind: "image" as const, path: "u/castle.png" } };
    const cont = setSceneFlow([a, b], 1, true);
    expect(cont[1].continueFromPrevious).toBe(true); expect(cont[1].background).toEqual(a.background);
    const fresh = setSceneFlow([a, b], 1, false);
    expect(fresh[1].continueFromPrevious).toBe(false); expect(fresh[1].background).toEqual(b.background);
    expect(setSceneFlow([a, b], 0, true)).toEqual([a, b]);
  });
});
