import { beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ tables: new Map<string, Record<string, any>[]>(), invoices: vi.fn(), failure: false }));
vi.mock("../../supabase/functions/_shared/common.ts", () => ({ adminClient: () => ({ from: (table: string) => {
  const filters: Record<string, unknown> = {};
  const rows = () => (state.tables.get(table) ?? []).filter(r => Object.entries(filters).every(([k, v]) => r[k] === v));
  const q: any = { select: () => q, eq: (k: string, v: unknown) => { filters[k] = v; return q; }, gt: () => q, is: () => q,
    maybeSingle: async () => ({ data: rows()[0] ?? null, error: null }),
    upsert: async (r: Record<string, any>, options: any) => { if (state.failure) throw Error("analytics unavailable"); const t = state.tables.get(table) ?? []; const key = options.onConflict; const old = t.find(x => x[key] === r[key]); if (old) Object.assign(old, r); else t.push({...r}); state.tables.set(table, t); return { error: null }; },
    update: (patch: any) => { q.then = (resolve: any) => { rows().forEach(r => Object.assign(r, patch)); resolve({ data: rows(), error: null }); }; return q; },
    then: (resolve: any) => resolve({ data: rows(), error: null }),
  }; return q;
} }) }));
vi.mock("../../supabase/functions/_shared/stripe.ts", () => ({ PLANS: { price_creator: { tier: "creator" }, price_pro: { tier: "pro" } }, stripe: { invoices: { retrieve: state.invoices }, subscriptions: { retrieve: async () => ({ items: { data: [{ price: { id: "price_creator" } }] } }) } } }));
const observerPath = "../../supabase/functions/_shared/conversionAnalytics.ts";
const { observeStripeEvent, observeCheckout, safeObservation } = await import(/* @vite-ignore */ observerPath);
const session = (status: string) => ({ id: "cs_1", metadata: { app: "vydora", kind: "topup", user_id: "u" }, client_reference_id: "u", mode: "payment", livemode: true, payment_status: status, invoice: "in_1", amount_total: 500, currency: "gbp", created: 1794000000 });
const event = (status: string, type = "checkout.session.completed") => ({ id: "evt_1", type, livemode: true, created: 1794000000, data: { object: session(status) } });
describe("real Stripe analytics observer", () => {
  beforeEach(() => { state.tables.clear(); state.failure = false; state.invoices.mockReset(); state.invoices.mockResolvedValue({ id: "in_1", status: "paid", livemode: true, amount_paid: 500, currency: "gbp", created: 1794000000 }); state.tables.set("credit_ledger", [{ stripe_invoice_id: "in_1", livemode: true, user_id: "u", reason: "topup" }]); });
  it("verified payment retries persist one purchase and one payment event", async () => { await observeStripeEvent(event("paid")); await observeStripeEvent(event("paid")); await observeStripeEvent(event("paid", "checkout.session.async_payment_succeeded")); expect(state.tables.get("conversion_payments")).toHaveLength(1); expect(state.tables.get("conversion_payments")?.[0]).toMatchObject({ amount_pence: 500, product: "topup", livemode: true }); expect(state.tables.get("conversion_events")?.filter(e => e.event_name === "payment_completed")).toHaveLength(1); });
  it("unpaid and abandoned sessions create no purchase", async () => { await observeStripeEvent(event("unpaid")); await observeStripeEvent({ ...event("unpaid", "checkout.session.expired"), data: { object: { ...session("unpaid"), status: "expired" } } }); expect(state.tables.get("conversion_payments") ?? []).toHaveLength(0); });
  it("test events are excluded entirely", async () => { await observeStripeEvent({ ...event("paid"), livemode: false }); expect(state.tables.get("conversion_payments") ?? []).toHaveLength(0); });
  it("checkout retries persist one checkout event", async () => { await observeCheckout(session("unpaid"), "u", "topup"); await observeCheckout(session("unpaid"), "u", "topup"); expect(state.tables.get("conversion_checkouts")).toHaveLength(1); expect(state.tables.get("conversion_events")).toHaveLength(1); });
  it("analytics failures cannot fail existing payment handlers", async () => { state.failure = true; await expect(safeObservation(() => observeCheckout(session("unpaid"), "u", "topup"))).resolves.toBeUndefined(); });
  it("failed payments persist a failure, never a purchase", async () => { await observeStripeEvent(event("unpaid", "checkout.session.async_payment_failed")); expect(state.tables.get("conversion_events")?.filter(e => e.event_name === "payment_failed")).toHaveLength(1); expect(state.tables.get("conversion_payments") ?? []).toHaveLength(0); });
});