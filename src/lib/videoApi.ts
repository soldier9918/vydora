import { supabase } from "@/integrations/supabase/client";
import { queryClient } from "@/lib/queryClient";
import { showCreditNotice } from "@/lib/creditNotice";
import type { FullStoryInput, FullStoryResult } from "../../supabase/functions/_shared/characterStory";

export const STYLES = [
  "Documentary",
  "Cinematic",
  "Anime",
  "3D render",
  "Watercolor",
  "Retro comic",
  "Minimal flat",
  "Photoreal",
  "Film noir",
  "Cyberpunk",
  "Vintage film",
  "Oil painting",
  "Pencil sketch",
  "Paper cutout",
  "Claymation",
  "Pixel art",
  "Isometric",
  "Neon glow",
  "Retro VHS",
  "Pop art",
  "Stained glass",
  "Low poly",
] as const;
export const VOICES = [
  { id: "Kore", label: "Kore — Female, firm and clear" },
  { id: "Aoede", label: "Aoede — Female, breezy" },
  { id: "Leda", label: "Leda — Female, youthful" },
  { id: "Callirrhoe", label: "Callirrhoe — Female, easy-going" },
  { id: "Autonoe", label: "Autonoe — Female, bright" },
  { id: "Despina", label: "Despina — Female, smooth" },
  { id: "Erinome", label: "Erinome — Female, clear" },
  { id: "Laomedeia", label: "Laomedeia — Female, upbeat" },
  { id: "Sulafat", label: "Sulafat — Female, warm" },
  { id: "Vindemiatrix", label: "Vindemiatrix — Female, gentle" },
  { id: "Puck", label: "Puck — Male, upbeat" },
  { id: "Charon", label: "Charon — Male, deep and informative" },
  { id: "Fenrir", label: "Fenrir — Male, excitable" },
  { id: "Orus", label: "Orus — Male, firm" },
  { id: "Enceladus", label: "Enceladus — Male, breathy" },
  { id: "Iapetus", label: "Iapetus — Male, clear" },
  { id: "Umbriel", label: "Umbriel — Male, easy-going" },
  { id: "Algieba", label: "Algieba — Male, smooth" },
  { id: "Algenib", label: "Algenib — Male, gravelly" },
  { id: "Rasalgethi", label: "Rasalgethi — Male, informative" },
  { id: "Achernar", label: "Achernar — Female, soft and warm" },
  { id: "Schedar", label: "Schedar — Male, even" },
] as const;
export const TONES = [
  { id: "engaging", label: "Engaging YouTube (default)" },
  { id: "true-crime", label: "Investigative / True Crime" },
  { id: "hype", label: "Energetic Shorts / Hype" },
  { id: "calm-doc", label: "Calm Documentary" },
  { id: "tech", label: "Fast Tech Review" },
  { id: "mystery", label: "Mysterious / Spooky" },
  { id: "horror", label: "Horror Storyteller" },
  { id: "dramatic", label: "Dramatic / Epic" },
  { id: "inspiring", label: "Inspiring / Motivational" },
  { id: "emotional", label: "Sad / Emotional" },
  { id: "funny", label: "Funny / Comedic" },
  { id: "sarcastic", label: "Sarcastic / Deadpan" },
  { id: "storyteller", label: "Bedtime Storyteller" },
  { id: "news", label: "News Anchor" },
  { id: "educational", label: "Friendly Teacher" },
  { id: "history", label: "History Channel" },
  { id: "sports", label: "Sports Commentator" },
  { id: "asmr", label: "Soft ASMR Whisper" },
  { id: "meditation", label: "Calm Meditation" },
  { id: "luxury", label: "Luxury / Elegant" },
  { id: "sales", label: "Persuasive / Sales" },
  { id: "conspiracy", label: "Conspiracy / Secrets" },
  { id: "gaming", label: "Gaming Hype" },
  { id: "kids", label: "Kids / Playful" },
  { id: "podcast", label: "Casual Podcast" },
  { id: "serious", label: "Serious / Somber" },
  { id: "shocked", label: "Shocked / Disbelief" },
  { id: "urgent", label: "Urgent / Breaking News" },
  { id: "suspense", label: "Tense / Suspense Thriller" },
  { id: "wonder", label: "Curious / Wonder & Awe" },
  { id: "compassionate", label: "Warm & Compassionate" },
  { id: "outraged", label: "Outraged / Angry" },
  { id: "whisper", label: "Whispering / Secretive" },
  { id: "bold", label: "Confident & Bold" },
  { id: "nostalgic", label: "Nostalgic / Reflective" },
  { id: "skeptical", label: "Skeptical / Cynical" },
] as const;
export const CAPTION_STYLES = [
  { id: "typewriter", label: "Typewriter — words appear one by one" },
  { id: "pop", label: "Word pop — words pile up on screen" },
  { id: "sentence", label: "Sentence — two lines at a time" },
  { id: "full", label: "Full text — the whole caption at once" },
  { id: "karaoke", label: "Karaoke — the spoken word lights up" },
  { id: "cinematic", label: "Cinematic bar — two lines on a dark strip" },
  { id: "none", label: "None — no captions" },
] as const;

