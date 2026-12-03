import { describe, expect, it } from "vitest";
import { cleanCast, joinWavs, splitDialogue, voiceFor } from "../../supabase/functions/_shared/dialogue";
import { addDialogueLine, voiceCastOf } from "./characterStudio";

const cast = { Zeb: "Charon", Zara: "Aoede" };

function wav(samples: number[]) {
  const data = new Uint8Array(samples.length * 2); const dv = new DataView(data.buffer);
  samples.forEach((s, i) => dv.setInt16(i * 2, s, true));
  const out = new Uint8Array(44 + data.length); const v = new DataView(out.buffer);
  const put = (o: number, t: string) => [...t].forEach((c, i) => (out[o + i] = c.charCodeAt(0)));
  put(0, "RIFF"); v.setUint32(4, 36 + data.length, true); put(8, "WAVE"); put(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 1000, true); v.setUint32(28, 2000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  put(36, "data"); v.setUint32(40, data.length, true); out.set(data, 44); return out;
}

describe("dialogue voices", () => {
  it("gives each tagged line to its character and the rest to the narrator", () => {
    const segs = splitDialogue('One morning they went out.\nZeb: "Look over there!"\nzara: I see it!', cast);
    expect(segs).toEqual([{ speaker: null, text: "One morning they went out." }, { speaker: "Zeb", text: "Look over there!" }, { speaker: "Zara", text: "I see it!" }]);
    expect(segs.map((s) => voiceFor(s, cast, "Kore"))).toEqual(["Kore", "Charon", "Aoede"]);
  });
  it("treats unknown names as narration", () => {
    expect(splitDialogue("Note: this is narration", cast)).toEqual([{ speaker: null, text: "Note: this is narration" }]);
  });
  it("drops voices that don't exist", () => expect(cleanCast({ Zeb: "Charon", Bad: "Robot9" })).toEqual({ Zeb: "Charon" }));
  it("only characters with a voice join the cast", () =>
    expect(voiceCastOf([{ name: "Zeb", voice: "Charon" }, { name: "Zara", voice: null }])).toEqual({ Zeb: "Charon" }));
  it("adds a dialogue line on a new line", () => expect(addDialogueLine("Hello.", "Zara")).toBe("Hello.\nZara: "));
  it("joins clips with a silent pause between speakers", () => {
    const out = joinWavs([wav([1, 2]), wav([3])], 0.25)!;
    const v = new DataView(out.buffer);
    expect(v.getUint32(40, true)).toBe(2 * 2 + 250 * 2 + 2);
    expect(v.getInt16(44 + 4 + 500, true)).toBe(3);
  });
});
