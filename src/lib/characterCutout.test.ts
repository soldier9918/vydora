import { describe, it, expect } from "vitest";
import { classifyBackground, removeWhiteBackground, type Pixels } from "./characterCutout";

/** 10×10 image filled with bg, with a 4×4 square of fg in the middle and one white pixel inside it. */
function img(bg: number[], fg = [0, 160, 0, 255]): Pixels {
  const w = 10, h = 10, data = new Uint8ClampedArray(w * h * 4);
  for (let p = 0; p < w * h; p++) { const x = p % w, y = Math.floor(p / w); data.set(x >= 3 && x <= 6 && y >= 3 && y <= 6 ? fg : bg, p * 4); }
  data.set([255, 255, 255, 255], (5 * w + 5) * 4);
  return { data, width: w, height: h };
}
const alpha = (px: Pixels, x: number, y: number) => px.data[(y * px.width + x) * 4 + 3];

describe("character background check", () => {
  it("accepts a white background", () => expect(classifyBackground(img([255, 255, 255, 255]))).toBe("white"));
  it("accepts a transparent background", () => expect(classifyBackground(img([0, 0, 0, 0]))).toBe("transparent"));
  it("rejects a coloured background", () => expect(classifyBackground(img([30, 90, 200, 255]))).toBe("other"));
  it("removes the outer white but keeps the character and white inside it", () => {
    const out = removeWhiteBackground(img([255, 255, 255, 255]));
    expect(alpha(out, 0, 0)).toBe(0);
    expect(alpha(out, 4, 4)).toBe(255);
    expect(alpha(out, 5, 5)).toBe(255);
  });
});
