import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, BookOpen, Check, FileText, Link2, Mic, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import ocean from "@/assets/ambient-page/ocean.jpg.asset.json";
import space from "@/assets/create/create-rocket.jpg.asset.json";
import castle from "@/assets/character-studio/castle.jpg.asset.json";

const STORIES = [
  { label: "Space", title: "The next chapter is out there.", subtitle: "A world of discoveries. A story worth telling.", url: "https://en.wikipedia.org/wiki/Space_exploration", image: space.url, colour: "bg-tools-sky" },
  { label: "History", title: "Every castle has a story.", subtitle: "Medieval wonders. A fresh perspective.", url: "https://en.wikipedia.org/wiki/Castle", image: castle.url, colour: "bg-accent" },
  { label: "Discovery", title: "An ocean of untold stories.", subtitle: "Look beneath the surface. Find something extraordinary.", url: "https://en.wikipedia.org/wiki/Ocean", image: ocean.url, colour: "bg-tools-pink" },
];

export default function ArticleHero({ onPick, current }: { onPick: (url: string) => void; current: string }) {
  const [selected, setSelected] = useState(0);
  const story = STORIES[selected] ?? STORIES[0];
  return (
    <>
      <section className="border-t-2 border-tools-sky">
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><BookOpen className="h-4 w-4 text-tools-sky" /> Vydora / The story desk</div>
          <Button asChild variant="ghost" size="sm"><Link to="/dashboard">My videos <ArrowRight /></Link></Button>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-5 border-t border-border pb-6 pt-5">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-normal sm:text-6xl">Article <span className="text-tools-sky">to video.</span></h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Give a good read a whole new life. Turn a public article into a story with pictures, narration and captions.</p>
        </div>
        <div className="relative isolate min-h-[390px] overflow-hidden sm:min-h-[440px]">
          <img key={story.image} src={story.image} alt={story.label === "Space" ? "Original artwork of a rocket exploring space" : story.label === "History" ? "Original storybook castle artwork" : "Ocean waves breaking on a rocky coast"} className="absolute inset-0 h-full w-full object-cover motion-safe:animate-kenburns" />
          <div className={`absolute left-4 top-4 flex items-center gap-2 px-3 py-2 text-xs font-extrabold uppercase tracking-widest text-accent-foreground sm:left-7 sm:top-7 ${story.colour}`}><span className="h-2 w-2 rounded-full bg-background" />Story inspiration / 0{selected + 1}</div>
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 bg-background p-5 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-[520px] sm:p-6">
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-normal sm:text-4xl">{story.title}</h2>
            <p className="text-sm text-muted-foreground">{story.subtitle}</p>
            <Button type="button" onClick={() => onPick(story.url)} className="bg-tools-sky font-bold text-accent-foreground hover:bg-tools-sky">{current.trim() === story.url ? <Check /> : <Link2 />}{current.trim() === story.url ? "Article selected" : "Use this article"}<ArrowRight /></Button>
          </div>
        </div>
        <div className="grid grid-cols-3 border-b border-border">
          {STORIES.map((item, index) => <Button key={item.url} type="button" variant="ghost" aria-pressed={selected === index} onClick={() => setSelected(index)} className={`h-auto min-h-16 justify-start rounded-none border-r border-border px-3 py-4 text-left last:border-r-0 sm:px-5 ${selected === index ? "bg-tools-sky text-accent-foreground hover:bg-tools-sky" : "hover:bg-secondary hover:text-foreground"}`}><span className="text-xs opacity-70">0{index + 1}</span><span className="font-bold">{item.label}</span><ArrowRight className="ml-auto hidden sm:block" /></Button>)}
        </div>
      </section>

      <section className="my-7 flex flex-col gap-5 bg-tools-sky px-5 py-6 text-accent-foreground sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div><p className="text-xs font-extrabold uppercase tracking-widest">Less scrolling. More storytelling.</p><h2 className="mt-1 text-2xl font-extrabold tracking-normal">Found a story? Make it a video.</h2></div>
        <Button asChild className="shrink-0 bg-background text-foreground hover:bg-background"><a href="#article-form">Paste your own link <ArrowDown /></a></Button>
      </section>

      <section className="grid grid-cols-2 gap-x-5 gap-y-5 border-b border-border pb-7 sm:grid-cols-4" aria-label="From article to finished video">
        {[{ icon: Link2, title: "Your source", text: "A public article or blog post.", colour: "text-tools-sky" }, { icon: FileText, title: "Your story", text: "Key points become a scene script.", colour: "text-accent" }, { icon: Mic, title: "Your voice", text: "Choose the narrator and the mood.", colour: "text-tools-pink" }, { icon: Play, title: "Your video", text: "Edit, download and share.", colour: "text-primary" }].map((step, index) => <div key={step.title}><div className="flex items-center gap-2"><step.icon className={`h-5 w-5 ${step.colour}`} /><span className="text-xs font-bold text-muted-foreground">0{index + 1}</span></div><h3 className="mt-3 font-bold tracking-normal">{step.title}</h3><p className="mt-1 text-sm text-muted-foreground">{step.text}</p></div>)}
      </section>
    </>
  );
}
