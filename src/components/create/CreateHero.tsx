import { ArrowDown, Captions, Clapperboard, ImageIcon, Mic, Music, Sparkles, Wand2 } from "lucide-react";
import reef from "@/assets/create/create-reef.jpg.asset.json";
import rocket from "@/assets/create/create-rocket.jpg.asset.json";
import island from "@/assets/create/create-island.jpg.asset.json";
import titanic from "@/assets/reel-titanic.jpg";
import mars from "@/assets/reel-mars.jpg";
import area51 from "@/assets/reel-area51.jpg";
import atlantis from "@/assets/reel-atlantis.jpg";
import haunted from "@/assets/reel-haunted.jpg";
import stocks from "@/assets/reel-stocks.jpg";
import sleep from "@/assets/reel-sleep.jpg";
import crime from "@/assets/reel-crime.jpg";
import tokyo from "@/assets/reel-tokyo.jpg";
import gym from "@/assets/reel-gym.jpg";

const IDEAS = [
  { label: "Titanic", topic: "The real reason the Titanic sank in under three hours", img: titanic },
  { label: "Area 51", topic: "What really happens inside Area 51", img: area51 },
  { label: "Atlantis", topic: "The lost city of Atlantis: myth or memory?", img: atlantis },
  { label: "Mars colony", topic: "What daily life on a Mars colony in 2050 would be like", img: mars },
  { label: "Haunted places", topic: "The most haunted places on Earth and the stories behind them", img: haunted },
  { label: "Money", topic: "How compound interest quietly makes people rich", img: stocks },
  { label: "True crime", topic: "The heist that fooled the whole world", img: crime },
  { label: "Sleep", topic: "Why your brain needs sleep more than food", img: sleep },
  { label: "Tokyo", topic: "24 hours in Tokyo: the city that never stops", img: tokyo },
  { label: "Fitness", topic: "The 5 habits of people who never skip the gym", img: gym },
];

const PIECES = [
  { icon: Wand2, label: "Script", color: "text-tools-sky" },
  { icon: ImageIcon, label: "Scenes", color: "text-tools-orange" },
  { icon: Mic, label: "Narrator", color: "text-tools-pink" },
  { icon: Music, label: "Music", color: "text-tools-lilac" },
  { icon: Captions, label: "Captions", color: "text-primary" },
];

const TAG_COLORS = ["bg-primary", "bg-tools-orange", "bg-tools-pink", "bg-tools-lilac", "bg-tools-sky"];

