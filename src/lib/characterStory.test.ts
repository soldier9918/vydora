import { describe, expect, it } from "vitest";
import { parseFullStoryInput, parseFullStoryResult, sceneTimings, validateNarration } from "../../supabase/functions/_shared/characterStory";
import { DEFAULT_STORY_SETTINGS, mergeSavedScene, saveStudioScenes, storyAudioSettings, storyScenes, storyBackgrounds, defaultStoryCast } from "./characterStory";
import { newScene, scenePrompt, type Character } from "./characterStudio";

const cast: Character[] = [
  { id: "zeb", name: "Zeb", description: "", traits: "", images: [], voice: "Charon" },
  { id: "frog", name: "Froggy", description: "", traits: "", images: [], voice: "Puck" },
];
const request = (speakingMode: "narrator" | "characters" = "characters") => parseFullStoryInput({ fullStory: true, idea: "", sceneCount: 2, totalSeconds: 20, speakingMode, cast: cast.map((c) => ({ name: c.name, about: "" })) });
const result = () => ({ title: "The friendly adventure", idea: "Two friends explore a garden", scenes: [
  { description: "A sunny garden", action: "The friends wave", characters: ["Zeb", "Froggy"], narration: 'Zeb: "Hey Froggy!"\nFroggy: "How is it going Cap!"' },
  { description: "A quiet pond", action: "They smile", characters: ["Froggy"], narration: 'Froggy: "What a lovely day!"' },
] });
describe("automatic story cast", () => {
  it("uses characters placed in scenes when none are selected, else the library", () => {
    const scene = { ...newScene(0), characters: [{ characterId: "frog", x: 50, y: 92, size: 60, flip: false }] };
    expect(defaultStoryCast([], [scene], cast)).toEqual(["frog"]);
    expect(defaultStoryCast([], [newScene(0)], cast)).toEqual(["zeb", "frog"]);
  });
  it("accepts dialogue lines with or without quotes", () => {
    expect(validateNarration('Froggy: hi\nZeb: "Hey!"', ["Froggy", "Zeb"], "characters")).toContain("Froggy: hi");
  });
});
describe("full Character Studio stories", () => {
  it("saves only the selected scene and retains the saved story settings", () => {
    const saved = saveStudioScenes([newScene(0), newScene(1)], DEFAULT_STORY_SETTINGS);
    const updated = mergeSavedScene(saved, { ...saved[0], narration: "One sunny morning, the friends went exploring.", environmentMotion: "The river flows" });
    expect(updated[0].narration).toBe("One sunny morning, the friends went exploring.");
    expect(updated[0].environmentMotion).toBe("The river flows");
    expect(updated[0].studioSettings).toEqual(DEFAULT_STORY_SETTINGS);
    expect(updated[1]).toEqual(saved[1]);
    expect(saved[0].narration).toBe("");
  });
  it("adds a new saved scene without replacing the existing scenes", () => {
    const saved = [newScene(0)]; const added = newScene(1);
    expect(mergeSavedScene(saved, added)).toEqual([saved[0], { ...added, studioSettings: undefined }]);
  });
  it("passes the chosen environmental movement to animation while keeping character actions", () => {
    const prompt = scenePrompt({ ...newScene(0), action: "Zeb waves", environmentMotion: "Flowing river and falling leaves" }, cast);
    expect(prompt).toContain("Background motion (keep the same setting): Flowing river and falling leaves.");
    expect(prompt).toContain("Action: Zeb waves.");
  });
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
    expect(() => sceneTimings(5, 151)).toThrow();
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
  it("keeps the full AI story in separate scene fields and saves edits independently", () => {
    const scenes = storyScenes(parseFullStoryResult(result(), request()), cast);
    expect(scenes.map((s) => s.narration)).toEqual([
      'Zeb: "Hey Froggy!"\nFroggy: "How is it going Cap!"',
      'Froggy: "What a lovely day!"',
    ]);
    expect(scenes.map((s) => s.description)).toEqual(["A sunny garden", "A quiet pond"]);
    const edited = scenes.map((s, i) => i === 0 ? { ...s, narration: 'Zeb: "Look over there!"' } : s);
    const saved = JSON.parse(JSON.stringify(saveStudioScenes(edited, DEFAULT_STORY_SETTINGS)));
    expect(saved[0].narration).toBe('Zeb: "Look over there!"');
    expect(saved[1].narration).toBe('Froggy: "What a lovely day!"');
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
  it("gives characters without a voice their own automatic voice, different from the narrator and each other", () => {
    const v = storyAudioSettings(DEFAULT_STORY_SETTINGS, [{ ...cast[0], voice: null }, { ...cast[1], voice: null }], "Kore").voice_cast;
    expect(v.Zeb).not.toBe("Kore"); expect(v.Froggy).not.toBe("Kore"); expect(v.Zeb).not.toBe(v.Froggy);
    const free = storyAudioSettings({ ...DEFAULT_STORY_SETTINGS, characterVoices: { zeb: "Algenib" } }, cast, "Kore", false).voice_cast;
    expect(["Aoede", "Puck", "Charon"]).toContain(free.Zeb);
  });
});