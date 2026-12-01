import { describe, expect, it } from "vitest";
import { gainAt, layersFor, segmentLength, trackWindow, type Track } from "./ambient";

const t = (p: Partial<Track> = {}): Track => ({ id: "1", source: "mine", soundId: "s", name: "Rain", path: "u/a.mp3", duration: 30,
  volume: 70, trimStart: 0, trimEnd: 0, loop: true, fadeIn: 0, fadeOut: 0, offset: 0, ...p });

describe("ambient mixing", () => {
  it("Ambient Sound Only has no narration or music", () => {
    expect(layersFor("ambient_only")).toEqual({ ambient: true, narration: false, music: false });
  });
  it("Silent Video has no sound layers", () => {
    expect(layersFor("silent")).toEqual({ ambient: false, narration: false, music: false });
  });
  it("trimming shortens the kept segment", () => {
    expect(segmentLength(t({ trimStart: 5, trimEnd: 10 }))).toBe(15);
  });
  it("a looped track plays to the end of the video; an unlooped one stops after its segment", () => {
    expect(trackWindow(t({ offset: 10 }), 120)).toEqual({ start: 10, end: 120 });
    expect(trackWindow(t({ loop: false, offset: 10, trimStart: 5 }), 120)).toEqual({ start: 10, end: 35 });
  });
  it("volume applies independently and fades ramp in and out", () => {
    const tr = t({ volume: 40, fadeIn: 4, fadeOut: 4 });
    expect(gainAt(tr, 30, 60)).toBeCloseTo(0.4);
    expect(gainAt(tr, 2, 60)).toBeCloseTo(0.2);
    expect(gainAt(tr, 58, 60)).toBeCloseTo(0.2);
    expect(gainAt(t({ offset: 20 }), 10, 60)).toBe(0);
  });
});