function Scene({ img, lines, tag, tagColor, delay = 0, big = false }: { img: string; lines: string[]; tag: string; tagColor: string; delay?: number; big?: boolean }) {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <img src={img} alt="" className="create-drift absolute inset-0 h-full w-full object-cover" style={{ animationDelay: `${-delay}s` }} />
      <span className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
      <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-extrabold text-background ${tagColor}`}>{tag}</span>
      <div className={`absolute inset-x-3 ${big ? "bottom-6" : "bottom-4"}`}>
        {lines.map((l, i) => (
          <p key={l} className={`create-caption absolute bottom-0 left-0 right-0 font-display font-extrabold leading-tight text-foreground ${big ? "text-2xl sm:text-3xl" : "text-sm"} ${i ? "opacity-0" : ""}`} style={{ animationDelay: `${i * 4 + delay}s` }}>{l}</p>
        ))}
      </div>
      <span className="absolute inset-x-0 bottom-0 h-1 bg-foreground/10"><span className="create-progress create-rainbow block h-full" style={{ animationDelay: `${-delay}s` }} /></span>
    </div>
  );
}

export default function CreateHero({ onPick, current }: { onPick: (topic: string) => void; current: string }) {
  const row = [...IDEAS, ...IDEAS];
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] border border-border bg-card">
        <div aria-hidden className="create-rainbow absolute inset-x-0 top-0 h-1.5" />
        <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-tools-sky/20 blur-3xl animate-pulse-glow" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 right-10 h-72 w-72 rounded-full bg-tools-orange/20 blur-3xl animate-pulse-glow" />
        <div aria-hidden className="tools-hero-grid absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-primary/25 blur-3xl animate-pulse-glow" />
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-tools-lilac/20 blur-3xl animate-pulse-glow" />
        <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1.05fr_1fr] lg:p-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-primary">
              <Clapperboard className="h-3.5 w-3.5" /> Create video
            </span>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[0.98] sm:text-6xl">
              Type an idea.<br />
              <span className="bg-gradient-to-r from-primary via-tools-pink to-tools-orange bg-clip-text text-transparent">Get a whole video.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">Describe your idea. AI writes the script, then makes the scenes, narrator, music and captions — ready for YouTube in Minutes.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {PIECES.map((p, i) => (
                <span key={p.label} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs font-bold backdrop-blur animate-float" style={{ animationDelay: `${i * 0.3}s` }}>
                  <p.icon className={`h-3.5 w-3.5 ${p.color}`} /> {p.label}
                </span>
              ))}
            </div>
            <a href="#create-form" className="mt-7 inline-flex items-center gap-2 rounded-full create-rainbow px-6 py-3 text-sm font-extrabold text-primary-foreground shadow-[0_15px_40px_-15px_hsl(var(--primary))] transition-transform hover:-translate-y-0.5">
              Start creating <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          <div className="create-rainbow rounded-[1.8rem] p-[3px] shadow-[0_30px_80px_-30px_hsl(var(--tools-pink))]">
            <div className="grid h-64 grid-cols-3 grid-rows-2 gap-2 rounded-[1.65rem] bg-card p-2 sm:h-80 lg:h-[27rem]">
              <div className="relative col-span-2 row-span-2 overflow-hidden rounded-3xl">
                <Scene big img={reef.url} tag="● Scene 1" tagColor="bg-tools-pink" lines={["Deep under the sea…", "a city of light is waking up."]} />
              </div>
              <div className="overflow-hidden rounded-2xl"><Scene img={rocket.url} tag="Scene 2" tagColor="bg-tools-orange" delay={2} lines={["Next stop: a new planet", "Two moons. One rocket."]} /></div>
              <div className="overflow-hidden rounded-2xl"><Scene img={island.url} tag="Scene 3" tagColor="bg-tools-lilac" delay={5} lines={["Floating islands", "Where the castle waits"]} /></div>
            </div>
          </div>
        </div>
        <div className="relative hidden border-t border-border sm:block">
          <div className="grid grid-cols-3 divide-x divide-border text-center">
            {[["1", "idea is all it takes"], ["5", "things made for you"], ["0", "editing skills needed"]].map(([n, t]) => (
              <div key={t} className="p-4"><span className={`font-display text-2xl font-extrabold ${["text-tools-orange","text-tools-pink","text-tools-sky"][Number(n) % 3]}`}>{n}</span> <span className="text-sm text-muted-foreground">{t}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Sparkles className="h-4 w-4 text-primary" /> Stuck for an idea? Tap one</h2>
          <span className="hidden text-xs text-muted-foreground sm:block">Hover to pause</span>
        </div>
        <div className="marquee marquee-mask mt-3 overflow-hidden">
          <div className="marquee-track animate-marquee-left flex gap-3 py-1">
            {row.map((s, i) => {
              const on = current.trim() === s.topic;
              return (
                <button key={i} type="button" onClick={() => onPick(s.topic)} aria-pressed={on} aria-hidden={i >= IDEAS.length || undefined} tabIndex={i >= IDEAS.length ? -1 : 0}
                  className={`group relative h-28 w-48 shrink-0 overflow-hidden rounded-2xl border-2 text-left transition-transform hover:-translate-y-1 ${on ? "border-primary" : "border-transparent"}`}>
                  <img src={s.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent" />
                  <span className={`absolute bottom-2 left-3 rounded-full px-2.5 py-0.5 font-display text-xs font-extrabold text-background ${TAG_COLORS[i % TAG_COLORS.length]}`}>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
