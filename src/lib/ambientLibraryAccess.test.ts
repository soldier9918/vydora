import { beforeEach, describe, expect, it, vi } from "vitest";
import { Blob } from "node:buffer";

const state = vi.hoisted(() => ({
  handler: null as null | ((req: Request) => Promise<Response>),
  signedIn: true, admin: false,
  row: { is_public: true, disabled: false, content_type: "audio/mpeg" } as { is_public: boolean; disabled: boolean; content_type: string } | null,
  download: vi.fn(),
}));
vi.mock("../../supabase/functions/_shared/common.ts", () => ({
  corsHeaders: {},
  json: (body: unknown, status = 200) => new Response(JSON.stringify(body), { status }),
  getUserClient: async () => state.signedIn ? { user: { id: "test-user" } } : null,
  adminClient: () => ({
    rpc: async () => ({ data: state.admin }),
    from: () => {
      const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: state.row, error: null }) };
      return q;
    },
    storage: { from: () => ({ download: state.download }) },
  }),
}));
vi.stubGlobal("Deno", { serve: (handler: (req: Request) => Promise<Response>) => { state.handler = handler; } });
const handlerPath = "../../supabase/functions/ambient-library-url/index.ts";
await import(/* @vite-ignore */ handlerPath);

describe("managed ambient library access", () => {
  beforeEach(() => {
    state.signedIn = true; state.admin = false;
    state.row = { is_public: true, disabled: false, content_type: "audio/mpeg" };
    state.download.mockReset().mockResolvedValue({ data: new Blob(["ID3-test-audio"]), error: null });
  });
  const send = (path = "library/test.mp3", aal = "aal1") => {
    if (!state.handler) throw new Error("Missing library handler");
    return state.handler(new Request("https://example.com", { method: "POST", headers: { Authorization: `Bearer test.${btoa(JSON.stringify({ aal }))}.test` }, body: JSON.stringify({ path }) }));
  };
  it("delivers current public audio bytes without any reusable storage link", async () => {
    const response = await send();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/octet-stream");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.text()).toBe("ID3-test-audio");
    expect(state.download).toHaveBeenCalledWith("library/test.mp3");
  });
  it("rejects the same playback request immediately after withdrawal", async () => {
    expect((await send()).status).toBe(200);
    state.row = { is_public: true, disabled: true, content_type: "audio/mpeg" };
    expect((await send()).status).toBe(404);
    expect(state.download).toHaveBeenCalledTimes(1);
  });
  it("blocks withdrawal that occurs while downloading", async () => {
    state.download.mockImplementationOnce(async () => {
      state.row = { is_public: true, disabled: true, content_type: "audio/mpeg" };
      return { data: new Blob(["audio"]), error: null };
    });
    expect((await send()).status).toBe(404);
  });
  it("rejects unpublished files for ordinary users and password-only admins", async () => {
    state.row = { is_public: false, disabled: false, content_type: "audio/mpeg" };
    expect((await send()).status).toBe(404);
    state.admin = true;
    expect((await send()).status).toBe(404);
    expect(state.download).not.toHaveBeenCalled();
    expect((await send("library/test.mp3", "aal2")).status).toBe(200);
  });
  it("requires authentication and rejects non-library paths", async () => {
    state.signedIn = false;
    expect((await send()).status).toBe(401);
    state.signedIn = true;
    expect((await send("user-id/private.mp3")).status).toBe(400);
    expect((await send("library/../private.mp3")).status).toBe(400);
    expect(state.download).not.toHaveBeenCalled();
  });
});