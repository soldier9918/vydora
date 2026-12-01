import { useMemo, useState } from "react";
import { poundsFor, gbp } from "@/lib/paymentValue";
import { Link, Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import SiteHeader from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import GoLivePanel from "@/components/GoLivePanel";
import AdminCommunityPanel from "@/components/community/AdminCommunityPanel";
import { FeedbackPanel, AutopilotQueuePanel, UserDetailSheet, HealthBar, HiddenAccountsPanel, hideUser } from "@/components/AdminTools";
import AdminAnnouncementsPanel from "@/components/announcements/AdminAnnouncementsPanel";
import AdminMfaGate from "@/components/AdminMfaGate";
import AdminFailedExportsPanel from "@/components/AdminFailedExportsPanel";
import AdminCostsPanel from "@/components/AdminCostsPanel";
import AdminConversionPanel from "@/components/AdminConversionPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const fmt = (d?: string | null) => (d ? new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—");

type Overview = Record<string, number> & { signups_by_day: { day: string; n: number }[] };

function Stat({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold">{value}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function toCsv(rows: Record<string, unknown>[]) {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => { let t = String(v ?? ""); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
  return [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
}

export default function Admin() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [adjust, setAdjust] = useState<Record<string, string>>({});
  const [detail, setDetail] = useState<string | null>(null);
  const [coupon, setCoupon] = useState({ code: "", credits: "100", uses: "1", expires: "" });

  const allowed = !!user;
  const role = useQuery({
    queryKey: ["admin-role", user?.id], enabled: allowed,
    queryFn: async () => user ? (await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" })).data === true : false,
  });
  const ok = allowed && role.data === true;
  const overview = useQuery({ queryKey: ["admin-overview"], enabled: ok, queryFn: async () => {
    const { data, error } = await supabase.rpc("admin_overview"); if (error) throw error; return data as unknown as Overview; } });
  const users = useQuery({ queryKey: ["admin-users"], enabled: ok, queryFn: async () => {
    const { data, error } = await supabase.rpc("admin_users"); if (error) throw error; return data ?? []; } });
  const videos = useQuery({ queryKey: ["admin-videos"], enabled: ok, queryFn: async () => {
    const { data, error } = await supabase.rpc("admin_videos", { _limit: 200 }); if (error) throw error; return data ?? []; } });
  const ledger = useQuery({ queryKey: ["admin-ledger"], enabled: ok, queryFn: async () => {
    const { data, error } = await supabase.rpc("admin_ledger", { _limit: 300 }); if (error) throw error; return data ?? []; } });
  const coupons = useQuery({ queryKey: ["admin-coupons"], enabled: ok, queryFn: async () => {
    const { data, error } = await supabase.rpc("admin_coupons"); if (error) throw error; return data ?? []; } });
  const sources = useQuery({ queryKey: ["admin-credit-sources"], enabled: ok, queryFn: async () => {
    const { data, error } = await supabase.rpc("admin_credit_sources"); if (error) throw error; return data ?? []; } });

  const filtered = useMemo(() => (users.data ?? []).filter((u) =>
    (!q || u.email?.toLowerCase().includes(q.toLowerCase()) || u.user_id.includes(q) || u.referral_code?.includes(q.toUpperCase())) &&
    (planFilter === "all" || (planFilter === "paid" ? u.paid_total > 0 : u.paid_total === 0))), [users.data, q, planFilter]);
  const paidRows = useMemo(() => (ledger.data ?? []).filter((l) => ["purchase", "topup", "subscription"].includes(l.reason) && l.amount > 0), [ledger.data]);
  const liveRows = useMemo(() => paidRows.filter((l) => l.livemode === true), [paidRows]);

  const money = useMemo(() => paidRows.reduce((m, l) => {
    const v = poundsFor(l.reason, l.amount);
    if (l.livemode === true) m.real += v; else m.test += v;
    return m; }, { real: 0, test: 0 }), [paidRows]);

  if (!allowed) return <Navigate to="/" replace />;
  if (role.isLoading) return <div className="min-h-screen bg-background" />;
  if (!ok) return <Navigate to="/" replace />;

  const o = overview.data;
  const maxDay = Math.max(1, ...(o?.signups_by_day ?? []).map((d) => d.n));

  const doAdjust = async (id: string) => {
    const amt = parseInt(adjust[id] ?? "", 10);
    if (!amt) return toast.error("Enter a non-zero number of credits");
    const { error } = await supabase.rpc("admin_adjust_credits", { _user: id, _amount: amt, _note: "admin" });
    if (error) return toast.error(error.message);
    toast.success(`${amt > 0 ? "Added" : "Removed"} ${Math.abs(amt)} credits`);
    setAdjust((a) => ({ ...a, [id]: "" }));
    qc.invalidateQueries({ queryKey: ["admin-users"] }); qc.invalidateQueries({ queryKey: ["admin-ledger"] }); qc.invalidateQueries({ queryKey: ["admin-overview"] });
  };
  const doCoupon = async () => {
    const code = coupon.code.trim();
    if (!code) return toast.error("Enter a code");
    const { error } = await supabase.rpc("admin_create_coupon", {
      _code: code,
      _credits: parseInt(coupon.credits, 10) || 0,
      _max_uses: parseInt(coupon.uses, 10) || 0,
      _expires_at: coupon.expires ? new Date(`${coupon.expires}T23:59:00`).toISOString() : null,
    });
    if (error) return toast.error(error.message.replace(/\s+/g, " ").trim());
    toast.success(`${code} created`);
    setCoupon((c) => ({ ...c, code: "" }));
    qc.invalidateQueries({ queryKey: ["admin-coupons"] });
  };
  const toggleCoupon = async (code: string, active: boolean) => {
    const { error } = await supabase.rpc("admin_set_coupon_active", { _code: code, _active: active });
    if (error) return toast.error(error.message.replace(/\s+/g, " ").trim());
    toast.success(`${code} ${active ? "turned on" : "turned off"}`);
    qc.invalidateQueries({ queryKey: ["admin-coupons"] });
  };
  const download = (name: string, rows: Record<string, unknown>[]) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" })); a.download = name; a.click();
  };
  const refresh = () => qc.invalidateQueries({ predicate: (x) => String(x.queryKey[0]).startsWith("admin-") });

  return (
    <AdminMfaGate><div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="container max-w-7xl py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Admin</p>
            <h1 className="font-display text-3xl font-bold">Vydora control room</h1>
            <p className="text-sm text-muted-foreground">Signed in as {user?.email}. Admin controls remain available while testing a plan.</p>
          </div>
          <div className="flex gap-2"><Button variant="outline" asChild><Link to="/admin/ambient-sounds">Ambient sounds</Link></Button><Button variant="outline" onClick={refresh}>Refresh</Button></div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Users" value={o?.users ?? "…"} sub={`+${o?.users_7d ?? 0} this week · +${o?.users_30d ?? 0} in 30 days`} />
          <Stat label="Active this week" value={o?.active_7d ?? "…"} sub="signed in last 7 days" />
          <Stat label="Paying users" value={o?.paying_users ?? "…"} sub={`${o?.paid_credits ?? 0} paid credits · ${o?.live_subscribers ?? 0} live subscribers`} />
          <Stat label="Referrals" value={o?.referrals ?? "…"} sub="friends joined by invite" />
          <Stat label="Videos" value={o?.videos ?? "…"} sub={`+${o?.videos_7d ?? 0} this week`} />
          <Stat label="Scenes" value={o?.scenes ?? "…"} sub={`${o?.animated ?? 0} AI-animated`} />
          <Stat label="Credits issued" value={o?.credits_issued ?? "…"} />
          <Stat label="Credits spent" value={o?.credits_spent ?? "…"} />
          <Stat label="Real money in" value={ledger.data ? gbp(money.real) : "…"} sub="Live payments" />
        </div>

        <HealthBar />

        <div className="mt-6 rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-semibold">Sign-ups, last 30 days</p>
          <div className="mt-3 flex h-28 items-end gap-1">
            {(o?.signups_by_day ?? []).map((d) => (
              <div key={d.day} title={`${d.day}: ${d.n}`} className="flex-1 rounded-t bg-primary" style={{ height: `${(d.n / maxDay) * 100}%` }} />
            ))}
            {!o?.signups_by_day?.length && <p className="text-sm text-muted-foreground">No sign-ups yet.</p>}
          </div>
        </div>

        <Tabs defaultValue="users" className="mt-6">
          <TabsList className="h-auto flex-wrap">
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="videos">Videos</TabsTrigger>
            <TabsTrigger value="failed-downloads">Failed downloads</TabsTrigger>
            <TabsTrigger value="ledger">Credit activity</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="analytics">Analytics → Conversion Funnel</TabsTrigger>
            <TabsTrigger value="costs">Costs</TabsTrigger>
            <TabsTrigger value="coupons">Coupons</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
            <TabsTrigger value="queue">Autopilot queue</TabsTrigger>
            <TabsTrigger value="hidden">Hidden accounts</TabsTrigger>
            <TabsTrigger value="golive">Go Live</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <div className="mb-3 flex flex-wrap gap-2">
              <Input placeholder="Search email, ID or invite code" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
              <select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="all">All users</option><option value="paid">Paid</option><option value="free">Free</option>
              </select>
              <Button variant="secondary" onClick={() => download("vydora-users.csv", filtered)}>Export CSV</Button>
              <span className="self-center text-sm text-muted-foreground">{filtered.length} shown</span>
            </div>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>{["Email", "Signed up", "Last sign-in", "Login", "Package", "Paid credits", "Balance", "Videos", "Invites", "Invited by", "Adjust credits"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.user_id} className="border-t border-border align-top">
                      <td className="px-3 py-2">
                        <button type="button" className="font-medium text-left hover:text-primary hover:underline" onClick={() => setDetail(u.user_id)}>{u.email}</button>
                        {!u.is_admin && <button type="button" className="ml-2 text-xs text-muted-foreground underline" onClick={async () => { try { await hideUser(u.user_id); toast.success("Hidden from admin stats"); refresh(); } catch (e) { toast.error((e as Error).message); } }}>Hide</button>}
                        <p className="text-xs text-muted-foreground">{u.referral_code} {u.is_admin && <span className="text-accent">· admin</span>} {!u.confirmed && <span className="text-destructive">· unconfirmed</span>}</p>
                        {sources.data?.find((s) => s.user_id === u.user_id)?.review && <p className="text-xs font-semibold text-destructive">Credit review required</p>}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">{fmt(u.created_at)}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{fmt(u.last_sign_in_at)}</td>
                      <td className="px-3 py-2 capitalize">{u.provider}</td>
                      <td className="px-3 py-2 capitalize">{u.plan}</td>
                      <td className="px-3 py-2">{u.paid_total}</td>
                      <td className="px-3 py-2 font-semibold">{u.balance}</td>
                      <td className="px-3 py-2">{u.videos}</td>
                      <td className="px-3 py-2">{u.invites}</td>
                      <td className="px-3 py-2 text-xs">{u.referred_by_email ?? "—"}</td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1">
                          <Input className="h-8 w-20" placeholder="+50" value={adjust[u.user_id] ?? ""} onChange={(e) => setAdjust((a) => ({ ...a, [u.user_id]: e.target.value }))} />
                          <Button size="sm" onClick={() => doAdjust(u.user_id)}>Apply</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.isLoading && <p className="p-4 text-sm text-muted-foreground">Loading…</p>}
            </div>
          </TabsContent>

          <TabsContent value="videos">
            <Button variant="secondary" className="mb-3" onClick={() => download("vydora-videos.csv", videos.data ?? [])}>Export CSV</Button>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>{["Title", "Creator", "Style", "Voice", "Format", "Quality", "Scenes", "Created"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {(videos.data ?? []).map((v) => (
                    <tr key={v.id} className="border-t border-border">
                      <td className="px-3 py-2 font-medium">{v.title}</td><td className="px-3 py-2">{v.email}</td><td className="px-3 py-2">{v.style}</td>
                      <td className="px-3 py-2">{v.voice}</td><td className="px-3 py-2">{v.aspect_ratio}</td><td className="px-3 py-2">{v.quality}</td>
                      <td className="px-3 py-2">{v.scenes}</td><td className="px-3 py-2 whitespace-nowrap">{fmt(v.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="ledger">
            <Button variant="secondary" className="mb-3" onClick={() => download("vydora-credits.csv", ledger.data ?? [])}>Export CSV</Button>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>{["When", "User", "Reason", "Credits"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {(ledger.data ?? []).map((l) => (
                    <tr key={l.id} className="border-t border-border">
                      <td className="px-3 py-2 whitespace-nowrap">{fmt(l.created_at)}</td><td className="px-3 py-2">{l.email}</td>
                      <td className="px-3 py-2">{l.reason.replace(/_/g, " ")}</td>
                      <td className={`px-3 py-2 font-semibold ${l.amount < 0 ? "text-destructive" : "text-accent"}`}>{l.amount > 0 ? "+" : ""}{l.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="payments">
            <p className="mb-3 text-sm text-muted-foreground">Live payments only — real money from subscriptions and top-ups. £1 = 25 credits · Creator £19/mo = 600 credits · Pro £49/mo = 2,000 credits. £ amounts are worked out from credits, so check Stripe for exact totals (e.g. part-month upgrades).</p>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>{["When", "User", "Type", "Credits", "Paid"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {liveRows.map((l) => (
                    <tr key={l.id} className="border-t border-border">
                      <td className="px-3 py-2 whitespace-nowrap">{fmt(l.created_at)}</td><td className="px-3 py-2">{l.email}</td>
                      <td className="px-3 py-2 capitalize">{l.reason.replace(/_/g, " ")}</td>
                      <td className="px-3 py-2 font-semibold text-accent">+{l.amount}</td>
                      <td className="px-3 py-2 font-semibold">{gbp(poundsFor(l.reason, l.amount))}</td>
                    </tr>
                  ))}
                  {!liveRows.length && <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">No live payments yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="golive"><GoLivePanel /></TabsContent>
          <TabsContent value="costs"><AdminCostsPanel /></TabsContent>
          <TabsContent value="analytics"><AdminConversionPanel /></TabsContent>
          <TabsContent value="failed-downloads"><AdminFailedExportsPanel /></TabsContent>
          <TabsContent value="community"><AdminCommunityPanel /></TabsContent>
          <TabsContent value="announcements"><AdminAnnouncementsPanel /></TabsContent>
          <TabsContent value="feedback"><FeedbackPanel /></TabsContent>
          <TabsContent value="queue"><AutopilotQueuePanel /></TabsContent>
          <TabsContent value="hidden"><HiddenAccountsPanel /></TabsContent>

          <TabsContent value="coupons">
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm font-semibold">Create a coupon code</p>
              <div className="mt-3 flex flex-wrap items-end gap-3">
                <div className="grid gap-1"><Label htmlFor="cp-code">Code</Label><Input id="cp-code" className="w-40" placeholder="LAUNCH25" value={coupon.code} onChange={(e) => setCoupon((c) => ({ ...c, code: e.target.value.toUpperCase() }))} /></div>
                <div className="grid gap-1"><Label htmlFor="cp-credits">Credits</Label><Input id="cp-credits" type="number" min={1} className="w-28" value={coupon.credits} onChange={(e) => setCoupon((c) => ({ ...c, credits: e.target.value }))} /></div>
                <div className="grid gap-1"><Label htmlFor="cp-uses">Max uses</Label><Input id="cp-uses" type="number" min={1} className="w-28" value={coupon.uses} onChange={(e) => setCoupon((c) => ({ ...c, uses: e.target.value }))} /></div>
                <div className="grid gap-1"><Label htmlFor="cp-exp">Expires (optional)</Label><Input id="cp-exp" type="date" className="w-44" value={coupon.expires} onChange={(e) => setCoupon((c) => ({ ...c, expires: e.target.value }))} /></div>
                <Button onClick={doCoupon}>Create code</Button>
              </div>
            </div>
            <div className="mt-4 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>{["Code", "Credits", "Used", "Expires", "Status", ""].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {(coupons.data ?? []).map((c) => (
                    <tr key={c.code} className="border-t border-border">
                      <td className="px-3 py-2 font-semibold">{c.code}</td>
                      <td className="px-3 py-2">{c.credits}</td>
                      <td className="px-3 py-2">{c.used_count} / {c.max_uses}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{c.expires_at ? fmt(c.expires_at) : "Never"}</td>
                      <td className="px-3 py-2">{c.active ? <span className="text-accent">Active</span> : <span className="text-muted-foreground">Off</span>}</td>
                      <td className="px-3 py-2 text-right"><Button size="sm" variant="outline" onClick={() => toggleCoupon(c.code, !c.active)}>{c.active ? "Turn off" : "Turn on"}</Button></td>
                    </tr>
                  ))}
                  {!coupons.isLoading && !(coupons.data ?? []).length && <tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">No coupon codes yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <UserDetailSheet userId={detail} onClose={() => setDetail(null)} />
    </div></AdminMfaGate>
  );
}
