import { corsHeaders, json, getUserClient, adminClient } from "../_shared/common.ts";
import { stripe, LIVE, billingBlocked } from "../_shared/stripe.ts";
import { observeStripeEvent } from "../_shared/conversionAnalytics.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const auth = await getUserClient(req);
  if (!auth) return json({ error: "Sign in required" }, 401);
  const { data: role } = await auth.client.rpc("has_role", { _user_id: auth.user.id, _role: "admin" });
  // Check both server role and the signed, verified token's authenticator level.
  const token = req.headers.get("Authorization")?.replace(/^Bearer /i, "") ?? "";
  let aal = ""; try { aal = JSON.parse(atob(token.split(".")[1])).aal; } catch { /* reject */ }
  if (!role || aal !== "aal2") return json({ error: "Administrator verification required" }, 403);
  if (!LIVE || await billingBlocked(adminClient())) return json({ error: "Live payment records are not available" }, 503);
  try {
    const body = await req.json().catch(() => ({}));
    const cursor = typeof body.cursor === "string" && /^cs_[a-zA-Z0-9_]+$/.test(body.cursor) ? body.cursor : undefined;
    const result = await stripe.checkout.sessions.list({ limit: 100, ...(cursor ? { starting_after: cursor } : {}) });
    let count = 0;
    for (const s of result.data) {
      if (s.metadata?.app !== "vydora" || !s.livemode) continue;
      await observeStripeEvent({ type: "checkout.session.completed", livemode: true, data: { object: s } }, "historical"); count++;
    }
    // Renewals and failed invoices need no checkout and are reconciled separately.
    if (!cursor) {
      const { data: customers } = await adminClient().from("user_subscriptions").select("stripe_customer_id").eq("livemode", true);
      for (const c of customers ?? []) {
        for await (const inv of stripe.invoices.list({ customer: c.stripe_customer_id, limit: 100 })) {
          if (inv.status === "paid" || inv.attempted && inv.status === "open") await observeStripeEvent({ type: inv.status === "paid" ? "invoice.paid" : "invoice.payment_failed", livemode: true, created: inv.created, data: { object: inv } }, "historical");
        }
      }
      await adminClient().rpc("purge_conversion_behaviour");
    }
    return json({ count, cursor: result.has_more ? result.data.at(-1)?.id : null, complete: !result.has_more });
  } catch { return json({ error: "Could not read all Stripe records. Existing payments and balances are unchanged; retry history sync." }, 502); }
});