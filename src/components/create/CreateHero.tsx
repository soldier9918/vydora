import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Brain, Captions, Castle, Coins, Eye, ImageIcon, Mic, Music, Play, Plane, Rocket, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import reef from "@/assets/create/create-reef.jpg.asset.json";
import rocket from "@/assets/create/create-rocket.jpg.asset.json";
import island from "@/assets/create/create-island.jpg.asset.json";

const SCENES = [
  { img: reef.url, title: "A city beneath the sea", topic: "A glowing underwater city where jellyfish light up the streets", tone: "bg-tools-sky", time: "0:00" },
  { img: rocket.url, title: "Somewhere beyond Earth", topic: "The first explorers arriving on a pink planet with two moons", tone: "bg-tools-pink", time: "0:20" },
  { img: island.url, title: "A world above the clouds", topic: "A floating island with waterfalls and a mysterious castle above the clouds", tone: "bg-accent", time: "0:40" },
];
const PIECES = [
  { icon: Wand2, label: "Script", note: "Written for you", tone: "text-accent" },
  { icon: ImageIcon, label: "Scenes", note: "Picture by picture", tone: "text-tools-sky" },
  { icon: Mic, label: "Narrator", note: "A voice you pick", tone: "text-tools-pink" },
  { icon: Music, label: "Music", note: "Matched to the mood", tone: "text-tools-lilac" },
  { icon: Captions, label: "Captions", note: "Words on screen", tone: "text-tools-orange" },
];
const IDEAS = [
  { icon: Castle, label: "Lost worlds", topic: "The lost city of Atlantis: myth or memory?", tone: "text-tools-sky" },
  { icon: Rocket, label: "Space", topic: "What daily life on a Mars colony in 2050 would be like", tone: "text-tools-pink" },
  { icon: Eye, label: "Mysteries", topic: "What really happens inside Area 51", tone: "text-tools-lilac" },
  { icon: Coins, label: "Money", topic: "How compound interest quietly makes people rich", tone: "text-accent" },
  { icon: Plane, label: "Travel", topic: "24 hours in Tokyo: the city that never stops", tone: "text-tools-orange" },
  { icon: Brain, label: "Wellbeing", topic: "Why your brain needs sleep more than food", tone: "text-tools-sky" },
];

function useTypewriter(texts: string[]) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setN(texts[i].length); return; }
    const full = texts[i];
    const t = setTimeout(() => {
      if (n < full.length) setN(n + 1);
      else { setN(0); setI((i + 1) % texts.length); }
    }, n < full.length ? 45 : 1800);
    return () => clearTimeout(t);
  }, [i, n, texts]);
  return { text: texts[i].slice(0, n), index: i };
}

const TYPED = SCENES.map((s) => s.topic);

