import { useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { CREDIT_COSTS, costBreakdown, estimateCredits } from "@/lib/credits";
import { MIN_SCENES, MAX_SCENES } from "@/lib/sceneCount";
import { CurrencySelector, ConvertedPrice } from "@/components/CurrencyPreview";
import { STARTER_TOPUP_GBP, STARTER_TOPUP_CREDITS, STARTER_VIDEO_RANGE } from "@/lib/topUpPreview";
import { Check, ArrowRight, ArrowDown, Coins, Crown, Calculator, ListChecks, Sparkles, Infinity as InfinityIcon } from "lucide-react";
import { recordJourney } from "@/lib/conversionTracking";

const MENU = [
  { label: "Write the script", credits: CREDIT_COSTS.script, note: "Once per video" },
  { label: "Use real facts (web search)", credits: CREDIT_COSTS.facts, note: "Optional, once per video" },
  { label: "Scene image", credits: CREDIT_COSTS.image, note: "Per scene, and per redo" },
  { label: "Scene voiceover", credits: CREDIT_COSTS.voice, note: "Per scene, and per redo" },
  { label: "✨ Animate scene", credits: CREDIT_COSTS.animate, note: "Per scene — AI video is costly to make" },
  { label: "Thumbnail", credits: CREDIT_COSTS.thumbnail, note: "Per thumbnail or text redo" },
  { label: "Title, description & tags", credits: CREDIT_COSTS.seo, note: "Per generation" },
  { label: "Music, sound effects, camera motion, transitions, captions, video exports & downloads (720p and 1080p)", credits: 0, note: "Always free — no watermark on any plan" },
];

const PLANS = [
  { name: "Free", price: "£0/month", credits: "20 credits on sign-up", desc: "Free account registration with 20 starting credits, just short of the smallest video. Explore the platform and purchase credits whenever needed. Top-ups from £5; no monthly subscription required." },
  { name: "Creator", price: "£19/mo", credits: "600 credits / month", desc: "About 15–18 standard videos, or 3 fully animated.", to: "/billing#subscriptions" },
  { name: "Pro", price: "£49/mo", credits: "2,000 credits / month", desc: "About 60 standard videos, or 10–12 fully animated.", to: "/billing#subscriptions" },
];

export default function Pricing() {
  const [scenes, setScenes] = useState(6);
  const [animated, setAnimated] = useState(0);
  const [facts, setFacts] = useState(false);
  const [thumb, setThumb] = useState(true);
  const [seo, setSeo] = useState(true);
  const [hd, setHd] = useState(false);
  const input = { scenes, animated, useFacts: facts, thumbnail: thumb, seo, quality: hd ? "1080p" : "720p" };
  const total = estimateCredits(input);

  return (
    <><div className="min-h-screen">
      <SiteHeader />
      <main className="container max-w-6xl py-10 sm:py-14">
        <header className="border-b-2 border-foreground pb-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-sm font-bold text-accent"><Coins className="h-5 w-5" /> YOUR IDEAS. YOUR BUDGET.</span>
            <span className="flex items-center gap-2 text-sm font-semibold text-tools-sky"><InfinityIcon className="h-5 w-5" /> Credits never expire</span>
          </div>
          <h1 className="mt-7 font-display text-5xl font-extrabold leading-[1.08] tracking-normal sm:text-6xl">Pricing.<br /><span className="text-primary">Big ideas.</span> <span className="text-accent">Small starts.</span></h1>
          <div className="mt-7 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">Vydora uses credits. Each AI step uses a few; everything that runs in your browser is free. You only pay for what you make.</p>
            <Button asChild variant="outline" className="shrink-0 border-foreground"><a href="#plans">Find your plan <ArrowDown className="h-4 w-4" /></a></Button>
          </div>
          <div className="mt-6"><CurrencySelector /></div>
        </header>

        <section aria-labelledby="starter-topup-title" className="mt-8 grid gap-6 bg-accent px-6 py-8 text-accent-foreground sm:grid-cols-[1fr_auto] sm:items-center sm:px-8">
          <div>
            <p className="text-sm font-extrabold uppercase text-accent-foreground">One-off top-up · No subscription</p>
            <h2 id="starter-topup-title" className="mt-2 text-2xl font-bold">What does £{STARTER_TOPUP_GBP} get you?</h2>
            <p className="mt-3 text-lg font-semibold">{STARTER_TOPUP_CREDITS} credits — about {STARTER_VIDEO_RANGE.min}–{STARTER_VIDEO_RANGE.max} standard videos</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {["AI script, scene images and voiceover", "Captions, music and watermark-free downloads", "Free account: up to 2 Minutes, 6 scenes and 720p"].map((line) => <li key={line} className="flex gap-2"><Check aria-hidden="true" className="h-4 w-4 shrink-0 text-accent-foreground" /><span>{line}</span></li>)}
            </ul>
            <p className="mt-4 max-w-xl text-xs leading-relaxed text-accent-foreground">Estimate based on five to six scenes per video (27–32 credits). Research, AI animation, thumbnails and redos cost extra. Top-ups add credits, not subscription features; 1080p requires Pro.</p>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <p className="font-display text-4xl font-extrabold">£{STARTER_TOPUP_GBP}</p>
            <ConvertedPrice gbp={STARTER_TOPUP_GBP} />
            <Button asChild className="bg-accent-foreground text-accent hover:bg-accent-foreground hover:text-accent"><Link to="/billing?topup=5#top-ups" onClick={() => { void recordJourney("topup_button_clicked", "topup", 500); window.__lovableEvents?.track?.("project.topup_button_clicked", { product: "topup", amount_pence: 500 }); }}>Top up £5<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button>
          </div>
        </section>

        <section id="plans" className="mt-12 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="text-3xl font-extrabold tracking-normal">A plan for your next chapter.</h2><span className="text-sm text-muted-foreground">Start small. Make it yours.</span></div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => {
              const tone = p.name === "Pro" ? "bg-primary text-primary-foreground" : p.name === "Creator" ? "bg-tools-sky text-accent-foreground" : "bg-accent text-accent-foreground";
              const card = "flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card";
              const body = (
                <>
                  <div className={`p-6 ${tone}`}>
                    <div className="flex items-center justify-between"><p className="text-lg font-extrabold">{p.name}</p>{p.name === "Pro" ? <Crown className="h-6 w-6" /> : p.name === "Creator" ? <Sparkles className="h-6 w-6" /> : <Coins className="h-6 w-6" />}</div>
                    <p className="mt-6 font-display text-4xl font-extrabold tracking-normal">{p.price}</p>
                    <p className="mt-3 text-sm font-bold">{p.credits}</p>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <ConvertedPrice gbp={p.name === "Creator" ? 19 : p.name === "Pro" ? 49 : 0} monthly={p.name !== "Free"} />
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                    {p.name === "Free" && <Button asChild variant="outline" className="mt-6 w-full"><Link to="/auth?mode=signup">Create Free Account<ArrowRight /></Link></Button>}
                    {p.to && <div className="mt-auto pt-6"><span className="flex items-center justify-between border-t border-border pt-4 font-bold">Choose {p.name}<ArrowRight className="h-5 w-5" /></span></div>}
                  </div>
                </>
              );
              return p.to ? (
                <Link
                  key={p.name}
                  to={p.to}
                  onClick={() => { const tier = p.name === "Pro" ? "pro" : "creator"; void recordJourney("subscription_plan_selected", tier); window.__lovableEvents?.track?.("project.subscription_plan_selected", { product: tier }); }}
                  className={`group ${card} transition-transform duration-200 motion-safe:hover:-translate-y-1 hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                >
                  {body}
                </Link>
              ) : (
                <div key={p.name} className={card}>{body}</div>
              );
            })}
          </div>
          <p className="mt-6 border-l-4 border-accent pl-5 text-sm leading-relaxed text-muted-foreground">Creating an account is free and comes with 20 credits, just short of the smallest video. Purchase 125 credits for £5 or choose a monthly Creator or Pro subscription. Unused credits roll over every month and never expire.</p>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="border-t-4 border-tools-sky pt-6">
            <h2 className="flex items-center gap-3 text-2xl font-bold tracking-normal"><ListChecks className="h-6 w-6 text-tools-sky" />Credit menu</h2>
            <ul className="mt-4 divide-y divide-border">
              {MENU.map((m) => (
                <li key={m.label} className="flex items-start justify-between gap-4 py-3">
                  <span><span className="font-semibold">{m.label}</span><span className="block text-xs text-muted-foreground">{m.note}</span></span>
                  <span className={`shrink-0 font-display font-bold ${m.credits ? "text-primary" : "text-accent"}`}>{m.credits ? `${m.credits} cr` : "Free"}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border-2 border-tools-lilac bg-card p-6 sm:p-8">
            <h2 className="flex items-center gap-3 text-2xl font-bold tracking-normal"><Calculator className="h-6 w-6 text-tools-lilac" />Cost calculator</h2>
            <div className="mt-5 grid gap-5">
              <label className="grid gap-2 text-sm font-semibold">Scenes: {scenes}
                <Slider min={0} max={MAX_SCENES} step={1} value={[scenes]} onValueChange={([v]) => { const n = Math.max(MIN_SCENES, v); setScenes(n); setAnimated((a) => Math.min(a, n)); }} />
              </label>
              <label className="grid gap-2 text-sm font-semibold">Animated scenes: {animated} of {scenes}
                <Slider min={0} max={MAX_SCENES} step={1} value={[animated]} onValueChange={([v]) => setAnimated(Math.min(v, scenes))} />
              </label>
              {([["Use real facts", facts, setFacts], ["Thumbnail", thumb, setThumb], ["Title, description & tags", seo, setSeo], ["1080p Full HD", hd, setHd]] as const).map(([l, v, set]) => (
                <label key={l} className="flex items-center justify-between text-sm font-semibold">{l}<Switch checked={v} onCheckedChange={set} /></label>
              ))}
            </div>
            <ul className="mt-5 grid gap-1 border-t border-border pt-4 text-sm text-muted-foreground">
              {costBreakdown(input).map((l) => <li key={l.label} className="flex justify-between"><span>{l.label}</span><span>{l.credits}</span></li>)}
            </ul>
            <p className="mt-5 flex flex-wrap items-baseline justify-between gap-3 rounded-md bg-tools-lilac p-4 text-accent-foreground">
              <span className="font-semibold">Estimated total</span>
              <span className="font-display text-3xl font-extrabold text-accent-foreground"> {total} credits</span>
            </p>
          </div>
        </section>


        <section className="mt-14">
          <h2 className="mb-6 text-3xl font-extrabold tracking-normal">Good questions. Straight answers.</h2>
          <div className="grid gap-x-10 md:grid-cols-2">
          {[
            ["Why does animating cost more?", "Each animated scene is a short AI-made video clip, which takes far more computing power than a still picture."],
            ["Do redos cost credits?", "Yes — redoing an image, voiceover, script, thumbnail, or title, description and tags costs the same as making it the first time."],
            ["What happens if I run out?", "AI steps pause until you top up. You can still view and download your videos for free."],
            ["Are estimates exact?", "They're close guides based on your settings. Redos and extra scenes add to the total."],
            ["Do I own the videos I make?", "You can download and publish your videos on YouTube or anywhere else. Downloads never carry a watermark."],
            ["Can I generate a video for free?", "No. New accounts start with 20 credits, just short of the smallest video, so generating needs sufficient purchased, subscription or administrator-issued promotional credits. Top-ups start from £5; monthly free credits are no longer granted."],
            ["Do top-ups unlock paid features?", "No. Top-ups add credits (25 per £1, from £5). Longer videos and 1080p come with Creator or Pro."],
            ["Can I cancel anytime?", "Yes. Cancel from Billing and keep your plan until the end of the period you paid for."],
            ["Do unused credits roll over?", "Yes. Credits you don't use stay in your account and never expire. Each month's subscription credits are added on top of whatever is left, and one-off top-ups roll over too."],
          ].map(([q, a]) => (
            <div key={q} className="border-t border-border py-6"><p className="font-semibold">{q}</p><p className="mt-2 text-sm text-muted-foreground">{a}</p></div>
          ))}
          </div>
        </section>

        <div className="mt-12 flex flex-col items-start justify-between gap-6 bg-primary px-6 py-8 text-primary-foreground sm:flex-row sm:items-center sm:px-8"><p className="font-display text-3xl font-extrabold tracking-normal">Your next idea deserves a video.</p><Button size="lg" asChild className="bg-primary-foreground text-foreground hover:bg-primary-foreground"><Link to="/create">Make a video<ArrowRight /></Link></Button></div>
      </main>
      <SiteFooter />
    </div></>
  );
}
