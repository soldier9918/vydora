import { ArrowUpRight, BadgeCheck, Coins, Gauge, Infinity as InfinityIcon, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CurrencySelector } from "@/components/CurrencyPreview";
import { useAccount, used30d } from "@/lib/account";

const CHIPS = [
  { icon: Coins, label: "25 credits per £1", color: "text-accent" },
  { icon: ShieldCheck, label: "£5 minimum", color: "text-tools-sky" },
  { icon: InfinityIcon, label: "Credits never expire", color: "text-tools-pink" },
  { icon: Sparkles, label: "No subscription needed", color: "text-tools-lilac" },
];

/** Live balance shown on the studio card at the top of the page. */
function BalanceCard() {
  const { data: acct } = useAccount();
  const balance = acct?.balance ?? 0;
  const used = acct ? used30d(acct.ledger) : 0;
  const tier = acct?.subscription && (acct.subscription.status === "active" || acct.subscription.status === "trialing" || acct.subscription.status === "past_due")
    ? (acct.subscription.plan_tier === "pro" ? "Pro" : "Creator")
    : "Free";
  const bars = [0.3, 0.62, 0.45, 0.85, 0.55, 0.95, 0.4, 0.72, 0.5, 0.88, 0.35, 0.65];

  return (
    <div className="billing-balance relative rounded-lg border-2 border-primary bg-primary text-primary-foreground">
      <div className="relative overflow-hidden rounded-lg px-6 py-6 sm:px-7">
        <div aria-hidden className="billing-ticket-lines absolute inset-0" />


        <div className="relative flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-primary-foreground/70">
            <Wallet className="h-4 w-4 text-primary-foreground" /> Your balance
          </span>
          <span className="rounded-full border border-primary-foreground/30 bg-primary-foreground px-3 py-1 text-xs font-bold text-primary">{tier}</span>
        </div>

        <p className="relative mt-5 font-display text-6xl font-extrabold leading-none text-primary-foreground tabular-nums sm:text-7xl">
          {acct ? balance : "—"}
        </p>
        <p className="relative mt-2 text-sm font-semibold text-primary-foreground/70">credits ready to spend</p>

        <div className="relative mt-5 flex h-24 items-end justify-center gap-1.5" aria-hidden>
          {bars.map((h, i) => (
            <span
              key={i}
              className="tools-wave-bar w-full max-w-[12px] rounded-sm bg-primary-foreground"
              style={{ height: `${30 + h * 70}%`, animationDelay: `${i * 90}ms` }}
            />
          ))}
        </div>

        <div className="relative mt-5 flex items-center justify-between border-t border-primary-foreground/25 pt-4 text-sm">
          <span className="flex items-center gap-2 font-semibold text-primary-foreground/70"><Gauge className="h-4 w-4" /> Used · last 30 days</span>
          <strong className="font-display text-lg tabular-nums">{acct ? used : "—"}</strong>
        </div>
      </div>
    </div>
  );
}

export default function BillingHero() {
  return (
    <section className="relative overflow-hidden border-y border-accent/30 bg-background">
      <div aria-hidden className="billing-moving-grid absolute inset-0" />
      <div className="relative grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-normal text-accent">
            <BadgeCheck className="h-4 w-4" /> Billing &amp; credits
          </span>
          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-normal sm:text-5xl lg:text-6xl">
            Every credit.<br />
            <span className="billing-highlight inline-block bg-accent px-2 pb-1 text-accent-foreground">Every possibility.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
            Top up whenever you like, find your perfect plan, and keep creating. Your balance, payments and possibilities—all in one place.
          </p>
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CHIPS.map((c) => (
              <span key={c.label} className="inline-flex items-center gap-2 text-sm font-semibold">
                <c.icon className={`h-5 w-5 shrink-0 ${c.color}`} /> {c.label}
              </span>
            ))}
          </div>
          <Button asChild className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90">
            <a href="#top-ups">Top up your creativity <ArrowUpRight className="h-4 w-4" /></a>
          </Button>
          <div className="mt-6 max-w-md border-t border-accent/25 pt-4">
            <CurrencySelector />
          </div>
        </div>
        <div className="lg:pl-4"><BalanceCard /></div>
      </div>
      <div className="marquee overflow-hidden border-y border-accent bg-accent py-3 text-accent-foreground" aria-hidden="true">
        <div className="marquee-track animate-marquee-left">
          {[0, 1].map((copy) => <div key={copy} className="flex shrink-0 items-center gap-8 pr-8">
            {["More ideas. More possibilities.", "Credits never expire", "Make something brilliant", "Your next story starts here"].map((label) => <span key={label} className="flex items-center gap-8 whitespace-nowrap text-sm font-extrabold uppercase"><Sparkles className="h-5 w-5" />{label}</span>)}
          </div>)}
        </div>
      </div>
    </section>
  );
}
