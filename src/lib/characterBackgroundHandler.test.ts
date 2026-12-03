import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  charge: vi.fn(async () => null), refund: vi.fn(async () => undefined),
  requireMutable: vi.fn(async () => null), upload: vi.fn(async () => ({ error: null })),
}));
vi.mock("../../supabase/functions/_shared/credits.ts", () => ({ ...mocks, COSTS: { image: 3 } }));
vi.mock("../../supabase/functions/_shared/common.ts", () => ({
  corsHeaders: {}, GATEWAY_URL: "https://example.test",
  json: (body: unknown, status = 200) => new Response(JSON.stringify(body), { status }),
  getCaller: async () => ({ user: { id: "test-user" } }),
  adminClient: () => ({ storage: { from: () => ({ upload: mocks.upload }) } }),
  gatewayError: () => new Response("unavailable", { status: 503 }),
}));

let handler: (req: Request) => Promise<Response>;
beforeAll(async () => {
  vi.stubGlobal("Deno", {
    env: { get: () => "test-key" },
    serve: (fn: typeof handler) => { handler = fn; },
  });
  const handlerPath = "../../supabase/functions/character-background/index.ts";
  await import(/* @vite-ignore */ handlerPath);
});
afterEach(() => { vi.clearAllMocks(); });

describe("blank background requests", () => {
  it("charges exactly 3 credits and stores an AI background for a blank description", async () => {
    const fetchMock = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => new Response(JSON.stringify({ data: [{ b64_json: "aW1hZ2U=" }] })));
    vi.stubGlobal("fetch", fetchMock);
    const response = await handler(new Request("https://example.test", { method: "POST", body: JSON.stringify({ description: "", aspect: "16:9" }) }));
    expect(response.status).toBe(200);
    expect((await response.json()).path).toMatch(/^test-user\/characters\/backgrounds\/ai-.*\.png$/);
    expect(mocks.charge).toHaveBeenCalledWith("test-user", 3, "character_background", expect.any(Request));
    const sent = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(sent.size).toBe("1536x1024");
    expect(sent.prompt).toContain("open ground");
    expect(mocks.upload).toHaveBeenCalledOnce();
    expect(mocks.refund).not.toHaveBeenCalled();
  });
  it("refunds all 3 credits if random background generation fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("unavailable", { status: 503 })));
    const response = await handler(new Request("https://example.test", { method: "POST", body: JSON.stringify({ description: "  ", aspect: "9:16" }) }));
    expect(response.status).toBe(503);
    expect(mocks.refund).toHaveBeenCalledWith("test-user", 3, "refund_character_background");
    expect(mocks.upload).not.toHaveBeenCalled();
  });
});