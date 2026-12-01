/** Ambient Sound Studio: shared types, presets and the pure mixing maths. */
export const AMBIENT_CATEGORIES = [
  { value: "rain", label: "Rain & Weather" },
  { value: "water", label: "Water & Ocean" },
  { value: "nature", label: "Nature" },
  { value: "relax", label: "Other Relaxation Sounds" },
] as const;
export type AmbientCategory = (typeof AMBIENT_CATEGORIES)[number]["value"];

export const AUDIO_MODES = [
  { value: "ambient_only", label: "Ambient Sound Only", text: "Only your chosen sounds. No narration and no music." },
  { value: "narration_ambient", label: "Narration + Ambient Sound", text: "Add one of your own recorded narrations over the sounds." },
  { value: "music_ambient", label: "Music + Ambient Sound", text: "Add Vydora's composed background music under the sounds." },
  { value: "silent", label: "Silent Video", text: "Pictures only, with no sound at all." },
] as const;
export type AudioMode = (typeof AUDIO_MODES)[number]["value"];

export const BACKGROUND_PRESETS = [
  { value: "rain-window", label: "Rainy window" },
  { value: "night-sky", label: "Night sky" },
  { value: "fireplace", label: "Fireplace glow" },
  { value: "forest-mist", label: "Misty forest" },
  { value: "ocean", label: "Calm ocean" },
] as const;
export type BackgroundPreset = (typeof BACKGROUND_PRESETS)[number]["value"];
export type Background = { kind: "preset"; preset: BackgroundPreset } | { kind: "image" | "video"; path: string };

export const DURATIONS = [30, 60, 120, 300, 600] as const;
export const MAX_SECONDS = 600;
export const durationLabel = (s: number) => s < 60 ? `${s} Seconds` : `${s / 60} ${s === 60 ? "Minute" : "Minutes"}`;

export type TrackSettings = { volume: number; trimStart: number; trimEnd: number; loop: boolean; fadeIn: number; fadeOut: number };
export type Track = TrackSettings & { id: string; source: "library" | "mine"; soundId: string; name: string; path: string; duration: number; offset: number };
export const DEFAULT_SETTINGS: TrackSettings = { volume: 80, trimStart: 0, trimEnd: 0, loop: true, fadeIn: 2, fadeOut: 2 };
export const MAX_TRACKS = 6;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Length of the kept part of a recording after trimming (never below a tenth of a second). */
export function segmentLength(t: Pick<Track, "duration" | "trimStart" | "trimEnd">) {
  return Math.max(0.1, t.duration - clamp(t.trimStart, 0, t.duration) - clamp(t.trimEnd, 0, t.duration));
}

/** When a track is heard in the video: from its offset until the end (looped) or until the segment runs out. */
export function trackWindow(t: Track, total: number) {
  const start = clamp(t.offset, 0, total);
  const end = t.loop ? total : Math.min(total, start + segmentLength(t));
  return { start, end };
}

/** Gain (0–1) a track plays at time `at` in the video, including fades at its own start and end. */
export function gainAt(t: Track, at: number, total: number) {
  const { start, end } = trackWindow(t, total);
  if (at < start || at > end) return 0;
  const base = clamp(t.volume, 0, 100) / 100;
  const len = end - start;
  const fi = Math.min(Math.max(0, t.fadeIn), len / 2), fo = Math.min(Math.max(0, t.fadeOut), len / 2);
  let k = 1;
  if (fi > 0 && at - start < fi) k = Math.min(k, (at - start) / fi);
  if (fo > 0 && end - at < fo) k = Math.min(k, (end - at) / fo);
  return base * k;
}

/** Which audio layers a mode allows. Ambient Sound Only never adds narration or music; Silent has nothing. */
export function layersFor(mode: AudioMode) {
  return {
    ambient: mode !== "silent",
    narration: mode === "narration_ambient",
    music: mode === "music_ambient",
  };
}
