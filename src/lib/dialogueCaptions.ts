// Character Studio subtitles: one full sentence per speaker turn, each speaker in their own colour.
import { splitDialogue } from "../../supabase/functions/_shared/dialogue";

/** Narrator first, then characters, chosen to stay readable on any scene. */
export const SPEAKER_COLOURS = ["#FFFFFF", "#FFD23F", "#5CE1E6", "#FF7AB6", "#8CFF7A", "#FFA94D", "#B69CFF", "#FF6B6B", "#7AD7FF", "#E6FF5C", "#FFC2E2"];

/** Colour for a speaker: narrator (null) is white; characters follow the cast order. */
export function speakerColour(speaker: string | null, names: string[]): string {
  if (!speaker) return SPEAKER_COLOURS[0];
  const i = names.findIndex((n) => n.toLowerCase() === speaker.toLowerCase());
  return SPEAKER_COLOURS[1 + ((i < 0 ? 0 : i) % (SPEAKER_COLOURS.length - 1))];
}

/** The whole turn being spoken when narration is `fraction` (0–1) through, timed by word count. */
export function dialogueCaptionAt(narration: string, names: string[], fraction: number): { speaker: string | null; text: string } | null {
  const cast = Object.fromEntries(names.map((n) => [n, n]));
  const turns = splitDialogue(narration, cast);
  if (!turns.length || fraction < 0) return null;
  const words = turns.map((t) => Math.max(1, t.text.split(/\s+/).length));
  const total = words.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < turns.length; i++) {
    acc += words[i];
    if (fraction * total < acc) return turns[i];
  }
  return turns[turns.length - 1];
}
