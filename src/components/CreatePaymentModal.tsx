import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CreditCard, Loader2, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ConvertedPrice } from "@/components/CurrencyPreview";
import { TOP_UP_AMOUNTS, creditsFor, gbpAmount, gbp } from "@/lib/topups";
import { additionalCredits, recommendedCreateTopup } from "@/lib/createPayment";
import { journeyContext, recordJourney } from "@/lib/conversionTracking";
import { supabase } from "@/integrations/supabase/client";

export default function CreatePaymentModal({ balance, required, onClose, saveDraft, returnPath = "/create" }: {
  balance: number; required: number; onClose: () => void; saveDraft: () => boolean | Promise<boolean>;
  returnPath?: "/create" | "/series" | "/ads" | "/autopilot" | "/from-url" | "/character-studio/create";
}) {
  const navigate = useNavigate();
  const recommended = recommendedCreateTopup(balance, required);
  const isPreset = TOP_UP_AMOUNTS.some((amount) => String(amount) === recommended);
  const [selected, setSelected] = useState(isPreset ? recommended : "custom");
  const [custom, setCustom] = useState(isPreset ? "" : recommended);
  const [paying, setPaying] = useState(false);
  const purchase = gbpAmount.safeParse(selected === "custom" ? custom : selected);
  const needed = additionalCredits(balance, required);
  const enough = purchase.success && creditsFor(purchase.data) >= needed;

  const pay = async () => {
    if (!purchase.success || purchase.data > 10000 || !enough || paying) return;
    setPaying(true);
    try {
      if (!await saveDraft()) { setPaying(false); return; }
      const amount = Math.round(purchase.data * 100);
      void recordJourney("topup_button_clicked", "topup", amount);
      window.__lovableEvents?.track?.("project.topup_button_clicked", { product: "topup", amount_pence: amount });
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { amount_gbp: purchase.data, return_path: returnPath, analytics: journeyContext() },
      });
      if (error || !data?.url) throw new Error(data?.error ?? "Couldn't start checkout. Please try again.");
      window.location.assign(data.url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't start checkout. Please try again.");
      setPaying(false);
    }
  };

  return <Dialog open onOpenChange={(open) => { if (!open && !paying) onClose(); }}>
    <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg border-primary/30 sm:max-w-xl">
      <DialogHeader className="text-left">
        <Wallet className="mb-2 h-7 w-7 text-primary" aria-hidden="true" />
        <DialogTitle className="pr-6 font-display text-2xl tracking-normal">{returnPath === "/autopilot" ? "Continue with Autopilot" : returnPath === "/ads" ? "Your product ad is ready to create" : returnPath === "/series" ? "Continue with your series" : "Your video is ready to create"}</DialogTitle>
        <DialogDescription>{returnPath === "/autopilot" ? "Top up from £5 for video credits or choose a subscription. Automatic making still requires Creator or Pro." : returnPath === "/ads" ? "Top up from £5 or choose a subscription to generate your product ad." : returnPath === "/series" ? "Top up from £5 or choose a subscription to plan and create your series." : "Top up from £5 or choose a subscription to generate your video."}</DialogDescription>
      </DialogHeader>
      <dl className="grid grid-cols-3 gap-2 border-y border-border py-4 text-center">
        {[["Current balance", balance], [returnPath === "/ads" ? "Ad requires" : returnPath === "/series" ? "Credits required" : "Video requires", required], ["Additional needed", needed]].map(([label, value]) =>
          <div key={label}><dt className="min-h-10 text-xs text-muted-foreground">{label}</dt><dd className="font-display text-2xl font-bold">{value}<span className="mt-1 block font-sans text-xs font-normal text-muted-foreground">credits</span></dd></div>)}
      </dl>
      <div className="space-y-3">
        <div className="flex flex-wrap justify-between gap-1 text-sm"><Label>One-time top-up</Label><span className="text-muted-foreground">25 credits per £1</span></div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Top-up amounts">
          {TOP_UP_AMOUNTS.map((amount) => <Button key={amount} type="button" variant={selected === String(amount) ? "default" : "outline"}
            aria-pressed={selected === String(amount)} className="h-auto min-h-20 flex-col gap-1 whitespace-normal px-2 py-3" disabled={paying} onClick={() => setSelected(String(amount))}>
            <span className="text-lg font-bold">£{amount}</span><span className="text-xs">{creditsFor(amount)} credits</span>
            {amount === 5 && <span className="text-[10px] font-semibold uppercase">Minimum top-up</span>}
          </Button>)}
        </div>
        <Button variant={selected === "custom" ? "secondary" : "outline"} className="w-full" disabled={paying} onClick={() => setSelected("custom")}>Custom Amount</Button>
        {selected === "custom" && <div className="space-y-2"><Label htmlFor="create-topup-custom">Amount in GBP (£5–£10,000)</Label>
          <Input id="create-topup-custom" type="number" inputMode="decimal" min="5" max="10000" step="0.01" value={custom} onChange={(event) => setCustom(event.target.value)} disabled={paying} />
          {custom && (!purchase.success || purchase.data > 10000) && <p role="alert" className="text-sm text-destructive">{purchase.success ? "Maximum £10,000." : purchase.error.issues[0]?.message}</p>}
        </div>}
        {purchase.success && <><p className="text-sm text-muted-foreground">{gbp(purchase.data)} adds {creditsFor(purchase.data)} credits · New balance: {balance + creditsFor(purchase.data)}</p><ConvertedPrice gbp={purchase.data} /></>}
        {purchase.success && !enough && <p role="alert" className="text-sm text-destructive">Select a larger top-up to cover the {needed} credits needed.</p>}
      </div>
      <Button size="lg" className="h-auto min-h-12 w-full whitespace-normal" disabled={paying || !enough || (purchase.success && purchase.data > 10000)} onClick={pay}>
        {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}{paying ? "Opening checkout…" : `Top up ${purchase.success ? gbp(purchase.data) : ""}`}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="link" className="h-auto whitespace-normal px-0" asChild><Link to="/billing#subscriptions" onClick={async (event) => {
          event.preventDefault();
          if (paying) return;
          setPaying(true);
          try { if (await saveDraft()) navigate("/billing#subscriptions"); }
          catch { toast.error("Couldn't save your prepared draft. Please try again."); }
          finally { setPaying(false); }
        }}>View subscription plans</Link></Button>
        <Button variant="ghost" disabled={paying} onClick={onClose}>Not Now</Button>
      </div>
      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0" />Secure payment with Stripe · No automatic generation</p>
    </DialogContent>
  </Dialog>;
}