export type Scene = {
  id: string;
  video_id: string;
  position: number;
  heading: string;
  narration: string;
  initial_narration?: string | null;
  visual_prompt: string;
  image_path: string | null;
  audio_path: string | null;
  clip_path?: string | null;
  clip_job_id?: string | null;
  clip_credit?: string | null;
  web_url?: string | null;
};

// Make sure we send a live sign-in token; a stale saved one is refreshed first.
async function freshAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session && (session.expires_at ?? 0) * 1000 < Date.now() + 60_000) await supabase.auth.refreshSession().catch(() => {});
}

async function invoke<T>(name: string, body: unknown): Promise<T> {
  await freshAuth();
  const headers = { "X-Idempotency-Key": crypto.randomUUID() };
  let { data, error } = await supabase.functions.invoke(name, { body, headers });
  // One retry after refreshing the sign-in if the server didn't accept it.
  if (error && (error as { context?: Response }).context?.status === 401) {
    const { data: r } = await supabase.auth.refreshSession();
    if (r.session) ({ data, error } = await supabase.functions.invoke(name, { body, headers }));
  }
  // AI actions spend credits server-side; refresh the balance shown in the header.
  queryClient.invalidateQueries({ queryKey: ["account"] });
  if (error) {
    let message = error.message;
    let code = "";
    let required: number | undefined;
    try {
      const ctx = (error as { context?: Response }).context;
      if (ctx) {
        const body = (await ctx.json()) as { error?: string; code?: string; required?: number };
        message = body.error ?? message;
        code = body.code ?? "";
        required = body.required;
      }
    } catch { /* ignore */ }
    showCreditNotice(code, required);
    throw Object.assign(new Error(message), { code });
  }
  return data as T;
}

export const generateScript = (input: { topic: string; style: string; voice: string; tone?: string; sceneCount: number; captionStyle: string; aspectRatio: string; quality?: string; targetSeconds?: number; useFacts?: boolean; sourceUrl?: string; narrationSpeed?: number; accent?: string; ad?: { framework: string; cta: string }; webVisuals?: "auto" | "manual" }) =>
  invoke<{ videoId: string }>("generate-script", input);

export const suggestTopic = (hint?: string) =>
  invoke<{ idea: string }>("suggest-topic", { hint });

export const generateThumbnail = (videoId: string, opts?: { mode?: "text"; text?: string; textSize?: number }) =>
  invoke<{ path: string }>("generate-thumbnail", { videoId, ...opts });

export const generateSceneAsset = (sceneId: string, kind: "image" | "audio") =>
  invoke<{ path: string }>("scene-asset", { sceneId, kind });

