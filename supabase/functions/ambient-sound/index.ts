import { z } from "npm:zod@3";
import { adminClient, corsHeaders, getUserClient, json } from "../_shared/common.ts";
import { requireMutable } from "../_shared/credits.ts";
import { sniffAudio } from "./sniff.ts";

const Body = z.object({
  path: z.string().min(3).max(300),
  name: z.string().trim().min(1).max(80),
  duration: z.number().positive().max(4 * 3600),
  rights: z.literal(true),
  library: z.object({
    category: z.enum(["rain", "water", "nature", "relax"]),
    description: z.string().max(500).default(""),
    tags: z.array(z.string().trim().min(1).max(30)).max(20).default([]),
    license_status: z.enum(["unverified", "owned", "licensed_commercial", "public_domain", "restricted"]).default("unverified"),
    replace_id: z.string().uuid().optional(),
  }).optional(),
});

/** Registers an uploaded sound only after its size, length and real file contents check out. */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const auth = await getUserClient(req);
  if (!auth) return json({ error: "Please sign in again." }, 401);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, 400);
  const b = parsed.data;
  const uid = auth.user.id;
  const admin = adminClient();
  const store = admin.storage.from("ambient-sounds");
  const reject = async (msg: string, status = 400) => { await store.remove([b.path]); return json({ error: msg }, status); };

  if (b.library) {
    const { data: isAdmin } = await admin.rpc("has_role", { _user_id: uid, _role: "admin" });
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    let aal = "";
    try { aal = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).aal ?? ""; } catch { /* */ }
    if (isAdmin !== true || aal !== "aal2") return json({ error: "Admins only" }, 403);
    if (!/^library\/[A-Za-z0-9._-]+$/.test(b.path)) return json({ error: "Invalid file location" }, 400);
  } else {
    if (!b.path.startsWith(`${uid}/`) || b.path.includes("..")) return json({ error: "Invalid file location" }, 400);
    const blocked = await requireMutable(uid);
    if (blocked) { await store.remove([b.path]); return blocked; }
  }

  const { data: cfg } = await admin.from("ambient_config").select("max_upload_mb, user_storage_mb, max_sound_minutes").single();
  const maxBytes = (cfg?.max_upload_mb ?? 100) * 1024 * 1024;
  if (b.duration > (cfg?.max_sound_minutes ?? 60) * 60) return reject(`Sounds can be up to ${cfg?.max_sound_minutes ?? 60} Minutes long.`);

  const folder = b.path.slice(0, b.path.lastIndexOf("/"));
  const file = b.path.slice(b.path.lastIndexOf("/") + 1);
  const { data: listed } = await store.list(folder, { search: file, limit: 5 });
  const obj = listed?.find((o) => o.name === file);
  if (!obj) return json({ error: "Upload not found" }, 404);
  const size = Number(obj.metadata?.size ?? 0);
  if (!size || size > maxBytes) return reject(`Files can be up to ${cfg?.max_upload_mb ?? 100} MB.`);

  const signed = await store.createSignedUrl(b.path, 60);
  if (signed.error || !signed.data) return json({ error: "Couldn't read the upload" }, 500);
  const head = await fetch(signed.data.signedUrl, { headers: { Range: "bytes=0-63" } });
  const bytes = new Uint8Array(await head.arrayBuffer()).slice(0, 64);
  const type = sniffAudio(bytes);
  if (!type) return reject("That file isn't a supported MP3, WAV or M4A recording.");

  if (b.library) {
    const row = { title: b.name, category: b.library.category, description: b.library.description, tags: b.library.tags,
      audio_path: b.path, content_type: type, size_bytes: size, duration_seconds: b.duration };
    if (b.library.replace_id) {
      const { data: old } = await admin.from("ambient_library_sounds").select("audio_path").eq("id", b.library.replace_id).single();
      const { error } = await admin.from("ambient_library_sounds").update({ audio_path: b.path, content_type: type, size_bytes: size, duration_seconds: b.duration, is_public: false }).eq("id", b.library.replace_id);
      if (error) return reject("Couldn't replace the sound", 500);
      if (old?.audio_path && old.audio_path !== b.path) await store.remove([old.audio_path]);
      return json({ id: b.library.replace_id });
    }
    const { data, error } = await admin.from("ambient_library_sounds").insert({ ...row, is_public: false, uploaded_by: uid }).select("id").single();
    if (error || !data) return reject("Couldn't save the sound", 500);
    await admin.from("ambient_sound_rights").insert({ sound_id: data.id, license_status: b.library.license_status });
    return json({ id: data.id });
  }

  const { data: used } = await admin.from("user_ambient_sounds").select("size_bytes").eq("user_id", uid);
  const total = (used ?? []).reduce((s, r) => s + Number(r.size_bytes), 0) + size;
  if (total > (cfg?.user_storage_mb ?? 1000) * 1024 * 1024) return reject(`You've reached your ${cfg?.user_storage_mb ?? 1000} MB sound storage. Remove a sound to add more.`);
  const { data, error } = await admin.from("user_ambient_sounds").insert({
    user_id: uid, name: b.name, audio_path: b.path, content_type: type, size_bytes: size, duration_seconds: b.duration,
    settings: { volume: 80, trimStart: 0, trimEnd: 0, loop: true, fadeIn: 2, fadeOut: 2 }, rights_confirmed_at: new Date().toISOString(),
  }).select("id").single();
  if (error || !data) return reject("Couldn't save the sound", 500);
  return json({ id: data.id });
});
