import type { FullStoryResult, SpeakingMode } from "../../supabase/functions/_shared/characterStory";
import { newScene, type Character, type StoryScene } from "./characterStudio";
import { FREE_VOICES, voiceAllowed } from "./tiers";

const AUTO_VOICES = ["Puck", "Aoede", "Charon", "Kore", "Fenrir", "Leda", "Orus", "Zephyr", "Umbriel", "Callirrhoe"];

export type StudioStorySettings = {
  idea: string; sceneCount: number; totalSeconds: number; speakingMode: SpeakingMode;
  characterIds: string[]; characterVoices: Record<string, string>; musicMood: string; musicVolume: number;
};
export const DEFAULT_STORY_SETTINGS: StudioStorySettings = {
  idea: "", sceneCount: 5, totalSeconds: 40, speakingMode: "characters", characterIds: [], characterVoices: {}, musicMood: "adventure", musicVolume: 25,
};
export type SavedStoryScene = StoryScene & { studioSettings?: StudioStorySettings };

export function saveStudioScenes(scenes: StoryScene[], settings: StudioStorySettings): SavedStoryScene[] {
  return scenes.map((scene, i) => ({ ...scene, studioSettings: i === 0 ? settings : undefined }));
}

/** Save one scene without overwriting other scenes' unsaved drafts. */
export function mergeSavedScene(saved: SavedStoryScene[], edited: StoryScene): SavedStoryScene[] {
  const index = saved.findIndex((s) => s.id === edited.id);
  const scene = { ...edited, studioSettings: index >= 0 ? saved[index].studioSettings : undefined };
  return index < 0 ? [...saved, scene] : saved.map((s, i) => i === index ? scene : s);
}

export function storyBackgrounds(existing: StoryScene[], count: number) {
  if (existing.slice(count).some((scene) => scene.background.kind === "image")) {
    throw new Error("Choose enough scenes to keep your existing backgrounds, or remove those scenes first.");
  }
  const fallback = [...existing].reverse().find((scene) => scene.background.kind === "image")?.background ?? existing[existing.length - 1]?.background;
  return Array.from({ length: count }, (_, i) => existing[i]?.background ?? fallback ?? newScene(i).background);
}

export function storyScenes(result: FullStoryResult, cast: Character[], existing: StoryScene[] = []): StoryScene[] {
  const backgrounds = storyBackgrounds(existing, result.scenes.length);
  return result.scenes.map((s, i) => ({
    ...newScene(i), background: backgrounds[i], description: s.description, action: s.action, narration: s.narration, seconds: s.seconds,
    characters: s.characters.map((name, j) => {
      const character = cast.find((c) => c.name === name);
      if (!character) throw new Error("A story character is no longer in your library.");
      return { characterId: character.id, x: 100 * (j + 1) / (s.characters.length + 1), y: 92, size: 60, flip: false };
    }),
  }));
}

export function storyAudioSettings(settings: StudioStorySettings, cast: Character[], narrator: string, paidTier = true) {
  const voiceCast: Record<string, string> = {};
  if (settings.speakingMode === "characters") {
    const auto = autoCharacterVoices(cast, settings.characterVoices, narrator, paidTier);
    for (const character of cast) voiceCast[character.name] = auto[character.id];
  }
  return { voice_cast: voiceCast, music_mood: settings.musicMood, music_enabled: settings.musicMood !== "none", music_volume: settings.musicVolume, music_ducking: true };
}
/** Characters for a story: the saved selection, else those placed in scenes, else the whole library. */
export function defaultStoryCast(selected: string[], scenes: StoryScene[], library: Character[]): string[] {
  const known = selected.filter((id) => library.some((c) => c.id === id));
  if (known.length) return known.slice(0, 10);
  const placed = [...new Set(scenes.flatMap((s) => s.characters.map((p) => p.characterId)))].filter((id) => library.some((c) => c.id === id));
  return (placed.length ? placed : library.map((c) => c.id)).slice(0, 10);
}

/** A voice per character: chosen, else saved in the library, else a distinct automatic voice different from the narrator. */
export function autoCharacterVoices(cast: Character[], chosen: Record<string, string>, narrator: string, paidTier = true): Record<string, string> {
  const out: Record<string, string> = {};
  const used = new Set([narrator]);
  for (const c of cast) {
    const v = chosen[c.id] || c.voice;
    if (v && voiceAllowed(v, paidTier)) { out[c.id] = v; used.add(v); }
  }
  const pool = paidTier ? AUTO_VOICES : [...FREE_VOICES];
  for (const c of cast) {
    if (out[c.id]) continue;
    const v = pool.find((x) => !used.has(x)) ?? pool.find((x) => x !== narrator) ?? narrator;
    out[c.id] = v; used.add(v);
  }
  return out;
}
