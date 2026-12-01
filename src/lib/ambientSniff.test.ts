import { describe, expect, it } from "vitest";
import { sniffAudio } from "../../supabase/functions/ambient-sound/sniff";

const bytes = (s: string, pad = 16) => { const b = new Uint8Array(Math.max(pad, s.length)); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };

describe("uploaded audio content check", () => {
  it("accepts real MP3, WAV and M4A headers", () => {
    expect(sniffAudio(bytes("ID3\x04"))).toBe("audio/mpeg");
    expect(sniffAudio(bytes("RIFF\0\0\0\0WAVEfmt "))).toBe("audio/wav");
    expect(sniffAudio(bytes("\0\0\0\x20ftypM4A \0\0"))).toBe("audio/mp4");
  });
  it("rejects files that only pretend to be audio", () => {
    expect(sniffAudio(bytes("<html><script>"))).toBeNull();
    expect(sniffAudio(bytes("\x89PNG\r\n\x1a\n"))).toBeNull();
    expect(sniffAudio(bytes("\0\0\0\x20ftypavif\0\0"))).toBeNull();
  });
});