export const generateCharacterBackground = (description: string, aspect: "16:9" | "9:16") =>
  invoke<{ path: string }>("character-background", { description, aspect });

export const generateCharacterStory = (input: { idea: string; cast: { name: string; about: string }[]; scenes: { description: string; action: string; characters: string[]; seconds: number }[] }) =>
  invoke<{ narrations: string[] }>("character-story", input);

export const generateCharacterFullStory = (input: FullStoryInput) =>
  invoke<FullStoryResult>("character-story", input);

export const websiteSceneImage = (sceneId: string, mode: "auto" | "url", url?: string) =>
  invoke<{ path: string; url: string }>("scene-website", { sceneId, mode, url });

export const animateScene = (sceneId: string, action: "start" | "status", seconds?: number, startFramePath?: string) =>
  invoke<{ status: string; path?: string; error?: string; progress?: number | null }>("animate-scene", { sceneId, action, seconds, startFramePath });

export const webRecord = (sceneId: string, action: "start" | "status", opts?: { seconds?: number; url?: string }) =>
  invoke<{ status: string; error?: string | null; url?: string }>("web-record", { sceneId, action, ...opts });

export const rewriteScene = (sceneId: string) =>
  invoke<{ narration: string }>("rewrite-scene", { sceneId });

export const editScenes = (videoId: string, sceneCount: number) =>
  invoke<{ count: number; added: number; removed: number }>("edit-scenes", { videoId, sceneCount });

export async function signedUrls(paths: string[]) {
  if (!paths.length) return {} as Record<string, string>;
  const { data, error } = await supabase.storage.from("video-assets").createSignedUrls(paths, 60 * 60);
  if (error) throw error;
  const map: Record<string, string> = {};
  data.forEach((d) => { if (d.path && d.signedUrl) map[d.path] = d.signedUrl; });
  return map;
}

export type Seo = { titles: string[]; description: string; hashtags: string[]; tags: string[] };
export const generateSeo = (videoId: string) => invoke<{ seo: Seo }>("generate-seo", { videoId });

export type StockClip = { id: number; thumb: string; duration: number; author: string; preview: string };
export const searchStock = (query: string, orientation: string) =>
  invoke<{ results: StockClip[] }>("stock-broll", { action: "search", query, orientation });
export const applyStock = (sceneId: string, clipId: number) =>
  invoke<{ path: string; credit: string }>("stock-broll", { action: "use", sceneId, clipId });

export type SeriesPlan = { title: string; logline: string; visualMotif: string; episodes: { title: string; hook: string; synopsis: string }[] };
export const generateSeries = (input: { topic: string; parts: 3 | 5; tone: string; style: string }) =>
  invoke<{ plan: SeriesPlan }>("generate-series", input);

export type ExportCheck = { decision: "download" | "busy" | "render" | "insufficient" | "too_long"; cost: number; quality: string; format: string; watermark: boolean };
export type ExportStart =
  | { decision: "download"; url: string; contentType?: string }
  | { decision: "render"; exportId: string; path: string; token: string; quality: string; format: string; watermark: boolean; charged: number; maxBytes: number };
export const checkExport = (videoId: string, format: string) => invoke<ExportCheck>("video-export", { action: "check", videoId, format });
export const startExport = (videoId: string, format: string) => invoke<ExportStart>("video-export", { action: "start", videoId, format });
export const completeExport = (exportId: string) => invoke<{ url: string; contentType?: string }>("video-export", { action: "complete", exportId });
export const failExport = (exportId: string, reason?: string) => invoke<{ refunded: number }>("video-export", { action: "fail", exportId, reason });

// Free, cached narrator preview (no credits).
export const voiceSample = (voice: string, accent?: string) => invoke<{ url: string }>("voice-sample", { voice, accent });

export const makeAiCharacter = (gender: string, look: string) =>
  invoke<{ path: string }>("character-make", { gender, look });
