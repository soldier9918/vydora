import { describe, expect, it } from "vitest";
import { parseFullStoryInput, parseFullStoryResult, sceneTimings } from "../../supabase/functions/_shared/characterStory";
import { DEFAULT_STORY_SETTINGS, saveStudioScenes, storyAudioSettings, storyScenes, storyBackgrounds } from "./characterStory";
import { newScene, type Character } from "./characterStudio";

const cast: Character[] = [
  { id: "zeb", name: "Zeb", description: "", traits: "", images: [], voice: "Charon" },
  { id: "frog", name: "Froggy", description: "", traits: "", images: [], voice: "Puck" },
];
const request = (speakingMode: "narrator" | "characters" = "characters") => parseFullStoryInput({ fullStory: true, idea: "", sceneCount: 2, totalSeconds: 20, speakingMode, cast: cast.map((c) => ({ name: c.name, about: "" })) });
const result = () => ({ title: "The friendly adventure", idea: "Two friends explore a garden", scenes: [
  { description: "A sunny garden", action: "The friends wave", characters: ["Zeb", "Froggy"], narration: 'Zeb: "Hey Froggy!"\nFroggy: "How is it going Cap!"' },
  { description: "A quiet pond", action: "They smile", characters: ["Froggy"], narration: 'Froggy: "What a lovely day!"' },
] });
describe("full Character Studio stories", () => {
  it("keeps each existing background when rewriting the story", () => {
    const existing = [newScene(0), newScene(1)];
    existing[0].background = { kind: "image", path: "test-user/beach.png" };
    existing[1].background = { kind: "image", path: "test-user/forest.png" };
    expect(storyScenes(parseFullStoryResult(result(), request()), cast, existing).map((s) => s.background)).toEqual(existing.map((s) => s.background));
  });
  it("carries the existing image into additional scenes", () => {
    const existing = [newScene(0)]; existing[0].background = { kind: "image", path: "test-user/beach.png" };
    expect(storyBackgrounds(existing, 3)).toEqual(Array(3).fill(existing[0].background));
  });
  it("does not silently discard backgrounds when fewer scenes are requested", () => {
    const existing = [newScene(0), newScene(1)]; existing[1].background = { kind: "image", path: "test-user/forest.png" };
    expect(() => storyBackgrounds(existing, 1)).toThrow();
  });
  it("validates the background mapping for every requested scene", () => {
    expect(parseFullStoryInput({ ...request(), backgroundPaths: ["test-user/beach.png", null] }).backgroundPaths).toEqual(["test-user/beach.png", null]);
    expect(() => parseFullStoryInput({ ...request(), backgroundPaths: ["test-user/beach.png"] })).toThrow();
  });
  it("accepts a blank idea so AI can invent the whole story", () => expect(request().idea).toBe(""));
  it("creates the requested number of scenes with exactly the selected total target", () => {
    expect(sceneTimings(5, 42)).toEqual([9, 9, 8, 8, 8]);
    expect(sceneTimings(5, 42).reduce((a, b) => a + b)).toBe(42);
    expect(() => sceneTimings(5, 51)).toThrow();
  });
  it("accepts tagged conversations between the selected characters", () => {
    expect(parseFullStoryResult(result(), request()).scenes[0].narration).toBe('Zeb: "Hey Froggy!"\nFroggy: "How is it going Cap!"');
  });
  it("rejects missing scenes rather than reporting a partial paid story as complete", () => {
    expect(() => parseFullStoryResult({ ...result(), scenes: result().scenes.slice(0, 1) }, request())).toThrow();
  });
  it("rejects blank narration and unknown speakers", () => {
    const blank = result(); blank.scenes[0].narration = "";
    expect(() => parseFullStoryResult(blank, request())).toThrow();
    blank.scenes[0].narration = 'Zara: "Hello!"';
    expect(() => parseFullStoryResult(blank, request())).toThrow();
  });
  it("narrator mode accepts prose and rejects character dialogue tags", () => {
    expect(() => parseFullStoryResult(result(), request("narrator"))).toThrow();
    const narrated = result(); narrated.scenes.forEach((s) => { s.narration = "The two friends explored the garden together."; });
    expect(parseFullStoryResult(narrated, request("narrator")).scenes).toHaveLength(2);
  });
  it("maps the selected cast into fresh editable scene placements", () => {
    const scenes = storyScenes(parseFullStoryResult(result(), request()), cast);
    expect(scenes[0].characters.map((c) => c.characterId)).toEqual(["zeb", "frog"]);
    expect(scenes[0].id).not.toBe(scenes[1].id);
    expect(scenes.map((s) => s.seconds)).toEqual([10, 10]);
  });
  it("preserves story settings in the saved project JSON", () => {
    const settings = { ...DEFAULT_STORY_SETTINGS, sceneCount: 2, totalSeconds: 20, musicMood: "piano" };
    const saved = JSON.parse(JSON.stringify(saveStudioScenes([newScene(0), newScene(1)], settings)));
    expect(saved[0].studioSettings).toEqual(settings);
    expect(saved[1].studioSettings).toBeUndefined();
  });
  it("passes individual voices and free music settings to the normal video", () => {
    const audio = storyAudioSettings({ ...DEFAULT_STORY_SETTINGS, characterVoices: { frog: "Aoede" } }, cast, "Kore");
    expect(audio.voice_cast).toEqual({ Zeb: "Charon", Froggy: "Aoede" });
    expect(audio.music_mood).toBe("adventure"); expect(audio.music_volume).toBe(25); expect(audio.music_ducking).toBe(true);
  });
  it("narrator mode clears individual voices and no-music stays off", () => {
    const audio = storyAudioSettings({ ...DEFAULT_STORY_SETTINGS, speakingMode: "narrator", musicMood: "none" }, cast, "Kore");
    expect(audio.voice_cast).toEqual({}); expect(audio.music_enabled).toBe(false);
  });
  it("keeps unassigned or unavailable character voices on the narrator fallback", () => {
    expect(storyAudioSettings(DEFAULT_STORY_SETTINGS, [{ ...cast[0], voice: null }], "Kore").voice_cast).toEqual({ Zeb: "Kore" });
    expect(storyAudioSettings({ ...DEFAULT_STORY_SETTINGS, characterVoices: { zeb: "Algenib" } }, cast, "Kore", false).voice_cast.Zeb).toBe("Kore");
  });
});