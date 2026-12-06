export const GENDERS = ["female", "male", "other"] as const;
export type Gender = typeof GENDERS[number];

const LOOKS = ["a cheerful fox explorer with a backpack", "a friendly little dragon", "a brave young knight", "a curious owl with round glasses", "a playful bunny in a scarf", "a kind robot with a glowing heart", "a smiling pirate cat", "a wise old tortoise"];

/** Prompt for one full-body cartoon character on plain white, ready for automatic cut-out. */
export function characterPrompt(gender: string, look: string, random = Math.random): string {
  const g: Gender = (GENDERS as readonly string[]).includes(gender) ? gender as Gender : "other";
  const who = look.trim().slice(0, 400) || LOOKS[Math.floor(random() * LOOKS.length)];
  const sex = g === "other" ? "" : ` The character is ${g}.`;
  return `A single cartoon character for a children's animated story: ${who}.${sex} ` +
    `Full body from head to feet, standing, facing slightly towards the viewer, centred with space around it. ` +
    `Plain pure white background (#FFFFFF) with nothing else in the picture: no ground, no shadow, no scenery, no text, no logos. Bright, clean, high-quality illustration.`;
}
