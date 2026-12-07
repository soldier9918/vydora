import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({ charge: vi.fn(async () => null), refund: vi.fn(async () => undefined), generate: vi.fn(), status: vi.fn(), download: vi.fn(), update: vi.fn(), scene: { id: "11111111-1111-4111-8111-111111111111", video_id: "v", position: 1, narration: "Zeb waves hello.", visual_prompt: "Background motion: flowing river and falling leaves.", image_path: "test-user/v/scene.png", clip_job_id: null as string | null, videos: { aspect_ratio: "16:9", kind: "character" } } }));
vi.mock("../../supabase/functions/_shared/credits.ts", () => ({ charge: m.charge, refund: m.refund, COSTS: { animate: 25 } }));
vi.mock("npm:@lovable.dev/ai-gateway@0.1.21", () => ({ generateVideo: m.generate, getVideo: m.status, downloadVideo: m.download }));
vi.mock("../../supabase/functions/_shared/common.ts", () => {
  const chain = () => { const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: m.scene, error: null }), in: async () => ({ data: [{ position: 0, visual_prompt: "Zeb reaches the river", narration: "" }, { position: 2, visual_prompt: "Zeb walks onward", narration: "" }] }), update: (value: unknown) => { m.update(value); return q; } }; return q; };
  return { corsHeaders: {}, json: (body: unknown, status = 200) => new Response(JSON.stringify(body), { status }), aiSdkError: () => new Response(JSON.stringify({ error: "Temporarily unavailable" }), { status: 503 }), getUserClient: async () => ({ user: { id: "test-user" }, client: { from: chain } }), adminClient: () => ({ from: chain, storage: { from: () => ({ download: async () => ({ data: { type: "image/png", arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer }, error: null }), upload: async () => ({ error: null }) }) } }) };
});
let handler: (req: Request) => Promise<Response>;
beforeAll(async () => { vi.stubGlobal("Deno", { serve: (fn: typeof handler) => { handler = fn; } }); const handlerPath = "../../supabase/functions/animate-scene/index.ts"; await import(/* @vite-ignore */ handlerPath); });
afterEach(() => { vi.clearAllMocks(); m.scene.clip_job_id = null; });
const run = (action = "start", extra: { startFramePath?: string } = {}) => handler(new Request("https://test.invalid", { method: "POST", body: JSON.stringify({ sceneId: m.scene.id, action, seconds: 30, ...extra }) }));
describe("stable scene animation", () => {
  it("keeps the existing 25-credit price and requests environmental motion with a locked setting and adjacent story context", async () => {
    m.generate.mockResolvedValueOnce({ id: "job", status: "queued" });
    expect((await run()).status).toBe(200);
    expect(m.charge).toHaveBeenCalledWith("test-user", 25, "animate_scene", expect.any(Request));
    const payload = m.generate.mock.calls[0][0];
    expect(payload.model).toBe("google/gemini-omni-1.1-flash");
    expect(payload.response_format.duration).toBe("10s");
    const prompt = payload.input[1].text;
    expect(prompt).toContain("LOCKED SETTING"); expect(prompt).toContain("flowing river and falling leaves");
    expect(prompt).toContain("Zeb reaches the river"); expect(prompt).toContain("Zeb walks onward");
    expect(prompt).toContain("do not cut to or show the next scene inside this clip");
    expect(prompt.includes("LIP MOVEMENT")).toBe(/^\s*[^\n:]{1,60}:\s*\S/m.test(m.scene.narration ?? ""));
    expect(m.refund).not.toHaveBeenCalled();
  });
  it("rejects another video's continuity frame before spending credits", async () => {
    expect((await run("start", { startFramePath: "test-user/foreign-video/continuity/end.png" })).status).toBe(403);
    expect(m.charge).not.toHaveBeenCalled(); expect(m.generate).not.toHaveBeenCalled();
  });
  it("accepts an owner-scoped continuity frame without an extra generation or charge", async () => {
    m.generate.mockResolvedValueOnce({ id: "continued-job", status: "queued" });
    expect((await run("start", { startFramePath: "test-user/v/continuity/end.png" })).status).toBe(200);
    expect(m.charge).toHaveBeenCalledTimes(1); expect(m.generate).toHaveBeenCalledTimes(1);
  });
  it("refunds failures instead of silently starting another paid animation", async () => {
    m.generate.mockRejectedValueOnce(new Error("failed"));
    expect((await run()).status).toBe(503);
    expect(m.generate).toHaveBeenCalledTimes(1);
    expect(m.refund).toHaveBeenCalledWith("test-user", 25, "refund_animate");
  });
  it("polls an existing job without charging or creating new animation", async () => {
    m.scene.clip_job_id = "existing-job"; m.status.mockResolvedValueOnce({ status: "in_progress", progress: 20 });
    expect((await run("status")).status).toBe(200);
    expect(m.status).toHaveBeenCalledWith("existing-job"); expect(m.charge).not.toHaveBeenCalled(); expect(m.generate).not.toHaveBeenCalled();
  });
});
