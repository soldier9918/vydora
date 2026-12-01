import { SCENE_COUNTS } from "@/lib/sceneCount";
import { AUTOPILOT_MAX_SECONDS } from "@/lib/autopilot";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, Link2, Play, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { TEMPLATES } from "@/lib/templates";
import { VoiceSelect } from "@/components/VoiceSelect";
import { ACCENTS, NARRATION_SPEEDS } from "@/lib/voiceStyle";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import AdsHero from "@/components/ads/AdsHero";
import CreateHero from "@/components/create/CreateHero";
import ArticleHero from "@/components/article/ArticleHero";
import SiteHeader from "@/components/SiteHeader";
import RatioSelect from "@/components/RatioSelect";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STYLES, TONES, CAPTION_STYLES, generateScript, suggestTopic } from "@/lib/videoApi";
import { DEFAULT_RATIO } from "@/lib/aspectRatio";
import { DEFAULT_QUALITY, QUALITIES } from "@/lib/quality";
import { MUSIC_MOODS } from "@/lib/music";
import { estimateCredits, websiteScenes, CREDIT_COSTS } from "@/lib/credits";
import { aiFailureMessage } from "@/lib/aiStatus";
import { useAuth } from "@/hooks/useAuth";
import { clearCreateDraft, readCreateDraft, saveCreateDraft, type CreateDraft } from "@/lib/createDraft";
import { clearAdDraft, readAdDraft, readAdPhotos, saveAdDraft, saveAdPhotos } from "@/lib/adDraft";
import { clearArticleDraft, readArticleDraft, saveArticleDraft } from "@/lib/articleDraft";
import { useAccount } from "@/lib/account";
import CreditsRequired from "@/components/CreditsRequired";
import CreatePaymentModal from "@/components/CreatePaymentModal";
import { canStartCreateGeneration } from "@/lib/createPayment";
import { MAX_SCENES_BY_TIER, MAX_SECONDS_BY_TIER, voiceAllowed, scenesAllowedForPlan, lengthAllowedForPlan, qualityAllowedForPlan, FREE_MAX_SCENES } from "@/lib/tiers";
import { lengthPlanLabel, LENGTH_PLAN_SUMMARY } from "@/lib/tiers";
import { VIDEO_LENGTHS, formatSeconds, isLengthAllowed, secondsPerScene, minScenesForSeconds, maxScenesForSeconds } from "@/lib/durations";

export type PlanSettings = Record<string, string | boolean>;
const initialSettings = (adSettings?: PlanSettings): PlanSettings => {
  const saved = window.location.pathname === "/create" ? readCreateDraft()?.settings ?? {} : adSettings ?? {};
  try { return { ...saved, ...JSON.parse(new URLSearchParams(window.location.search).get("settings") || "{}") }; }
  catch { return saved; }
};

export const AD_FRAMEWORKS = [
  { id: "problem-solution", label: "Problem → Solution" },
  { id: "feature-tour", label: "Feature tour" },
  { id: "launch", label: "Launch or special offer" },
  { id: "before-after", label: "Before & after" },
];
const AD_IMG_TYPES = ["image/png", "image/jpeg", "image/webp"];

