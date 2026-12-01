import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Sparkles, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import SeriesHero from "@/components/series/SeriesHero";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { VoiceSelect } from "@/components/VoiceSelect";
import { STYLES, TONES, generateScript, generateSeries, type SeriesPlan } from "@/lib/videoApi";
import { estimateCredits } from "@/lib/credits";
import { useAccount } from "@/lib/account";
import CreatePaymentModal from "@/components/CreatePaymentModal";
import { canStartCreateGeneration } from "@/lib/createPayment";
import { readSeriesDraft, saveSeriesDraft, remainingSeriesCost } from "@/lib/seriesDraft";
import { useAuth } from "@/hooks/useAuth";
import { MAX_SCENES_BY_TIER, lengthAllowedForPlan } from "@/lib/tiers";
import { lengthPlanLabel, LENGTH_PLAN_SUMMARY } from "@/lib/tiers";
import { VIDEO_LENGTHS, formatSeconds, isLengthAllowed, minScenesForSeconds, maxScenesForSeconds } from "@/lib/durations";

export default function Series() {
  const { user } = useAuth();
  return <SeriesEditor key={user?.id ?? "visitor"} userId={user?.id} />;
}

function SeriesEditor({ userId }: { userId: string | undefined }) {
  const navigate = useNavigate();
  const { data: account, refetch: refreshAccount } = useAccount();
  const [draft] = useState(() => readSeriesDraft(userId));
  const pro = account?.pro ?? false;
  const [topic, setTopic] = useState(draft?.topic ?? "");
  const [parts, setParts] = useState<3 | 5>(draft?.parts ?? 3);
  const [style, setStyle] = useState(draft?.style ?? "Documentary");
  const [tone, setTone] = useState(draft?.tone ?? "history");
  const [voice, setVoice] = useState(draft?.voice ?? "Charon");
  const [scenes, setScenes] = useState(draft?.scenes ?? "6");
  const [length, setLength] = useState(draft?.length ?? "60");
  const tier = account?.tier ?? "free";
  const [plan, setPlan] = useState<SeriesPlan | null>(draft?.plan ?? null);
  const [planning, setPlanning] = useState(false);
  const [creating, setCreating] = useState<number | null>(null);
  const [made, setMade] = useState<Record<number, string>>(draft?.made ?? {});
  const [checking, setChecking] = useState(false);
  const [runningAll, setRunningAll] = useState(false);
  const [payment, setPayment] = useState<{ balance: number; required: number } | null>(null);

  const perEpisode = estimateCredits({ scenes: Number(scenes) });
  const remainingCost = remainingSeriesCost(perEpisode, plan?.episodes.length ?? parts, made);
  const busy = planning || checking || creating !== null || runningAll;
  const settingsValid = isLengthAllowed(Number(length), Number(scenes)) && lengthAllowedForPlan(Number(length), tier) && Number(scenes) <= MAX_SCENES_BY_TIER[tier];
  const sceneOptions = (pro ? [4, 6, 8, 10, 12, 14, 16, 18, 20, 22] : [4, 5, 6]).filter((n) => n <= MAX_SCENES_BY_TIER[tier]);

  const savePreparedDraft = () => {
    const saved = saveSeriesDraft(userId, { topic, parts, style, tone, voice, scenes, length, plan, made });
    if (!saved) toast.error("Your series couldn't be saved. Please keep this page open and try again.");
    return saved;
  };
  useEffect(() => {
    saveSeriesDraft(userId, { topic, parts, style, tone, voice, scenes, length, plan, made });
  }, [userId, topic, parts, style, tone, voice, scenes, length, plan, made]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    if (!checkout) return;
    if (checkout === "success") toast.info("Your series is saved. Credits appear after payment is confirmed. Continue when you're ready.");
    if (checkout === "cancelled") toast.info("Checkout cancelled. Your prepared series is still here.");
    params.delete("checkout");
    navigate({ pathname: "/series", search: params.toString() }, { replace: true });
    if (userId) void refreshAccount();
  }, [navigate, refreshAccount, userId]);

  const checkPayment = async (required: number) => {
    setChecking(true);
    try {
      const fresh = await refreshAccount();
      if (fresh.isError || !fresh.data) throw new Error("Couldn't check your credits. Please try again.");
      if (!canStartCreateGeneration(fresh.data, required)) {
        setPayment({ balance: fresh.data.balance, required });
        return false;
      }
      return true;
    } catch { toast.error("Couldn't check your credits. Please try again."); return false; }
    finally { setChecking(false); }
  };

  const outline = async () => {
    if (topic.trim().length < 3) return toast.error("Enter a topic for your series.");
    if (!settingsValid || busy || !await checkPayment(perEpisode * parts)) return;
    setPlanning(true);
    try { setPlan((await generateSeries({ topic: topic.trim(), parts, tone, style })).plan); setMade({}); }
    catch (e) { toast.error((e as Error).message); }
    finally { setPlanning(false); }
  };

  const editEp = (i: number, field: "title" | "synopsis", value: string) =>
    setPlan((p) => p && { ...p, episodes: p.episodes.map((e, j) => (j === i ? { ...e, [field]: value } : e)) });

  const createEpisode = async (i: number) => {
    if (!plan || !settingsValid || made[i]) return false;
    const ep = plan.episodes[i];
    if (!ep || !await checkPayment(perEpisode)) return false;
    const n = plan.episodes.length;
    const prev = plan.episodes[i - 1];
    const brief = [
      `Part ${i + 1} of ${n} in the series "${plan.title}": ${ep.title}.`,
      ep.synopsis,
      `Open with this hook: ${ep.hook}`,
      prev ? `Briefly reference the previous episode ("${prev.title}").` : "",
      i < n - 1 ? `End by teasing the next episode: "${plan.episodes[i + 1].title}".` : "End by wrapping up the whole series.",
      `Keep visuals consistent across the series: ${plan.visualMotif}`,
    ].filter(Boolean).join(" ");
    setCreating(i);
    try {
      const { videoId } = await generateScript({ topic: brief.slice(0, 1500), style, voice, tone, sceneCount: Number(scenes), captionStyle: "typewriter", aspectRatio: "16:9", targetSeconds: Number(length) });
      await supabase.from("videos").update({ title: `${plan.title} [Part ${i + 1}/${n}]: ${ep.title}`.slice(0, 200) }).eq("id", videoId);
      setMade((m) => ({ ...m, [i]: videoId }));
      toast.success(`Part ${i + 1} created`);
      return true;
    } catch (e) { toast.error((e as Error).message); throw e; }
    finally { setCreating(null); }
  };

  const createAll = async () => {
    if (!plan || busy || !settingsValid || !await checkPayment(remainingCost)) return;
    setRunningAll(true);
    try {
      for (let i = 0; i < plan.episodes.length; i++) {
        if (made[i]) continue;
        if (!await createEpisode(i)) return;
      }
    } catch { /* The episode handler displays the error; leave completed episodes intact. */ }
    finally { setRunningAll(false); }
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container max-w-6xl py-10">
        <SeriesHero current={topic} onPick={(t) => { setTopic(t); document.getElementById("series-topic")?.focus(); }} />

        <section id="series-form" className="mt-8 scroll-mt-24 space-y-5 border-l-4 border-tools-pink py-3 pl-5 sm:pl-8">
          <div className="flex flex-wrap items-end justify-between gap-2"><h2 className="text-3xl font-extrabold tracking-normal">Your season starts here.</h2><span className="text-xs font-bold uppercase tracking-widest text-tools-pink">The production desk</span></div>
          <div><Label htmlFor="series-topic">Series topic</Label><Textarea id="series-topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. The Cold War" maxLength={300} className="mt-1" /></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div><Label>Episodes</Label>
              <Select value={String(parts)} onValueChange={(v) => setParts(v === "5" ? 5 : 3)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="3">3-part</SelectItem><SelectItem value="5">5-part</SelectItem></SelectContent></Select></div>
            <div><Label>Visual style</Label>
              <Select value={style} onValueChange={setStyle}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{STYLES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
            <div><Label>Tone</Label>
              <Select value={tone} onValueChange={setTone}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{TONES.map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}</SelectContent></Select></div>
            <div><Label>Narrator</Label>
              <VoiceSelect value={voice} onChange={setVoice} pro={pro} className="mt-1" /></div>
            <div><Label>Scenes / episode</Label>
              <Select value={scenes} onValueChange={setScenes}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{sceneOptions.map((n) => <SelectItem key={n} value={String(n)} disabled={!isLengthAllowed(Number(length), n)}>{n}{!isLengthAllowed(Number(length), n) ? ` · ${n > maxScenesForSeconds(Number(length)) ? "too many" : "too few"}` : ""}</SelectItem>)}</SelectContent></Select></div>
            <div><Label>Episode length</Label>
              <Select value={length} onValueChange={setLength}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{VIDEO_LENGTHS.map((s) => { const plan = lengthAllowedForPlan(s, tier); const fit = isLengthAllowed(s, Number(scenes)); return (
                  <SelectItem key={s} value={String(s)} disabled={!plan || !fit}>{!plan ? "🔒 " : ""}{formatSeconds(s)} · {lengthPlanLabel(s)}{plan && !fit ? (Number(scenes) < minScenesForSeconds(s) ? ` · needs ${minScenesForSeconds(s)}+ scenes` : ` · max ${maxScenesForSeconds(s)} scenes`) : ""}</SelectItem>); })}</SelectContent></Select>
              <p className="mt-1 text-xs text-muted-foreground">{LENGTH_PLAN_SUMMARY}.</p></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Each episode costs about <b className="text-foreground">{perEpisode} credits</b> (≈{perEpisode * parts} for the full series). Outline planning uses no additional credits.</p>
            <Button onClick={outline} disabled={busy || !settingsValid}>{planning || checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}Plan series</Button>
          </div>
        </section>

        {plan && (
          <section className="mt-8">
            <h2 className="text-2xl font-extrabold">{plan.title}</h2>
            <p className="mt-1 text-muted-foreground">{plan.logline}</p>
            <p className="mt-2 text-sm"><span className="font-semibold text-accent">Visual thread:</span> {plan.visualMotif}</p>
            <div className="mt-6 space-y-4">
              {plan.episodes.map((ep, i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">Part {i + 1} of {plan.episodes.length}</p>
                  <Input value={ep.title} onChange={(e) => editEp(i, "title", e.target.value)} className="mt-2 font-semibold" />
                  <p className="mt-2 text-sm italic text-muted-foreground">{ep.hook}</p>
                  <Textarea value={ep.synopsis} onChange={(e) => editEp(i, "synopsis", e.target.value)} className="mt-2" rows={3} />
                  <div className="mt-3 flex justify-end">
                    {made[i] ? (
                      <Button variant="outline" asChild><Link to={`/video/${made[i]}?autogen=1`}><ExternalLink className="h-4 w-4" />Open in editor</Link></Button>
                    ) : (
                      <Button variant="secondary" onClick={() => createEpisode(i).catch(() => {})} disabled={busy || !settingsValid}>
                        {creating === i && <Loader2 className="h-4 w-4 animate-spin" />}Create this episode · {perEpisode} cr
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <Button onClick={createAll} disabled={busy || !settingsValid || remainingCost === 0}>
                {creating !== null && <Loader2 className="h-4 w-4 animate-spin" />}Create all episodes · {remainingCost} cr
              </Button>
            </div>
          </section>
        )}

        <section className="mt-10 border-t-2 border-tools-pink py-6 text-sm">
          <h2 className="font-display text-2xl font-bold tracking-normal">Keep the next chapter moving.</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-5 text-muted-foreground">
            <li>Planning the outline costs nothing. Credits are only used when you press "Create this episode" or "Create all episodes".</li>
            <li>If "Plan series" doesn't return an outline, try a shorter or broader topic — "The Cold War" works better than a single narrow event.</li>
            <li>Check the estimate above the button first. "Create all episodes" spends credits for every episode, so create one episode at a time if you're running low.</li>
            <li>Fix episode titles and summaries before creating them. Once created, each episode is a normal video you edit in its own editor.</li>
            <li>If creating stops halfway, the episodes already made are saved in My videos — press "Create this episode" on the rest.</li>
            <li>Narrators marked (Pro) and longer series need a plan. <Link to="/billing" className="text-primary underline">Subscribe to a plan</Link> to unlock them.</li>
            <li>Still stuck? Email <a href="mailto:contact@vydora.ai" className="text-primary underline">contact@vydora.ai</a> with the topic you used.</li>
          </ul>
        </section>
      </main>
      {payment && <CreatePaymentModal balance={payment.balance} required={payment.required} returnPath="/series" onClose={() => setPayment(null)} saveDraft={savePreparedDraft} />}
      <SiteFooter />
    </div>
  );
}
