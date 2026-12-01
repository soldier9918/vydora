import { ArrowDown, Camera, Megaphone, MousePointerClick, ShoppingBag, Sparkles, Star, TrendingUp } from "lucide-react";
import tech from "@/assets/community-thumbs/thumb-tech.jpg";
import fitness from "@/assets/community-thumbs/thumb-fitness.jpg";
import food from "@/assets/community-thumbs/thumb-food.jpg";
import travel from "@/assets/community-thumbs/thumb-travel.jpg";

const EXAMPLES = [
  { label: "Smartphone", tag: "Tech", img: tech, cta: "Shop now", topic: "A slim smartphone with a two-day battery, a pro-grade camera and a bright edge-to-edge screen." },
  { label: "Home workout kit", tag: "Fitness", img: fitness, cta: "Get yours today", topic: "A compact home workout kit with resistance bands and a guided app, for busy people with no time for the gym." },
  { label: "Meal prep boxes", tag: "Food", img: food, cta: "Order your first box", topic: "Healthy ready-made meal prep boxes delivered weekly, chef-made and ready in 3 Minutes." },
  { label: "Travel backpack", tag: "Travel", img: travel, cta: "Pack smarter", topic: "A carry-on travel backpack that opens like a suitcase, with a laptop sleeve and hidden pockets." },
];

const STEPS = [
  { icon: Camera, title: "Add your product", text: "A link, a few photos and what it does." },
  { icon: Megaphone, title: "AI writes the pitch", text: "A selling script with a narrator and hook." },
  { icon: MousePointerClick, title: "Ends on your offer", text: "Your call to action closes every ad." },
];

export default function AdsHero({ onPick, current }: { onPick: (topic: string, cta: string) => void; current: string }) {
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-tools-orange text-background">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-20 [background-image:repeating-linear-gradient(135deg,hsl(var(--background))_0_2px,transparent_2px_22px)]" />
        <div className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <span className="inline-flex -rotate-2 items-center gap-2 rounded-md bg-background px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-foreground">
              <ShoppingBag className="h-3.5 w-3.5 text-primary" /> Product ads
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold uppercase leading-[0.95] sm:text-6xl">
              Make your<br />product <span className="inline-block -rotate-2 rounded-lg bg-background px-2 text-primary">sell itself.</span>
            </h1>
            <p className="mt-5 max-w-md font-medium text-background/85">Add your website link or product details, plus photos or screenshots. AI writes a persuasive advert with a narrator, builds the scenes and finishes on your call to action.</p>
            <a href="#ads-form" className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-5 py-3 text-sm font-extrabold text-foreground shadow-[4px_4px_0_hsl(var(--primary))] transition-transform hover:-translate-y-0.5">
              Build my ad <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          <div className="relative mx-auto h-[22rem] w-full max-w-sm">
            <div className="absolute left-1/2 top-0 h-full w-48 -translate-x-1/2 rotate-3 overflow-hidden rounded-[2rem] border-[6px] border-background bg-background shadow-2xl">
              <img src={tech} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 top-0 flex items-center gap-1.5 bg-gradient-to-b from-background/90 to-transparent p-3 text-[10px] font-bold text-foreground">
                <span className="h-5 w-5 rounded-full bg-primary" /> yourbrand · Sponsored
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent p-3 text-foreground">
                <p className="font-display text-sm font-extrabold leading-tight">Two-day battery. Pro camera.</p>
                <span className="mt-2 block rounded-full bg-primary py-1.5 text-center text-xs font-extrabold text-primary-foreground animate-pulse-glow">Shop now →</span>
              </div>
            </div>
            <div className="absolute left-0 top-10 -rotate-6 rounded-2xl bg-background p-3 text-foreground shadow-xl animate-float">
              <div className="flex gap-0.5 text-tools-orange">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}</div>
              <p className="mt-1 text-[11px] font-bold">Hook in 3 Seconds</p>
            </div>
            <div className="absolute bottom-8 right-0 rotate-6 rounded-2xl bg-primary p-3 text-primary-foreground shadow-xl animate-float [animation-delay:1.2s]">
              <TrendingUp className="h-4 w-4" />
              <p className="mt-1 text-[11px] font-extrabold">Ready for Reels &amp; Shorts</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <div key={s.title} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="font-display text-3xl font-extrabold text-tools-orange">{i + 1}</span>
            <div>
              <h3 className="flex items-center gap-2 font-display font-bold"><s.icon className="h-4 w-4 text-primary" />{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <div className="flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4 text-primary" /> See how it works — fill in an example product</div>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {EXAMPLES.map((e) => {
            const on = current.trim() === e.topic;
            return (
              <button key={e.label} type="button" onClick={() => onPick(e.topic, e.cta)} aria-pressed={on}
                className={`group overflow-hidden rounded-2xl border-2 bg-card text-left transition-all hover:-translate-y-1 ${on ? "border-primary" : "border-border"}`}>
                <div className="relative h-24 overflow-hidden">
                  <img src={e.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <span className="absolute left-2 top-2 rounded-md bg-tools-orange px-2 py-0.5 text-[10px] font-extrabold uppercase text-background">{e.tag}</span>
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <span className="font-display text-sm font-extrabold">{e.label}</span>
                  <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">{e.cta}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
