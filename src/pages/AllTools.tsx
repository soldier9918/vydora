import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Check,
  Clapperboard,
  Clock3,
  Layers,
  Link2,
  Megaphone,
  MousePointer2,
  Play,
  Plus,
  Sparkles,
  UserRound,
  Volume2,
  Waves,
  WandSparkles,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import fishVideo from "@/assets/samples/antarctic-fish-20s.mp4.asset.json";
import fishPoster from "@/assets/samples/antarctic-fish.jpg.asset.json";
import salmonVideo from "@/assets/samples/dead-salmon-20s.mp4.asset.json";
import salmonPoster from "@/assets/samples/dead-salmon.jpg.asset.json";
import octopusVideo from "@/assets/samples/octopus-20s.mp4.asset.json";
import octopusPoster from "@/assets/samples/octopus.jpg.asset.json";
import forest from "@/assets/character-studio/forest.jpg.asset.json";
import garden from "@/assets/character-studio/garden.jpg.asset.json";
import castle from "@/assets/character-studio/castle.jpg.asset.json";
import tokyo from "@/assets/reel-tokyo.jpg";
import mars from "@/assets/reel-mars.jpg";
import egypt from "@/assets/reel-egypt.jpg";
import vikings from "@/assets/reel-vikings.jpg";
import cars from "@/assets/reel-cars.jpg";

function MotionVideo({ src, poster, label, className = "", eager = false }: { src: string; poster: string; label: string; className?: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    }, { rootMargin: "150px" });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload={eager ? "auto" : "metadata"}
      aria-label={label}
      className={className}
    />
  );
}

function ToolLink({ to, children = "Open studio", light = false }: { to: string; children?: React.ReactNode; light?: boolean }) {
  return (
    <span data-destination={to} className={`mt-auto inline-flex items-center gap-2 pt-5 text-sm font-extrabold ${light ? "text-background" : "text-foreground"}`}>
      {children}
      <span className={`grid h-8 w-8 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-1 group-hover:-rotate-12 ${light ? "bg-background text-foreground" : "bg-primary text-primary-foreground"}`}>
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </span>
  );
}

const MARQUEE = ["Ideas into films", "Links into stories", "Characters into adventures", "Sounds into escapes", "Products into ads"];

