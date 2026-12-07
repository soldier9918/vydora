import { CREDIT_COSTS } from "./credits";
import { joinMotion } from "./motion";

export type CharacterImage = { path: string; view: string };
export type Character = { id: string; name: string; description: string; traits: string; images: CharacterImage[]; voice?: string | null };
export type Placement = { characterId: string; x: number; y: number; size: number; flip: boolean };
export type StoryScene = {
  id: string; description: string; background: { kind: "colour"; value: string } | { kind: "image"; path: string };
  characters: Placement[]; action: string; narration: string; seconds: number; camera: string; environmentMotion?: string; continueFromPrevious?: boolean;
};
export type CharacterMode = "exact" | "ai";

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MIN_IMAGE_PX = 256;
export const RECOMMENDED_PX = 1024;
export const MAX_SCENES = 30;
export const VIEWS = ["Front", "Side", "Three-quarter", "Back", "Other"];
export const BACKDROPS = [
  { value: "#87ceeb", label: "Sky blue" }, { value: "#a8e6a1", label: "Garden green" }, { value: "#ffe8b0", label: "Sunny yellow" },
  { value: "#1f2340", label: "Night" }, { value: "#f4f1ea", label: "Paper white" }, { value: "#f7c6d9", label: "Soft pink" },
];
export const CAMERAS = [
  { value: "subtle-zoom", label: "Gentle zoom in" }, { value: "zoom-out", label: "Slow zoom out" }, { value: "pan-left", label: "Pan left" },
  { value: "pan-right", label: "Pan right" }, { value: "float", label: "Floating drift" }, { value: "breathe", label: "Gentle bounce" },
  { value: "rotate-zoom", label: "Rotate and zoom" }, { value: "still", label: "Still" },
];

/** Checks an upload's type, size and pixel size; warnings allow the upload, errors block it. */
export function checkCharacterImage(file: { type: string; size: number }, width: number, height: number): { error?: string; warning?: string } {
  if (!IMAGE_TYPES.includes(file.type)) return { error: "Use a PNG, JPG or WebP image." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "This image is over 10 MB. Please use a smaller file." };
  if (Math.min(width, height) < MIN_IMAGE_PX) return { error: `This image is too small (${width} × ${height}). Use at least ${MIN_IMAGE_PX} × ${MIN_IMAGE_PX}.` };
  if (Math.min(width, height) < RECOMMENDED_PX) return { warning: `Saved. For the sharpest results use at least ${RECOMMENDED_PX} × ${RECOMMENDED_PX}.` };
  if (file.type !== "image/png") return { warning: "Saved. A PNG with a transparent background blends best into scenes." };
  return {};
}

/** Exact mode pays only for voiceovers; AI mode adds one image-to-video animation per scene. */
export function characterVideoCost(scenes: Pick<StoryScene, "narration">[], mode: CharacterMode) {
  const voiced = scenes.filter((s) => s.narration.trim()).length;
  return voiced * CREDIT_COSTS.voice + (mode === "ai" ? scenes.length * CREDIT_COSTS.animate : 0);
}

/** Name → voice for every character with an assigned voice; dialogue lines "Name: …" use it. */
export function voiceCastOf(cast: Pick<Character, "name" | "voice">[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of cast) if (c.voice && c.name.trim()) out[c.name.trim()] = c.voice;
  return out;
}

/** Adds a "Name: " dialogue line to the end of a scene's narration. */
export const addDialogueLine = (narration: string, name: string) =>
  `${narration.replace(/\s+$/, "")}${narration.trim() ? "\n" : ""}${name}: `;

export function newScene(n: number): StoryScene {
  return { id: crypto.randomUUID(), description: "", background: { kind: "colour", value: BACKDROPS[n % BACKDROPS.length].value },
    characters: [], action: "", narration: "", seconds: 6, camera: "subtle-zoom" };
}

