import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import artwork from "@/assets/home/vydora-teal.png.asset.json";

export default function VydoraDreamHero({ cta, onWatchSample }: { cta: string; onWatchSample: () => void }) {
  return (
    <section className="dream-hero relative overflow-hidden bg-dream text-background">
      <div className="relative mx-auto w-full max-w-[1672px]">
        <img src={artwork.url} alt="Vydora" width={1672} height={941} className="block h-[260px] w-full object-contain sm:h-[380px] lg:h-[460px]" />
      </div>
      <div className="container relative pb-12 md:pb-16">
        <div className="flex flex-col gap-7 border-t border-background/30 pt-7 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-normal md:text-4xl">
            Visualise Your Dreams,<br />
            Orchestrate, Render with<br className="hidden sm:block" /> Artificial Intelligence
          </h1>
          <div className="flex flex-wrap gap-3 lg:max-w-xs">
            <Button asChild size="lg" className="h-12 bg-background px-6 text-dream shadow-none hover:bg-background/90 hover:text-dream">
              <Link to={cta}>Create a video <ArrowRight aria-hidden="true" /></Link>
            </Button>
            <Button size="lg" variant="outline" onClick={onWatchSample} className="h-12 border-background bg-transparent px-6 text-background hover:bg-background hover:text-dream">
              <Play aria-hidden="true" /> Watch 20 Seconds sample
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}