export default function Create({ fromUrl = false, adMode = false, onPlan, planExtra, initialDraft, onDraftChange, planCreditExtra = 0 }: {
  fromUrl?: boolean; adMode?: boolean; onPlan?: (topic: string, settings: PlanSettings) => Promise<boolean>; planExtra?: ReactNode;
  initialDraft?: CreateDraft; onDraftChange?: (draft: CreateDraft) => void; planCreditExtra?: number;
}) {
  const navigate = useNavigate();
  const createPage = window.location.pathname === "/create" && !fromUrl && !adMode && !onPlan;
  const adsPage = window.location.pathname === "/ads" && adMode && !fromUrl && !onPlan;
  const articlePage = window.location.pathname === "/from-url" && fromUrl && !adMode && !onPlan;
  const deferredPayment = createPage || adsPage || articlePage;
  const paymentReturnPath = adsPage ? "/ads" : articlePage ? "/from-url" : "/create";
  const { user, loading: authLoading } = useAuth();
  const [adDraft] = useState(() => adsPage ? readAdDraft(user?.id) : null);
  const [articleDraft] = useState(() => articlePage ? readArticleDraft(user?.id) : null);
  const [init] = useState(() => initialSettings(initialDraft?.settings ?? adDraft?.settings ?? articleDraft?.settings));
  const g = (k: string, d: string) => (typeof init[k] === "string" ? (init[k] as string) : d);
  const [topic, setTopic] = useState(() => new URLSearchParams(window.location.search).get("idea") ?? initialDraft?.topic ?? (window.location.pathname === "/create" ? readCreateDraft()?.topic ?? "" : adDraft?.topic ?? articleDraft?.topic ?? ""));
  const [style, setStyle] = useState<string>(g("style", "Cinematic"));
  const [voice, setVoice] = useState<string>(g("voice", "Kore"));
  const [tone, setTone] = useState<string>(g("tone", "engaging"));
  const [scenes, setScenes] = useState(adMode ? String(Math.min(20, Number(g("scenes", "16")) || 16)) : g("scenes", "5"));
  const [caption, setCaption] = useState<string>(g("caption", "typewriter"));
  const [ratio, setRatio] = useState<string>(g("ratio", DEFAULT_RATIO));
  const [quality, setQuality] = useState<string>(g("quality", DEFAULT_QUALITY));
  const [mood, setMood] = useState<string>(g("mood", "none"));
  const [length, setLength] = useState(g("length", adMode ? "300" : "60"));
  const { data: account, refetch: refreshAccount } = useAccount();
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentBalance, setPaymentBalance] = useState(0);
  const [checking, setChecking] = useState(false);
  const pro = account?.pro ?? false;
  const tier = account?.tier ?? "free";
  const generationAllowed = account?.canGenerate === true;
  const lengthAllowedForTier = (sec: number, _p: boolean) => lengthAllowedForPlan(sec, tier);
  const qualityAllowedForTier = (q: string, _p: boolean) => qualityAllowedForPlan(q, tier);
  const tierOk = voiceAllowed(voice, pro) && lengthAllowedForTier(Number(length), pro) && scenesAllowedForPlan(Number(scenes), tier) && qualityAllowedForTier(quality, pro);
  // Product ads default to the 16-scene, 5-minute flow; trim it to what the plan allows.
  useEffect(() => {
    if (!adMode || !account) return;
    if (Number(scenes) > MAX_SCENES_BY_TIER[tier]) setScenes(String(MAX_SCENES_BY_TIER[tier]));
    if (Number(length) > MAX_SECONDS_BY_TIER[tier]) setLength(String(MAX_SECONDS_BY_TIER[tier]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adMode, account, tier]);
  const lengthOk = isLengthAllowed(Number(length), Number(scenes));
  const [useFacts, setUseFacts] = useState(init.useFacts === true);
  const [url, setUrl] = useState(adsPage || articlePage ? g("url", "") : "");
  const [template, setTemplate] = useState<string | null>(g("template", "") || null);
  const [accent, setAccent] = useState(g("accent", "none"));
  const [speed, setSpeed] = useState(g("speed", "1"));
  const [busy, setBusy] = useState(false);
  const [framework, setFramework] = useState(adsPage ? g("framework", "problem-solution") : "problem-solution");
  const [cta, setCta] = useState(adsPage ? g("cta", "") : "");
  const [adImages, setAdImages] = useState<File[]>([]);
  const [photosReady, setPhotosReady] = useState(!adsPage);
  const [photoError, setPhotoError] = useState(false);
  const [webVisuals, setWebVisuals] = useState<"auto" | "manual">(adsPage && g("webVisuals", "manual") === "auto" ? "auto" : "manual");
  const adImageUrls = useMemo(() => adImages.map((file) => URL.createObjectURL(file)), [adImages]);
  useEffect(() => () => adImageUrls.forEach((url) => URL.revokeObjectURL(url)), [adImageUrls]);
  const autoWeb = adMode && !!url.trim() && webVisuals === "auto";
  const addAdImages = (files: FileList | null) => {
    const ok = Array.from(files ?? []).filter((f) => {
      if (!AD_IMG_TYPES.includes(f.type)) { toast.error(`${f.name}: use PNG, JPEG or WebP.`); return false; }
      if (f.size > 10 * 1024 * 1024) { toast.error(`${f.name} is over 10 MB.`); return false; }
      return true;
    });
    setAdImages((cur) => [...cur, ...ok].slice(0, Number(scenes)));
    if (ok.length) setPhotoError(false);
  };
  const [suggesting, setSuggesting] = useState(false);

  const preparedDraft = () => ({ topic, settings: { style, voice, tone, scenes, caption, ratio, quality, mood, length, accent, speed, useFacts, template: template ?? "", ...(articlePage ? { url } : {}), ...(adsPage ? { url, framework, cta, webVisuals } : {}) } });
  const savePreparedDraft = async () => {
    const saved = adsPage
      ? photosReady && !photoError && saveAdDraft(user?.id, preparedDraft(), adImages.length) && await saveAdPhotos(user?.id, adImages)
      : articlePage ? saveArticleDraft(user?.id, preparedDraft()) : saveCreateDraft(preparedDraft());
    if (!saved) toast.error(adsPage ? "Your product ad couldn't be saved. Please keep this page open and try again." : "Your video couldn't be saved. Please keep this page open and try again.");
    return saved;
  };

  useEffect(() => {
    if (createPage) saveCreateDraft(preparedDraft());
    if (articlePage) saveArticleDraft(user?.id, preparedDraft());
    if (adsPage && photosReady && !photoError) saveAdDraft(user?.id, preparedDraft(), adImages.length);
    if (onDraftChange) onDraftChange(preparedDraft());
  }, [createPage, adsPage, articlePage, onDraftChange, user?.id, photosReady, photoError, adImages.length, topic, style, voice, tone, scenes, caption, ratio, quality, mood, length, accent, speed, useFacts, template, url, framework, cta, webVisuals]);

  useEffect(() => {
    if (!adsPage) return;
    let active = true;
    readAdPhotos(user?.id).then((files) => { if (active) setAdImages(files); })
      .catch(() => { if (active) { setPhotoError(true); toast.error("Couldn't restore your product photos. Please add them again before generating."); } })
      .finally(() => { if (active) setPhotosReady(true); });
    return () => { active = false; };
  }, [adsPage, user?.id]);
  useEffect(() => {
    if (adsPage && photosReady && !photoError) void saveAdPhotos(user?.id, adImages);
  }, [adsPage, user?.id, photosReady, photoError, adImages]);

  useEffect(() => {
    if (!deferredPayment) return;
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    if (!checkout) return;
    if (checkout === "success") {
      if (adsPage) toast.info("Your product ad is saved. Click Generate video when you're ready.", { position: "top-center" });
      else toast.info("Your video settings are saved. Credits appear after payment is confirmed. Click Generate video when you're ready.");
    }
    if (checkout === "cancelled") {
      if (adsPage) toast.info("Checkout cancelled. Your prepared product ad is still here.", { position: "top-center" });
      else toast.info("Checkout cancelled. Your prepared video is still here.");
    }
    params.delete("checkout");
    navigate({ pathname: paymentReturnPath, search: params.toString() }, { replace: true });
    if (user) void refreshAccount();
  }, [deferredPayment, adsPage, paymentReturnPath, navigate, refreshAccount, user]);

  const signUpWithDraft = () => {
    const saved = saveCreateDraft({ topic, settings: { style, voice, tone, scenes, caption, ratio, quality, mood, length, accent, speed, useFacts } });
    if (!saved) { toast.error("Your idea couldn't be saved. Please copy it before signing up."); return; }
    navigate("/auth?mode=signup&next=%2Fcreate");
  };

  const suggest = async () => {
    if (!generationAllowed) { toast.error("Top up £5 or subscribe before using AI."); return; }
    setSuggesting(true);
    try {
      const { idea } = await suggestTopic(topic);
      setTopic(idea);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSuggesting(false);
    }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || checking || !photosReady || photoError) return;
    if (!user && !onPlan) { signUpWithDraft(); return; }
    if (onPlan) {
      setBusy(true);
      try {
        const ok = await onPlan(topic, { style, voice, tone, scenes, caption, ratio, quality, mood, length, accent, speed, useFacts });
        if (ok) setTopic("");
      } finally { setBusy(false); }
      return;
    }
    if (deferredPayment) {
      setChecking(true);
      try {
        const fresh = await refreshAccount();
        if (fresh.isError || !fresh.data) { toast.error("Couldn't check your credits. Please try again."); return; }
        if (!canStartCreateGeneration(fresh.data, estCost)) { setPaymentBalance(fresh.data.balance); setPaymentOpen(true); return; }
      } catch { toast.error("Couldn't check your credits. Please try again."); return; }
      finally { setChecking(false); }
    } else {
      if (!generationAllowed) { toast.error("Top up £5 or subscribe before generating a video."); return; }
      if (!creditsOk) { toast.error(`This video needs ${estCost} credits and you have ${account?.balance ?? 0}.`); return; }
    }
    setBusy(true);
    const started = new Date(Date.now() - 5000).toISOString();
    let moved = false;
    const go = (videoId: string) => { if (moved) return; moved = true; clearInterval(poll); if (!adMode && !fromUrl) clearCreateDraft(); if (adsPage) void clearAdDraft(user?.id); if (articlePage) clearArticleDraft(user?.id); navigate(`/video/${videoId}?autogen=1`); };
    // Fallback: if the reply is slow or lost, open the new video as soon as it has its scenes.
    const findNew = async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data: v } = await supabase.from("videos").select("id, video_scenes(count)").eq("user_id", u.user.id).gte("created_at", started).order("created_at", { ascending: false }).limit(1).maybeSingle();
      const n = (v as { video_scenes?: { count: number }[] } | null)?.video_scenes?.[0]?.count ?? 0;
      return v && n > 0 ? v.id : null;
    };
    const poll = setInterval(async () => { if (adMode) return; const vid = await findNew().catch(() => null); if (vid) go(vid); }, 4000);
    try {
      const { videoId } = await generateScript({ topic, sourceUrl: (fromUrl || adMode) && url.trim() ? url.trim() : undefined, ad: adMode ? { framework, cta } : undefined, webVisuals: autoWeb ? "auto" : undefined, narrationSpeed: Number(speed), accent, style, voice, tone, sceneCount: Number(scenes), captionStyle: caption, aspectRatio: ratio, quality, targetSeconds: Number(length), useFacts });
      await supabase.from("videos").update({ music_mood: mood, music_enabled: mood !== "none" }).eq("id", videoId);
      if (adMode && adImages.length) {
        // Put the user's product photos/screenshots on the scenes in order; the rest get AI images.
        const { data: u } = await supabase.auth.getUser();
        if (!u.user) throw new Error("Please sign in again before uploading your product photos.");
        const uploadUserId = u.user.id;
        const { data: sc } = await supabase.from("video_scenes").select("id, position, image_path").eq("video_id", videoId).order("position");
        await Promise.all((sc ?? []).filter((r) => !r.image_path).slice(0, adImages.length).map(async (row, i) => {
          const f = adImages[i];
          const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
          const path = `${uploadUserId}/${videoId}/${row.id}-upload-${Date.now()}.${ext}`;
          const { error } = await supabase.storage.from("video-assets").upload(path, f, { contentType: f.type });
          if (!error) await supabase.from("video_scenes").update({ image_path: path }).eq("id", row.id);
        }));
      }
      go(videoId);
    } catch (err) {
      const vid = await findNew().catch(() => null);
      if (vid) return go(vid);
      clearInterval(poll);
      if (moved) return;
      toast.error(aiFailureMessage(err));
      setBusy(false);
    }
  };

  const estCost = estimateCredits({ websiteScenes: autoWeb ? websiteScenes(Number(scenes)).length : 0, scenes: Number(scenes), useFacts: useFacts || fromUrl || (adMode && !!url.trim()), quality }) + (onPlan ? planCreditExtra : 0);
  // The whole video (script + every scene's image and voiceover) must be affordable before we start.
  const creditsOk = !!onPlan || !account || account.isAdmin || account.balance >= estCost;

  const formEl = (
        <>
        {!deferredPayment && !onPlan && !user && !authLoading && <p className="mt-6 text-sm text-muted-foreground">Create a free account to continue — you get 20 credits, just short of the smallest video. AI generation requires a £5 top-up (125 credits) or a paid subscription.</p>}
        {!deferredPayment && !onPlan && account && !account.isAdmin && (!generationAllowed || account.balance === 0) && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/50 bg-primary/10 p-4 text-sm">
            <p><span className="font-semibold">Credits needed to generate.</span> You have {account.balance} credits. Top up from £5 (125 credits) or choose a plan before you set up your video.</p>
            <div className="flex gap-2"><Button size="sm" asChild><Link to="/billing?topup=5#top-ups">Top up £5</Link></Button><Button size="sm" variant="outline" asChild><Link to="/pricing">View plans</Link></Button></div>
          </div>
        )}
        <form onSubmit={create} className={`${onPlan ? "" : "mt-6 "}grid gap-5 ${articlePage ? "border-t-2 border-tools-sky bg-background py-7" : createPage ? "border-t-2 border-accent bg-background py-7" : "rounded-xl border border-border bg-card p-6"}`}>
          {articlePage && <h2 className="flex items-center gap-3 text-2xl font-extrabold tracking-normal"><span className="grid h-9 w-9 place-items-center rounded-md bg-tools-sky text-sm text-accent-foreground">01</span>Bring your article.</h2>}
          {createPage && <h2 className="flex items-center gap-3 text-2xl font-extrabold tracking-normal"><span className="grid h-9 w-9 place-items-center rounded-md bg-accent text-sm text-accent-foreground">01</span>Your story starts here.</h2>}
          {adMode ? (
            <div className="grid gap-2">
              <Label htmlFor="url">Website or product page link (optional)</Label>
              <Input id="url" type="url" placeholder="https://yourshop.com/product" value={url} onChange={(e) => setUrl(e.target.value)} />
              {url.trim() && (
                <div role="radiogroup" aria-label="Website visuals" className="mt-1 grid gap-2">
                  <Label>Website visuals</Label>
                  {([
                    ["auto", "Automatic website capture", `Takes real screenshots of your website and puts them on ${websiteScenes(Number(scenes)).length} key scenes (product reveal, features and call to action). The rest stay AI scenes. +${CREDIT_COSTS.webCapture} credits per website scene.`],
                    ["manual", "Manual", "Upload your own screenshots or photos below. Every other scene gets an AI image. No extra credits."],
                  ] as const).map(([id, label, hint]) => (
                    <label key={id} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${webVisuals === id ? "border-primary bg-primary/5" : "border-border"}`}>
                      <input type="radio" name="webVisuals" value={id} checked={webVisuals === id} onChange={() => setWebVisuals(id)} className="mt-1 accent-[hsl(var(--primary))]" />
                      <span><span className="font-semibold">{label}</span><span className="block text-xs text-muted-foreground">{hint}</span></span>
                    </label>
                  ))}
                </div>
              )}
              <Label htmlFor="product" className="mt-2">About your product</Label>
              <Textarea id="product" rows={4} required={!url.trim()} placeholder="e.g. GlowBrew — a smart coffee mug that keeps drinks at your perfect temperature for 3 hours. For busy remote workers." value={topic} onChange={(e) => setTopic(e.target.value)} />
              <div className="mt-2 grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Advert style</Label>
                  <Select value={framework} onValueChange={setFramework}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{AD_FRAMEWORKS.map((f) => <SelectItem key={f.id} value={f.id}>{f.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cta">Call to action</Label>
                  <Input id="cta" maxLength={120} placeholder="e.g. Visit glowbrew.com today" value={cta} onChange={(e) => setCta(e.target.value)} />
                </div>
              </div>
              <Label className="mt-2">Product photos or website screenshots (optional)</Label>
              <div className="flex flex-wrap gap-2">
                {adImages.map((f, i) => (
                  <div key={i} className="relative h-20 w-20 overflow-hidden rounded-md border border-border">
                    <img src={adImageUrls[i]} alt={`Upload ${i + 1}`} className="h-full w-full object-cover" />
                    <span className="absolute left-1 top-1 rounded bg-background/80 px-1 text-[10px]">Scene {i + 1}</span>
                    <button type="button" aria-label="Remove image" onClick={() => setAdImages((cur) => cur.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded bg-background/80 p-0.5"><X className="h-3 w-3" /></button>
                  </div>
                ))}
                {adImages.length < Number(scenes) && (
                  <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-md border border-dashed border-border text-xs text-muted-foreground hover:border-primary">
                    + Add
                    <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="hidden" disabled={!photosReady} onChange={(e) => { addAdImages(e.target.files); e.target.value = ""; }} />
                  </label>
                )}
              </div>
              <p className="text-xs text-muted-foreground">PNG, JPEG or WebP, up to 10 MB each. Your images are used on the first scenes in order; the rest get AI images. Only describe real features — the AI won't invent prices or reviews.</p>
              {photoError && <p role="alert" className="text-sm text-destructive">Couldn't restore your product photos. Please add them again before generating.</p>}
            </div>
          ) : fromUrl ? (
            <div className="grid gap-2">
              <Label htmlFor="url">Article link</Label>
              <Input id="url" type="url" required placeholder="https://example.com/your-article" value={url} onChange={(e) => setUrl(e.target.value)} />
              <Label htmlFor="angle" className="mt-2">Angle or focus (optional)</Label>
              <Textarea id="angle" rows={2} placeholder="e.g. Focus on the most surprising facts, for a curious teenage audience" value={topic} onChange={(e) => setTopic(e.target.value)} />
              <p className="text-xs text-muted-foreground">The article is listed as the source on your video. Reading it costs the same as "Use real facts".</p>
            </div>
          ) : (
            <div className="grid gap-2">
              <div>
                <Label>Start from a template</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {TEMPLATES.map((t) => (
                    <Button key={t.id} type="button" variant="outline" size="sm"
                      disabled={busy || suggesting}
                      aria-pressed={template === t.id && topic === t.idea}
                      onClick={() => {
                        setTemplate(t.id);
                        setTopic(t.idea);
                        setTone(t.tone);
                        setStyle(t.style);
                        if (!user && window.location.pathname === "/create") {
                          saveCreateDraft({ topic: t.idea, settings: { style: t.style, voice, tone: t.tone, scenes, caption, ratio, quality, mood, length, accent, speed, useFacts } });
                        }
                      }}
                      className={`h-auto min-h-9 max-w-full rounded-full whitespace-normal text-left ${template === t.id && topic === t.idea ? "border-primary bg-primary/10 text-primary" : "hover:border-primary"}`}>
                      <span aria-hidden="true">{t.emoji}</span> {t.label}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="topic">Video idea</Label>
                <Button type="button" variant="outline" size="sm" onClick={suggest} disabled={suggesting || busy || !generationAllowed}>
                  <Sparkles className="h-4 w-4" />
                  {suggesting ? "Thinking…" : "Suggest an idea"}
                </Button>
              </div>
              <Textarea id="topic" rows={4} required minLength={3} placeholder="e.g. The real reason the Titanic sank in under three hours"
                value={topic} onChange={(e) => setTopic(e.target.value)} />
              <label className="flex items-start gap-3 rounded-lg border border-border p-3">
                <Switch checked={useFacts} onCheckedChange={setUseFacts} className="mt-0.5" />
                <span className="text-sm">
                  <span className="font-semibold">Use real facts</span>
                  <span className="block text-muted-foreground">For real events: searches the web first and writes only from what it finds. Takes a little longer.</span>
                </span>
              </label>
            </div>
          )}
          {articlePage && <h2 className="mt-4 flex items-center gap-3 border-t border-border pt-6 text-2xl font-extrabold tracking-normal"><span className="grid h-9 w-9 place-items-center rounded-md bg-tools-pink text-sm text-accent-foreground">02</span>Set the direction.</h2>}
          {createPage && <h2 className="mt-4 flex items-center gap-3 border-t border-border pt-6 text-2xl font-extrabold tracking-normal"><span className="grid h-9 w-9 place-items-center rounded-md bg-tools-sky text-sm text-accent-foreground">02</span>Make it yours.</h2>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="grid gap-2">
              <Label>Format</Label>
              <RatioSelect value={ratio} onChange={setRatio} />
            </div>
            <div className="grid gap-2">
              <Label>Visual style</Label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STYLES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Voice</Label>
              <VoiceSelect value={voice} onChange={setVoice} pro={pro} accent={accent} />
              <span className="text-xs text-muted-foreground">Press play next to any narrator to hear them — listening is free and never uses credits.</span>
            </div>
            <div className="grid gap-2">
              <Label>Accent</Label>
              <Select value={accent} onValueChange={setAccent}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{ACCENTS.map((a) => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Narration speed</Label>
              <Select value={speed} onValueChange={setSpeed}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{NARRATION_SPEEDS.map((n) => <SelectItem key={n} value={String(n)}>{n === 1 ? "1.0× — normal" : `${n}×`}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Tone & emotion</Label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{TONES.map((v) => <SelectItem key={v.id} value={v.id}>{v.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Scenes</Label>
              <Select value={scenes} onValueChange={setScenes}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{SCENE_COUNTS.filter((n) => !adMode || n <= 20).map(String).map((n) => <SelectItem key={n} value={n} disabled={!scenesAllowedForPlan(Number(n), tier) || !isLengthAllowed(Number(length), Number(n))}>{!scenesAllowedForPlan(Number(n), tier) ? `🔒 ${n} scenes · ${tier === "free" ? "upgrade" : "PRO"}` : !isLengthAllowed(Number(length), Number(n)) ? `${n} scenes · ${Number(n) > maxScenesForSeconds(Number(length)) ? "too many" : "too few"} for ${formatSeconds(Number(length))}` : `${n} scenes`}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Video length</Label>
              <Select value={length} onValueChange={setLength}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{VIDEO_LENGTHS.filter((s) => (!onPlan || s <= AUTOPILOT_MAX_SECONDS) && (!adMode || s <= 300)).map((s) => (
                  <SelectItem key={s} value={String(s)} disabled={!isLengthAllowed(s, Number(scenes)) || !lengthAllowedForTier(s, pro)}>{!lengthAllowedForTier(s, pro) ? "🔒 " : ""}{formatSeconds(s)} · {lengthPlanLabel(s)}{lengthAllowedForTier(s, pro) && !isLengthAllowed(s, Number(scenes)) ? (Number(scenes) < minScenesForSeconds(s) ? ` · needs ${minScenesForSeconds(s)}+ scenes` : ` · max ${maxScenesForSeconds(s)} scenes`) : ""}</SelectItem>
                ))}</SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{onPlan ? "Autopilot videos can be up to 20 Minutes long. " : ""}{adMode ? "Product ads: Free up to 2 Minutes and 6 scenes · Creator and Pro up to 5 Minutes and 20 scenes." : `${LENGTH_PLAN_SUMMARY}.`}</p>
            </div>
            <div className="grid gap-2">
              <Label>Quality</Label>
              <Select value={quality} onValueChange={setQuality}>
                <SelectTrigger className="[&>span]:truncate [&>span]:whitespace-nowrap"><SelectValue /></SelectTrigger>
                <SelectContent>{QUALITIES.map((q) => { const ok = qualityAllowedForTier(q.value, pro); return (
                  <SelectItem key={q.value} value={q.value} disabled={!ok}>
                    {ok ? q.label : `🔒 ${q.label} · PRO`}
                  </SelectItem>
                ); })}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Music</Label>
              <Select value={mood} onValueChange={setMood}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{MUSIC_MOODS.filter((m) => m.value !== "custom").map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Captions</Label>
              <Select value={caption} onValueChange={setCaption}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CAPTION_STYLES.map((c) => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <p className="-mt-2 text-sm text-muted-foreground">
            {lengthOk ? `${scenes} scenes × about ${formatSeconds(secondsPerScene(Number(length), Number(scenes)))} each = ${formatSeconds(Number(length))}` : Number(scenes) < minScenesForSeconds(Number(length)) ? `A video ${formatSeconds(Number(length))} long needs at least ${minScenesForSeconds(Number(length))} scenes (each scene can last up to 90 seconds). Pick more scenes or a shorter length.` : `A video ${formatSeconds(Number(length))} long fits at most ${maxScenesForSeconds(Number(length))} scenes (each scene needs at least 7 seconds). Pick fewer scenes or a longer length.`}
          </p>
          <p className="-mt-3 text-xs text-muted-foreground">
            Longer videos need more scenes — greyed-out lengths show how many scenes they need.
          </p>
          {planExtra}
          <p className={`flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-4 text-sm ${createPage ? "border-2 border-accent bg-background" : "border border-border bg-background"}`}>
            <span className="text-muted-foreground">{onPlan && planCreditExtra > 0 ? "Estimated cost (video, title, description, tags and thumbnail image)" : "Estimated cost (script, images, voiceovers, quality)"}</span>
            <Link to="/pricing" className="font-display font-bold text-primary hover:underline">⚡ {estCost} credits</Link>
          </p>
          {!deferredPayment && !onPlan && account && (!generationAllowed || !creditsOk) && <CreditsRequired balance={account.balance} required={estCost} />}
          {!pro && <p className="text-xs text-muted-foreground">Free plan: 4 narrators, up to {FREE_MAX_SCENES} scenes, 2 Minute videos and 720p. <Link to="/billing" className="text-primary underline">Subscribe to a plan</Link> to unlock every narrator and longer videos ({adMode ? "product ads up to 5 Minutes and 20 scenes" : "Creator: 20 Minutes, Pro: 60 Minutes"}, plus 1080p on Pro).</p>}
          {!onPlan && !user ? (
            <Button type="button" size="lg" className="h-auto min-h-12 whitespace-normal" onClick={signUpWithDraft} disabled={authLoading}>Sign up to generate this video</Button>
          ) : (
            <Button type="submit" size="lg" disabled={busy || checking || !photosReady || photoError || !lengthOk || !tierOk || (!deferredPayment && (!creditsOk || (!onPlan && !generationAllowed)))}>{onPlan ? (busy ? "Adding…" : "Add to plan") : busy ? "Writing your script…" : checking ? "Checking credits…" : !photosReady ? "Restoring photos…" : "Generate video"}</Button>
          )}
        </form>
        </>
  );
  if (onPlan) return formEl;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className={`container py-10 ${createPage || articlePage ? "max-w-6xl" : ((fromUrl || adMode) && !onPlan) ? "max-w-5xl" : "max-w-4xl"}`}>
        {adMode && !onPlan ? <AdsHero current={topic} onPick={(t, c) => { setTopic(t); setCta(c); document.getElementById("product")?.focus(); }} /> : createPage ? <CreateHero current={topic} onPick={(t) => { setTopic(t); setTemplate(null); document.getElementById("topic")?.focus(); }} /> : fromUrl && !onPlan ? <ArticleHero current={url} onPick={(u) => { setUrl(u); document.getElementById("url")?.focus(); }} /> : <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-4xl font-extrabold">{adMode ? "Product ads" : fromUrl ? "Article to video" : "Create video"}</h1>
            <p className="mt-2 text-muted-foreground">{adMode ? "Add your website link or product details, plus photos or screenshots. AI writes a persuasive advert script with a narrator and builds the scenes." : fromUrl ? "Paste a link to a blog post, news story or Wikipedia article. AI reads it, summarises it and writes a ready-to-render scene script." : "Describe your idea. AI writes the script, then makes the scenes and voiceover."}</p>
          </div>
          <Button variant="outline" asChild className="shrink-0">
            <Link to="/dashboard" className="inline-flex items-center gap-1.5"><Play className="h-4 w-4" />My videos</Link>
          </Button>
        </div>}

        {!adMode && <div id={fromUrl ? "article-form" : createPage ? "create-form" : undefined} className="mt-6 flex scroll-mt-24 gap-2 text-sm">
          <Link to="/create" className={`rounded-full border px-3 py-1 ${!fromUrl ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>From an idea</Link>
          <Link to="/from-url" className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 ${fromUrl ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}><Link2 className="h-3.5 w-3.5" />From a link</Link>
        </div>}

        {adMode && <div id="ads-form" className="scroll-mt-24" />}
        {formEl}
        {deferredPayment && paymentOpen && <CreatePaymentModal balance={paymentBalance} required={estCost} returnPath={paymentReturnPath} onClose={() => setPaymentOpen(false)} saveDraft={savePreparedDraft} />}
        {fromUrl && (
          <section className="mt-8 border-t-2 border-tools-sky py-7 text-sm">
            <h2 className="font-display text-2xl font-bold tracking-normal">A better source. A better story.</h2>
            <ul className="mt-3 grid list-disc gap-2 pl-5 text-muted-foreground">
              <li>Use the full link to the article itself, starting with https:// — not a home page, search page or social media post.</li>
              <li>Pages behind a login or paywall, or ones that are mostly video, can't be read. Try a free, public version of the story.</li>
              <li>If you see "No scenes were written", the page may have very little text. Try another link or add more detail in "Angle or focus".</li>
              <li>If the video misses parts of the article, open the article in another tab and compare, then use "Angle or focus" to say what to cover.</li>
              <li>Still stuck? Email <a href="mailto:contact@vydora.ai" className="text-primary underline">contact@vydora.ai</a> with the link you used.</li>
            </ul>
          </section>
        )}
        {!fromUrl && !adMode && (
          <section className="mt-6 rounded-xl border border-border bg-card p-6 text-sm">
            <h2 className="font-display text-lg font-bold">Troubleshooting</h2>
            <ul className="mt-3 grid list-disc gap-2 pl-5 text-muted-foreground">
              <li>The <span className="text-foreground">Generate video</span> button stays greyed out if a narrator, scene count, length or quality marked 🔒 PRO is selected. Pick one without the lock, or <Link to="/billing" className="text-primary underline">subscribe to a plan</Link>.</li>
              <li>If it says "That length doesn't fit this many scenes", choose a longer length or fewer scenes so each scene has time to breathe.</li>
              <li>The script is written in a few seconds, then the editor opens and the pictures and voiceovers are made — that can take a few minutes for a longer video. Leave the page open while it works.</li>
              <li>If a scene is missing its picture or voiceover, open the video again from <Link to="/dashboard" className="text-primary underline">My videos</Link> — anything missing is made automatically.</li>
              <li>Check the credit estimate above before you press <span className="text-foreground">Generate video</span>. If your balance is too low, add credits on <Link to="/billing" className="text-primary underline">Plans &amp; Billing</Link>.</li>
              <li>Turn on <span className="text-foreground">Use real facts</span> for real events, people or news — Vydora searches the web first and writes only from what it finds, so it takes a little longer.</li>
              <li>Still stuck? Email <a href="mailto:contact@vydora.ai" className="text-primary underline">contact@vydora.ai</a> with what you typed and what you saw.</li>
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
