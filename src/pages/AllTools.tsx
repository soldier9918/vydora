import { Link } from "react-router-dom";
import { CalendarClock, Clapperboard, Layers, Link2, UserRound, Waves, ArrowRight } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

const TOOLS = [
  { to: "/create", name: "Create Video", blurb: "Turn an idea into a narrated video.", icon: Clapperboard, tint: "from-primary/30 to-primary/5 text-primary" },
  { to: "/from-url", name: "Article to Video", blurb: "Paste a link and get a video from it.", icon: Link2, tint: "from-sky-500/30 to-sky-500/5 text-sky-400" },
  { to: "/series", name: "Series", blurb: "Plan a run of episodes with one look.", icon: Layers, tint: "from-violet-500/30 to-violet-500/5 text-violet-400" },
  { to: "/autopilot", name: "Autopilot", blurb: "Schedule videos to be made for you.", icon: CalendarClock, tint: "from-amber-500/30 to-amber-500/5 text-amber-400" },
  { to: "/character-studio", name: "Character Studio", blurb: "Put your own characters in every scene.", icon: UserRound, tint: "from-secondary/30 to-secondary/5 text-secondary" },
  { to: "/ambient-studio", name: "Ambient Sound Studio", blurb: "Relaxing sound videos with no narrator.", icon: Waves, tint: "from-teal-500/30 to-teal-500/5 text-teal-400" },
];

export default function AllTools() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="container py-12">
        <h1 className="font-display text-4xl font-extrabold">All tools</h1>
        <p className="mt-2 text-muted-foreground">Pick a studio to start creating.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.to} to={t.to} className="group rounded-2xl border border-border/70 bg-card p-6 transition hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg">
              <span className={`grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br ${t.tint}`}>
                <t.icon className="h-10 w-10" />
              </span>
              <h2 className="mt-5 font-display text-xl font-bold">{t.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.blurb}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