export default function AllTools() {
  return (
    <div className="min-h-screen overflow-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="tools-hero-grid relative border-b border-border/60">
          <div className="pointer-events-none absolute -left-24 top-20 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />
          <div className="pointer-events-none absolute right-[8%] top-[8%] h-52 w-52 rounded-full bg-tools-sky/15 blur-3xl" />
          <div className="container relative grid min-h-[690px] items-center gap-14 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:py-20">
            <div className="relative z-10">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-accent">
                <Sparkles className="h-3.5 w-3.5" /> Seven ways to create
              </p>
              <h1 className="max-w-2xl font-display text-5xl font-extrabold leading-[0.94] tracking-[-0.045em] sm:text-6xl xl:text-[5.4rem]">
                Make something
                <span className="mt-2 block text-primary">worth watching.</span>
              </h1>
              <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted-foreground">
                Start with a thought, a link, a product or a character. Pick a creative tool and turn it into something people cannot scroll past.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 rounded-full px-7 shadow-elevated">
                  <Link to="/create"><Clapperboard className="h-4 w-4" />Start creating</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-foreground/20 px-7">
                  <a href="#tools">Explore all tools<ArrowDown className="h-4 w-4" /></a>
                </Button>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground">
                <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent" />No editing experience needed</span>
                <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent" />Made for YouTube</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[650px] pb-12 pt-8 lg:pb-8">
              <div className="absolute left-[4%] top-[2%] h-[82%] w-[88%] rotate-6 rounded-[2rem] bg-accent" />
              <div className="absolute -right-8 top-12 h-28 w-28 rounded-full border-[18px] border-tools-sky/80 motion-safe:animate-[float_5s_ease-in-out_infinite]" />
              <div className="relative ml-[3%] w-[91%] -rotate-2 overflow-hidden rounded-[1.75rem] border-2 border-foreground/15 bg-card shadow-[0_35px_90px_-30px_hsl(var(--tools-sky)/0.45)] transition-transform duration-500 hover:rotate-0">
                <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
                  <span className="flex items-center gap-2 text-xs font-bold"><span className="h-2 w-2 animate-pulse-dot rounded-full bg-primary" />NOW CREATING</span>
                  <span className="rounded-full bg-tools-sky/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-tools-sky">Made with Vydora</span>
                </div>
                <div className="relative aspect-video overflow-hidden">
                  <MotionVideo eager src={fishVideo.url} poster={fishPoster.url} label="A Vydora-generated underwater documentary preview" className="h-full w-full object-cover" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background/90 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 rounded-xl border border-foreground/10 bg-background/80 p-3 backdrop-blur-md">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">AI documentary</p>
                      <p className="mt-1 font-display text-lg font-bold sm:text-xl">The ocean's strangest survivor</p>
                    </div>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-elevated"><Play className="ml-0.5 h-5 w-5 fill-current" /></span>
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3">
                  <div className="flex h-7 items-center gap-1 overflow-hidden" aria-hidden>
                    {[35, 65, 45, 90, 55, 75, 30, 85, 48, 68, 95, 40, 72, 52, 82, 34, 60, 88, 46, 70, 38, 78, 56, 92, 42, 66].map((height, i) => (
                      <span key={i} className="tools-wave-bar w-1 shrink-0 rounded-full bg-primary/80" style={{ height: `${height}%`, animationDelay: `${i * -70}ms` }} />
                    ))}
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-muted-foreground">0:20</span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 flex -rotate-6 items-center gap-3 rounded-2xl border border-foreground/10 bg-foreground px-4 py-3 text-background shadow-2xl motion-safe:animate-[float_4s_ease-in-out_infinite]">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground"><WandSparkles className="h-5 w-5" /></span>
                <div><p className="text-xs font-medium opacity-70">From one simple idea</p><p className="font-display text-sm font-bold">Script. Scenes. Sound. Done.</p></div>
              </div>
              <div className="absolute -bottom-1 right-0 hidden rotate-3 grid-cols-3 gap-1 rounded-xl border border-border bg-card p-2 shadow-xl sm:grid">
                {[forest.url, garden.url, castle.url].map((image, i) => <img key={image} src={image} alt="" className={`h-16 w-14 rounded-lg object-cover ${i === 1 ? "-translate-y-2" : ""}`} />)}
              </div>
            </div>
          </div>
        </section>

        <div className="marquee overflow-hidden border-b border-accent-foreground/10 bg-accent py-3 text-accent-foreground" aria-hidden>
          <div className="marquee-track animate-marquee-left" style={{ animationDuration: "32s" }}>
            {[0, 1].map((copy) => <div key={copy} className="flex shrink-0 items-center">{MARQUEE.map((item) => <span key={`${copy}-${item}`} className="flex items-center whitespace-nowrap font-display text-sm font-extrabold uppercase tracking-wider"><span className="px-6">{item}</span><Sparkles className="h-4 w-4" /></span>)}</div>)}
          </div>
        </div>

        <section id="tools" className="container scroll-mt-24 py-16 sm:py-20">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-primary">Choose your starting point</p>
              <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">What will you make today?</h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Every tool is built to get you from a blank page to a finished video, without the complicated bits.</p>
          </div>

          <div className="grid auto-rows-auto gap-5 lg:grid-cols-12">
            <Link to="/create" className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-primary/40 bg-card transition-all duration-500 hover:-translate-y-1 hover:border-primary hover:shadow-[0_25px_70px_-35px_hsl(var(--primary)/0.8)] lg:col-span-7">
              <div className="relative min-h-[300px] overflow-hidden sm:min-h-[350px]">
                <MotionVideo src={salmonVideo.url} poster={salmonPoster.url} label="A Vydora-created science video preview" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/15 to-transparent" />
                <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-primary px-3 py-1.5 text-xs font-extrabold text-primary-foreground"><Clapperboard className="h-3.5 w-3.5" />THE ORIGINAL</div>
                <div className="absolute bottom-5 right-5 hidden w-44 rotate-2 rounded-xl border border-foreground/15 bg-background/85 p-3 backdrop-blur-md sm:block">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-accent"><Sparkles className="h-3 w-3" />YOUR IDEA, IN PRODUCTION</div>
                  <div className="mt-3 space-y-2">{["Script written", "Scenes created", "Narration added"].map((item) => <div key={item} className="flex items-center gap-2 text-[11px] font-medium"><span className="grid h-4 w-4 place-items-center rounded-full bg-accent text-accent-foreground"><Check className="h-2.5 w-2.5" /></span>{item}</div>)}</div>
                </div>
              </div>
              <div className="relative flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Start from scratch</p><h3 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Create Video</h3></div><MousePointer2 className="h-8 w-8 rotate-12 text-primary/60" /></div>
                <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">Describe your idea and get a full video — script, scenes, narration and music — ready to publish.</p>
                <ToolLink to="/create">Bring your idea to life</ToolLink>
              </div>
            </Link>

            <Link to="/from-url" className="group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-tools-sky text-background transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_25px_70px_-35px_hsl(var(--tools-sky)/0.8)] lg:col-span-5">
              <div className="relative h-[290px] overflow-hidden p-5 pb-0 sm:h-[320px]">
                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[28px] border-background/10" />
                <div className="relative mx-auto h-full max-w-md rotate-2 overflow-hidden rounded-t-2xl bg-background text-foreground shadow-2xl transition-transform duration-500 group-hover:rotate-0">
                  <div className="flex h-10 items-center gap-2 border-b border-border px-4"><span className="h-2 w-2 rounded-full bg-primary" /><span className="h-2 w-2 rounded-full bg-accent" /><span className="h-2 w-2 rounded-full bg-tools-sky" /><span className="ml-2 flex-1 rounded-full bg-muted px-3 py-1 text-[9px] text-muted-foreground">your favourite article.com</span></div>
                  <div className="relative h-[calc(100%-2.5rem)]"><img src={tokyo} alt="Tokyo at night, an example article-to-video scene" loading="lazy" className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-110" /><div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" /><div className="absolute bottom-5 left-5 right-5"><Link2 className="mb-3 h-7 w-7 text-tools-sky" /><div className="h-2.5 w-4/5 rounded-full bg-foreground" /><div className="mt-2 h-2.5 w-3/5 rounded-full bg-foreground/50" /></div></div>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6 pt-7 sm:p-8 sm:pt-7">
                <p className="text-xs font-extrabold uppercase tracking-widest text-background/70">Paste. Transform. Publish.</p>
                <h3 className="mt-2 font-display text-3xl font-extrabold">Article to Video</h3>
                <p className="mt-3 leading-relaxed text-background/75">Paste a link to an article or blog post and Vydora turns it into a narrated video with scenes.</p>
                <ToolLink to="/from-url" light>Turn a link into a video</ToolLink>
              </div>
            </Link>

            <Link to="/series" className="group relative flex min-h-[500px] flex-col overflow-hidden rounded-[1.75rem] border border-border/70 bg-card transition-all duration-500 hover:-translate-y-1 hover:border-accent lg:col-span-4">
              <div className="relative h-[260px] overflow-hidden bg-accent p-5">
                <p className="relative z-10 text-xs font-extrabold uppercase tracking-[0.2em] text-accent-foreground">One story. Many episodes.</p>
                <div className="absolute inset-x-5 bottom-0 top-14">
                  <img src={vikings} alt="Vikings episode artwork" loading="lazy" className="absolute left-0 top-7 h-40 w-[68%] -rotate-6 rounded-xl border-4 border-card object-cover shadow-xl transition-transform duration-500 group-hover:-rotate-3" />
                  <img src={egypt} alt="Ancient Egypt episode artwork" loading="lazy" className="absolute right-0 top-0 h-40 w-[68%] rotate-6 rounded-xl border-4 border-card object-cover shadow-xl transition-transform duration-500 group-hover:rotate-3" />
                  <img src={mars} alt="Mars episode artwork" loading="lazy" className="absolute bottom-0 left-[16%] h-40 w-[68%] rounded-xl border-4 border-card object-cover shadow-2xl transition-transform duration-500 group-hover:-translate-y-2" />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7"><Layers className="h-7 w-7 text-accent" /><h3 className="mt-4 font-display text-3xl font-extrabold">Series</h3><p className="mt-3 leading-relaxed text-muted-foreground">Plan a run of episodes that share the same look and tone, then create them one by one.</p><ToolLink to="/series">Plan your next series</ToolLink></div>
            </Link>

            <Link to="/autopilot" className="group relative flex min-h-[500px] flex-col overflow-hidden rounded-[1.75rem] bg-tools-orange text-background transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_25px_70px_-35px_hsl(var(--tools-orange)/0.8)] lg:col-span-4">
              <div className="relative h-[260px] overflow-hidden p-6">
                <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-background/10" />
                <div className="relative rounded-2xl border border-background/20 bg-background p-4 text-foreground shadow-2xl transition-transform duration-500 group-hover:-rotate-2">
                  <div className="flex items-center justify-between"><span className="text-xs font-extrabold">YOUR CREATIVE WEEK</span><CalendarClock className="h-5 w-5 text-tools-orange" /></div>
                  <div className="mt-4 grid grid-cols-5 gap-2">{["MON", "TUE", "WED", "THU", "FRI"].map((day, i) => <div key={day} className="text-center"><p className="text-[9px] font-bold text-muted-foreground">{day}</p><div className={`mt-2 grid h-14 place-items-center rounded-lg ${i === 1 || i === 3 ? "bg-tools-orange text-background" : "bg-muted"}`}>{i === 1 || i === 3 ? <Clapperboard className="h-5 w-5" /> : <Plus className="h-4 w-4 text-muted-foreground" />}</div></div>)}</div>
                  <div className="mt-4 flex items-center gap-2 rounded-lg bg-accent/15 p-2.5 text-[10px] font-bold text-accent"><span className="h-2 w-2 animate-pulse-dot rounded-full bg-accent" />NEXT VIDEO IS RIGHT ON SCHEDULE</div>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6 pt-2 sm:p-7 sm:pt-2"><h3 className="font-display text-3xl font-extrabold">Autopilot</h3><p className="mt-3 leading-relaxed text-background/75">Set a schedule and Vydora plans and makes videos for you automatically.</p><ToolLink to="/autopilot" light>Put your channel in motion</ToolLink></div>
            </Link>

            <Link to="/ads" className="group relative flex min-h-[500px] flex-col overflow-hidden rounded-[1.75rem] border border-tools-pink/50 bg-card transition-all duration-500 hover:-translate-y-1 hover:border-tools-pink hover:shadow-[0_25px_70px_-35px_hsl(var(--tools-pink)/0.7)] lg:col-span-4">
              <div className="relative h-[260px] overflow-hidden">
                <img src={cars} alt="A colourful sports car product-video example" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-tools-pink/25" />
                <div className="absolute left-5 top-5 rounded-full bg-tools-pink px-3 py-1.5 text-xs font-extrabold text-background">PRODUCT IN. ATTENTION OUT.</div>
                <div className="absolute bottom-5 right-5 rotate-3 rounded-xl bg-accent px-4 py-3 text-accent-foreground shadow-xl transition-transform duration-500 group-hover:-rotate-2"><p className="text-[9px] font-extrabold uppercase tracking-widest">Made to sell</p><p className="font-display text-xl font-extrabold">WATCH THIS →</p></div>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7"><Megaphone className="h-7 w-7 text-tools-pink" /><h3 className="mt-4 font-display text-3xl font-extrabold">Product Ads</h3><p className="mt-3 leading-relaxed text-muted-foreground">Turn a product photo and details into a short selling video.</p><ToolLink to="/ads">Make your product the star</ToolLink></div>
            </Link>

            <Link to="/character-studio" className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-tools-lilac/40 bg-card transition-all duration-500 hover:-translate-y-1 hover:border-tools-lilac hover:shadow-[0_25px_70px_-35px_hsl(var(--tools-lilac)/0.7)] lg:col-span-7">
              <div className="relative h-[330px] overflow-hidden sm:h-[360px]">
                <div className="grid h-full grid-cols-3 gap-1">
                  {[{ src: forest.url, name: "Explore" }, { src: garden.url, name: "Discover" }, { src: castle.url, name: "Adventure" }].map((scene, i) => <div key={scene.name} className="relative overflow-hidden"><img src={scene.src} alt={`The same illustrated fox ready to ${scene.name.toLowerCase()}`} loading="lazy" className={`h-full w-full object-cover transition-all duration-700 group-hover:scale-105 ${i === 1 ? "scale-110" : ""}`} /><div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" /><span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-foreground/20 bg-background/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest backdrop-blur">{scene.name}</span></div>)}
                </div>
                <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-tools-lilac px-3 py-1.5 text-xs font-extrabold text-background"><UserRound className="h-3.5 w-3.5" />SAME CHARACTER. EVERY SCENE.</div>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8"><h3 className="font-display text-3xl font-extrabold sm:text-4xl">Character Studio</h3><p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">Create your own characters and place them in every scene of your videos.</p><ToolLink to="/character-studio">Meet your next main character</ToolLink></div>
            </Link>

            <Link to="/ambient-studio" className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-tools-sky/40 bg-background transition-all duration-500 hover:-translate-y-1 hover:border-tools-sky hover:shadow-[0_25px_70px_-35px_hsl(var(--tools-sky)/0.8)] lg:col-span-5">
              <div className="relative h-[330px] overflow-hidden sm:h-[360px]">
                <MotionVideo src={octopusVideo.url} poster={octopusPoster.url} label="A peaceful underwater ambient video preview" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-tools-sky/15 mix-blend-color" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-tools-sky/40 bg-background/75 px-3 py-1.5 text-xs font-extrabold text-tools-sky backdrop-blur"><Volume2 className="h-3.5 w-3.5" />PRESS PLAY. BREATHE OUT.</div>
                <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-foreground/15 bg-background/75 p-4 backdrop-blur-md">
                  <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-tools-sky text-background"><Waves className="h-5 w-5" /></span><div className="flex h-8 flex-1 items-center gap-1">{[30, 55, 80, 45, 70, 90, 40, 65, 85, 35, 75, 50, 95, 60, 30, 70, 45, 80, 55, 35].map((height, i) => <span key={i} className="tools-wave-bar w-1 rounded-full bg-tools-sky" style={{ height: `${height}%`, animationDelay: `${i * -90}ms` }} />)}</div><Clock3 className="h-4 w-4 text-muted-foreground" /></div>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8"><h3 className="font-display text-3xl font-extrabold sm:text-4xl">Ambient Sound Studio</h3><p className="mt-3 leading-relaxed text-muted-foreground">Make calming videos with rain, forest or ocean sounds — no narrator needed.</p><ToolLink to="/ambient-studio">Create your own atmosphere</ToolLink></div>
            </Link>
          </div>
        </section>

        <section className="container pb-20">
          <div className="relative overflow-hidden rounded-[2rem] bg-foreground px-6 py-10 text-background sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-14 lg:py-12">
            <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[45px] border-primary/30" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-accent/20 blur-2xl" />
            <div className="relative max-w-2xl"><p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-primary"><Sparkles className="h-4 w-4" />Your next upload starts here</p><h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">A blank page is full of possibilities.</h2><p className="mt-3 text-background/65">Pick a tool, follow your curiosity, and make the first scene.</p></div>
            <Button asChild size="lg" className="relative mt-7 h-12 rounded-full px-7 lg:mt-0"><Link to="/create">Create a video<ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
