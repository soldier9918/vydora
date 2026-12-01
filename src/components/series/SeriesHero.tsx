import { useEffect, useRef } from "react";
import { ArrowDown, Layers, Palette, Mic, Repeat, Sparkles } from "lucide-react";
import fishVideo from "@/assets/samples/antarctic-fish-20s.mp4.asset.json";
import fishPoster from "@/assets/samples/antarctic-fish.jpg.asset.json";
import ww2 from "@/assets/reel-ww2.jpg";
import egypt from "@/assets/reel-egypt.jpg";
import vikings from "@/assets/reel-vikings.jpg";
import mars from "@/assets/reel-mars.jpg";
import dino from "@/assets/reel-dino.jpg";
import ocean from "@/assets/reel-ocean.jpg";

const IDEAS = [
  { label: "World War II", topic: "The biggest turning points of World War II", img: ww2 },
  { label: "Ancient Egypt", topic: "The rise and fall of Ancient Egypt", img: egypt },
  { label: "The Vikings", topic: "Who the Vikings really were", img: vikings },
  { label: "Life on Mars", topic: "How humans could live on Mars", img: mars },
  { label: "Dinosaurs", topic: "The age of the dinosaurs, from start to finish", img: dino },
  { label: "Deep ocean", topic: "Mysteries of the deep ocean", img: ocean },
];

const PERKS = [
  { icon: Palette, title: "Same look", text: "One visual style runs through every episode.", color: "bg-tools-lilac" },
  { icon: Mic, title: "Same narrator", text: "Viewers hear a familiar voice each time.", color: "bg-tools-pink" },
  { icon: Repeat, title: "Binge-worthy", text: "Each episode hooks into the next one.", color: "bg-tools-orange" },
];

function LoopVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    try { void v.play()?.catch?.(() => undefined); } catch { /* autoplay not available */ }
  }, []);
  return <video ref={ref} src={fishVideo.url} poster={fishPoster.url} muted loop playsInline preload="metadata" aria-label="Example episode" className="h-full w-full object-cover" />;
}

export default function SeriesHero({ onPick, current }: { onPick: (topic: string) => void; current: string }) {
  const stack = [ww2, egypt, vikings];
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-6 sm:p-10">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-tools-lilac/30 blur-3xl animate-pulse-glow" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-10 h-80 w-80 rounded-full bg-tools-orange/20 blur-3xl animate-pulse-glow" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-tools-lilac px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-background">
              <Layers className="h-3.5 w-3.5" /> Series generator
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl">
              One topic. <span className="bg-gradient-to-r from-tools-lilac via-tools-pink to-tools-orange bg-clip-text text-transparent">A whole series.</span>
            </h1>
            <p className="mt-4 max-w-md text-muted-foreground">Enter a broad topic and Vydora plans a 3 or 5-part series with the same tone, narrator and visual style in every episode — so viewers keep watching.</p>
            <a href="#series-form" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-extrabold text-primary-foreground transition-transform hover:-translate-y-0.5">
              Plan my series <ArrowDown className="h-4 w-4" />
            </a>
          </div>
          <div className="relative mx-auto h-64 w-full max-w-md sm:h-72">
            {stack.map((img, i) => (
              <div key={i} className="absolute overflow-hidden rounded-2xl border-4 border-background shadow-xl aspect-video w-[62%] transition-transform duration-500 hover:-translate-y-2"
                style={{ left: `${i * 6}%`, top: `${i * 9}%`, transform: `rotate(${-8 + i * 4}deg)`, zIndex: i }}>
                <img src={img} alt="" className="h-full w-full object-cover" />
                <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-extrabold">EP {i + 1}</span>
              </div>
            ))}
            <div className="absolute bottom-0 right-0 z-10 aspect-video w-[66%] overflow-hidden rounded-2xl border-4 border-background shadow-2xl rotate-3 animate-float">
              <LoopVideo />
              <span className="absolute left-2 top-2 rounded-full bg-tools-lilac px-2 py-0.5 text-[10px] font-extrabold text-background">EP 4 · playing</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        {PERKS.map((s) => (
          <div key={s.title} className="group rounded-2xl border border-border bg-card p-4 transition-transform hover:-translate-y-1">
            <span className={`grid h-9 w-9 place-items-center rounded-xl ${s.color} text-background transition-transform group-hover:rotate-6`}><s.icon className="h-4 w-4" /></span>
            <h3 className="mt-3 font-display font-bold">{s.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <div className="flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4 text-primary" /> Need an idea? Pick a topic</div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {IDEAS.map((s) => {
            const on = current.trim() === s.topic;
            return (
              <button key={s.label} type="button" onClick={() => onPick(s.topic)} aria-pressed={on}
                className={`group relative h-24 overflow-hidden rounded-2xl border-2 text-left transition-all hover:-translate-y-1 ${on ? "border-primary" : "border-transparent"}`}>
                <img src={s.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <span className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/40 to-transparent" />
                <span className="absolute bottom-2 left-3 font-display text-sm font-extrabold text-foreground">{s.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
