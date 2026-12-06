// "Generate full story and video with AI": cast plans, gender-matched voices and the up-front estimate.
import { CREDIT_COSTS } from "./credits";
import { VOICES } from "./videoApi";

export type Gender = "female" | "male" | "other";
export type AiCharacterPlan = { key: string; name: string; gender: Gender; look: string; voice: string };
export const AI_NAMES = ["Pip", "Luna", "Milo", "Ruby", "Ziggy", "Hazel"];
export const MAX_AI_CHARACTERS = 4;

/** Voices that suit a gender: "Female …"/"Male …" voices, or every voice for other. */
export function voicesForGender(gender: Gender): string[] {
  const all = VOICES.map((v) => v.id);
  if (gender === "other") return all;
  const word = gender === "female" ? "Female" : "Male";
  return VOICES.filter((v) => v.label.includes(`— ${word}`)).map((v) => v.id);
}

/** A voice for a gender that nobody else in `taken` is using, never the narrator's. */
export function pickVoice(gender: Gender, taken: string[], narrator: string, allowed: (id: string) => boolean = () => true): string {
  const list = voicesForGender(gender).filter(allowed);
  return list.find((v) => v !== narrator && !taken.includes(v)) ?? list.find((v) => v !== narrator) ?? list[0] ?? narrator;
}

/** Credits for the whole automatic run: new AI characters, the story, one background per scene, voiceovers and any AI animation. */
export function autoRunCost(o: { aiCharacters: number; scenes: number; animate: boolean; ownBackground?: boolean }): number {
  return o.aiCharacters * CREDIT_COSTS.image + CREDIT_COSTS.script + o.scenes * ((o.ownBackground ? 0 : CREDIT_COSTS.image) + CREDIT_COSTS.voice + (o.animate ? CREDIT_COSTS.animate : 0));
}
