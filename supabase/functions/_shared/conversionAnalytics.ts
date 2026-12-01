import { adminClient } from "./common.ts";
import { stripe, PLANS } from "./stripe.ts";

const idOf = (v: any): string | null => typeof v === "string" ? v : v?.id ?? null;
const date = (v: number) => new Date(v * 1000).toISOString();
async function save(table: string, row: object) {
  const { error } = await adminClient().from(table).upsert(row, { onConflict: table === "conversion_events" ? "event_key" : "id" });
  if (error) throw error;
}
function touch(value: any, ads = true) {
  if (!value || typeof value !== "object") return null;
  const out: Record<string, string> = {};
  for (const key of ["source", "at", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", ...(ads ? ["gclid", "fbclid"] : [])]) {
    if (typeof value[key] === "string") out[key] = value[key].slice(0, 256);
  }
  return Object.keys(out).length ? out : null;
}
export async function observeCheckout(s: any, user: string, product: string, context?: any, origin = "tracked") {
  const db = adminClient();
  const { data: old } = await db.from("conversion_checkouts").select("session_id,first_touch,latest_touch,origin,status").eq("id", s.id).maybeSingle();
  let session: string | null = old?.session_id ?? null;
  let first = old?.first_touch ?? null, latest = old?.latest_touch ?? null;
  if (context && /^[0-9a-f-]{36}$/i.test(context.session_id ?? "")) {
    const { data: owner } = await db.from("conversion_sessions").select("user_id").eq("id", context.session_id).maybeSingle();
    if (!owner?.user_id || owner.user_id === user) {
      session = context.session_id;
      first = touch(context.first_touch); latest = touch(context.latest_touch);
      await save("conversion_sessions", { id: session, user_id: user, first_touch: first, latest_touch: latest, updated_at: new Date().toISOString() });
      await db.from("conversion_events").update({ user_id: user }).eq("session_id", session).is("user_id", null);
    }
  }
  await save("conversion_checkouts", { id: s.id, user_id: user, session_id: session, product, amount_pence: s.amount_total ?? null, currency: s.currency ?? null, livemode: s.livemode === true, status: s.payment_status === "paid" ? "paid" : old?.status === "cancelled" && s.status === "open" ? "cancelled" : s.status ?? "open", created_at: s.created ? date(s.created) : new Date().toISOString(), expires_at: s.expires_at ? date(s.expires_at) : null, origin: old?.origin ?? origin, first_touch: first, latest_touch: latest });
  if (s.livemode === true) await save("conversion_events", { user_id: user, session_id: session, event_name: "checkout_started", product, amount_pence: s.amount_total ?? null, event_key: "checkout:" + s.id, occurred_at: s.created ? date(s.created) : new Date().toISOString(), origin: old?.origin ?? origin });
}
async function userFor(customer: any, metadata?: any) {
  if (metadata?.app === "vydora" && metadata.user_id) return metadata.user_id;
  const { data } = await adminClient().from("user_subscriptions").select("user_id").eq("stripe_customer_id", idOf(customer)).eq("livemode", true).maybeSingle();
  return data?.user_id ?? null;
}
async function observeInvoice(inv: any, checkout?: any, origin = "tracked") {
  if (inv.status !== "paid" || inv.livemode !== true || (inv.amount_paid ?? 0) <= 0) return;
  const { data: grant } = await adminClient().from("credit_ledger").select("user_id,reason").eq("stripe_invoice_id", inv.id).eq("livemode", true).gt("amount", 0).maybeSingle();
  const user = grant?.user_id ?? await userFor(inv.customer, checkout?.metadata);
  if (!user || (!grant && checkout?.metadata?.app !== "vydora")) return;
  const line = inv.lines?.data?.find((l: any) => (l.amount ?? 0) > 0 && PLANS[l.price?.id ?? l.pricing?.price_details?.price ?? ""]) ?? inv.lines?.data?.find((l: any) => PLANS[l.price?.id ?? l.pricing?.price_details?.price ?? ""]);
  const product = grant?.reason === "topup" || checkout?.mode === "payment" ? "topup" : PLANS[line?.price?.id ?? line?.pricing?.price_details?.price ?? ""]?.tier ?? "subscription";
  const paid = inv.status_transitions?.paid_at ?? inv.created;
  const pi = idOf(inv.payment_intent);
  const { data: previous } = await adminClient().from("conversion_payments").select("origin").eq("id", inv.id).maybeSingle();
  await save("conversion_payments", { id: inv.id, user_id: user, checkout_id: checkout?.id ?? undefined, product, amount_pence: inv.amount_paid, currency: inv.currency, livemode: true, billing_reason: inv.billing_reason ?? null, paid_at: date(paid), origin: previous?.origin ?? origin, payment_intent_id: pi });
  await save("conversion_events", { user_id: user, event_name: "payment_completed", event_key: "payment:" + inv.id, product, amount_pence: inv.amount_paid, occurred_at: date(paid), origin: previous?.origin ?? origin });
  if (pi && stripe.paymentIntents) {
    const intent = await stripe.paymentIntents.retrieve(pi);
    if (intent.latest_charge) await observeCharge(await stripe.charges.retrieve(idOf(intent.latest_charge) ?? ""));
  }
}
async function observeCharge(ch: any, dispute?: any) {
  const db = adminClient();
  const inv = idOf(ch.invoice), pi = idOf(ch.payment_intent);
  let q = db.from("conversion_payments").select("id");
  if (inv) q = q.eq("id", inv); else if (pi) q = q.eq("payment_intent_id", pi); else return;
  const { data: rows } = await q;
  for (const row of rows ?? []) {
    const patch: Record<string, any> = { refunded_pence: ch.amount_refunded ?? 0 };
    if (dispute) patch.disputed_pence = dispute.status === "won" ? 0 : dispute.amount ?? 0;
    else if (ch.disputed) patch.disputed_pence = ch.amount;
    const { error } = await db.from("conversion_payments").update(patch).eq("id", row.id);
    if (error) throw error;
  }
}
export async function observeStripeEvent(event: any, origin = "tracked") {
  if (event.livemode !== true) return;
  const s = event.data.object;
  if (event.type.startsWith("checkout.session.")) {
    if (s.metadata?.app !== "vydora") return;
    const user = s.client_reference_id ?? s.metadata?.user_id;
    if (!user) return;
    let product = s.mode === "payment" ? "topup" : "subscription";
    if (s.mode === "subscription" && s.subscription) {
      const sub = await stripe.subscriptions.retrieve(idOf(s.subscription) ?? "");
      product = PLANS[sub.items.data[0]?.price?.id ?? ""]?.tier ?? "subscription";
    }
    await observeCheckout(s, user, product, undefined, origin);
    if (s.payment_status === "paid" && s.invoice) await observeInvoice(await stripe.invoices.retrieve(idOf(s.invoice) ?? ""), s, origin);
    else if (s.payment_status === "paid" && s.mode === "payment" && s.amount_total > 0) {
      await save("conversion_payments", { id: s.id, user_id: user, checkout_id: s.id, product: "topup", amount_pence: s.amount_total, currency: s.currency, livemode: true, paid_at: date(s.created), origin, payment_intent_id: idOf(s.payment_intent) });
      await save("conversion_events", { user_id: user, event_name: "payment_completed", event_key: "payment:" + s.id, product: "topup", amount_pence: s.amount_total, occurred_at: date(s.created), origin });
    }
    if (event.type === "checkout.session.async_payment_failed") await save("conversion_events", { user_id: user, event_name: "payment_failed", event_key: "failed:" + s.id, product, occurred_at: date(event.created ?? s.created), origin });
  } else if (event.type === "invoice.paid") await observeInvoice(s, undefined, origin);
  else if (event.type === "invoice.payment_failed") {
    const user = await userFor(s.customer);
    if (user) await save("conversion_events", { user_id: user, event_name: "payment_failed", event_key: "failed:" + s.id, occurred_at: date(event.created ?? s.created), origin, amount_pence: s.amount_due, product: "subscription" });
  } else if (event.type === "charge.refunded") await observeCharge(s);
  else if (event.type.startsWith("charge.dispute.")) await observeCharge(await stripe.charges.retrieve(idOf(s.charge) ?? ""), s);
}
/** Separate observation errors cannot change checkout, webhook acknowledgements or credit awards. */
export async function safeObservation(work: () => Promise<void>) {
  try { await work(); } catch { console.warn("Conversion observation unavailable; read-only history sync can recover Stripe records."); }
}