import { useState } from "react";
import { ArrowDown, ArrowUpRight, Captions, Clapperboard, ImageIcon, Mic, Music, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import reef from "@/assets/create/create-reef.jpg.asset.json";
import rocket from "@/assets/create/create-rocket.jpg.asset.json";
import island from "@/assets/create/create-island.jpg.asset.json";

const SCENES = [
  { img: reef.url, title: "A city beneath the sea", line: "Deep below the surface, a city of light awakens.", topic: "A glowing underwater city where jellyfish light up the streets", tone: "bg-tools-sky text-accent-foreground", icon: "01" },
  { img: rocket.url, title: "Somewhere beyond Earth", line: "Two moons. One rocket. An entirely new beginning.", topic: "The first explorers arriving on a pink planet with two moons", tone: "bg-primary text-primary-foreground", icon: "02" },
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
      <header className="border-t-2 border-accent pt-6">
        <div className="flex items-center justify-between gap-4 text-xs font-extrabold uppercase">
          <span className="flex items-center gap-2 text-accent"><Clapperboard className="h-5 w-5" />Vydora / Create video</span>
          <span className="hidden text-muted-foreground sm:block">The start of something worth watching</span>
        </div>
        <div className="mt-7 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-normal sm:text-6xl lg:text-7xl">Your idea.<br /><span className="text-primary">The main event.</span></h1>
          <div className="max-w-sm lg:pb-2">
            <p className="text-base leading-relaxed text-muted-foreground">A story, a curiosity, a whole new world. Turn it into a video with scenes, narration, music and captions.</p>
            <Button asChild className="mt-5 bg-accent text-accent-foreground hover:bg-accent/90"><a href="#create-form">Make it happen<ArrowDown className="h-4 w-4" /></a></Button>
          </div>
        </div>
      </header>

      <section className="mt-8" aria-label="Original scene inspiration">
        <div className="relative aspect-[16/7] overflow-hidden bg-card sm:aspect-[16/6]">
          <img key={scene.img} src={scene.img} alt={scene.title} className="h-full w-full object-cover motion-safe:animate-kenburns" />
          <span className="absolute left-4 top-4 bg-background px-3 py-2 text-xs font-bold text-foreground sm:left-6 sm:top-6">Original scene artwork</span>
          <div className="absolute bottom-4 right-4 flex gap-2 sm:bottom-6 sm:right-6" role="group" aria-label="Choose scene artwork">
            {SCENES.map((s, i) => <Button key={s.title} size="icon" variant="outline" aria-label={s.title} aria-pressed={selected === i} onClick={() => setSelected(i)} className={selected === i ? "border-accent bg-accent text-accent-foreground hover:bg-accent" : "border-foreground bg-background text-foreground"}>{s.icon}</Button>)}
          </div>
        </div>
        <div className={`flex flex-col justify-between gap-5 px-5 py-5 sm:flex-row sm:items-center sm:px-7 ${scene.tone}`}>
          <div><p className="text-xs font-bold uppercase">Imagine this</p><h2 className="mt-1 font-display text-2xl font-extrabold tracking-normal">{scene.title}</h2><p className="mt-2 text-sm">{scene.line}</p></div>
          <Button variant="outline" onClick={() => onPick(scene.topic)} className="shrink-0 border-accent-foreground bg-background text-foreground hover:bg-background">Make this story<ArrowUpRight className="h-4 w-4" /></Button>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-y-5 border-b border-border py-6 sm:grid-cols-5">
        {PIECES.map((p) => <span key={p.label} className="flex items-center justify-center gap-2 text-xs font-bold sm:text-sm"><p.icon className={`h-5 w-5 ${p.color}`} />{p.label}</span>)}
      </div>
      <section className="mt-8" aria-labelledby="idea-inspiration">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="idea-inspiration" className="flex items-center gap-2 text-xl font-extrabold tracking-normal"><Sparkles className="h-5 w-5 text-accent" />What’s your next story?</h2><span className="text-xs text-muted-foreground">A little inspiration</span></div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {IDEAS.map((idea) => <Button key={idea.label} variant="outline" aria-pressed={current.trim() === idea.topic} onClick={() => onPick(idea.topic)} className={`h-12 justify-between px-3 ${current.trim() === idea.topic ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card"}`}>{idea.label}<ArrowUpRight className="h-4 w-4" /></Button>)}
        </div>
      </section>
    </>
  );
}
