// Dialogue tags in scene narration: lines like `Zeb: "Look over there!"` are spoken in that
// character's voice; every other line uses the video's narrator. Pure helpers, shared with tests.

export type Segment = { speaker: string | null; text: string };
export const MAX_SEGMENTS = 12;

const stripQuotes = (t: string) => t.trim().replace(/^["“”']+|["“”']+$/g, "").trim();

/** Splits narration into speaker segments. Only names in `cast` count as speakers (case-insensitive). */
export function splitDialogue(narration: string, cast: Record<string, string> | null | undefined): Segment[] {
  const names = Object.keys(cast ?? {}).filter((n) => n.trim());
  const out: Segment[] = [];
  const push = (speaker: string | null, text: string) => {
    if (!text) return;
    const last = out[out.length - 1];
    if (last && last.speaker === speaker) last.text += " " + text;
    else out.push({ speaker, text });
  };
  for (const raw of String(narration ?? "").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^([^:]{1,60}):\s*(.+)$/);
    const who = m ? names.find((n) => n.trim().toLowerCase() === m[1].trim().toLowerCase()) : undefined;
    if (who && m) push(who, stripQuotes(m[2]));
    else push(null, line);
  }
  // Too many turns: keep the first ones and read the rest with the narrator.
  if (out.length > MAX_SEGMENTS) {
    const rest = out.splice(MAX_SEGMENTS - 1).map((s) => s.text).join(" ");
    out.push({ speaker: null, text: rest });
  }
  return out;
}

/** The voice for a segment: the character's assigned voice, or the narrator's. */
export const voiceFor = (seg: Segment, cast: Record<string, string> | null | undefined, narrator: string) =>
  (seg.speaker && cast?.[seg.speaker]) || narrator;

type Wav = { fmt: Uint8Array; data: Uint8Array; byteRate: number; blockAlign: number };

function readWav(bytes: Uint8Array): Wav | null {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (o: number) => String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);
  if (bytes.length < 12 || tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;
  let fmt: Uint8Array | null = null, data: Uint8Array | null = null;
  for (let o = 12; o + 8 <= bytes.length;) {
    const id = tag(o);
    let size = v.getUint32(o + 4, true);
    if (o + 8 + size > bytes.length) size = bytes.length - o - 8; // streamed WAVs can carry a placeholder size
    if (id === "fmt ") fmt = bytes.slice(o + 8, o + 8 + size);
    if (id === "data") data = bytes.slice(o + 8, o + 8 + size);
    o += 8 + size + (size % 2);
  }
  if (!fmt || !data || fmt.length < 16) return null;
  const f = new DataView(fmt.buffer, fmt.byteOffset, fmt.byteLength);
  return { fmt, data, byteRate: f.getUint32(8, true), blockAlign: f.getUint16(12, true) };
}

const sameFormat = (a: Uint8Array, b: Uint8Array) => a.length >= 16 && b.length >= 16 && a.slice(0, 16).every((x, i) => x === b[i]);

/** Joins WAV clips of the same format with a short pause between speakers. Null when they can't be joined. */
export function joinWavs(clips: Uint8Array[], pauseSeconds = 0.25): Uint8Array | null {
  const wavs = clips.map(readWav);
  if (!wavs.length || wavs.some((w) => !w) || !wavs.every((w) => sameFormat(w!.fmt, wavs[0]!.fmt))) return null;
  const first = wavs[0]!;
  const gap = Math.floor((first.byteRate * pauseSeconds) / first.blockAlign) * first.blockAlign;
  const dataLen = wavs.reduce((n, w) => n + w!.data.length, 0) + gap * (wavs.length - 1);
  const fmtLen = first.fmt.length;
  const out = new Uint8Array(12 + 8 + fmtLen + 8 + dataLen);
  const v = new DataView(out.buffer);
  const put = (o: number, s: string) => { for (let i = 0; i < 4; i++) out[o + i] = s.charCodeAt(i); };
  put(0, "RIFF"); v.setUint32(4, out.length - 8, true); put(8, "WAVE");
  put(12, "fmt "); v.setUint32(16, fmtLen, true); out.set(first.fmt, 20);
  let o = 20 + fmtLen;
  put(o, "data"); v.setUint32(o + 4, dataLen, true); o += 8;
  wavs.forEach((w, i) => { if (i) o += gap; out.set(w!.data, o); o += w!.data.length; }); // gap bytes stay zero = silence
  return out;
}

export const KNOWN_VOICES = new Set(["Kore","Aoede","Leda","Callirrhoe","Autonoe","Despina","Erinome","Laomedeia","Sulafat","Vindemiatrix","Puck","Charon","Fenrir","Orus","Enceladus","Iapetus","Umbriel","Algieba","Algenib","Rasalgethi","Achernar","Alnilam","Gacrux","Pulcherrima","Achird","Zubenelgenubi","Sadachbia","Sadaltager","Schedar","Zephyr"]);

/** Keeps only well-formed name → known voice pairs from a stored cast. */
export function cleanCast(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [name, voice] of Object.entries(raw as Record<string, unknown>).slice(0, 20)) {
    if (typeof voice === "string" && KNOWN_VOICES.has(voice) && name.trim() && name.length <= 60) out[name.trim()] = voice;
  }
  return out;
}
