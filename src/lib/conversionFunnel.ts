export type FunnelUser = { id: string; email: string; registered_at: string; is_admin: boolean; hidden: boolean };
export type FunnelEvent = { user_id: string | null; session_id: string | null; event_name: string; occurred_at: string; product: string | null; origin: string; amount_pence?: number | null };
export type FunnelCheckout = { id: string; user_id: string; session_id: string | null; product: string; amount_pence: number | null; livemode: boolean; status: string; created_at: string; expires_at: string | null; origin: string; first_touch: Record<string, string> | null; latest_touch: Record<string, string> | null };
export type FunnelPayment = { id: string; user_id: string; checkout_id: string | null; product: string; amount_pence: number | null; refunded_pence: number; disputed_pence: number; currency: string | null; livemode: boolean; billing_reason: string | null; paid_at: string; origin: string };
export type FunnelData = { users: FunnelUser[]; events: FunnelEvent[]; checkouts: FunnelCheckout[]; payments: FunnelPayment[]; sessions: { user_id: string | null; first_touch: Record<string, string> | null; latest_touch: Record<string, string> | null; updated_at: string }[]; as_of: string };
export const STAGES = ["Account registered", "Pricing viewed", "Top-up clicked", "Stripe checkout started", "Payment completed", "First paid video generated"];
export const percent = (n: number, total: number) => total ? n / total * 100 : 0;
export const netPence = (p: FunnelPayment) => p.amount_pence === null || p.currency !== "gbp" ? null : Math.max(0, p.amount_pence - p.refunded_pence - p.disputed_pence);
export const successfulPayment = (p: FunnelPayment) => p.livemode && (p.amount_pence === null || (p.amount_pence > 0 && (netPence(p) ?? p.amount_pence) > 0));
export function checkoutState(c: FunnelCheckout, now: number, paidIds: Set<string>) {
  if (paidIds.has(c.id) || c.status === "paid") return "paid";
  if (c.status === "cancelled") return "cancelled";
  if (c.status === "expired" || now >= Math.max(new Date(c.created_at).getTime() + 24 * 3600000, c.expires_at ? new Date(c.expires_at).getTime() : 0)) return "abandoned";
  return "pending";
}
export function trafficSource(data: FunnelData, id: string, mode: "first" | "latest" = "first") {
  const field = mode === "first" ? "first_touch" : "latest_touch";
  const touches = [
    ...data.sessions.filter(s => s.user_id === id).map(s => s[field]),
    ...data.checkouts.filter(c => c.user_id === id).map(c => c[field]),
  ].filter((t): t is Record<string, string> => !!t && !!t.at).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const t = mode === "first" ? touches[0] : touches.at(-1);
  const allowed = ["Google Ads", "Facebook", "Instagram", "Meta Ads", "Organic search", "Direct", "Other"];
  return t && allowed.includes(t.source) ? t.source : "Unknown";
}
export function journey(data: FunnelData, id: string, product = "all") {
  const e = data.events.filter(e => e.user_id === id);
  const c = data.checkouts.filter(c => c.user_id === id && c.livemode && (product === "all" || (product === "subscription" ? c.product !== "topup" : c.product === "topup")));
  const p = data.payments.filter(p => p.user_id === id && successfulPayment(p) && (product === "all" || (product === "subscription" ? p.product !== "topup" : p.product === "topup")));
  return [true, e.some(e => e.event_name === "pricing_page_viewed"), e.some(e => product === "subscription" ? e.event_name === "subscription_plan_selected" : product === "topup" ? e.event_name === "topup_button_clicked" : ["topup_button_clicked", "subscription_plan_selected"].includes(e.event_name)), c.length > 0, p.length > 0, p.length > 0 && e.some(e => e.event_name === "first_paid_generation_completed" && p.some(p => Date.parse(p.paid_at) <= Date.parse(e.occurred_at)))];
}
export function summarize(data: FunnelData, from: string, to: string, source: string, product: string, includeInternal = false, mode: "first" | "latest" = "first") {
  const inPeriod = (t: string) => Date.parse(t) >= Date.parse(from) && Date.parse(t) < Date.parse(to);
  const eligible = data.users.filter(u => includeInternal || !u.is_admin && !u.hidden);
  const sourceMatch = (id: string) => source === "all" || (source === "Meta Ads" ? ["Facebook", "Instagram", "Meta Ads"].includes(trafficSource(data, id, mode)) : source === "Other/unknown" ? ["Other", "Unknown", "Direct"].includes(trafficSource(data, id, mode)) : trafficSource(data, id, mode) === source);
  const users = eligible.filter(u => inPeriod(u.registered_at) && sourceMatch(u.id));
  const ids = new Set(users.map(u => u.id));
  const paths = users.map(u => journey(data, u.id, product));
  const stages = STAGES.map((name, i) => {
    const count = paths.filter(p => p[i]).length;
    const next = i < 5 ? paths.filter(p => p[i] && p[i + 1]).length : null;
    return { name: i === 2 && product === "subscription" ? "Subscription selected" : i === 2 && product === "all" ? "Purchase action clicked" : name, count, progress: next === null ? null : percent(next, count), drop: next === null ? null : count ? 100 - percent(next, count) : null };
  });
  const payments = data.payments.filter(p => eligible.some(u => u.id === p.user_id) && sourceMatch(p.user_id) && p.livemode && (product === "all" || (product === "subscription" ? p.product !== "topup" : p.product === "topup")));
  const periodPayments = payments.filter(p => inPeriod(p.paid_at));
  const first = new Map<string, FunnelPayment>();
  for (const p of payments.filter(successfulPayment).sort((a, b) => Date.parse(a.paid_at) - Date.parse(b.paid_at))) if (!first.has(p.user_id)) first.set(p.user_id, p);
  const checkouts = data.checkouts.filter(c => c.livemode && ids.has(c.user_id));
  const sources = ["Google Ads", "Facebook", "Instagram", "Meta Ads", "Organic search", "Direct", "Other", "Unknown"].map(name => {
    const members = users.filter(u => trafficSource(data, u.id, mode) === name);
    return { name, registrations: members.length, checkouts: members.filter(u => journey(data, u.id, product)[3]).length, purchases: members.filter(u => journey(data, u.id, product)[4]).length };
  });
  const trends = new Map<string, { day: string; registrations: number; purchases: number; revenue: number }>();
  for (const u of users) { const day = u.registered_at.slice(0, 10); const r = trends.get(day) ?? { day, registrations: 0, purchases: 0, revenue: 0 }; r.registrations++; trends.set(day, r); }
  for (const p of periodPayments) { const day = p.paid_at.slice(0, 10); const r = trends.get(day) ?? { day, registrations: 0, purchases: 0, revenue: 0 }; if (successfulPayment(p)) r.purchases++; r.revenue += (netPence(p) ?? 0) / 100; trends.set(day, r); }
  return { users, stages, sources, trends: [...trends.values()].sort((a, b) => a.day.localeCompare(b.day)), revenue: periodPayments.reduce((n, p) => n + (netPence(p) ?? 0), 0), unknownRevenue: periodPayments.filter(p => netPence(p) === null).length, firstPurchasers: [...first.values()].filter(p => inPeriod(p.paid_at)).length, newSubscribers: new Set(payments.filter(p => p.product !== "topup" && p.billing_reason === "subscription_create" && successfulPayment(p) && inPeriod(p.paid_at)).map(p => p.user_id)).size, checkouts, periodPayments };
}