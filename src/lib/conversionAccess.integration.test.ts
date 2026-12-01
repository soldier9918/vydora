import { describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
const client = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
describe("live conversion analytics permissions", () => {
  it("anonymous visitors cannot read administrator journeys", async () => {
    const { data, error } = await client.rpc("admin_conversion_funnel", { _from: "2026-11-01T00:00:00Z", _to: "2026-12-01T00:00:00Z" });
    expect(error).not.toBeNull(); expect(data).toBeNull();
  });
  it("anonymous visitors cannot read private payment analytics", async () => {
    const { data } = await client.from("conversion_payments").select("id");
    expect(data ?? []).toHaveLength(0);
  });
  it("clients cannot manufacture a payment-completed event", async () => {
    const { error } = await client.rpc("record_conversion_action", { _session: "75042703-3a68-422a-ae63-ef15de2bb3e3", _event: "payment_completed", _amount: 500 });
    expect(error).not.toBeNull();
  });
});