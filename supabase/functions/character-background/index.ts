import { charge, refund, requireMutable, COSTS } from "../_shared/credits.ts";
import { corsHeaders, GATEWAY_URL, json, getCaller, adminClient, gatewayError } from "../_shared/common.ts";

const IMAGE_MODEL = "openai/gpt-image-2.5-sunburst";

function b64ToBytes(b64: string) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// Generates an empty scene background for Character Studio. Costs one AI image.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const auth = await getCaller(req);
    if (!auth) return json({ error: "Please sign in first." }, 401);
    const { description, aspect } = await req.json();
    const text = typeof description === "string" ? description.trim().slice(0, 600) : "";
    if (text.length < 3) return json({ error: "Describe the background you want." }, 400);
    const size = aspect === "9:16" ? "1024x1536" : "1536x1024";
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI is not configured." }, 500);
    const locked = await requireMutable(auth.user.id);
    if (locked) return locked;
    const denied = await charge(auth.user.id, COSTS.image, "character_background", req);
    if (denied) return denied;
    let charged: number = COSTS.image;
    try {
      const prompt = `A background scene for a cartoon story: ${text}. ` +
        `Show only the setting and environment, with no people, animals or characters in it. ` +
        `Leave open ground in the lower foreground where characters can stand. Bright, detailed, high-quality illustration. No text, no watermarks, no logos.`;
      const res = await fetch(`${GATEWAY_URL}/v1/images/generations`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: IMAGE_MODEL, prompt, size, quality: "high" }),
      });
      if (!res.ok) {
        if (res.status === 400) return json({ error: "The image service couldn't make this background. Try describing it differently. No credits were used." }, 422);
        return gatewayError(res);
      }
      const b64 = (await res.json())?.data?.[0]?.b64_json;
      if (!b64) return json({ error: "No image was returned. Please try again." }, 502);
      const path = `${auth.user.id}/characters/backgrounds/ai-${Date.now()}.png`;
      const { error: upErr } = await adminClient().storage.from("video-assets").upload(path, b64ToBytes(b64), { contentType: "image/png" });
      if (upErr) throw upErr;
      charged = 0;
      return json({ path });
    } finally {
      if (charged) await refund(auth.user.id, charged, "refund_character_background");
    }
  } catch (e) {
    console.error("character-background error", e);
    return json({ error: "Something went wrong creating the background." }, 500);
  }
});
