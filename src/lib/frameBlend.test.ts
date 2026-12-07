import { describe, expect, it } from "vitest";
import { drawContained, frameBlend } from "./frameBlend";

describe("continuous scene handoffs", () => {
  it("starts on the exact outgoing ending frame and gradually reveals the next opening", () => {
    expect(frameBlend(0)).toBe(0);
    expect(frameBlend(0.4)).toBeCloseTo(0.5);
    expect(frameBlend(0.8)).toBe(1);
    expect(frameBlend(-1)).toBe(0);
    expect(frameBlend(2)).toBe(1);
  });
  it("preserves the full frame rather than cropping or changing its composition", () => {
    const calls: unknown[][] = [];
    const ctx = { save() {}, restore() {}, globalAlpha: 1, drawImage: (...args: unknown[]) => calls.push(args) } as unknown as CanvasRenderingContext2D;
    const source = { videoWidth: 1280, videoHeight: 720 } as HTMLVideoElement;
    drawContained(ctx, source, 1280, 720, 0.5);
    expect(calls).toEqual([[source, 0, 0, 1280, 720]]);
    expect(ctx.globalAlpha).toBe(0.5);
  });
});