import { Gift, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";

export default function InviteEarn() {
  const { data } = useAccount();
  if (!data?.code) return null;
  const link = `${window.location.origin}/auth?mode=signup&ref=${data.code}`;
  const earned = data.ledger.filter((l) => l.reason === "referral_invite").length;
  const historicalCredits = data.ledger.filter((l) => l.reason === "referral_invite").reduce((n, l) => n + l.amount, 0);
  const msg = encodeURIComponent(`Create AI videos with Vydora. Account registration is free; credits start from £5, with no subscription required: ${link}`);
  return (
    <section id="invite" className="billing-section mt-8 scroll-mt-24">
      <h2 className="flex items-center gap-3 text-2xl font-bold">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-primary/40 bg-primary/10"><Gift className="h-6 w-6 text-primary" /></span>
        Invite friends
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">Share Vydora with a friend. Account registration is free; AI generation requires credits starting from £5. Automatic referral credit bonuses are no longer offered.</p>
      <div className="mt-5 rounded-2xl border border-border bg-background p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          <input readOnly value={link} aria-label="Your invite link" className="h-10 min-w-0 flex-1 rounded-md border border-input bg-card px-3 text-sm" />
          <Button onClick={() => { navigator.clipboard.writeText(link); toast.success("Invite link copied"); }}><Copy className="h-4 w-4" />Copy</Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Button variant="outline" size="sm" asChild><a href={`https://twitter.com/intent/tweet?text=${msg}`} target="_blank" rel="noreferrer">X / Twitter</a></Button>
          <Button variant="outline" size="sm" asChild><a href={`https://wa.me/?text=${msg}`} target="_blank" rel="noreferrer">WhatsApp</a></Button>
          <Button variant="outline" size="sm" asChild><a href={`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${msg}`} target="_blank" rel="noreferrer">Telegram</a></Button>
        </div>
      </div>
      <p className="mt-3 text-sm">Your code <span className="font-mono font-semibold text-primary">{data.code}</span>{earned > 0 && <> · {earned} historical referral{earned === 1 ? "" : "s"} · {historicalCredits} credits previously earned</>}</p>
    </section>
  );
}
