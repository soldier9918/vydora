/** Identifies MP3, WAV or M4A/AAC audio from the file's first bytes; null for anything else. */
export function sniffAudio(b: Uint8Array): string | null {
  const s = (i: number, n: number) => String.fromCharCode(...b.slice(i, i + n));
  if (b.length < 12) return null;
  if (s(0, 4) === "RIFF" && s(8, 4) === "WAVE") return "audio/wav";
  if (s(0, 3) === "ID3") return "audio/mpeg";
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) return (b[1] & 0x06) === 0 ? "audio/aac" : "audio/mpeg";
  if (s(4, 4) === "ftyp" && /^(M4A |M4B |mp42|mp41|isom|iso2|dash)$/.test(s(8, 4))) return "audio/mp4";
  return null;
}
