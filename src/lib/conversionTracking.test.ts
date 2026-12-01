import { beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ analytics: null as string | null, advertising: null as string | null, rpc: vi.fn() }));
vi.mock("@/lib/consent", () => ({ readChoice: (p: string) => p === "analytics" ? state.analytics : state.advertising }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: state.rpc } }));
import { journeyContext, recordJourney, touchFrom, withdrawJourney, withdrawAdvertisingIdentifiers } from "./conversionTracking";
describe("consent and attribution", () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); state.analytics = null; state.advertising = null; state.rpc.mockReset(); state.rpc.mockResolvedValue({ error: null }); });
  it("no behavioural tracking or storage before analytics acceptance", async () => { await recordJourney("pricing_page_viewed"); expect(state.rpc).not.toHaveBeenCalled(); expect(localStorage.length).toBe(0); expect(sessionStorage.length).toBe(0); expect(journeyContext()).toBeNull(); });
  it("analytics refusal prevents tracking", async () => { state.analytics = "denied"; await recordJourney("topup_button_clicked", "topup", 500); expect(state.rpc).not.toHaveBeenCalled(); });
  it("analytics acceptance permits a pricing visit", async () => { state.analytics = "granted"; await recordJourney("pricing_page_viewed"); expect(state.rpc).toHaveBeenCalledWith("record_conversion_action", expect.objectContaining({ _event: "pricing_page_viewed" })); });
  it("click IDs require separate advertising acceptance", () => { const u = new URL("https://vydora.ai/?utm_source=google&utm_medium=cpc&gclid=abc123&fbclid=def456"); expect(touchFrom(u, "", false)).not.toHaveProperty("gclid"); expect(touchFrom(u, "", false)).not.toHaveProperty("fbclid"); expect(touchFrom(u, "", true)).toMatchObject({ gclid: "abc123", fbclid: "def456" }); });
  it("withdrawal clears device attribution and requests server withdrawal", () => { state.analytics = "granted"; const c = journeyContext(); withdrawJourney(); expect(localStorage.length).toBe(0); expect(sessionStorage.length).toBe(0); expect(state.rpc).toHaveBeenCalledWith("record_conversion_action", { _session: c?.session_id, _event: "withdraw" }); });
  it("organic traffic is not reported as paid Google Ads", () => { expect(touchFrom(new URL("https://vydora.ai/"), "https://google.com/search", false).source).toBe("Organic search"); });
  it("advertising withdrawal clears server identifiers separately", async () => { state.analytics = "granted"; const c = journeyContext(); await withdrawAdvertisingIdentifiers(); expect(state.rpc).toHaveBeenCalledWith("record_conversion_action", { _session: c?.session_id, _event: "advertising_withdraw" }); });
  it("unmarked Meta click IDs cannot distinguish Facebook from Instagram", () => { expect(touchFrom(new URL("https://vydora.ai/?fbclid=abc"), "", true).source).toBe("Meta Ads"); });
});