import { useState } from "react";
import { ArrowDown, ArrowUpRight, Brain, Captions, Castle, Check, Clapperboard, Coins, Eye, ImageIcon, Mic, Music, Plane, Play, Rocket, Sparkles, Wand2, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import reef from "@/assets/create/create-reef.jpg.asset.json";
import rocket from "@/assets/create/create-rocket.jpg.asset.json";
import island from "@/assets/create/create-island.jpg.asset.json";
import c_script from "@/assets/create/card-script.jpg.asset.json";
import c_scenes from "@/assets/create/card-scenes.jpg.asset.json";
import c_narrator from "@/assets/create/card-narrator.jpg.asset.json";
import c_music from "@/assets/create/card-music.jpg.asset.json";
import c_captions from "@/assets/create/card-captions.jpg.asset.json";
import c_atlantis from "@/assets/create/card-atlantis.jpg.asset.json";
import c_mars from "@/assets/create/card-mars.jpg.asset.json";
import c_area51 from "@/assets/create/card-area51.jpg.asset.json";
import c_money from "@/assets/create/card-money.jpg.asset.json";
import c_tokyo from "@/assets/create/card-tokyo.jpg.asset.json";
import c_sleep from "@/assets/create/card-sleep.jpg.asset.json";

const SCENES = [
  { img: reef.url, kind: "AI documentary", title: "A city beneath the sea", topic: "A glowing underwater city where jellyfish light up the streets", time: "0:20" },
  { img: rocket.url, kind: "Space story", title: "Somewhere beyond Earth", topic: "The first explorers arriving on a pink planet with two moons", time: "0:45" },
  { img: island.url, kind: "Fantasy tale", title: "A world above the clouds", topic: "A floating island with waterfalls and a mysterious castle above the clouds", time: "1:00" },
];
const PIECES = [
  { icon: Wand2, label: "Script", img: c_script.url, note: "Written for you", tone: "bg-accent" },
  { icon: ImageIcon, label: "Scenes", img: c_scenes.url, note: "Picture by picture", tone: "bg-tools-sky" },
  { icon: Mic, label: "Narrator", img: c_narrator.url, note: "A voice you pick", tone: "bg-tools-pink" },
  { icon: Music, label: "Music", img: c_music.url, note: "Matched to the mood", tone: "bg-tools-lilac" },
  { icon: Captions, label: "Captions", img: c_captions.url, note: "Words on screen", tone: "bg-tools-orange" },
];
const IDEAS = [
  { icon: Castle, label: "Lost worlds", img: c_atlantis.url, topic: "The lost city of Atlantis: myth or memory?", tone: "bg-tools-sky" },
  { icon: Rocket, label: "Space", img: c_mars.url, topic: "What daily life on a Mars colony in 2050 would be like", tone: "bg-tools-pink" },
  { icon: Eye, label: "Mysteries", img: c_area51.url, topic: "What really happens inside Area 51", tone: "bg-tools-lilac" },
  { icon: Coins, label: "Money", img: c_money.url, topic: "How compound interest quietly makes people rich", tone: "bg-accent" },
  { icon: Plane, label: "Travel", img: c_tokyo.url, topic: "24 hours in Tokyo: the city that never stops", tone: "bg-tools-orange" },
  { icon: Brain, label: "Wellbeing", img: c_sleep.url, topic: "Why your brain needs sleep more than food", tone: "bg-primary" },
];
const SPANS = ["lg:col-span-4", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-6"];
// Each idea card has its own layout: side photo, photo backdrop, top photo, etc.
const IDEA_LAYOUT = ["flex-col sm:flex-row", "flex-col justify-end", "flex-col", "flex-col justify-end", "flex-col-reverse", "flex-col sm:flex-row-reverse"];
const IDEA_IMG = ["h-48 sm:h-auto sm:w-1/2", "!absolute inset-0", "h-40 m-3 rounded-[1.25rem]", "!absolute inset-0", "h-40 m-3 rounded-[1.25rem] rounded-bl-[4rem]", "h-48 sm:h-auto sm:w-[45%]"];
const MARQUEE = ["Ideas into documentaries", "Questions into explainers", "Stories into adventures", "Facts into must-watch videos", "Curiosity into channels"];
const BARS = [40, 70, 55, 90, 35, 65, 80, 45, 60, 95, 50, 75, 30, 85, 55, 70, 40, 90, 60, 45, 80, 35, 65, 50];

export default function CreateHero({ onPick, current }: { onPick: (topic: string) => void; current: string }) {
  const [selected, setSelected] = useState(0);
  const scene = SCENES[selected] ?? SCENES[0];
  return (
    <>
      <section aria-label="Create video introduction" className="tools-hero-grid relative -mx-4 border-b border-border/60 px-4 sm:-mx-8 sm:px-8">
        <div className="relative grid items-center gap-14 py-10 lg:grid-cols-[0.95fr_1.05fr] lg:py-14">
          <div className="relative z-10">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-accent">
              <Clapperboard className="h-3.5 w-3.5" /> Create video
            </p>
            <h1 className="max-w-2xl font-display text-5xl font-extrabold leading-[0.94] tracking-[-0.045em] sm:text-6xl xl:text-[5rem]">
              One idea in.
              <span className="mt-2 block text-primary">A whole video out.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted-foreground">
              Describe your story in a sentence. Vydora writes the script, paints every scene, adds a narrator, music and captions.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 rounded-full px-7 shadow-elevated">
                <a href="#create-form"><WandSparkles className="h-4 w-4" />Start my video</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-foreground/20 px-7">
                <a href="#idea-inspiration">Browse ideas<ArrowDown className="h-4 w-4" /></a>
              </Button>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent" />No editing experience needed</span>
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent" />Ready for YouTube</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[620px] pb-14 pt-6 lg:pb-10">
            <div className="absolute left-[4%] top-[2%] h-[80%] w-[88%] rotate-6 rounded-[2rem] bg-accent" />
            <div className="absolute -right-6 top-10 h-24 w-24 rounded-full border-[16px] border-tools-sky motion-safe:animate-[float_5s_ease-in-out_infinite]" />
            <div className="relative ml-[3%] w-[91%] -rotate-2 overflow-hidden rounded-[1.75rem] border-2 border-foreground/15 bg-card transition-transform duration-500 hover:rotate-0">
              <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
                <span className="flex items-center gap-2 text-xs font-bold"><span className="h-2 w-2 animate-pulse-dot rounded-full bg-primary" />NOW CREATING</span>
                <div className="flex gap-1.5" role="group" aria-label="Choose scene artwork">
                  {SCENES.map((s, i) => (
                    <button key={s.title} type="button" aria-label={s.title} aria-pressed={selected === i} onClick={() => setSelected(i)}
                      className={`h-7 w-7 rounded-full text-[10px] font-extrabold transition-colors ${selected === i ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative aspect-video overflow-hidden">
                <img key={scene.img} src={scene.img} alt={scene.title} className="h-full w-full object-cover motion-safe:animate-kenburns" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 rounded-xl border border-foreground/10 bg-background/90 p-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">{scene.kind}</p>
                    <p className="mt-1 font-display text-lg font-bold sm:text-xl">{scene.title}</p>
                  </div>
                  <Button size="sm" onClick={() => onPick(scene.topic)} className="shrink-0 rounded-full"><Play className="h-3.5 w-3.5 fill-current" />Make this story</Button>
                </div>
              </div>
              <div className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3">
                <div className="flex h-7 items-center gap-1 overflow-hidden" aria-hidden>
                  {BARS.map((h, i) => <span key={i} className="tools-wave-bar w-1 shrink-0 rounded-full bg-primary/80" style={{ height: `${h}%`, animationDelay: `${i * -70}ms` }} />)}
                </div>
                <span className="text-xs font-semibold tabular-nums text-muted-foreground">{scene.time}</span>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 flex -rotate-6 items-center gap-3 rounded-2xl bg-foreground px-4 py-3 text-background motion-safe:animate-[float_4s_ease-in-out_infinite]">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Sparkles className="h-5 w-5" /></span>
              <div><p className="text-xs font-medium opacity-70">From one sentence</p><p className="font-display text-sm font-bold">Script. Scenes. Sound. Done.</p></div>
            </div>
            <div className="absolute -bottom-1 right-0 hidden rotate-3 grid-cols-3 gap-1 rounded-xl border border-border bg-card p-2 sm:grid">
              {SCENES.map((s, i) => <img key={s.img} src={s.img} alt="" className={`h-16 w-14 rounded-lg object-cover ${i === 1 ? "-translate-y-2" : ""}`} />)}
            </div>
          </div>
        </div>
      </section>

      <div className="marquee -mx-4 overflow-hidden bg-accent py-3 text-accent-foreground sm:-mx-8" aria-hidden>
        <div className="marquee-track animate-marquee-left" style={{ animationDuration: "32s" }}>
          {[0, 1].map((c) => <div key={c} className="flex shrink-0 items-center">{MARQUEE.map((m) => <span key={`${c}-${m}`} className="flex items-center whitespace-nowrap font-display text-sm font-extrabold uppercase tracking-wider"><span className="px-6">{m}</span><Sparkles className="h-4 w-4" /></span>)}</div>)}
        </div>
      </div>

      <section className="mt-14" aria-labelledby="whats-included">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-primary">Everything included</p>
        <h2 id="whats-included" className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Five parts. Zero effort.</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {PIECES.map((p, i) => {
            const label = <><p className="font-display text-lg font-extrabold">{p.label}</p><p className="text-xs font-semibold opacity-80">{p.note}</p></>;
            const img = (cls: string) => <img src={p.img} alt={p.label} loading="lazy" className={`object-cover transition-transform duration-700 group-hover:scale-105 ${cls}`} />;
            const base = "group relative overflow-hidden text-accent-foreground transition-transform duration-500 hover:-translate-y-1";
            if (i === 0) return <div key={p.label} className={`${base} flex min-h-[16rem] flex-col justify-end rounded-[1.5rem]`}>{img("absolute inset-0 h-full w-full")}<div className={`relative m-3 rounded-2xl p-4 ${p.tone}`}>{label}</div></div>;
            if (i === 1) return <div key={p.label} className={`${base} flex flex-col rounded-[1.5rem] ${p.tone}`}><div className="overflow-hidden">{img("h-36 w-full")}</div><div className="p-4">{label}</div></div>;
            if (i === 2) return <div key={p.label} className={`${base} flex flex-col items-center rounded-[1.5rem] p-5 text-center ${p.tone}`}><div className="h-28 w-28 overflow-hidden rounded-full border-4 border-background">{img("h-full w-full")}</div><div className="mt-4">{label}</div></div>;
            if (i === 3) return <div key={p.label} className={`${base} flex flex-col rounded-[1.5rem] ${p.tone}`}><div className="p-4">{label}</div><div className="mx-3 mb-3 mt-auto overflow-hidden rounded-[1rem] rounded-tr-[3rem]">{img("h-36 w-full")}</div></div>;
            return <div key={p.label} className={`${base} col-span-2 rounded-[1.5rem] bg-card p-3 sm:col-span-1`}><div className="rotate-[-3deg] overflow-hidden rounded-lg border-[6px] border-b-[28px] border-foreground transition-transform duration-500 group-hover:rotate-0">{img("h-36 w-full")}</div><div className={`mt-3 rounded-xl p-3 ${p.tone}`}>{label}</div></div>;
          })}
        </div>
      </section>

      <section className="mt-14 scroll-mt-24" id="idea-inspiration" aria-labelledby="idea-heading">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-primary">Ideas that work well</p>
            <h2 id="idea-heading" className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Need a spark? Start here.</h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">Tap any idea to drop it straight into your video.</p>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {IDEAS.map((idea, n) => {
            const on = current.trim() === idea.topic;
            return (
              <button key={idea.label} type="button" aria-pressed={on} onClick={() => onPick(idea.topic)}
                className={`group relative flex min-h-[17rem] overflow-hidden rounded-[1.75rem] text-left text-accent-foreground transition-transform duration-500 hover:-translate-y-1 ${idea.tone} ${SPANS[n]} ${IDEA_LAYOUT[n]} ${on ? "outline outline-4 outline-offset-4 outline-primary" : ""}`}>
                <span className={`relative block shrink-0 overflow-hidden ${IDEA_IMG[n]}`}>
                  <img src={idea.img} alt={idea.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </span>
                <span className={`relative flex flex-col p-6 ${n === 1 || n === 3 ? "m-3 mt-28 rounded-2xl p-5 " + idea.tone : "flex-1"}`}>
                  <span className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-background text-foreground"><idea.icon className="h-5 w-5" /></span>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.2em]">{String(n + 1).padStart(2, "0")} · {idea.label}</span>
                  </span>
                  <span className={`mt-5 max-w-md font-display font-extrabold leading-[1.05] tracking-tight ${n === 0 || n === 5 ? "text-3xl" : "text-2xl"}`}>{idea.topic}</span>
                  <span className="mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-background px-4 py-2 pt-2 [margin-top:max(1.25rem,auto)] text-xs font-extrabold text-foreground">
                    {on ? "Selected" : "Use this idea"}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
