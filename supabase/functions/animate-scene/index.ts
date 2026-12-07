import { charge, refund, COSTS } from "../_shared/credits.ts";
import { corsHeaders, json, getUserClient, adminClient, aiSdkError } from "../_shared/common.ts";

import { generateVideo, getVideo, downloadVideo } from "npm:@lovable.dev/ai-gateway@0.1.21";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { z } from "npm:zod@3";
import { animationPrompt, standardAnimationPrompt } from "./prompt.ts";

const requestSchema = z.object({ sceneId: z.string().uuid(), action: z.enum(["start", "status"]), seconds: z.number().finite().optional(), startFramePath: z.string().max(500).optional() });
const jobSchema = z.object({ id: z.string().optional(), status: z.string(), progress: z.number().nullish(), error: z.object({ code: z.string().optional() }).nullish() });

function toB64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const auth = await getUserClient(req);
    if (!auth) return json({ error: "Please sign in first." }, 401);
    const parsed = requestSchema.safeParse(await req.json());
    if (!parsed.success) return json({ error: "Invalid animation request." }, 400);
    const { sceneId, action, seconds, startFramePath } = parsed.data;
    const clipSecs = Math.min(10, Math.max(3, Math.ceil(typeof seconds === "number" && isFinite(seconds) ? seconds : 6)));
    if (typeof sceneId !== "string" || (action !== "start" && action !== "status")) return json({ error: "Invalid request." }, 400);

    const { data: scene, error } = await auth.client
      .from("video_scenes")
      .select("id, video_id, position, narration, visual_prompt, image_path, clip_job_id, videos(aspect_ratio,kind)")
      .eq("id", sceneId).eq("user_id", auth.user.id).maybeSingle();
    if (error) throw error;
    if (!scene) return json({ error: "Scene not found." }, 404);
    const admin = adminClient();

    if (action === "start") {
      if (startFramePath && (scene.videos?.kind !== "character" || !startFramePath.startsWith(`${auth.user.id}/${scene.video_id}/continuity/`) || startFramePath.includes(".."))) return json({ error: "This starting frame can't be used." }, 403);
      if (!scene.image_path) return json({ error: "Make or upload an image for this scene first." }, 400);
      if (!scene.image_path.startsWith(`${auth.user.id}/`) || scene.image_path.includes("..")) return json({ error: "This scene's image can't be used." }, 403);
      if (scene.clip_job_id) return json({ error: "This scene is already being animated." }, 409);
      const denied = await charge(auth.user.id, COSTS.animate, "animate_scene", req);
      if (denied) return denied;
      let charged: number = COSTS.animate;
      try {
      const { data: file, error: dlErr } = await admin.storage.from("video-assets").download(startFramePath ?? scene.image_path);
      if (dlErr || !file) return json({ error: "Couldn't read this scene's image." }, 500);
      const bytes = new Uint8Array(await file.arrayBuffer());
      const mime = file.type && file.type.startsWith("image/") ? file.type : "image/png";
      const ratio = scene.videos?.aspect_ratio ?? "16:9";
      const aspect = ["9:16", "4:5"].includes(ratio) ? "9:16" : "16:9";
      const { data: neighbours } = await auth.client.from("video_scenes").select("position,visual_prompt,narration").eq("video_id", scene.video_id).eq("user_id", auth.user.id).in("position", [scene.position - 1, scene.position + 1]);
      const previous = neighbours?.find((s) => s.position === scene.position - 1);
      const next = neighbours?.find((s) => s.position === scene.position + 1);
      const prompt = scene.videos?.kind === "character" ? animationPrompt(scene.visual_prompt ?? "", scene.narration ?? "", clipSecs,
        previous ? `${previous.visual_prompt}. ${previous.narration}` : "", next ? `${next.visual_prompt}. ${next.narration}` : "") : standardAnimationPrompt(scene.visual_prompt ?? "", scene.narration ?? "", clipSecs);
      const job = jobSchema.parse(await generateVideo({
        model: "google/gemini-omni-1.1-flash",
        input: [{ type: "image", data: toB64(bytes), mime_type: mime }, { type: "text", text: prompt }],
        response_format: { type: "video", resolution: "720p", duration: `${clipSecs}s`, aspect_ratio: aspect },
      }));
      if (!job.id) return json({ error: "The animation could not start. Please try again." }, 502);
      await adminClient().from("video_scenes").update({ clip_job_id: job.id }).eq("id", scene.id);
      charged = 0;
      return json({ jobId: job.id, status: job.status ?? "queued" });
      } finally {
        if (charged) await refund(auth.user.id, charged, "refund_animate");
      }
    }

    // status
    if (!scene.clip_job_id) return json({ status: "none" });
    const job = jobSchema.parse(await getVideo(scene.clip_job_id));
    if (job.status === "failed") {
      // Refund once: only the poll that clears the job id gives credits back.
      const { data: cleared } = await adminClient().from("video_scenes").update({ clip_job_id: null }).eq("id", scene.id).eq("clip_job_id", scene.clip_job_id).select("id");
      if (cleared?.length) await refund(auth.user.id, COSTS.animate, "refund_animate");
      const blocked = job.error?.code === "moderation_blocked" || job.error?.code === "invalid_request";
      return json({ status: "failed", error: blocked ? "The animation was blocked — this image may be the cause. Try a different image." : "The animation could not complete. Please try again." });
    }
    if (job.status !== "completed") return json({ status: job.status, progress: job.progress ?? null });
    const content = await downloadVideo(scene.clip_job_id);
    const mp4 = new Uint8Array(await content.arrayBuffer());
    const path = `${auth.user.id}/${scene.video_id}/${scene.id}-clip-${Date.now()}.mp4`;
    const { error: upErr } = await admin.storage.from("video-assets").upload(path, mp4, { contentType: "video/mp4", upsert: true });
    if (upErr) throw upErr;
    await adminClient().from("video_scenes").update({ clip_path: path, clip_credit: null, clip_job_id: null }).eq("id", scene.id);
    return json({ status: "completed", path });
  } catch (e) {
    const serviceError = aiSdkError(e);
    if (serviceError) return serviceError;
    console.error("animate-scene error", e);
    return json({ error: "Something went wrong animating this scene." }, 500);
  }
});
