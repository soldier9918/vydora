import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, FileText, Link2, Mic, Play, Sparkles, Wand2 } from "lucide-react";
import octopusVideo from "@/assets/samples/octopus-20s.mp4.asset.json";
import octopusPoster from "@/assets/samples/octopus.jpg.asset.json";
import titanic from "@/assets/reel-titanic.jpg";
import mars from "@/assets/reel-mars.jpg";
import egypt from "@/assets/reel-egypt.jpg";

const SAMPLES = [
  { label: "Octopus", url: "https://en.wikipedia.org/wiki/Octopus", img: octopusPoster.url },
  { label: "Titanic", url: "https://en.wikipedia.org/wiki/Titanic", img: titanic },
  { label: "Mars", url: "https://en.wikipedia.org/wiki/Mars", img: mars },
  { label: "Great Pyramid", url: "https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza", img: egypt },
];

const STEPS = [
  { icon: Link2, title: "Paste a link", text: "Any public article, blog post or Wikipedia page.", color: "bg-tools-sky" },
  { icon: FileText, title: "AI reads it", text: "The key points are pulled out and the source is kept.", color: "bg-tools-orange" },
  { icon: Mic, title: "Script & voice", text: "Scenes, pictures and a narrator are made for you.", color: "bg-tools-pink" },
  { icon: Play, title: "Ready to post", text: "Tweak anything, then download your video.", color: "bg-tools-lilac" },
];

function LoopVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try { void v.play()?.catch?.(() => undefined); } catch { /* autoplay not available */ }
  }, []);
  return <video ref={ref} src={octopusVideo.url} poster={octopusPoster.url} muted loop playsInline preload="metadata" aria-label="Example video made from the Octopus article" className="h-full w-full object-cover" />;
}

export default function ArticleHero({ onPick, current }: { onPick: (url: string) => void; current: string }) {
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-6 sm:p-10">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-tools-sky/30 blur-3xl animate-pulse-glow" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 right-0 h-80 w-80 rounded-full bg-tools-pink/25 blur-3xl animate-pulse-glow" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-tools-sky px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-background">
              <Link2 className="h-3.5 w-3.5" /> Article to video
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl">
              Any link. <span className="bg-gradient-to-r from-tools-sky via-tools-lilac to-tools-pink bg-clip-text text-transparent">One great video.</span>
            </h1>
            <p className="mt-4 max-w-md text-muted-foreground">Paste a blog post, news story or Wikipedia article. Vydora reads it, picks out what matters and turns it into a narrated video with scenes — with the source kept on screen.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#article-form" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-extrabold text-primary-foreground transition-transform hover:-translate-y-0.5">
                Paste your link <ArrowDown className="h-4 w-4" />
              </a>
              <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-bold hover:border-primary">
                <Play className="h-4 w-4" /> My videos
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -left-4 top-6 z-10 hidden w-44 -rotate-6 rounded-2xl border border-border bg-background/95 p-3 shadow-xl animate-float sm:block">
              <div className="flex items-center gap-2 text-[11px] font-bold text-tools-sky"><FileText className="h-3.5 w-3.5" /> wikipedia.org</div>
              <div className="mt-2 space-y-1.5">
                <div className="h-1.5 w-full rounded bg-muted" /><div className="h-1.5 w-4/5 rounded bg-muted" /><div className="h-1.5 w-11/12 rounded bg-tools-sky/60" /><div className="h-1.5 w-3/5 rounded bg-muted" />
              </div>
            </div>
            <div className="overflow-hidden rounded-3xl border-4 border-background shadow-2xl rotate-2 aspect-video">
              <LoopVideo />
            </div>
            <div className="absolute -bottom-4 right-2 inline-flex items-center gap-2 rounded-full bg-tools-orange px-3 py-1.5 text-xs font-extrabold text-background shadow-lg">
              <Wand2 className="h-3.5 w-3.5" /> Made from one link
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <div key={s.title} className="group rounded-2xl border border-border bg-card p-4 transition-transform hover:-translate-y-1">
            <div className="flex items-center gap-3">
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${s.color} text-background transition-transform group-hover:rotate-6`}><s.icon className="h-4 w-4" /></span>
              <span className="text-xs font-bold text-muted-foreground">Step {i + 1}</span>
            </div>
            <h3 className="mt-3 font-display font-bold">{s.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <div className="flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4 text-primary" /> No link handy? Try one of these</div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SAMPLES.map((s) => {
            const on = current.trim() === s.url;
            return (
              <button key={s.url} type="button" onClick={() => onPick(s.url)} aria-pressed={on}
                className={`group relative h-24 overflow-hidden rounded-2xl border-2 text-left transition-all hover:-translate-y-1 ${on ? "border-primary" : "border-transparent"}`}>
                <img src={s.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <span className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
                <span className="absolute bottom-2 left-3 font-display text-sm font-extrabold text-foreground">{s.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
