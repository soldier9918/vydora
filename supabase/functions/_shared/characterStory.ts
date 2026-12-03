export type SpeakingMode = "narrator" | "characters";
export type StoryCastMember = { name: string; about: string };
export type StoryOutlineScene = { description: string; action: string; characters: string[]; seconds: number };
export type FullStoryInput = {
  fullStory: true; idea: string; cast: StoryCastMember[]; sceneCount: number; totalSeconds: number; speakingMode: SpeakingMode;
  backgroundPaths?: (string | null)[];
};
export type WrittenScene = StoryOutlineScene & { narration: string };
export type FullStoryResult = { title: string; idea: string; scenes: WrittenScene[] };

export function sceneTimings(count: number, total: number): number[] {
  if (!Number.isInteger(count) || count < 1 || count > 50 || !Number.isInteger(total) || total < count * 3 || total > count * 10) {
    throw new Error("Choose a total length between 3 and 10 Seconds per scene.");
  }
  return Array.from({ length: count }, (_, i) => Math.floor(total / count) + (i < total % count ? 1 : 0));
}

const record = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid story request.");
  return value as Record<string, unknown>;
};
function text(value: unknown, max: number, optional = false): string {
  if (optional && (value === undefined || value === "")) return "";
  if (typeof value !== "string" || value.length > max || (!optional && !value.trim())) throw new Error("The story contains missing or invalid text.");
  return value.trim();
}

export function parseFullStoryInput(value: unknown): FullStoryInput {
  const body = record(value);
  const idea = text(body.idea, 600, true);
  if (!Array.isArray(body.cast) || !body.cast.length || body.cast.length > 10) throw new Error("Select between 1 and 10 characters for your story.");
  const cast = body.cast.map((c) => { const item = record(c); return { name: text(item.name, 40), about: text(item.about, 200, true) }; });
  if (new Set(cast.map((c) => c.name.toLowerCase())).size !== cast.length || cast.some((c) => /[:\n\r]/.test(c.name))) throw new Error("Each character needs a unique name without a colon or line break.");
  if (body.speakingMode !== "narrator" && body.speakingMode !== "characters") throw new Error("Choose how your story is spoken.");
  if (typeof body.sceneCount !== "number" || typeof body.totalSeconds !== "number") throw new Error("Choose the scene count and total length.");
  sceneTimings(body.sceneCount, body.totalSeconds);
  let backgroundPaths: (string | null)[] | undefined;
  if (body.backgroundPaths !== undefined) {
    if (!Array.isArray(body.backgroundPaths) || body.backgroundPaths.length !== body.sceneCount) throw new Error("Invalid scene backgrounds.");
    backgroundPaths = body.backgroundPaths.map((path) => path === null ? null : text(path, 512));
  }
  return { fullStory: true, idea, cast, sceneCount: body.sceneCount, totalSeconds: body.totalSeconds, speakingMode: body.speakingMode, backgroundPaths };
}

export function validateNarration(value: unknown, names: string[], mode: SpeakingMode): string {
  const narration = text(value, 1000);
  let dialogue = false;
  for (const line of narration.split(/\r?\n/)) {
    const match = line.match(/^\s*([^:]{1,40}):\s*(.*)$/);
    if (!match) continue;
    if (mode === "narrator" || !names.includes(match[1].trim()) || !/^".+"$/.test(match[2].trim())) throw new Error("The story's dialogue did not match the selected characters.");
    dialogue = true;
  }
  if (mode === "characters" && names.length && !dialogue) throw new Error("Character dialogue was missing from the story.");
  return narration;
}

export function parseFullStoryResult(value: unknown, input: FullStoryInput): FullStoryResult {
  const result = record(value);
  const title = text(result.title, 120), idea = text(result.idea, 600);
  if (!Array.isArray(result.scenes) || result.scenes.length !== input.sceneCount) throw new Error("The AI did not return every requested scene.");
  const timings = sceneTimings(input.sceneCount, input.totalSeconds);
  const scenes = result.scenes.map((value, i) => {
    const scene = record(value);
    if (!Array.isArray(scene.characters) || !scene.characters.length || scene.characters.some((n) => typeof n !== "string" || !input.cast.some((c) => c.name === n)) || new Set(scene.characters).size !== scene.characters.length) throw new Error("A scene contained an unknown or missing character.");
    const characters = scene.characters as string[];
    const narration = validateNarration(scene.narration, characters, input.speakingMode);
    // Exclude speaker labels from the spoken word budget.
    const words = narration.replace(/^[^:\n]{1,40}:\s*/gm, "").split(/\s+/).length;
    if (words > Math.ceil(timings[i] * 3)) throw new Error("The story was too long for the selected length.");
    return { description: text(scene.description, 600), action: text(scene.action, 300), characters, narration, seconds: timings[i] };
  });
  return { title, idea, scenes };
}

export const fullStorySchema = {
  type: "object", additionalProperties: false, required: ["title", "idea", "scenes"],
  properties: {
    title: { type: "string" }, idea: { type: "string" },
    scenes: { type: "array", items: { type: "object", additionalProperties: false, required: ["description", "action", "characters", "narration"], properties: {
      description: { type: "string" }, action: { type: "string" }, characters: { type: "array", items: { type: "string" } }, narration: { type: "string" },
    } } },
  },
};