import { z } from "npm:zod@3";
import { adminClient, corsHeaders, getUserClient, json } from "../_shared/common.ts";

const Body = z.object({ path: z.string().regex(/^library\/[A-Za-z0-9._-]+$/) });

/** Recheck publication on every authenticated fetch; never expose a storage bearer link. */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const auth = await getUserClient(req);
  if (!auth) return json({ error: "Please sign in again." }, 401);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, 400);
  const admin = adminClient();
  const path = parsed.data.path;
  const current = async () => admin.from("ambient_library_sounds").select("is_public, disabled, content_type").eq("audio_path", path).maybeSingle();
  const { data: row, error } = await current();
  if (error) return json({ error: "Sound temporarily unavailable" }, 503);
  if (!row) return json({ error: "Sound unavailable" }, 404);
  let verifiedAdmin = false;
  if (!row.is_public || row.disabled) {
    const { data: isAdmin } = await admin.rpc("has_role", { _user_id: auth.user.id, _role: "admin" });
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    let aal = "";
    try { aal = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).aal ?? ""; } catch { /* invalid claims fail closed */ }
    verifiedAdmin = isAdmin === true && aal === "aal2";
    if (!verifiedAdmin) return json({ error: "Sound unavailable" }, 404);
  }
  const { data: audio, error: downloadError } = await admin.storage.from("ambient-sounds").download(path);
  if (downloadError || !audio) return json({ error: "Sound unavailable" }, 404);
  // A withdrawal during download must also fail closed.
  const { data: latest, error: latestError } = await current();
  if (latestError || !latest || (!verifiedAdmin && (!latest.is_public || latest.disabled))) return json({ error: "Sound unavailable" }, 404);
  // The functions client decodes octet-stream as a Blob; audio/* would be decoded as text.
  return new Response(audio, { headers: { ...corsHeaders, "Content-Type": "application/octet-stream", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
});
