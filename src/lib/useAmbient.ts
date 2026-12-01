import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { DEFAULT_SETTINGS, type AmbientCategory, type TrackSettings } from "./ambient";
import { AMBIENT_STARTERS, ambientStarterUrl } from "./ambientStarters";

export type LibrarySound = { id: string; title: string; category: AmbientCategory; description: string; tags: string[]; audio_path: string; duration_seconds: number; is_public: boolean; disabled: boolean };
export type MySound = { id: string; name: string; audio_path: string; duration_seconds: number; size_bytes: number; settings: TrackSettings };

/** Short-lived links to private sound files (only files the signed-in user may read are returned). */
export async function soundUrls(paths: string[]) {
  const map: Record<string, string> = {};
  if (!paths.length) return map;
  for (const path of paths) {
    const starter = ambientStarterUrl(path);
    if (starter) map[path] = starter;
  }
  const own = paths.filter((p) => !p.startsWith("library/") && !p.startsWith("starter/"));
  const lib = paths.filter((p) => p.startsWith("library/"));
  if (own.length) {
    const { data } = await supabase.storage.from("ambient-sounds").createSignedUrls(own, 3600);
    (data ?? []).forEach((d) => { if (d.path && d.signedUrl) map[d.path] = d.signedUrl; });
  }
  if (lib.length) {
    // Admins can read library files directly; everyone else gets links to published sounds from the server.
    const { data: direct } = await supabase.storage.from("ambient-sounds").createSignedUrls(lib, 3600);
    (direct ?? []).forEach((d) => { if (d.path && d.signedUrl) map[d.path] = d.signedUrl; });
    const rest = lib.filter((p) => !map[p]);
    if (rest.length) {
      const { data } = await supabase.functions.invoke("ambient-library-url", { body: { paths: rest } });
      Object.assign(map, (data?.urls ?? {}) as Record<string, string>);
    }
  }
  return map;
}

export function useLibrarySounds() {
  const { user } = useAuth();
  return useQuery({ queryKey: ["ambient-library", user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from("ambient_library_sounds").select("id, title, category, description, tags, audio_path, duration_seconds, is_public, disabled")
      .eq("is_public", true).eq("disabled", false).order("title");
    if (error) throw error;
    return [...AMBIENT_STARTERS, ...((data ?? []) as LibrarySound[])].sort((a, b) => a.title.localeCompare(b.title));
  } });
}

export function useMySounds() {
  const { user } = useAuth();
  return useQuery({ queryKey: ["ambient-mine", user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from("user_ambient_sounds").select("id, name, audio_path, duration_seconds, size_bytes, settings").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((s) => ({ ...s, settings: { ...DEFAULT_SETTINGS, ...(s.settings as object) } })) as MySound[];
  } });
}

const EXT: Record<string, string> = { "audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/wave": "wav", "audio/vnd.wave": "wav", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/m4a": "m4a", "audio/aac": "aac" };
export const AUDIO_ACCEPT = ".mp3,.wav,.m4a,audio/mpeg,audio/wav,audio/mp4,audio/x-m4a";

/** Content type from the browser, or from the file name when the browser leaves it blank. */
export function audioTypeOf(f: File) {
  if (EXT[f.type]) return f.type === "audio/x-m4a" || f.type === "audio/m4a" ? "audio/mp4" : f.type;
  const ext = f.name.split(".").pop()?.toLowerCase();
  return ext === "mp3" ? "audio/mpeg" : ext === "wav" ? "audio/wav" : ext === "m4a" ? "audio/mp4" : null;
}

/** Reads a recording's length in the browser; fails for files that aren't playable audio. */
export async function audioDuration(f: File) {
  const ac = new AudioContext();
  try { return (await ac.decodeAudioData(await f.arrayBuffer())).duration; } finally { ac.close().catch(() => {}); }
}

/** Uploads a sound, then asks the server to check and register it. Removes the file if anything fails. */
export async function uploadSound(f: File, opts: { folder: string; name: string; library?: Record<string, unknown> }) {
  const type = audioTypeOf(f);
  if (!type) throw new Error("Please choose an MP3, WAV or M4A file.");
  const duration = await audioDuration(f).catch(() => { throw new Error("That file couldn't be played as audio."); });
  const path = `${opts.folder}/${crypto.randomUUID()}.${EXT[type]}`;
  const up = await supabase.storage.from("ambient-sounds").upload(path, f, { contentType: type });
  if (up.error) throw new Error(up.error.message.includes("size") ? "That file is too large." : "Upload failed. Please try again.");
  const { data, error } = await supabase.functions.invoke("ambient-sound", { body: { path, name: opts.name, duration, rights: true, library: opts.library } });
  if (error || data?.error) {
    let msg = data?.error as string | undefined;
    if (!msg && error && "context" in error) { try { msg = (await (error as { context: Response }).context.json()).error; } catch { /* */ } }
    throw new Error(msg ?? "We couldn't check that file.");
  }
  return data.id as string;
}
