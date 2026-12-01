import { useState } from "react";
import { ArrowUpRight, ChevronDown, Coins, ReceiptText, Wallet, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import InvoiceTable from "@/components/InvoiceTable";
import { REASON_LABEL, used30d, useAccount } from "@/lib/account";
import { gbp, gbpValueOf } from "@/lib/topups";
import { moneyOfLedgerRow, paidByLedgerKey, paidCreditsPerRow, useBillingRecords } from "@/lib/billingRecords";

const money = (a: number, c: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: (c || "gbp").toUpperCase() }).format(a / 100);

export default function BillingHistory({ part = "history" }: { part?: "summary" | "history" }) {
  const { data: acct } = useAccount();
  const { data: records } = useBillingRecords();
  const [open, setOpen] = useState(false);
  const recent = (acct?.ledger ?? []).filter((l) => Date.now() - new Date(l.created_at).getTime() <= 30 * 864e5);
  // Bank-statement style: balance after each entry (ledger is newest first).
  const after: number[] = [];
  recent.reduce((bal, l) => { after.push(bal); return bal - l.amount; }, acct?.balance ?? 0);
  // Money actually paid, matched to ledger rows by Stripe id.
  const paidMap = paidByLedgerKey(records ?? []);
  // Spends covered by free credits cost no money; only the paid part is valued.
  const paidCredits = paidCreditsPerRow(acct?.ledger ?? []);
  const spentGBP = recent.reduce((n, l, i) => n + (l.amount < 0 ? gbpValueOf(paidCredits[i]) : 0), 0);
  return (
    <section id={part === "summary" ? "current-billing" : "billing-history"} className="billing-section mt-8 scroll-mt-24">
      {part === "summary" ? <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-2xl font-bold tracking-normal"><Wallet className="h-6 w-6 text-accent" />Current billing</h2>
        <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground"><a href="#top-ups">Add credits <ArrowUpRight /></a></Button>
      </div>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="relative flex min-h-64 flex-col overflow-hidden rounded-lg bg-accent p-6 text-accent-foreground sm:p-7">
          <Coins aria-hidden="true" className="pointer-events-none absolute right-6 top-16 h-20 w-20 rotate-[-12deg]" strokeWidth={1} />
          <dt className="flex items-center gap-2 text-sm font-bold"><Wallet className="h-5 w-5" />Credits remaining</dt>
          <dd className="relative mt-7 max-w-[70%] break-all font-display text-6xl font-extrabold tabular-nums leading-none tracking-normal">{acct ? acct.balance : "—"}</dd>
          <dd className="mt-6 border-t border-accent-foreground/30 pt-4 text-xs font-semibold leading-relaxed">Credits on your account · no automatic free-credit renewal</dd>
        </div>
        <div className="relative flex min-h-64 flex-col overflow-hidden rounded-lg bg-tools-sky p-6 text-accent-foreground sm:p-7">
          <Activity aria-hidden="true" className="pointer-events-none absolute right-6 top-16 h-20 w-20" strokeWidth={1} />
          <dt className="flex items-center gap-2 text-sm font-bold"><Activity className="h-5 w-5" />Credits used · Last 30 days</dt>
          <dd className="relative mt-7 max-w-[70%] break-all font-display text-6xl font-extrabold tabular-nums leading-none tracking-normal">{acct ? used30d(acct.ledger) : "—"}</dd>
          <dd className="mt-6 border-t border-accent-foreground/30 pt-4 text-xs font-semibold leading-relaxed">Credits spent in the last 30 days · ≈ {gbp(spentGBP)} at £1 = 25 credits</dd>
        </div>
      </dl>
      <Button variant="outline" type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-5 flex h-auto w-full items-center justify-between gap-4 whitespace-normal rounded-lg border-tools-lilac bg-secondary px-5 py-4 text-left hover:bg-secondary hover:text-foreground">
        <span className="flex items-center gap-3"><ReceiptText className="h-5 w-5 shrink-0 text-tools-lilac" /><span className="text-base font-bold">Usage · Last 30 days <span className="mt-1 block text-xs font-normal text-muted-foreground">{recent.length} entries · {gbp(spentGBP)} spent</span></span></span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-tools-lilac transition-transform ${open ? "rotate-180" : ""}`} />
      </Button>
      {open && <div className="mt-3 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-card text-muted-foreground">
            <tr><th scope="col" className="px-4 py-3 font-semibold">Activity / Date</th><th scope="col" className="px-4 py-3 text-right font-semibold">Credits in / out</th><th scope="col" className="px-4 py-3 text-right font-semibold">Money</th><th scope="col" className="px-4 py-3 text-right font-semibold">Balance</th></tr>
          </thead>
          <tbody>{recent.length ? recent.map((l, i) => {
            const m = l.amount < 0
              ? (paidCredits[i] > 0 ? moneyOfLedgerRow({ ...l, amount: -paidCredits[i] }, paidMap) : null)
              : moneyOfLedgerRow(l, paidMap);
            return (
              <tr key={i} className="border-b border-border last:border-0"><td className="px-4 py-3">{REASON_LABEL[l.reason] ?? l.reason.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())}<span className="block text-xs text-muted-foreground">{new Date(l.created_at).toLocaleDateString()}</span></td><td className={`px-4 py-3 text-right font-semibold ${l.amount > 0 ? "text-accent" : ""}`}>{l.amount > 0 ? `+${l.amount}` : l.amount}</td><td className={`px-4 py-3 text-right ${m ? (m.sign > 0 ? "text-accent" : "") : "text-muted-foreground"}`}>{m ? `${m.sign > 0 ? "+" : "-"}${money(m.pence, m.currency)}` : "—"}</td><td className="px-4 py-3 text-right text-muted-foreground">{after[i]}</td></tr>
            );
          }) : <tr><td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">No credit activity in the last 30 days.</td></tr>}</tbody>
        </table>
      </div>}
      {open && <p className="mt-2 text-xs text-muted-foreground">Money lines show + for payments you made and - for credits spent. Credit lines are valued at £1 = 25 credits (the top-up rate). Free credits, and anything spent from them, have no money value, shown as —.</p>}
      </> : <>
      <h2 id="billing-history-title" className="flex items-center gap-3 text-2xl font-bold">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-primary/40 bg-primary/10"><ReceiptText className="h-6 w-6 text-primary" /></span>
        Billing history
      </h2>
      <p className="mt-3 text-sm text-muted-foreground">Your invoices and top-up receipts, newest first.</p>
      <InvoiceTable />
      </>}
    </section>
  );
}
