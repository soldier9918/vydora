import { useState } from "react";
import { ArrowDown, ArrowUpRight, Captions, Clapperboard, ImageIcon, Mic, Music, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import reef from "@/assets/create/create-reef.jpg.asset.json";
import rocket from "@/assets/create/create-rocket.jpg.asset.json";
import island from "@/assets/create/create-island.jpg.asset.json";

const SCENES = [
  { img: reef.url, title: "A city beneath the sea", line: "Deep below the surface, a city of light awakens.", topic: "A glowing underwater city where jellyfish light up the streets", tone: "bg-tools-sky text-accent-foreground", icon: "01" },
  { img: rocket.url, title: "Somewhere beyond Earth", line: "Two moons. One rocket. An entirely new beginning.", topic: "The first explorers arriving on a pink planet with two moons", tone: "bg-tools-lilac text-accent-foreground", icon: "02" },
  { img: island.url, title: "A world above the clouds", line: "An island in the sky. A castle full of secrets.", topic: "A floating island with waterfalls and a mysterious castle above the clouds", tone: "bg-accent text-accent-foreground", icon: "03" },
];
const PIECES = [
  { icon: Wand2, label: "Script", color: "text-accent" },
  { icon: ImageIcon, label: "Scenes", color: "text-tools-sky" },
  { icon: Mic, label: "Narrator", color: "text-tools-pink" },
  { icon: Music, label: "Music", color: "text-tools-lilac" },
  { icon: Captions, label: "Captions", color: "text-primary" },
];
const IDEAS = [
  { label: "Lost worlds", topic: "The lost city of Atlantis: myth or memory?" },
  { label: "Space", topic: "What daily life on a Mars colony in 2050 would be like" },
  { label: "Mysteries", topic: "What really happens inside Area 51" },
  { label: "Money", topic: "How compound interest quietly makes people rich" },
  { label: "Travel", topic: "24 hours in Tokyo: the city that never stops" },
  { label: "Wellbeing", topic: "Why your brain needs sleep more than food" },
];

export default function CreateHero({ onPick, current }: { onPick: (topic: string) => void; current: string }) {
  const [selected, setSelected] = useState(0);
  const scene = SCENES[selected] ?? SCENES[0];
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-primary text-primary-foreground" aria-label="Create video introduction">
        <div className="pointer-events-none absolute inset-0 opacity-10 [background-image:repeating-linear-gradient(135deg,hsl(var(--background))_0_2px,transparent_2px_22px)]" />
        <div className="relative grid gap-9 p-6 sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <span className="inline-flex -rotate-2 items-center gap-2 rounded-full bg-background px-3 py-1 text-xs font-extrabold uppercase text-foreground">
              <Clapperboard className="h-4 w-4" />Create video
            </span>
            <h1 className="mt-5 font-display text-[2rem] font-extrabold leading-[1.1] tracking-normal sm:text-5xl sm:leading-[1.08] lg:text-6xl">
              Your idea.<br className="hidden sm:block" /> <span className="inline-block -rotate-2 whitespace-nowrap rounded-lg bg-background px-1.5 text-primary sm:px-2">The main event.</span>
            </h1>
            <p className="mt-5 max-w-sm text-sm font-medium leading-relaxed text-primary-foreground sm:text-base">
              A story, a curiosity, a whole new world. Turn it into a video with scenes, narration, music and captions.
            </p>
            <Button asChild className="mt-6 rounded-full bg-accent px-6 text-accent-foreground shadow-[4px_4px_0_hsl(var(--background))] hover:bg-accent/90">
              <a href="#create-form">Make it happen<ArrowDown className="h-4 w-4" /></a>
            </Button>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative rotate-2 overflow-hidden rounded-2xl border-4 border-background shadow-[10px_10px_0_hsl(var(--background))]">
              <img key={scene.img} src={scene.img} alt={scene.title} className="aspect-[16/11] w-full object-cover motion-safe:animate-kenburns" />
              <span className="absolute left-3 top-3 rounded-full bg-background px-3 py-1 text-[11px] font-extrabold uppercase text-foreground">Original scene artwork</span>
            </div>
            <div className="mt-5 flex items-center justify-center gap-2" role="group" aria-label="Choose scene artwork">
              {SCENES.map((s, i) => (
                <Button
                  key={s.title}
                  size="icon"
                  variant="outline"
                  aria-label={s.title}
                  aria-pressed={selected === i}
                  onClick={() => setSelected(i)}
                  className={selected === i ? "border-background bg-background text-primary hover:bg-background" : "border-primary-foreground/60 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"}
                >
                  {s.icon}
                </Button>
              ))}
            </div>
            <span className="absolute -left-2 top-12 hidden -rotate-6 animate-float items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-extrabold text-accent-foreground sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5" />Scenes + narration
            </span>
            <span className="absolute -right-3 bottom-28 hidden rotate-3 animate-float items-center gap-1 rounded-full bg-tools-sky px-3 py-1 text-xs font-extrabold text-accent-foreground sm:inline-flex">
              Made in minutes
            </span>
          </div>
        </div>
      </section>

      <section className={`mt-4 flex flex-col justify-between gap-5 rounded-2xl px-5 py-5 sm:flex-row sm:items-center sm:px-7 ${scene.tone}`}>
        <div>
          <p className="text-xs font-bold uppercase">Imagine this</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-normal">{scene.title}</h2>
          <p className="mt-2 text-sm">{scene.line}</p>
        </div>
        <Button variant="outline" onClick={() => onPick(scene.topic)} className="shrink-0 border-accent-foreground bg-background text-foreground hover:bg-background">
          Make this story<ArrowUpRight className="h-4 w-4" />
        </Button>
      </section>

      <div className="mt-4 grid grid-cols-3 gap-y-5 border-b border-border py-6 sm:grid-cols-5">
        {PIECES.map((p) => (
          <span key={p.label} className="flex items-center justify-center gap-2 text-xs font-bold sm:text-sm">
            <p.icon className={`h-5 w-5 ${p.color}`} />{p.label}
          </span>
        ))}
      </div>

      <section className="mt-8" aria-labelledby="idea-inspiration">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="idea-inspiration" className="flex items-center gap-2 text-xl font-extrabold tracking-normal">
            <Sparkles className="h-5 w-5 text-accent" />What’s your next story?
          </h2>
          <span className="text-xs text-muted-foreground">A little inspiration</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {IDEAS.map((idea) => (
            <Button
              key={idea.label}
              variant="outline"
              aria-pressed={current.trim() === idea.topic}
              onClick={() => onPick(idea.topic)}
              className={`h-12 justify-between px-3 ${current.trim() === idea.topic ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card"}`}
            >
              {idea.label}<ArrowUpRight className="h-4 w-4" />
            </Button>
          ))}
        </div>
      </section>
    </>
  );
}
