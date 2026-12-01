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
  { icon: Wand2, label: "Script", note: "Written for you", tone: "bg-accent" },
  { icon: ImageIcon, label: "Scenes", note: "Picture by picture", tone: "bg-tools-sky" },
  { icon: Mic, label: "Narrator", note: "A voice you pick", tone: "bg-tools-pink" },
  { icon: Music, label: "Music", note: "Matched to the mood", tone: "bg-tools-lilac" },
  { icon: Captions, label: "Captions", note: "Words on screen", tone: "bg-tools-orange" },
];
const IDEAS = [
  { icon: Castle, label: "Lost worlds", topic: "The lost city of Atlantis: myth or memory?", tone: "bg-tools-sky", tilt: "-rotate-2" },
  { icon: Rocket, label: "Space", topic: "What daily life on a Mars colony in 2050 would be like", tone: "bg-tools-pink", tilt: "rotate-1" },
  { icon: Eye, label: "Mysteries", topic: "What really happens inside Area 51", tone: "bg-tools-lilac", tilt: "-rotate-1" },
  { icon: Coins, label: "Money", topic: "How compound interest quietly makes people rich", tone: "bg-accent", tilt: "rotate-2" },
  { icon: Plane, label: "Travel", topic: "24 hours in Tokyo: the city that never stops", tone: "bg-tools-orange", tilt: "-rotate-2" },
  { icon: Brain, label: "Wellbeing", topic: "Why your brain needs sleep more than food", tone: "bg-tools-sky", tilt: "rotate-1" },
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
              <div key={p.label} className={`group relative overflow-hidden rounded-2xl p-4 transition-transform hover:-translate-y-1 ${p.tone}`}>
                <p.icon aria-hidden className="absolute -bottom-3 -right-3 h-16 w-16 opacity-20 transition-transform group-hover:rotate-12" strokeWidth={2.5} />
                <span className="grid h-9 w-9 place-items-center rounded-full bg-background text-foreground"><p.icon className="h-4 w-4" /></span>
                <p className="mt-3 text-sm font-extrabold">{p.label}</p>
                <p className="text-[11px] font-semibold">{p.note}</p>
              </div>
            ))}
          </div>
      </section>

      <section className="mt-10" aria-labelledby="idea-inspiration">
        <h2 id="idea-inspiration" className="font-display text-2xl font-extrabold uppercase tracking-tight">Stuck? Grab an idea.</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {IDEAS.map((idea, n) => {
            const on = current.trim() === idea.topic;
            return (
              <button
                key={idea.label}
                type="button"
                aria-pressed={on}
                onClick={() => onPick(idea.topic)}
                className={`${idea.tilt} ${idea.tone} group relative flex min-h-[13rem] flex-col overflow-hidden rounded-2xl border-2 border-foreground p-4 text-left text-accent-foreground shadow-[4px_4px_0_hsl(var(--foreground))] transition-transform hover:rotate-0 hover:scale-105 ${on ? "ring-4 ring-primary" : ""}`}
              >
                <span className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-background/15" aria-hidden />
                <idea.icon aria-hidden className="pointer-events-none absolute -bottom-2 -right-2 h-20 w-20 opacity-15 transition-transform group-hover:-rotate-12" strokeWidth={2.5} />
                <span className="relative flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-background text-foreground shadow-[3px_3px_0_hsl(var(--foreground)/0.4)]"><idea.icon className="h-5 w-5" /></span>
                  <span className="font-display text-2xl font-extrabold opacity-40">{String(n + 1).padStart(2, "0")}</span>
                </span>
                <span className="relative mt-3 font-display text-lg font-extrabold leading-tight">{idea.label}</span>
                <span className="relative mt-1 text-xs font-semibold leading-snug">{idea.topic}</span>
                <span className={`relative mt-3 inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${on ? "bg-primary text-primary-foreground" : "bg-background text-foreground"}`}>{on ? "Selected" : "Use this"}<ArrowUpRight className="h-3 w-3" /></span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
