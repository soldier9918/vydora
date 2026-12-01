import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";
import bf from "@/assets/black-friday/black-friday-deal.png.asset.json";

/** Full-bleed Black Friday hero: the lime deal banner expanded across the whole hero. */
export default function BlackFridayHero({ cta, onWatchSample }: { cta: string; onWatchSample: () => void }) {
  return (
    <section className="bf-hero relative overflow-hidden bg-blackfriday text-blackfriday-foreground">
      <div className="container relative py-10 md:py-14">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bf-pill inline-flex items-center gap-2 rounded-full bg-blackfriday-foreground px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-blackfriday">
            <span className="h-2 w-2 rounded-full bg-blackfriday animate-pulse-dot" /> Black Friday deal is live
          </span>
          <span className="bf-pill inline-flex items-center rounded-full border-2 border-blackfriday-foreground px-4 py-1.5 text-xs font-bold uppercase tracking-widest">
            Ends Sunday 6 December 2026
          </span>
        </div>

        <h1 className="sr-only">Black Friday deal on Vydora — AI YouTube video maker and faceless video maker</h1>

        {/* the deal banner, expanded to span the full width of the hero */}
        <div className="-mx-8 mt-6 w-[calc(100%+4rem)]">
          <img
            src={bf.url}
            alt="Black Friday"
            width={1916}
            height={821}
            className="bf-word mx-auto block w-full max-w-[1900px] select-none"
          />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <p className="bf-copy max-w-2xl text-lg font-semibold md:text-xl">
              The Black Friday deal is live on Vydora. Type an idea or paste an article link and get the script, a
              picture for every scene, the voiceover and a YouTube-ready export — all in one place.
            </p>
            <p className="bf-date mt-3 text-xs font-bold uppercase tracking-widest">Deal ends Sunday 6 December 2026</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Button
              size="lg"
              asChild
              className="bf-cta h-12 bg-blackfriday-foreground px-8 text-base text-blackfriday shadow-none hover:bg-blackfriday-foreground/90 hover:text-blackfriday"
            >
              <Link to="/pricing">See the deal <ArrowRight aria-hidden="true" /></Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="bf-cta bf-cta-2 h-12 border-blackfriday-foreground bg-blackfriday px-8 text-base text-blackfriday-foreground hover:bg-blackfriday-foreground hover:text-blackfriday"
            >
              <Link to={cta}>Create a video</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={onWatchSample}
              className="bf-cta bf-cta-3 h-12 border-blackfriday-foreground bg-blackfriday px-6 text-base text-blackfriday-foreground hover:bg-blackfriday-foreground hover:text-blackfriday"
            >
              <Play aria-hidden="true" /> Watch 20 Seconds sample
            </Button>
          </div>
        </div>

        <p className="bf-note mt-6 text-sm font-semibold">
          Free account with 20 credits · Make videos from £5 (125 credits) or with a monthly plan · No watermark
        </p>
      </div>
    </section>
  );
}
