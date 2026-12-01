import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight, AudioLines, CloudRain, Clapperboard, Download, Eye, Flame, Layers, Library, Loader2, Mic, Music, Plus,
  Repeat, Shield, SlidersHorizontal, Sparkles, Trees, Upload, VolumeX, Waves, Wind, Image as ImageIcon, FolderOpen, Monitor,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AUDIO_MODES, durationLabel } from "@/lib/ambient";
import hero from "@/assets/ambient-page/hero.jpg.asset.json";
import rain from "@/assets/ambient-page/rain.jpg.asset.json";
import forest from "@/assets/ambient-page/forest.jpg.asset.json";
import ocean from "@/assets/ambient-page/ocean.jpg.asset.json";
import fire from "@/assets/ambient-page/fire.jpg.asset.json";
import snow from "@/assets/ambient-page/snow.jpg.asset.json";

const LIB = "/ambient-studio/library";
const CREATE = "/ambient-studio/create?new=1";
const UPLOAD = "/ambient-studio/library?tab=mine&upload=1";

const wave = (c: string) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 120' preserveAspectRatio='none'%3E%3Cpath d='M0 60 C150 10 300 110 450 60 S750 10 900 60 S1100 110 1200 60 V120 H0Z' fill='${encodeURIComponent(c)}'/%3E%3C/svg%3E")`;

