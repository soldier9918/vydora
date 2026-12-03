import { createOpenAI } from "npm:@ai-sdk/openai@3";
import { streamText } from "npm:ai@6";
import { corsHeaders, GATEWAY_URL, json, getUserClient, aiSdkError } from "../_shared/common.ts";
import { charge, refund, requireMutable, COSTS } from "../_shared/credits.ts";

const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

// Writes narration with "Name: line" dialogue for each Character Studio scene. Costs one script.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const auth = await getUserClient(req);
    if (!auth) return json({ error: "Please sign in first." }, 401);
    const body = await req.json().catch(() => null);
    const idea = str(body?.idea, 600);
    const cast = Array.isArray(body?.cast) ? body.cast.slice(0, 20).map((c: any) => ({ name: str(c?.name, 40), about: str(c?.about, 200) })).filter((c: any) => c.name) : [];
    const scenes = Array.isArray(body?.scenes) ? body.scenes.slice(0, 50).map((s: any) => ({
      description: str(s?.description, 600), action: str(s?.action, 300),
      characters: Array.isArray(s?.characters) ? s.characters.slice(0, 10).map((n: unknown) => str(n, 40)).filter(Boolean) : [],
      seconds: Math.min(10, Math.max(3, Number(s?.seconds) || 6)),
    })) : [];
    if (!scenes.length) return json({ error: "Add at least one scene." }, 400);
    if (!idea && !scenes.some((s: any) => s.description)) return json({ error: "Describe your story idea first." }, 400);

    const locked = await requireMutable(auth.user.id);
    if (locked) return locked;
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI is not configured." }, 500);
    const provider = createOpenAI({ baseURL: `${GATEWAY_URL}/v1`, apiKey, headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" } });
    const denied = await charge(auth.user.id, COSTS.script, "character_story", req);
    if (denied) return denied;
    let ok = false;
    try {
      const outline = scenes.map((s: any, i: number) =>
        `Scene ${i + 1} (${s.seconds} Seconds, about ${Math.round(s.seconds * 2.3)} words): setting "${s.description || "your choice"}"; characters: ${s.characters.join(", ") || "none"}${s.action ? `; action: ${s.action}` : ""}`).join("\n");
      let text = "";
      try {
        const result = streamText({
          model: provider.responses("openai/gpt-6-astra"),
          system: `You write short, warm children's cartoon stories told scene by scene. For each scene write a narrator sentence, then dialogue lines from the characters in that scene, each on its own line as  Name: "line"  using the exact character names given. Only characters listed for a scene may speak in it. Fit each scene's word budget. The scenes must form one connected story. Reply with only JSON: {"scenes":["scene 1 text","scene 2 text",...]} with exactly ${scenes.length} entries; use \\n between lines.`,
          messages: [{ role: "user", content: `Story idea: ${idea || "(use the scene settings)"}\nCharacters:\n${cast.map((c: any) => `- ${c.name}${c.about ? `: ${c.about}` : ""}`).join("\n") || "- none"}\n\nScenes:\n${outline}` }],
          abortSignal: req.signal,
          providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] } },
        });
        text = (await result.text).trim();
      } catch (e) { const down = aiSdkError(e); if (down) return down; throw e; }
      const m = text.match(/\{[\s\S]*\}/);
      const list = m ? JSON.parse(m[0])?.scenes : null;
      if (!Array.isArray(list) || !list.length) return json({ error: "No story was written. Please try again." }, 502);
      const narrations = scenes.map((_: unknown, i: number) => str(list[i], 1000));
      ok = true;
      return json({ narrations });
    } finally {
      if (!ok) await refund(auth.user.id, COSTS.script, "refund_character_story");
    }
  } catch (e) {
    console.error("character-story error", e);
    return json({ error: "Something went wrong writing the story." }, 500);
  }
});
