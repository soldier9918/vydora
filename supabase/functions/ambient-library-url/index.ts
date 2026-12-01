import { z } from "npm:zod@3";
import { adminClient, corsHeaders, getUserClient, json } from "../_shared/common.ts";

const Body = z.object({ paths: z.array(z.string().regex(/^library\/[A-Za-z0-9._-]+$/)).min(1).max(50) });

/** Short-lived links to published library sounds only, for signed-in users. */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const auth = await getUserClient(req);
  if (!auth) return json({ error: "Please sign in again." }, 401);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, 400);
  const admin = adminClient();
  const { data: rows } = await admin.from("ambient_library_sounds").select("audio_path").in("audio_path", parsed.data.paths).eq("is_public", true).eq("disabled", false);
  const allowed = (rows ?? []).map((r) => r.audio_path);
  const urls: Record<string, string> = {};
  if (allowed.length) {
    const { data } = await admin.storage.from("ambient-sounds").createSignedUrls(allowed, 3600);
    (data ?? []).forEach((d) => { if (d.path && d.signedUrl) urls[d.path] = d.signedUrl; });
  }
  return json({ urls });
});
