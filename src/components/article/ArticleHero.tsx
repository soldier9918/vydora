import { ArrowDown, ArrowRight, FileText, Link2, Mic, Play, Sparkles, Star } from "lucide-react";
import ocean from "@/assets/ambient-page/ocean.jpg.asset.json";
import forest from "@/assets/ambient-page/forest.jpg.asset.json";
import rocket from "@/assets/create/create-rocket.jpg.asset.json";
import reef from "@/assets/create/create-reef.jpg.asset.json";
import castle from "@/assets/character-studio/castle.jpg.asset.json";

const EXAMPLES = [
  { label: "Space exploration", tag: "Space", img: rocket, url: "https://en.wikipedia.org/wiki/Space_exploration" },
  { label: "Medieval castles", tag: "History", img: castle, url: "https://en.wikipedia.org/wiki/Castle" },
  { label: "The ocean", tag: "Nature", img: ocean, url: "https://en.wikipedia.org/wiki/Ocean" },
  { label: "World forests", tag: "Wildlife", img: forest, url: "https://en.wikipedia.org/wiki/Forest" },
];

const STEPS = [
  { icon: Link2, title: "Paste your link", text: "A blog post, news story or Wikipedia page." },
  { icon: FileText, title: "AI reads and writes", text: "Key points become a scene-by-scene script." },
  { icon: Mic, title: "Narration and captions", text: "Pick the narrator, then edit and download." },
];

export default function ArticleHero({ onPick, current }: { onPick: (url: string) => void; current: string }) {
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-tools-sky text-background">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-20 [background-image:repeating-linear-gradient(135deg,hsl(var(--background))_0_2px,transparent_2px_22px)]" />
        <div className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <span className="inline-flex -rotate-2 items-center gap-2 rounded-md bg-background px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-foreground">
              <FileText className="h-3.5 w-3.5 text-primary" /> Article to video
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold uppercase leading-[0.95] sm:text-6xl">
              Any link.<br />One great <span className="inline-block -rotate-2 rounded-lg bg-background px-2 text-primary">video.</span>
            </h1>
            <p className="mt-5 max-w-md font-medium text-background/85">Paste a link to a blog post, news story or Wikipedia article. AI reads it, picks out the key points and builds a story with pictures, narration and captions.</p>
            <a href="#article-form" className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-5 py-3 text-sm font-extrabold text-foreground shadow-[4px_4px_0_hsl(var(--primary))] transition-transform hover:-translate-y-0.5">
              Paste your link <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          <div className="relative mx-auto h-[22rem] w-full max-w-sm">
            <div className="absolute left-0 top-8 w-40 -rotate-6 overflow-hidden rounded-2xl border-[6px] border-background bg-background shadow-xl">
              <div className="h-20 overflow-hidden"><img src={rocket.url} alt="" className="h-full w-full object-cover" /></div>
              <div className="space-y-1.5 p-3">
                <span className="block h-2 w-4/5 rounded-full bg-foreground/25" />
                <span className="block h-2 w-full rounded-full bg-foreground/15" />
                <span className="block h-2 w-full rounded-full bg-foreground/15" />
                <span className="block h-2 w-2/3 rounded-full bg-foreground/15" />
                <span className="block h-2 w-full rounded-full bg-foreground/15" />
                <span className="block h-2 w-1/2 rounded-full bg-foreground/15" />
              </div>
            </div>

            <div className="absolute right-0 bottom-6 w-48 rotate-3 overflow-hidden rounded-[1.75rem] border-[6px] border-background bg-background shadow-2xl">
              <div className="relative h-44 overflow-hidden">
                <img src={reef.url} alt="" className="h-full w-full object-cover" />
                <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-background text-primary shadow-lg"><Play className="h-5 w-5 fill-current" /></span>
              </div>
              <div className="bg-background p-3 text-foreground">
                <p className="font-display text-sm font-extrabold leading-tight">The reef, in 60 seconds</p>
                <span className="mt-2 block rounded-full bg-primary py-1.5 text-center text-xs font-extrabold text-primary-foreground animate-pulse-glow">Watch now →</span>
              </div>
            </div>

            <div className="absolute left-2 bottom-10 -rotate-6 rounded-2xl bg-background p-3 text-foreground shadow-xl animate-float">
              <div className="flex gap-0.5 text-tools-sky">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}</div>
              <p className="mt-1 text-[11px] font-bold">Reads the whole page</p>
            </div>
            <div className="absolute right-4 top-4 rotate-6 rounded-2xl bg-primary p-3 text-primary-foreground shadow-xl animate-float [animation-delay:1.2s]">
              <Sparkles className="h-4 w-4" />
              <p className="mt-1 text-[11px] font-extrabold">Script in seconds</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <div key={s.title} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="font-display text-3xl font-extrabold text-tools-sky">{i + 1}</span>
            <div>
              <h3 className="flex items-center gap-2 font-display font-bold"><s.icon className="h-4 w-4 text-primary" />{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <div className="flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4 text-primary" /> See how it works — fill in an example article</div>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {EXAMPLES.map((e) => {
            const on = current.trim() === e.url;
            return (
              <button key={e.url} type="button" onClick={() => onPick(e.url)} aria-pressed={on}
                className={`group overflow-hidden rounded-2xl border-2 bg-card text-left transition-all hover:-translate-y-1 ${on ? "border-primary" : "border-border"}`}>
                <div className="relative h-24 overflow-hidden">
                  <img src={e.img.url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <span className="absolute left-2 top-2 rounded-md bg-tools-sky px-2 py-0.5 text-[10px] font-extrabold uppercase text-background">{e.tag}</span>
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <span className="font-display text-sm font-extrabold">{e.label}</span>
                  <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">{on ? "Selected" : "Use this"}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
