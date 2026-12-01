import { useEffect, useState } from "react";
import { CreditCard, Loader2, Save, Ticket, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { TOP_UP_AMOUNTS, autoTopUpSchema, creditsFor, gbpAmount } from "@/lib/topups";
import { ConvertedPrice } from "@/components/CurrencyPreview";
import { journeyContext, recordJourney } from "@/lib/conversionTracking";

const initial = { enabled: false, threshold: "20", amount: "10", limitEnabled: false, monthlyLimit: "50" };
const money = (value: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 2 }).format(value);

export default function TopUpSettings() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const storageKey = `vydora:topup-draft:${user?.id ?? "guest"}`;
  const [selected, setSelected] = useState(() => (new URLSearchParams(window.location.search).get("topup") === "5" ? "5" : "10"));
  const [custom, setCustom] = useState("");
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const purchase = gbpAmount.safeParse(selected === "custom" ? custom : selected);

  useEffect(() => {
    setDraft(initial);
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? autoTopUpSchema.safeParse(JSON.parse(raw)) : null;
      if (parsed?.success) setDraft({ enabled: parsed.data.enabled === true, limitEnabled: parsed.data.limitEnabled === true, threshold: String(parsed.data.threshold), amount: String(parsed.data.amount), monthlyLimit: String(parsed.data.monthlyLimit) });
    } catch { /* A missing or unavailable local draft is safe to ignore. */ }
  }, [storageKey]);

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const result = autoTopUpSchema.safeParse(draft);
    if (!result.success) { setError(result.error.issues[0]?.message ?? "Check your amounts."); return; }
    try {
      localStorage.setItem(storageKey, JSON.stringify(result.data));
      setError("");
      toast.success("Draft saved on this device. Automatic payments are not active.");
    } catch { setError("Couldn't save on this device. Please try again."); }
  };

  const pay = async () => {
    if (!purchase.success || paying) return;
    setPaying(true);
    void recordJourney("topup_button_clicked", "topup", Math.round(purchase.data * 100));
    window.__lovableEvents?.track?.("project.topup_button_clicked", { product: "topup", amount_pence: Math.round(purchase.data * 100) });
    const res = await supabase.functions.invoke("create-checkout", { body: { amount_gbp: purchase.data, analytics: journeyContext() } });
    const message = (res.data as { error?: string } | null)?.error ?? res.error?.message ?? "Couldn't start the payment. Please try again.";
    if (res.error || !(res.data as { url?: string } | null)?.url) {
      setPaying(false);
      toast.error(message);
      return;
    }
    window.location.href = (res.data as { url: string }).url;
  };

  const redeem = async () => {
    const code = coupon.trim();
    if (!code || redeeming) return;
    setRedeeming(true);
    const { data, error: rpcError } = await supabase.rpc("redeem_coupon", { _code: code });
    setRedeeming(false);
    if (rpcError) return toast.error("Couldn't check that code. Please try again.");
    if (data === "ok") {
      setCoupon("");
      toast.success("Coupon applied — your balance has been updated.");
      qc.invalidateQueries({ queryKey: ["account"] });
      return;
    }
    toast.error({
      not_found: "That code isn't valid.",
      already_redeemed: "You've already used this code.",
      used_up: "This code has been used up.",
      expired: "This code has expired.",
      inactive: "This code is no longer active.",
      signed_out: "Please sign in first.",
    }[String(data)] ?? "That code isn't valid.");
  };

  const credits = purchase.success ? creditsFor(purchase.data) : 0;

  return (
    <section id="top-ups" className="billing-section mt-8 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-2xl font-bold">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-primary/40 bg-primary/10"><Wallet className="h-6 w-6 text-primary" /></span>
          Top up
        </h2>
        <span className="text-sm font-semibold text-accent">No subscription required</span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">25 credits per £1 · Minimum £5 · Credits land on your account as soon as the payment completes and never expire.</p>
      <div className="mt-6 grid gap-8">
        <div>
          <h3 className="text-xl font-bold">One-time top-up</h3>
          <div role="group" aria-label="Top-up amount" className="mt-4 grid grid-cols-3 gap-2">
            {TOP_UP_AMOUNTS.map((amount) => {
              const on = selected === String(amount);
              return (
                <Button key={amount} variant={on ? "default" : "outline"} aria-pressed={on} onClick={() => setSelected(String(amount))} className="h-auto flex-col gap-0.5 py-3.5">
                  <span className="font-display text-lg font-extrabold">{money(amount).replace(".00", "")}</span>
                  <span className={`text-xs font-semibold ${on ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{creditsFor(amount)} credits</span>
                </Button>
              );
            })}
            <Button className="col-span-3" variant={selected === "custom" ? "default" : "outline"} aria-pressed={selected === "custom"} onClick={() => setSelected("custom")}>Custom amount</Button>
          </div>
          {selected === "custom" && <div className="mt-4 grid gap-2">
            <Label htmlFor="custom-topup">Custom top-up (£) — minimum £5</Label>
            <Input id="custom-topup" type="number" min={5} step="0.01" value={custom} onChange={(e) => setCustom(e.target.value)} aria-invalid={!purchase.success} />
            {!purchase.success && <p role="alert" className="text-sm text-destructive">{purchase.error.issues[0]?.message}</p>}
          </div>}
          <div className="mt-5 rounded-2xl border border-border bg-background p-4">
            <div className="flex items-center justify-between"><span className="text-sm font-semibold text-muted-foreground">Top-up total</span><strong className="font-display text-2xl text-primary">{purchase.success ? money(purchase.data) : "—"}</strong></div>
            {purchase.success && <div className="text-right"><ConvertedPrice gbp={purchase.data} /></div>}
            <div className="mt-1 flex items-center justify-between text-sm text-muted-foreground"><span>Credits you'll get</span><strong className="font-semibold text-foreground">{purchase.success ? credits : "—"}</strong></div>
          </div>
          <Button className="create-rainbow mt-4 w-full border-0 text-base font-bold text-background hover:opacity-95" disabled={!purchase.success || paying} onClick={pay}>
            {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
            {paying ? "Opening secure payment…" : purchase.success ? `Pay ${money(purchase.data).replace(".00", "")} for ${credits} credits` : "Top up"}
          </Button>
        </div>
        {/* Auto top-up is hidden until automatic billing is implemented. */}
      </div>
      <div className="mt-8 rounded-2xl border border-border bg-background p-5">
        <h3 className="flex items-center gap-2 text-xl font-bold"><Ticket className="h-5 w-5 text-primary" />Redeem coupon</h3>
        <p id="coupon-status" className="mt-2 text-sm text-muted-foreground">Enter a code from Vydora to add its credits to your balance. Each code works once per account.</p>
        <div className="mt-4 grid max-w-xl gap-2">
          <Label htmlFor="coupon-code">Coupon code</Label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input id="coupon-code" placeholder="Enter coupon code" maxLength={100} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby="coupon-status" className="min-w-0 flex-1" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
            <Button type="button" disabled={!coupon.trim() || redeeming} onClick={redeem}>{redeeming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ticket className="h-4 w-4" />}Redeem</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
