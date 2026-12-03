import type { FullStoryResult, SpeakingMode } from "../../supabase/functions/_shared/characterStory";
import { newScene, type Character, type StoryScene } from "./characterStudio";
import { voiceAllowed } from "./tiers";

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
    for (const character of cast) {
      const selected = settings.characterVoices[character.id] || character.voice || narrator;
      voiceCast[character.name] = voiceAllowed(selected, paidTier) ? selected : narrator;
    }
  }
  return { voice_cast: voiceCast, music_mood: settings.musicMood, music_enabled: settings.musicMood !== "none", music_volume: settings.musicVolume, music_ducking: true };
}