function Ocean() {
  return <div className="amb-sea" aria-hidden>
    <div className="amb-wave amb-wave-3" style={{ backgroundImage: wave("hsla(280,80%,60%,0.35)") }} />
    <div className="amb-wave amb-wave-2" style={{ backgroundImage: wave("hsla(190,90%,50%,0.45)") }} />
    <div className="amb-wave" style={{ backgroundImage: wave("hsla(205,85%,18%,0.95)") }} />
  </div>;
}
function Rain({ n = 40 }: { n?: number }) {
  return <div className="amb-sea" aria-hidden>{Array.from({ length: n }, (_, i) =>
    <span key={i} className="amb-drop" style={{ left: `${(i * 37) % 100}%`, animationDuration: `${0.9 + ((i * 13) % 10) / 10}s`, animationDelay: `${-((i * 7) % 20) / 10}s`, opacity: 0.3 + ((i * 11) % 7) / 10 }} />)}
    {[[15, 80], [70, 86], [45, 92]].map(([l, t], i) => <span key={i} className="amb-ripple h-12 w-24" style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${i * 1.3}s` }} />)}
  </div>;
}
function Bars({ n = 32, seed = 1, className = "" }: { n?: number; seed?: number; className?: string }) {
  return <div className={`flex h-10 items-center gap-[3px] ${className}`} aria-hidden>{Array.from({ length: n }, (_, i) =>
    <span key={i} className="tools-wave-bar w-1 rounded-full bg-current" style={{ height: `${20 + ((i * 29 * seed) % 80)}%`, animationDelay: `${(i % 9) * 0.11}s` }} />)}</div>;
}
const H2 = ({ k, t, s }: { k: string; t: string; s?: string }) => <div className="mx-auto mb-10 max-w-2xl text-center">
  <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-tools-sky">{k}</p>
  <h2 className="font-display text-3xl font-bold md:text-5xl">{t}</h2>{s && <p className="mt-4 text-muted-foreground">{s}</p>}</div>;

const CATS = [
  { title: "Rain & Thunderstorms", text: "Gentle rain, heavy rainfall and storm ambience.", img: rain.url, icon: CloudRain, cat: "rain", tint: "from-tools-lilac/70" },
  { title: "Rivers & Waterfalls", text: "Flowing streams, rivers and waterfalls.", img: hero.url, icon: Waves, cat: "water", tint: "from-tools-sky/70" },
  { title: "Birdsong & Forests", text: "Morning birds, woodland ambience and peaceful forest sounds.", img: forest.url, icon: Trees, cat: "nature", tint: "from-emerald-500/60" },
  { title: "Ocean & Beaches", text: "Rolling waves, sea breezes and coastal atmosphere.", img: ocean.url, icon: Waves, cat: "water", tint: "from-tools-orange/70" },
  { title: "Wind & Weather", text: "Soft wind, winter weather and atmospheric natural sounds.", img: snow.url, icon: Wind, cat: "rain", tint: "from-tools-sky/60" },
  { title: "Fireplace & Relaxation", text: "Crackling fires and other soothing environmental sounds.", img: fire.url, icon: Flame, cat: "relax", tint: "from-tools-orange/70" },
];
const STEPS = [
  { icon: ImageIcon, t: "Choose Your Background", d: "Select a moving scene or upload a peaceful video or image." },
  { icon: Library, t: "Add Your Sounds", d: "Browse the sound library or upload your own recording." },
  { icon: SlidersHorizontal, t: "Mix Your Atmosphere", d: "Adjust volume, looping, fades and up to 6 layers." },
  { icon: Eye, t: "Preview Your Creation", d: "Listen and watch it play before you save." },
  { icon: Download, t: "Export Your Video", d: "Render it in your browser and download it." },
];
const MODE_ICON = { ambient_only: Waves, narration_ambient: Mic, music_ambient: Music, silent: VolumeX } as const;
const IDEAS = [
  { img: rain.url, t: "Rain on a window", d: "Soft rainfall against glass with blurred city lights for study or sleep." },
  { img: forest.url, t: "Peaceful forest streams", d: "Trickling water, moss and morning birdsong." },
  { img: ocean.url, t: "Ocean waves at sunset", d: "Slow waves rolling in under a glowing sky." },
  { img: hero.url, t: "Waterfalls and rivers", d: "A steady roar of falling water in a green valley." },
  { img: fire.url, t: "Cozy fireplaces", d: "Crackling logs and warm light for long evenings." },
  { img: snow.url, t: "Snowfall in the mountains", d: "Quiet wind and falling snow among the pines." },
];
const BENEFITS = [
  { icon: Upload, t: "Bring Your Own Audio", d: "Use the recordings you already own." },
  { icon: VolumeX, t: "Create Without Narration", d: "Design peaceful videos using ambient audio only." },
  { icon: Layers, t: "Mix Multiple Sounds", d: "Layer recordings to create different atmospheres." },
  { icon: Repeat, t: "Reuse Your Recordings", d: "Uploads stay in My Sounds for future projects." },
  { icon: Monitor, t: "Flexible Video Formats", d: "Choose widescreen, vertical or square shapes." },
  { icon: Sparkles, t: "One Creative Workspace", d: "Prepare, mix and render ambient videos in one place." },
];
const FAQ = [
  ["Can I upload my own nature recordings?", "Yes. Upload MP3, WAV or M4A files under My Sounds in the Sound Library. Files are checked for size and length when uploaded and stay private to your account."],
  ["Can I create videos without narration?", "Yes. Pick Ambient Sound Only and the video contains just your chosen sounds — no narration and no music."],
  ["Can I combine rainfall, birdsong and flowing water?", "Yes. You can layer up to 6 sounds in one video, each with its own volume, looping, trimming and fade in/out."],
  ["Can I reuse the same recordings in multiple videos?", "Yes. Your uploads are saved in My Sounds, so you can add them to any project, any time."],
  ["Does previewing sounds use credits?", "No. Listening, mixing, previewing and downloading ambient videos use no credits at all."],
  ["Can I export videos for YouTube?", "Yes. Videos render in your browser and download to your device, from 30 Seconds up to 10 Minutes, ready to upload to YouTube or other platforms."],
  ["Are sound recordings free for commercial use?", "It depends on each recording and its licence. Vydora's built-in sounds come with recorded licence information; for your own uploads you must own the recording or have permission to use it."],
];

export default function AmbientStudio() {
  const { user } = useAuth();
  const { data: projects, isLoading, error } = useQuery({ queryKey: ["ambient-projects", user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from("ambient_projects").select("id, title, audio_mode, duration_seconds, tracks, updated_at").order("updated_at", { ascending: false }).limit(12);
    if (error) throw error; return data ?? [];
  } });
  const tiles = [
    { to: CREATE, icon: Clapperboard, img: hero.url, title: "Create Ambient Video", text: "Combine beautiful visuals with natural sounds to create your own peaceful videos.", cta: "Start creating", ring: "hover:border-tools-sky" },
    { to: LIB, icon: Library, img: forest.url, title: "Sound Library", text: "Discover available nature sounds, calming backgrounds and atmospheric recordings.", cta: "Browse sounds", ring: "hover:border-tools-lilac" },
    { to: UPLOAD, icon: Upload, img: fire.url, title: "Upload My Sound", text: "Use your own MP3, WAV or M4A recordings to personalise your projects.", cta: "Upload a sound", ring: "hover:border-tools-orange" },
  ];
  const mix = [
    { name: "Gentle Rain", v: 70, c: "text-tools-sky", icon: CloudRain },
    { name: "Birds Singing", v: 30, c: "text-emerald-400", icon: Trees },
    { name: "Flowing Water", v: 45, c: "text-tools-lilac", icon: Waves },
  ];

  return <div className="flex min-h-screen flex-col bg-background"><SiteHeader />
    <main className="flex-1 overflow-x-hidden">
      {/* HERO */}
      <section className="relative isolate min-h-[640px] overflow-hidden">
        <img src={hero.url} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-[hsl(220_70%_12%/0.55)] to-[hsl(205_85%_18%)]" />
        <div className="absolute -left-20 top-10 -z-10 h-72 w-72 rounded-full bg-tools-pink/30 blur-3xl" />
        <div className="absolute right-0 top-1/3 -z-10 h-80 w-80 rounded-full bg-tools-sky/30 blur-3xl" />
        <Rain /><Ocean />
        <div className="container relative grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-tools-sky/40 bg-background/40 px-3 py-1 text-sm font-semibold text-tools-sky backdrop-blur"><AudioLines className="h-4 w-4" />Ambient Sound Studio</p>
            <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">Create Relaxing Videos with the <span className="bg-gradient-to-r from-tools-sky via-tools-lilac to-tools-pink bg-clip-text text-transparent">Sounds of Nature</span></h1>
            <p className="mt-5 max-w-xl text-lg text-foreground/85">Transform peaceful visuals and authentic ambient sounds into beautiful relaxation videos. Mix rainfall, flowing rivers, birdsong, ocean waves and your own recordings — all in one creative studio.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to={CREATE}><Clapperboard className="h-5 w-5" />Create Ambient Video</Link></Button>
              <Button asChild size="lg" variant="secondary" className="bg-background/60 backdrop-blur"><Link to={LIB}><Library className="h-5 w-5" />Explore Sound Library</Link></Button>
            </div>
            <p className="mt-4 text-sm text-foreground/70">Previewing, mixing and downloading use no credits.</p>
          </div>
          <div className="amb-float rounded-3xl border border-foreground/15 bg-background/50 p-5 shadow-2xl backdrop-blur-xl" aria-hidden>
            <div className="mb-4 flex items-center justify-between text-xs text-foreground/70"><span className="font-semibold text-foreground">Rainforest Falls</span><span>Example mix</span></div>
            {mix.map((m, i) => <div key={m.name} className="mb-3 rounded-xl bg-background/60 p-3">
              <div className="mb-1 flex items-center justify-between text-sm"><span className="flex items-center gap-2"><m.icon className={`h-4 w-4 ${m.c}`} />{m.name}</span><span className="text-xs text-muted-foreground">{m.v}%</span></div>
              <Bars n={36} seed={i + 2} className={`h-8 ${m.c}`} /></div>)}
          </div>
        </div>
      </section>

      {/* FEATURE CARDS */}
      <section className="relative bg-[hsl(205_85%_18%)] pb-16">
        <div className="container -mt-2 grid gap-5 sm:grid-cols-3">{tiles.map((t) => <Link key={t.title} to={t.to} className={`group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:shadow-2xl ${t.ring}`}>
          <div className="relative h-36 overflow-hidden"><img src={t.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
            <span className="absolute bottom-3 left-4 grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg"><t.icon className="h-5 w-5" /></span></div>
          <div className="p-5"><h2 className="font-display text-xl font-semibold">{t.title}</h2><p className="mt-1 text-sm text-muted-foreground">{t.text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">{t.cta}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span></div></Link>)}</div>
      </section>

      {/* CATEGORIES */}
      <section className="container py-20">
        <H2 k="Sound categories" t="Explore the Sounds of Nature" s="Open a category to hear what's in the library. Some categories are still growing." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{CATS.map((c) => <Link key={c.title} to={`${LIB}?cat=${c.cat}`} className="group relative h-64 overflow-hidden rounded-2xl border border-border">
          <img src={c.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
          <div className={`absolute inset-0 bg-gradient-to-t ${c.tint} via-background/30 to-transparent`} />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent" />
          <div className="absolute bottom-0 p-5"><c.icon className="mb-2 h-6 w-6 text-foreground" /><h3 className="font-display text-xl font-bold">{c.title}</h3><p className="text-sm text-foreground/80">{c.text}</p></div></Link>)}</div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[hsl(250_60%_14%)] via-background to-[hsl(195_70%_14%)] py-20">
        <div className="container"><H2 k="How it works" t="From Natural Sounds to Relaxing Videos" />
          <ol className="relative grid gap-6 md:grid-cols-5">
            <div className="absolute left-6 top-0 h-full w-0.5 bg-gradient-to-b from-tools-sky via-tools-lilac to-tools-pink md:left-0 md:top-7 md:h-0.5 md:w-full md:bg-gradient-to-r" aria-hidden />
            {STEPS.map((s, i) => <li key={s.t} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
              <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-tools-sky bg-background text-tools-sky shadow-[0_0_30px_hsl(195_100%_60%/0.35)]"><s.icon className="h-6 w-6" /></span>
              <div><p className="text-xs font-bold text-tools-pink">Step {i + 1}</p><h3 className="font-display font-semibold">{s.t}</h3><p className="text-sm text-muted-foreground">{s.d}</p></div></li>)}
          </ol></div>
      </section>

      {/* MIXER */}
      <section className="container grid items-center gap-10 py-20 lg:grid-cols-2">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-tools-lilac">Audio mixing</p>
          <h2 className="font-display text-3xl font-bold md:text-5xl">Mix Multiple Sounds. Create Your Perfect Atmosphere.</h2>
          <p className="mt-4 text-muted-foreground">Layer up to 6 sounds. Give each its own volume, start point, trim, looping and fade in and out, then hear it all together before you render.</p>
          <Button asChild size="lg" className="mt-6"><Link to={CREATE}><SlidersHorizontal className="h-5 w-5" />Open the real mixer</Link></Button></div>
        <figure className="rounded-3xl border border-border bg-gradient-to-br from-card to-[hsl(250_40%_14%)] p-6 shadow-2xl" aria-label="Illustration of the mixer">
          <figcaption className="mb-4 flex items-center justify-between"><span className="font-semibold">Example mix</span><span className="rounded-full bg-tools-orange/20 px-2 py-0.5 text-xs font-semibold text-tools-orange">Demonstration only — not connected to audio</span></figcaption>
          {mix.map((m, i) => <div key={m.name} className="mb-4 rounded-xl border border-border/60 bg-background/50 p-4">
            <div className="mb-2 flex items-center justify-between text-sm"><span className="flex items-center gap-2 font-medium"><m.icon className={`h-4 w-4 ${m.c}`} />Track {i + 1}: {m.name}</span>
              <span className="flex gap-2 text-xs text-muted-foreground"><span className="rounded bg-muted px-1.5">Loop</span><span className="rounded bg-muted px-1.5">Fade in 2 Seconds</span><span className="rounded bg-muted px-1.5">Fade out 2 Seconds</span></span></div>
            <Bars n={48} seed={i + 3} className={`h-9 ${m.c}`} />
            <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground"><span>Volume</span><div className="h-1.5 flex-1 rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-to-r from-tools-sky to-tools-pink" style={{ width: `${m.v}%` }} /></div><span>{m.v}%</span></div></div>)}
        </figure>
      </section>

      {/* NARRATION FREE */}
      <section className="relative isolate overflow-hidden py-24">
        <img src={forest.url} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background/95 via-background/75 to-background/40" />
        <Rain n={28} />
        <div className="container relative"><div className="max-w-xl">
          <h2 className="font-display text-3xl font-bold md:text-5xl">No Narration. No Music. <span className="text-emerald-400">Just Nature.</span></h2>
          <p className="mt-4 text-foreground/85">Create atmospheric relaxation videos using only your selected natural sounds. Enjoy peaceful rainfall, flowing water or forest ambience without unwanted narration or background music.</p></div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{AUDIO_MODES.map((m) => { const I = MODE_ICON[m.value]; return <div key={m.value} className="rounded-2xl border border-foreground/15 bg-background/60 p-5 backdrop-blur">
            <I className="mb-3 h-6 w-6 text-emerald-400" /><h3 className="font-semibold">{m.label}</h3><p className="text-sm text-muted-foreground">{m.text}</p></div>; })}</div></div>
      </section>

      {/* UPLOAD */}
      <section className="container py-20"><div className="grid gap-10 rounded-3xl border border-tools-orange/30 bg-gradient-to-br from-tools-orange/15 via-card to-tools-pink/15 p-8 md:p-12 lg:grid-cols-2">
        <div><h2 className="font-display text-3xl font-bold md:text-4xl">Your Sounds. Your Creative Freedom.</h2>
          <p className="mt-4 text-muted-foreground">Upload your own recordings and use them in any of your ambient projects. They stay private to your account.</p>
          <Button asChild size="lg" className="mt-6"><Link to={UPLOAD}><Upload className="h-5 w-5" />Upload My Sound</Link></Button>
          <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground"><Shield className="mt-0.5 h-4 w-4 shrink-0" />Only upload recordings you own or have permission to use.</p></div>
        <ul className="grid grid-cols-2 gap-3 text-sm">{["MP3 support", "WAV support", "M4A support", "Personal sound library", "Audio previews", "Volume adjustments", "Looping and trimming", "Reuse across projects"].map((f) =>
          <li key={f} className="flex items-center gap-2 rounded-xl bg-background/60 p-3"><AudioLines className="h-4 w-4 text-tools-orange" />{f}</li>)}</ul>
      </div></section>

      {/* INSPIRATION */}
      <section className="bg-gradient-to-b from-background via-[hsl(205_60%_12%)] to-background py-20"><div className="container">
        <H2 k="Inspiration" t="What Will You Create?" s="Ideas to get you started — these are illustrations, not finished Vydora videos." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{IDEAS.map((x) => <article key={x.t} className="group overflow-hidden rounded-2xl border border-border bg-card">
          <div className="h-48 overflow-hidden"><img src={x.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
          <div className="p-5"><h3 className="font-display text-lg font-semibold">{x.t}</h3><p className="text-sm text-muted-foreground">{x.d}</p></div></article>)}</div></div>
      </section>

      {/* BENEFITS */}
      <section className="container py-20"><H2 k="Benefits" t="Why Create with Vydora Ambient Sound Studio?" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{BENEFITS.map((b, i) => { const tone = ["text-tools-sky", "text-tools-lilac", "text-tools-pink", "text-tools-orange", "text-emerald-400", "text-primary"][i];
          return <div key={b.t} className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/60"><b.icon className={`mb-3 h-7 w-7 ${tone}`} /><h3 className="font-display text-lg font-semibold">{b.t}</h3><p className="text-sm text-muted-foreground">{b.d}</p></div>; })}</div>
      </section>

      {/* RECENT */}
      <section className="container pb-20"><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl font-semibold md:text-3xl">Recent ambient projects</h2>
        <Button asChild size="sm"><Link to={CREATE}><Plus className="h-4 w-4" />New project</Link></Button></div>
        {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : error ? <p className="text-destructive">Couldn't load your projects.</p> : !projects?.length
          ? <div className="relative overflow-hidden rounded-3xl border border-dashed border-tools-sky/40 bg-gradient-to-br from-tools-sky/10 to-tools-lilac/10 p-10 text-center">
              <FolderOpen className="mx-auto mb-3 h-10 w-10 text-tools-sky" /><h3 className="font-display text-2xl font-bold">Your First Relaxation Video Starts Here</h3>
              <p className="mx-auto mt-2 max-w-md text-muted-foreground">Choose a peaceful background, add your favourite sounds and begin creating your own atmosphere.</p>
              <Button asChild className="mt-6"><Link to={CREATE}>Create Your First Ambient Video</Link></Button></div>
          : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <Link key={p.id} to={`/ambient-studio/create?project=${p.id}`} className="group overflow-hidden rounded-2xl border border-border bg-card hover:border-primary">
              <div className="relative h-24 bg-gradient-to-br from-[hsl(205_85%_25%)] to-[hsl(270_60%_30%)]"><Bars n={40} seed={p.title.length || 1} className="absolute inset-x-4 bottom-3 h-10 text-tools-sky/80" /></div>
              <div className="p-4"><h3 className="font-semibold group-hover:text-primary">{p.title}</h3>
              <p className="text-sm text-muted-foreground">{AUDIO_MODES.find((m) => m.value === p.audio_mode)?.label} · {durationLabel(p.duration_seconds)} · {Array.isArray(p.tracks) ? p.tracks.length : 0} sounds</p>
              <p className="mt-1 flex items-center justify-between text-xs text-muted-foreground">Edited {new Date(p.updated_at).toLocaleDateString()}<span className="font-semibold text-primary">Open →</span></p></div></Link>)}</div>}
      </section>

      {/* FAQ */}
      <section className="container max-w-3xl pb-20"><H2 k="FAQ" t="Frequently asked questions" />
        <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card px-6">{FAQ.map(([q, a]) =>
          <AccordionItem key={q} value={q}><AccordionTrigger className="text-left">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>)}</Accordion>
      </section>

      {/* FINAL CTA */}
      <section className="relative isolate overflow-hidden py-28 text-center">
        <img src={ocean.url} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-background/65" />
        <Rain n={30} /><Ocean />
        <div className="container relative"><h2 className="font-display text-3xl font-bold md:text-5xl">Turn Peaceful Moments into Beautiful Videos</h2>
          <p className="mx-auto mt-4 max-w-xl text-foreground/85">Create calming nature videos with your favourite sounds, customised audio layers and beautiful visuals.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3"><Button asChild size="lg"><Link to={CREATE}>Start Creating</Link></Button>
            <Button asChild size="lg" variant="secondary"><Link to={LIB}>Browse Sound Library</Link></Button></div></div>
      </section>
    </main><SiteFooter /></div>;
}
