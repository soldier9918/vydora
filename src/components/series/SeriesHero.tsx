import { useState } from "react";
import { ArrowDown, ArrowRight, Check, Clapperboard, Mic, Palette, Repeat, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import ocean from "@/assets/series/ocean.jpg.asset.json";
import jungle from "@/assets/series/jungle.jpg.asset.json";
import cosmos from "@/assets/series/cosmos.jpg.asset.json";

const SEASONS = [
  { label: "Wild discoveries", topic: "Extraordinary discoveries, from the deep ocean to lost jungle worlds and outer space", episodes: ["Below the blue", "Into the unknown", "Beyond our world"] },
  { label: "Hidden history", topic: "Lost civilisations and the explorers who uncovered their secrets", episodes: ["The sunken city", "An empire rediscovered", "The next frontier"] },
  { label: "Big questions", topic: "The biggest questions about our planet, life and the universe", episodes: ["What lies beneath?", "How did life begin?", "Are we alone?"] },
];
const POSTERS = [
  { image: ocean.url, alt: "Original cut-paper artwork of an explorer above a whale in turquoise waves", colour: "bg-tools-sky", animation: "series-poster-one" },
  { image: jungle.url, alt: "Original cut-paper artwork of an explorer crossing into an ancient jungle", colour: "bg-accent", animation: "series-poster-two" },
  { image: cosmos.url, alt: "Original cut-paper artwork of an astronaut beside a turquoise ringed planet", colour: "bg-tools-pink", animation: "series-poster-three" },
];

export default function SeriesHero({ onPick, current }: { onPick: (topic: string) => void; current: string }) {
  const [selected, setSelected] = useState(0);
  const season = SEASONS[selected] ?? SEASONS[0];
  return (
    <>
      <section className="relative -mx-4 overflow-hidden bg-tools-pink px-4 pb-8 pt-7 text-accent-foreground sm:mx-0 sm:px-8 sm:pt-9">
        <div className="flex items-center justify-between gap-3 border-b border-background pb-4 text-xs font-extrabold uppercase tracking-widest"><span className="flex items-center gap-2"><Clapperboard className="h-4 w-4" />Vydora Series</span><span>One idea / many chapters</span></div>
        <div className="relative mx-auto max-w-3xl pb-4 pt-7 text-center">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-normal sm:text-6xl">Series generator.<br /><span className="inline-block -rotate-2 bg-accent px-3 pb-1">Think in seasons.</span></h1>
          <p className="mx-auto mt-5 max-w-lg text-sm font-medium leading-relaxed sm:text-base">Not just one video. A world your viewers can come back to—with a familiar voice, a shared look and a story that keeps going.</p>
          <Button asChild className="mt-5 bg-background font-bold text-foreground hover:bg-background"><a href="#series-form">Start my series <ArrowDown /></a></Button>
        </div>
        <div className="mx-auto mt-4 flex max-w-2xl flex-wrap justify-center gap-2" aria-label="Series inspiration themes">
          {SEASONS.map((item,index)=><Button key={item.label} type="button" variant="outline" aria-pressed={selected===index} onClick={()=>setSelected(index)} className={`rounded-full border-background text-xs font-bold sm:text-sm ${selected===index ? "bg-background text-foreground hover:bg-background hover:text-foreground" : "bg-tools-pink text-accent-foreground hover:bg-accent"}`}>{selected===index && <Sparkles />}{item.label}</Button>)}
        </div>
        <div className="relative mx-auto mt-8 grid max-w-4xl grid-cols-3 items-start gap-2 pb-5 sm:gap-6 sm:pb-8">
          <div aria-hidden="true" className="absolute left-4 right-4 top-1/2 border-t-2 border-dashed border-background" />
          {POSTERS.map((poster,index)=><div key={poster.image} className={`series-poster relative min-w-0 ${poster.animation}`}>
            <div className="mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-background text-xs font-extrabold text-foreground sm:h-9 sm:w-9">0{index+1}</div>
            <div className="overflow-hidden rounded-md border-2 border-background bg-background">
              <div className="aspect-[3/4] overflow-hidden"><img src={poster.image} alt={poster.alt} className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" /></div>
              <div className={`min-h-20 p-2 sm:min-h-24 sm:p-4 ${poster.colour}`}><p className="text-[10px] font-extrabold uppercase tracking-widest sm:text-xs">Episode 0{index+1}</p><h2 className="mt-1 text-sm font-extrabold leading-tight tracking-normal sm:text-xl">{season.episodes[index]}</h2></div>
            </div>
          </div>)}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 text-center"><span className="text-xs font-bold">Illustrated season inspiration</span><Button type="button" variant="outline" onClick={()=>onPick(season.topic)} className="border-background bg-accent font-bold text-accent-foreground hover:bg-accent">{current.trim()===season.topic ? <Check /> : <ArrowRight />}{current.trim()===season.topic ? "Topic selected" : "Make this my starting point"}</Button></div>
      </section>

      <section className="grid gap-0 border-b border-border py-7 sm:grid-cols-3" aria-label="A connected series">
        {[{icon:Palette,title:"A recognisable world",text:"One visual style connects the whole series.",colour:"text-tools-sky"},{icon:Mic,title:"A familiar voice",text:"Keep your narrator and tone across episodes.",colour:"text-tools-pink"},{icon:Repeat,title:"A reason to return",text:"Build a story that leads into the next chapter.",colour:"text-accent"}].map(item=><div key={item.title} className="flex gap-3 py-3 sm:px-4"><item.icon className={`mt-1 h-6 w-6 shrink-0 ${item.colour}`} /><div><h2 className="font-bold tracking-normal">{item.title}</h2><p className="mt-1 text-sm text-muted-foreground">{item.text}</p></div></div>)}
      </section>
    </>
  );
}
