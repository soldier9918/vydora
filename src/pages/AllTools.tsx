import { Link } from "react-router-dom";
import { CalendarClock, Clapperboard, Layers, Link2, Megaphone, UserRound, Waves, ArrowRight } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

const TOOLS = [
  { to: "/create", name: "Create Video", blurb: "Describe your idea and get a full video — script, scenes, narration and music — ready to publish.", icon: Clapperboard },
  { to: "/from-url", name: "Article to Video", blurb: "Paste a link to an article or blog post and Vydora turns it into a narrated video with scenes.", icon: Link2 },
  { to: "/series", name: "Series", blurb: "Plan a run of episodes that share the same look and tone, then create them one by one.", icon: Layers },
  { to: "/autopilot", name: "Autopilot", blurb: "Set a schedule and Vydora plans and makes videos for you automatically.", icon: CalendarClock },
  { to: "/ads", name: "Product Ads", blurb: "Turn a product photo and details into a short selling video.", icon: Megaphone },
  { to: "/character-studio", name: "Character Studio", blurb: "Create your own characters and place them in every scene of your videos.", icon: UserRound },
  { to: "/ambient-studio", name: "Ambient Sound Studio", blurb: "Make calming videos with rain, forest or ocean sounds — no narrator needed.", icon: Waves },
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
              <span className="grid h-20 w-20 place-items-center rounded-2xl border border-primary/50 text-primary">
                <t.icon className="h-10 w-10" strokeWidth={1.5} />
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
