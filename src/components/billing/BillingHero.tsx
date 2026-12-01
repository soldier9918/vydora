import { BadgeCheck, Coins, Gauge, Infinity as InfinityIcon, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { CurrencySelector } from "@/components/CurrencyPreview";
import { useAccount, used30d } from "@/lib/account";

const CHIPS = [
  { icon: Coins, label: "25 credits per £1", color: "text-tools-orange" },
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
    <div className="create-rainbow rounded-[1.6rem] p-[1.5px] shadow-2xl">
      <div className="relative overflow-hidden rounded-[1.55rem] bg-card px-6 py-6 sm:px-7">
        <div aria-hidden className="tools-grid absolute inset-0 opacity-60" />
        <div aria-hidden className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-primary/25 blur-3xl" />
        <div aria-hidden className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-tools-lilac/20 blur-3xl" />

        <div className="relative flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
            <Wallet className="h-4 w-4 text-primary" /> Your balance
          </span>
          <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{tier}</span>
        </div>

        <p className="relative mt-5 font-display text-6xl font-extrabold leading-none text-primary tabular-nums sm:text-7xl">
          {acct ? balance : "—"}
        </p>
        <p className="relative mt-2 text-sm font-semibold text-muted-foreground">credits ready to spend</p>

        <div className="relative mt-5 flex h-24 items-end justify-center gap-1.5" aria-hidden>
          {bars.map((h, i) => (
            <span
              key={i}
              className="tools-wave-bar w-full max-w-[12px] rounded-full bg-gradient-to-t from-primary/40 to-tools-orange"
              style={{ height: `${30 + h * 70}%`, animationDelay: `${i * 90}ms` }}
            />
          ))}
        </div>

        <div className="relative mt-5 flex items-center justify-between border-t border-border pt-4 text-sm">
          <span className="flex items-center gap-2 font-semibold text-muted-foreground"><Gauge className="h-4 w-4" /> Used · last 30 days</span>
          <strong className="font-display text-lg tabular-nums">{acct ? used : "—"}</strong>
        </div>
      </div>
    </div>
  );
}

export default function BillingHero() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-border bg-card">
      <div aria-hidden className="create-rainbow absolute inset-x-0 top-0 h-1.5" />
      <div aria-hidden className="tools-grid absolute inset-0" />
      <div aria-hidden className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/25 blur-3xl" />
      <div aria-hidden className="absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-tools-sky/20 blur-3xl" />
      <div aria-hidden className="absolute -right-20 top-10 h-64 w-64 rounded-full bg-tools-pink/20 blur-3xl" />

      <div className="relative grid items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
            <BadgeCheck className="h-4 w-4" /> Billing &amp; credits
          </span>

          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
            Every credit and
            <span className="create-rainbow bg-clip-text text-transparent"> every pound</span>
            <br className="hidden sm:block" /> in one place.
          </h1>

          <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Top up whenever you like, change your plan whenever you want, and see exactly what you have spent. No hidden charges, no surprise renewals.
          </p>

          <div className="mt-7 flex flex-wrap gap-2.5">
            {CHIPS.map((c) => (
              <span key={c.label} className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3.5 py-1.5 text-sm font-semibold">
                <c.icon className={`h-4 w-4 ${c.color}`} /> {c.label}
              </span>
            ))}
          </div>

          <div className="mt-8 max-w-md rounded-xl border border-border bg-background/50 px-4 py-3">
            <CurrencySelector />
          </div>
        </div>

        <div className="lg:pl-4">
          <BalanceCard />
        </div>
      </div>
    </section>
  );
}
