import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  charge: vi.fn(async () => null), refund: vi.fn(async () => undefined), requireMutable: vi.fn(async () => null),
  account: vi.fn(async () => ({ tier: "pro" })), stream: vi.fn(),
}));
vi.mock("../../supabase/functions/_shared/credits.ts", () => ({ ...mocks, COSTS: { script: 2 } }));
vi.mock("../../supabase/functions/_shared/account.ts", () => ({ effectiveAccount: mocks.account }));
vi.mock("../../supabase/functions/_shared/common.ts", () => ({
  corsHeaders: {}, AI_UNAVAILABLE: "Temporarily unavailable",
  json: (body: unknown, status = 200) => new Response(JSON.stringify(body), { status }),
  getUserClient: async () => ({ user: { id: "test-user" } }),
}));
vi.mock("npm:@lovable.dev/ai-gateway@0.1.21", () => ({ GatewayError: class extends Error {}, streamResponse: mocks.stream }));
let handler: (req: Request) => Promise<Response>;
beforeAll(async () => {
  vi.stubGlobal("Deno", { serve: (fn: typeof handler) => { handler = fn; } });
  const handlerPath = "../../supabase/functions/character-story/index.ts";
  await import(/* @vite-ignore */ handlerPath);
});
afterEach(() => vi.clearAllMocks());
const body = (speakingMode = "characters", sceneCount = 2) => ({ fullStory: true, idea: "", cast: [{ name: "Zeb", about: "Friendly" }, { name: "Froggy", about: "Curious" }], sceneCount, totalSeconds: sceneCount * 10, speakingMode });
const reply = () => ({ title: "Two friends", idea: "A garden adventure", scenes: [
  { description: "A garden", action: "Wave", characters: ["Zeb", "Froggy"], narration: 'Zeb: "Hey Froggy!"\nFroggy: "How is it going Cap!"' },
  { description: "A pond", action: "Smile", characters: ["Froggy"], narration: 'Froggy: "What a lovely day!"' },
] });
function stream(value: unknown) {
  mocks.stream.mockImplementation(async () => (async function* () { yield { type: "response.output_text.delta", delta: JSON.stringify(value) }; yield { type: "response.completed" }; })());
}
const run = (payload = body()) => handler(new Request("https://example.test", { method: "POST", body: JSON.stringify(payload) }));
describe("full story charging and validation", () => {
  it("charges 2 credits once for an invented idea and the complete story", async () => {
    stream(reply()); const response = await run();
    expect(response.status).toBe(200); expect((await response.json()).scenes).toHaveLength(2);
    expect(mocks.charge).toHaveBeenCalledExactlyOnceWith("test-user", 2, "character_story", expect.any(Request));
    expect(mocks.refund).not.toHaveBeenCalled();
    expect(mocks.stream.mock.calls[0][0].input[0].content).toContain("Invent a delightful original adventure");
  });
  it("refunds 2 credits for an incomplete story", async () => {
    stream({ ...reply(), scenes: reply().scenes.slice(0, 1) }); const response = await run();
    expect(response.status).toBe(502); expect(mocks.refund).toHaveBeenCalledWith("test-user", 2, "refund_character_story");
  });
  it("refunds if a narrator-only story instead returns character tags", async () => {
    stream(reply()); const response = await run(body("narrator"));
    expect(response.status).toBe(502); expect(mocks.refund).toHaveBeenCalledWith("test-user", 2, "refund_character_story");
  });
  it("enforces Free's 6-scene cap before charging or calling AI", async () => {
    mocks.account.mockResolvedValueOnce({ tier: "free" }); const response = await run(body("characters", 7));
    expect(response.status).toBe(403); expect(mocks.charge).not.toHaveBeenCalled(); expect(mocks.stream).not.toHaveBeenCalled();
  });
  it("enforces Creator's 22-scene cap before charging or calling AI", async () => {
    mocks.account.mockResolvedValueOnce({ tier: "creator" }); const response = await run(body("characters", 23));
    expect(response.status).toBe(403); expect(mocks.charge).not.toHaveBeenCalled(); expect(mocks.stream).not.toHaveBeenCalled();
  });
  it("rejects invalid target lengths without spending credits", async () => {
    const response = await run({ ...body(), totalSeconds: 21 });
    expect(response.status).toBe(400); expect(mocks.charge).not.toHaveBeenCalled(); expect(mocks.stream).not.toHaveBeenCalled();
  });
});