export default function CreateHero({ onPick, current }: { onPick: (topic: string) => void; current: string }) {
  const [selected, setSelected] = useState(0);
  const scene = SCENES[selected] ?? SCENES[0];
  const typed = useTypewriter(TYPED);
  return (
    <>
      {/* Poster grid: flat colour blocks separated by thick gutters */}
      <section aria-label="Create video introduction" className="grid gap-3 rounded-[1.75rem] border-2 border-border bg-card p-3 text-accent-foreground lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl bg-accent p-6 sm:p-9 lg:col-span-7 lg:row-span-2">
          <p className="text-xs font-extrabold uppercase tracking-widest">Create video · Studio</p>
          <h1 className="mt-4 font-display text-[2.6rem] font-extrabold uppercase leading-[0.92] tracking-tight sm:text-7xl lg:text-[5.2rem]">
            Type it.<br /><span className="text-primary">Watch it.</span><br />Share it.
          </h1>
          <p className="mt-5 max-w-md text-sm font-semibold sm:text-base">One sentence becomes a finished video with a script, scenes, a narrator, music and captions.</p>
          <Button asChild className="mt-6 rounded-none border-2 border-background bg-background px-6 text-foreground shadow-[5px_5px_0_hsl(var(--primary))] hover:bg-background/90">
            <a href="#create-form">Start my video<ArrowDown className="h-4 w-4" /></a>
          </Button>
          <span className="absolute right-5 top-5 hidden rotate-6 rounded-full bg-primary px-5 py-2 text-xs font-extrabold uppercase text-primary-foreground sm:block">Flagship</span>
        </div>

        <div className="overflow-hidden rounded-2xl bg-background lg:col-span-5">
          <div className="relative">
            <img key={scene.img} src={scene.img} alt={scene.title} className="aspect-[16/10] w-full object-cover motion-safe:animate-kenburns" />
            <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-extrabold uppercase text-primary-foreground"><span className="h-2 w-2 rounded-full bg-primary-foreground create-caret" />Preview</span>
          </div>
          <div className={`flex items-center justify-between gap-3 p-4 ${scene.tone}`}>
            <p className="font-display text-lg font-extrabold leading-tight">{scene.title}</p>
            <Button size="sm" onClick={() => onPick(scene.topic)} className="shrink-0 rounded-none bg-foreground text-background hover:bg-foreground/90">Make this story<ArrowUpRight className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="rounded-2xl bg-tools-lilac p-5 lg:col-span-5">
          <p className="text-xs font-extrabold uppercase tracking-widest">Your idea</p>
          <p className="mt-2 min-h-[3.5rem] rounded-lg bg-background p-3 font-mono text-sm text-foreground" aria-hidden>
            {typed.text}<span className="create-caret text-primary">▍</span>
          </p>
          <p className="mt-2 text-xs font-semibold">Any idea works: a history, a mystery, a how-to or a whole new world.</p>
        </div>

        {/* Storyboard timeline */}
        <div className="rounded-2xl bg-background p-4 text-foreground lg:col-span-12">
          <div className="mb-3 flex items-center justify-between text-xs font-extrabold uppercase tracking-widest">
            <span className="flex items-center gap-2"><Play className="h-4 w-4 text-primary" />Storyboard</span>
            <span className="text-muted-foreground">Tap a scene</span>
          </div>
          <div className="relative grid grid-cols-3 gap-2" role="group" aria-label="Choose scene artwork">
            <span aria-hidden className="create-playhead pointer-events-none absolute -bottom-1 -top-1 z-10 w-1 rounded bg-primary" />
            {SCENES.map((s, i) => (
              <button
                key={s.title}
                type="button"
                aria-label={s.title}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
                className={`group overflow-hidden rounded-lg border-4 text-left transition-transform hover:-translate-y-1 ${selected === i ? "border-primary" : "border-border"}`}
              >
                <img src={s.img} alt="" className="aspect-[16/7] w-full object-cover" />
                <span className={`flex items-center justify-between px-2 py-1 text-[11px] font-extrabold text-accent-foreground ${s.tone}`}><span>{String(i + 1).padStart(2, "0")}</span><span>{s.time}</span></span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:col-span-12">
            {PIECES.map((p) => (
              <div key={p.label} className="group flex items-center gap-3 rounded-2xl border border-border bg-background p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/30">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-card transition-transform duration-300 group-hover:-rotate-6 ${p.tone}`}><p.icon className="h-5 w-5" /></span>
                <span><span className="block font-display text-sm font-bold text-foreground">{p.label}</span><span className="block text-xs text-muted-foreground">{p.note}</span></span>
              </div>
            ))}
          </div>
      </section>

      <section className="mt-10" aria-labelledby="idea-inspiration">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-primary">Ideas that work well</p>
        <h2 id="idea-inspiration" className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Need a spark? Start here.</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {IDEAS.map((idea, n) => {
            const on = current.trim() === idea.topic;
            return (
              <button
                key={idea.label}
                type="button"
                aria-pressed={on}
                onClick={() => onPick(idea.topic)}
                className={`group relative flex min-h-[12rem] flex-col overflow-hidden rounded-[1.5rem] border bg-card p-5 text-left transition-all duration-500 hover:-translate-y-1 hover:border-foreground/30 ${on ? "border-primary" : "border-border"}`}
              >
                <span className="flex items-center justify-between">
                  <span className={`grid h-11 w-11 place-items-center rounded-xl border border-border bg-background transition-transform duration-300 group-hover:-rotate-6 ${idea.tone}`}><idea.icon className="h-5 w-5" /></span>
                  <span className="text-[10px] font-bold tabular-nums tracking-[0.2em] text-muted-foreground">{String(n + 1).padStart(2, "0")}</span>
                </span>
                <span className={`mt-5 text-[10px] font-extrabold uppercase tracking-[0.2em] ${idea.tone}`}>{idea.label}</span>
                <span className="mt-1.5 font-display text-base font-bold leading-snug text-foreground">{idea.topic}</span>
                <span className="mt-auto inline-flex items-center gap-2 pt-4 text-xs font-extrabold text-foreground">
                  {on ? "Selected" : "Use this idea"}
                  <span className={`grid h-7 w-7 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-1 group-hover:-rotate-12 ${on ? "bg-primary text-primary-foreground" : "bg-foreground text-background"}`}><ArrowUpRight className="h-3.5 w-3.5" /></span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
