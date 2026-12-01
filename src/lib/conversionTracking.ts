import { supabase } from "@/integrations/supabase/client";
import { readChoice } from "@/lib/consent";

export type Touch = { source: string; at: string; utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_content?: string; utm_term?: string; gclid?: string; fbclid?: string };
export type JourneyContext = { session_id: string; first_touch: Touch | null; latest_touch: Touch | null };
const KEY = "vydora:conversion-attribution";
const SESSION = "vydora:conversion-session";
// Hold incoming parameters in memory only until an explicit consent grant.
const incoming = new URL(window.location.href);
const referrer = document.referrer;
const TTL = 90 * 86400000;
export function touchFrom(url: URL, ref: string, ads: boolean): Touch {
  const touch: Touch = { source: "Unknown", at: new Date().toISOString() };
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const) {
    const v = url.searchParams.get(k)?.replace(/[^a-zA-Z0-9 _.,:@/+-]/g, "").slice(0, 160);
    if (v) touch[k] = v;
  }
  if (ads) for (const k of ["gclid", "fbclid"] as const) {
    const v = url.searchParams.get(k);
    if (v && /^[a-zA-Z0-9_.-]{1,256}$/.test(v)) touch[k] = v;
  }
  const s = touch.utm_source?.toLowerCase() ?? "";
  const m = touch.utm_medium?.toLowerCase() ?? "";
  let host = ""; try { host = ref ? new URL(ref).hostname : ""; } catch { /* unknown referrer */ }
  if (touch.gclid || (s.includes("google") && /cpc|ppc|paid/.test(m))) touch.source = "Google Ads";
  else if (/instagram|^ig$/.test(s)) touch.source = "Instagram";
  else if (/facebook|^fb$/.test(s)) touch.source = "Facebook";
  else if (/meta/.test(s) || touch.fbclid) touch.source = "Meta Ads";
  else if (/google\.|bing\.|duckduckgo\.|yahoo\./.test(host) || m === "organic") touch.source = "Organic search";
  else if (!s && !host) touch.source = "Direct";
  else if (!s && host === url.hostname) touch.source = "Unknown";
  else touch.source = "Other";
  return touch;
}
export function journeyContext(): JourneyContext | null {
  if (readChoice("analytics") !== "granted") return null;
  try {
    let id = sessionStorage.getItem(SESSION);
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem(SESSION, id); }
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as { first: Touch; latest: Touch; saved: number } | null;
    const valid = raw && Date.now() - raw.saved < TTL;
    const current = touchFrom(incoming, referrer, readChoice("advertising") === "granted");
    const meaningful = current.source !== "Unknown" && (current.source !== "Direct" || !valid);
    const first = valid ? raw.first : current;
    const latest = meaningful ? current : valid ? raw.latest : current;
    const strip = (t: Touch): Touch => { const c = { ...t }; if (readChoice("advertising") !== "granted") { delete c.gclid; delete c.fbclid; } return c; };
    localStorage.setItem(KEY, JSON.stringify({ first: strip(first), latest: strip(latest), saved: valid ? raw.saved : Date.now() }));
    return { session_id: id, first_touch: strip(first), latest_touch: strip(latest) };
  } catch { return null; }
}
export async function recordJourney(event: string, product?: "topup" | "creator" | "pro", amount?: number) {
  const c = journeyContext();
  if (!c) return;
  try { await supabase.rpc("record_conversion_action", { _session: c.session_id, _event: event, _product: product, _amount: amount, _first: c.first_touch, _latest: c.latest_touch }); } catch { /* Analytics never blocks the product. */ }
}
export function withdrawJourney() {
  try {
    const id = sessionStorage.getItem(SESSION);
    if (id) void supabase.rpc("record_conversion_action", { _session: id, _event: "withdraw" });
    sessionStorage.removeItem(SESSION); localStorage.removeItem(KEY);
  } catch { /* restricted storage */ }
}
export async function withdrawAdvertisingIdentifiers() {
  try {
    const id = sessionStorage.getItem(SESSION);
    if (id) await supabase.rpc("record_conversion_action", { _session: id, _event: "advertising_withdraw" });
  } catch { /* Analytics must not block consent changes. */ }
}