import { useState } from "react";
import { ArrowDown, ArrowUpRight, Brain, Captions, Castle, Check, Clapperboard, Coins, Eye, ImageIcon, Mic, Music, Plane, Play, Rocket, Sparkles, Wand2, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import spaceMain from "@/assets/create/space-main.jpg.asset.json";
import reef from "@/assets/create/create-reef.jpg.asset.json";
import island from "@/assets/create/create-island.jpg.asset.json";
import c_script from "@/assets/create/card-script.jpg.asset.json";
import c_scenes from "@/assets/create/card-scenes.jpg.asset.json";
import c_narrator from "@/assets/create/card-narrator.jpg.asset.json";
import c_music from "@/assets/create/card-music.jpg.asset.json";
import c_captions from "@/assets/create/card-captions.jpg.asset.json";
import c_atlantis from "@/assets/create/card-atlantis.jpg.asset.json";
import galaxy from "@/assets/create/space-galaxy.jpg.asset.json";
import c_mars from "@/assets/create/card-mars.jpg.asset.json";
import c_area51 from "@/assets/create/card-area51.jpg.asset.json";
import c_money from "@/assets/create/card-money.jpg.asset.json";
import c_tokyo from "@/assets/create/card-tokyo.jpg.asset.json";
import c_sleep from "@/assets/create/card-sleep.jpg.asset.json";

const SCENES = [
  { img: spaceMain.url, kind: "Space story", title: "Somewhere beyond Earth", topic: "The first explorers arriving on a red planet with two moons", time: "0:45", chip: "Space", tone: "bg-tools-orange", text: "text-tools-orange" },
  { img: reef.url, kind: "AI documentary", title: "A city beneath the sea", topic: "A glowing underwater city where jellyfish light up the streets", time: "0:20", chip: "Ocean", tone: "bg-tools-sky", text: "text-tools-sky" },
  { img: island.url, kind: "Fantasy tale", title: "A world above the clouds", topic: "A floating island with waterfalls and a mysterious castle above the clouds", time: "1:00", chip: "Sky", tone: "bg-tools-lilac", text: "text-tools-lilac" },
];
const PIECES = [
  { icon: Wand2, label: "Script", img: c_script.url, note: "Written for you", tone: "bg-accent", text: "text-accent" },
  { icon: ImageIcon, label: "Scenes", img: c_scenes.url, note: "Picture by picture", tone: "bg-tools-sky", text: "text-tools-sky" },
  { icon: Mic, label: "Narrator", img: c_narrator.url, note: "A voice you pick", tone: "bg-tools-pink", text: "text-tools-pink" },
  { icon: Music, label: "Music", img: c_music.url, note: "Matched to the mood", tone: "bg-tools-lilac", text: "text-tools-lilac" },
  { icon: Captions, label: "Captions", img: c_captions.url, note: "Words on screen", tone: "bg-tools-orange", text: "text-tools-orange" },
];
const IDEAS = [
  { icon: Castle, label: "Lost worlds", img: c_atlantis.url, topic: "The lost city of Atlantis: myth or memory?", tone: "bg-tools-sky", text: "text-tools-sky" },
  { icon: Rocket, label: "Space", img: c_mars.url, bg: galaxy.url, topic: "What daily life on a Mars colony in 2050 would be like", tone: "bg-tools-pink", text: "text-tools-pink" },
  { icon: Eye, label: "Mysteries", img: c_area51.url, topic: "What really happens inside Area 51", tone: "bg-tools-lilac", text: "text-tools-lilac" },
  { icon: Coins, label: "Money", img: c_money.url, topic: "How compound interest quietly makes people rich", tone: "bg-accent", text: "text-accent" },
  { icon: Plane, label: "Travel", img: c_tokyo.url, topic: "24 hours in Tokyo: the city that never stops", tone: "bg-tools-orange", text: "text-tools-orange" },
  { icon: Brain, label: "Wellbeing", img: c_sleep.url, topic: "Why your brain needs sleep more than food", tone: "bg-primary", text: "text-primary" },
];
const MARQUEE = ["Ideas into documentaries", "Questions into explainers", "Stories into adventures", "Facts into must-watch videos", "Curiosity into channels"];
const BARS = [40, 70, 55, 90, 35, 65, 80, 45, 60, 95, 50, 75, 30, 85, 55, 70, 40, 90, 60, 45, 80, 35, 65, 50];

export default function CreateHero({ onPick, current }: { onPick: (topic: string) => void; current: string }) {
  const [selected, setSelected] = useState(0);
  const scene = SCENES[selected] ?? SCENES[0];
  return (
    <>
      <section aria-label="Create video introduction" className="tools-hero-grid relative -mx-4 overflow-hidden border-b border-border/60 px-4 sm:-mx-8 sm:px-8">
        <div className="relative grid items-center gap-14 py-10 lg:grid-cols-[0.95fr_1.05fr] lg:py-14">
          <div className="relative z-10 min-w-0">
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

          <div className="relative mx-auto w-full max-w-[620px] min-w-0 pb-14 pt-6 lg:pb-10">
            <div className="absolute left-[4%] top-[2%] h-[80%] w-[88%] rotate-6 rounded-[2rem] bg-accent" />
            <div className="absolute -right-6 top-10 h-24 w-24 rounded-full border-[16px] border-tools-sky motion-safe:animate-[float_5s_ease-in-out_infinite]" />
            <div className="relative ml-[3%] w-[91%] -rotate-2 overflow-hidden rounded-[1.75rem] border-2 border-foreground/15 bg-card shadow-elevated transition-transform duration-500 hover:rotate-0">
              <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
                <span className="flex items-center gap-2 text-xs font-bold"><span className="h-2 w-2 animate-pulse-dot rounded-full bg-primary" />NOW CREATING</span>
                <div className="flex gap-1.5" role="group" aria-label="Choose scene artwork">
                  {SCENES.map((s, i) => (
                    <button key={s.title} type="button" aria-label={s.title} aria-pressed={selected === i} onClick={() => setSelected(i)}
                      className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] transition-colors ${selected === i ? `${s.tone} text-accent-foreground` : "bg-muted text-muted-foreground hover:text-foreground"}`}>
                      {s.chip}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative aspect-video overflow-hidden">
                <img key={scene.img} src={scene.img} alt={scene.title} className="h-full w-full object-cover motion-safe:animate-kenburns" />
                <span className={`absolute left-4 top-4 rounded-full ${scene.tone} px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-accent-foreground`}>{scene.kind}</span>
                <span className="absolute right-4 top-4 rounded-full bg-background px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground">Vydora preview</span>
                <span className="absolute bottom-4 right-4 rounded-lg bg-foreground px-2.5 py-1 text-xs font-bold tabular-nums text-background">{scene.time}</span>
              </div>
              <div className="flex gap-1.5 px-4 pt-3" aria-hidden>
                {SCENES.map((s, i) => <span key={s.chip} className={`h-1.5 flex-1 rounded-full ${i === selected ? scene.tone : "bg-muted"}`} />)}
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 px-4 pb-4 pt-3">
                <div className="min-w-0">
                  <p className="font-display text-xl font-extrabold leading-tight sm:text-2xl">{scene.title}</p>
                  <p className="mt-1 truncate text-sm text-muted-foreground">{scene.topic}</p>
                </div>
                <Button size="sm" onClick={() => onPick(scene.topic)} className="shrink-0 rounded-full"><Play className="h-3.5 w-3.5 fill-current" />Make this story</Button>
              </div>
              <div className="flex items-center gap-3 border-t border-border/70 px-4 py-3">
                <div className="flex h-7 flex-1 items-center gap-1 overflow-hidden" aria-hidden>
                  {BARS.map((h, i) => <span key={i} className="tools-wave-bar w-1 shrink-0 rounded-full bg-primary/80" style={{ height: `${h}%`, animationDelay: `${i * -70}ms` }} />)}
                </div>
                <span className={`shrink-0 text-xs font-extrabold uppercase tracking-[0.14em] ${scene.text}`}>{scene.chip} scene</span>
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

      <div className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden py-10" aria-hidden>
        <div className="marquee absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[2.5deg] overflow-hidden bg-tools-pink py-3 text-accent-foreground">
          <div className="marquee-track animate-marquee-right" style={{ animationDuration: "40s" }}>
            {[0, 1].map((c) => <div key={c} className="flex shrink-0 items-center">{MARQUEE.map((m) => <span key={`${c}-${m}`} className="flex items-center whitespace-nowrap font-display text-sm font-extrabold uppercase tracking-wider"><span className="px-6">{m}</span><Play className="h-3 w-3 fill-current" /></span>)}</div>)}
          </div>
        </div>
        <div className="marquee relative -rotate-[1.5deg] overflow-hidden border-y-4 border-background bg-tools-sky py-4 text-accent-foreground">
          <div className="marquee-track animate-marquee-left" style={{ animationDuration: "30s" }}>
            {[0, 1].map((c) => <div key={c} className="flex shrink-0 items-center">{MARQUEE.map((m) => <span key={`${c}-${m}`} className="flex items-center whitespace-nowrap font-display text-xl font-black uppercase tracking-tight"><span className="px-7">{m}</span><span className="grid h-7 w-7 place-items-center rounded-full bg-background text-foreground"><Sparkles className="h-3.5 w-3.5" /></span></span>)}</div>)}
          </div>
        </div>
      </div>

      <section className="mt-14" aria-labelledby="whats-included">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-primary">Everything included</p>
        <h2 id="whats-included" className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Five parts. Zero effort.</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {PIECES.map((p, i) => (
            <div key={p.label} className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-border/70 bg-card transition-transform duration-500 hover:-translate-y-1">
              <div className={`relative h-40 overflow-hidden ${p.tone}`}>
                <img src={p.img} alt={p.label} loading="lazy"
                  className={`absolute left-1/2 top-1/2 h-[78%] w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-2xl border-[3px] border-background object-cover transition-transform duration-700 group-hover:rotate-0 group-hover:scale-105 ${i % 2 ? "rotate-3" : "-rotate-3"}`} />
                <span className="absolute left-3 top-3 rounded-full bg-background px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-foreground">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p.icon className={`h-5 w-5 ${p.text}`} />
                <p className="mt-3 font-display text-xl font-extrabold">{p.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{p.note}</p>
              </div>
            </div>
          ))}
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
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {IDEAS.map((idea, n) => {
            const on = current.trim() === idea.topic;
            const v = n % 3;
            const whole = v === 1;
            return (
              <button key={idea.label} type="button" aria-pressed={on} onClick={() => onPick(idea.topic)}
                style={"bg" in idea && idea.bg ? { backgroundImage: `url(${idea.bg})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
                className={`group flex flex-col overflow-hidden rounded-[1.75rem] border text-left transition-transform duration-500 hover:-translate-y-1 ${whole ? `${"bg" in idea && idea.bg ? "text-foreground" : `${idea.tone} text-accent-foreground`} border-transparent` : "border-border/70 bg-card"} ${on ? "outline outline-4 outline-offset-4 outline-primary" : ""}`}>
                {v === 0 && (
                  <div className={`relative h-60 overflow-hidden ${idea.tone}`}>
                    <p className="absolute left-5 top-4 text-[11px] font-extrabold uppercase tracking-[0.2em] text-accent-foreground">One idea. One video.</p>
                    <img src={idea.img} alt={idea.label} loading="lazy" className="absolute bottom-0 left-[12%] h-[72%] w-[76%] -rotate-3 rounded-2xl border-4 border-foreground object-cover transition-transform duration-700 group-hover:rotate-0" />
                    <span className="absolute bottom-6 left-[16%] max-w-[60%] -rotate-3 font-display text-2xl font-black uppercase leading-none text-background [text-shadow:0_2px_0_hsl(var(--foreground))]">{idea.label}</span>
                  </div>
                )}
                {idea.label === "Travel" && (
                  <div className="relative p-5 pb-0">
                    <span className="absolute right-4 top-3 z-10 grid h-16 w-16 rotate-12 place-items-center rounded-full border-2 border-dashed border-foreground text-center text-[9px] font-black uppercase leading-tight text-foreground">Tokyo<br />24 hrs</span>
                    <div className="-rotate-2 overflow-hidden rounded-2xl bg-background text-foreground transition-transform duration-500 group-hover:rotate-0">
                      <div className="relative h-36 overflow-hidden">
                        <img src={idea.img} alt="Tokyo at night" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                        <span className="absolute left-3 top-3 rounded-full bg-tools-orange px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-accent-foreground">Boarding pass</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t-2 border-dashed border-border px-4 py-3">
                        <div><p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">From</p><p className="font-display text-xl font-black">LDN</p></div>
                        <div className="flex flex-1 items-center gap-1 text-tools-orange"><span className="h-px flex-1 border-t-2 border-dotted border-current" /><Plane className="h-4 w-4 motion-safe:animate-[float_3s_ease-in-out_infinite]" /><span className="h-px flex-1 border-t-2 border-dotted border-current" /></div>
                        <div className="text-right"><p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">To</p><p className="font-display text-xl font-black">TYO</p></div>
                      </div>
                    </div>
                  </div>
                )}
                {v === 1 && idea.label !== "Travel" && (
                  <div className="p-5 pb-0">
                    <div className="overflow-hidden rounded-2xl border border-foreground/20 bg-foreground p-3">
                      <div className="mb-3 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.18em] text-background">
                        <span>Your next video</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 animate-pulse-dot rounded-full bg-primary" />Ready</span>
                      </div>
                      <img src={idea.img} alt={idea.label} loading="lazy" className="h-40 w-full rounded-xl object-cover transition-transform duration-700 group-hover:scale-105" />
                    </div>
                  </div>
                )}
                {v === 2 && (
                  <div className="relative h-60 overflow-hidden">
                    <img src={idea.img} alt={idea.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-accent-foreground ${idea.tone}`}>{idea.label}</span>
                    <span className="absolute bottom-4 right-4 rotate-3 rounded-xl bg-accent px-4 py-2 text-accent-foreground">
                      <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em]">Ready to make</span>
                      <span className="font-display text-sm font-extrabold">Tap to use →</span>
                    </span>
                  </div>
                )}
                <div className={`flex flex-1 flex-col p-6 ${"bg" in idea && idea.bg ? "m-5 mt-auto flex-none rounded-2xl bg-background/80 p-5" : ""}`}>
                  <idea.icon className={`h-6 w-6 ${whole ? "" : idea.text}`} />
                  <p className="mt-4 font-display text-2xl font-extrabold">{idea.label}</p>
                  <p className={`mt-2 text-sm leading-relaxed ${whole ? "opacity-80" : "text-muted-foreground"}`}>{idea.topic}</p>
                  <span className="mt-6 inline-flex items-center gap-3 text-sm font-extrabold">
                    {on ? "Selected" : "Use this idea"}
                    <span className={`grid h-8 w-8 place-items-center rounded-full ${whole ? "bg-foreground text-background" : "bg-primary text-primary-foreground"}`}>
                      {on ? <Check className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