export function moveScene<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** A height chosen for a character in one scene carries to that character in every later scene. */
export function resizeFromScene(scenes: StoryScene[], index: number, characterId: string, size: number): StoryScene[] {
  return scenes.map((s, j) => j < index ? s : { ...s, characters: s.characters.map((p) => p.characterId === characterId ? { ...p, size } : p) });
}

/** Continue = the scene opens where the previous one ended, in the same place; otherwise it is a new place with its own background. */
export function setSceneFlow(scenes: StoryScene[], index: number, continueFromPrevious: boolean): StoryScene[] {
  if (index <= 0 || index >= scenes.length) return scenes;
  return scenes.map((s, j) => j !== index ? s : continueFromPrevious
    ? { ...s, continueFromPrevious: true, background: structuredClone(scenes[index - 1].background) }
    : { ...s, continueFromPrevious: false });
}

/** Per-scene camera choices map onto the shared motion encoding. */
export function motionForScenes(scenes: Pick<StoryScene, "camera">[]) {
  const overrides: Record<number, string> = {};
  scenes.forEach((s, i) => { overrides[i] = s.camera; });
  return { enabled: true, type: joinMotion("subtle-zoom", overrides) };
}

export function scenePrompt(scene: StoryScene, cast: Character[]) {
  const names = scene.characters.map((p) => cast.find((c) => c.id === p.characterId)).filter(Boolean) as Character[];
  const who = names.map((c) => `${c.name} (${[c.description, c.traits].filter(Boolean).join("; ")})`).join(" and ");
  return [scene.description, who && `Characters: ${who}.`, scene.action && `Action: ${scene.action}.`,
    scene.environmentMotion && `Background motion (keep the same setting): ${scene.environmentMotion}.`,
    "Keep each character's face, clothing, colours and art style exactly as shown."].filter(Boolean).join(" ").slice(0, 1800);
}

/** Box (in output pixels) for a placed character: x is the centre, y the feet line, size the height, all as % of the frame. */
export function placementBox(p: Placement, imgW: number, imgH: number, W: number, H: number) {
  const h = (p.size / 100) * H;
  const w = h * (imgW / imgH);
  return { x: (p.x / 100) * W - w / 2, y: (p.y / 100) * H - h, w, h };
}

const loadImage = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image(); img.crossOrigin = "anonymous"; img.onload = () => resolve(img); img.onerror = () => reject(new Error("Couldn't load an image."));
  img.src = url;
});

/** Draws the scene with the original character artwork, unchanged, on top of its background. */
export async function compositeScene(scene: StoryScene, cast: Character[], urls: Record<string, string>, aspect: "16:9" | "9:16"): Promise<Blob> {
  const [W, H] = aspect === "9:16" ? [1080, 1920] : [1920, 1080];
  const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  if (scene.background.kind === "image") {
    const bg = await loadImage(urls[scene.background.path]);
    const s = Math.max(W / bg.width, H / bg.height);
    ctx.drawImage(bg, (W - bg.width * s) / 2, (H - bg.height * s) / 2, bg.width * s, bg.height * s);
  } else { ctx.fillStyle = scene.background.value; ctx.fillRect(0, 0, W, H); }
  for (const p of scene.characters) {
    const c = cast.find((x) => x.id === p.characterId);
    const path = c?.images[0]?.path;
    if (!path || !urls[path]) continue;
    const img = await loadImage(urls[path]);
    const b = placementBox(p, img.width, img.height, W, H);
    ctx.save();
    if (p.flip) { ctx.translate(b.x + b.w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(b.x + b.w / 2), 0); }
    ctx.drawImage(img, b.x, b.y, b.w, b.h);
    ctx.restore();
  }
  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't draw the scene."))), "image/png"));
}

const draftKey = (uid: string) => `vydora_character_project:${uid}`;
export const rememberProject = (uid: string | undefined, id: string) => { try { if (uid) sessionStorage.setItem(draftKey(uid), id); } catch { /* ignore */ } };
export const rememberedProject = (uid: string | undefined) => { try { return uid ? sessionStorage.getItem(draftKey(uid)) : null; } catch { return null; } };
