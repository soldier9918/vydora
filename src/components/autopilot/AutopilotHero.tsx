import w1 from "@/assets/autopilot/week-1.jpg.asset.json";
import w2 from "@/assets/autopilot/week-2.jpg.asset.json";
import w3 from "@/assets/autopilot/week-3.jpg.asset.json";
import w4 from "@/assets/autopilot/week-4.jpg.asset.json";
import w5 from "@/assets/autopilot/week-5.jpg.asset.json";
import w6 from "@/assets/autopilot/week-6.jpg.asset.json";
import w7 from "@/assets/autopilot/week-7.jpg.asset.json";
import { CalendarClock, CheckCircle2, Clapperboard, Lightbulb, Rocket, Youtube } from "lucide-react";

const ORBIT = [
  { icon: Lightbulb, label: "Plan", color: "bg-tools-sky" },
  { icon: Clapperboard, label: "Make", color: "bg-tools-orange" },
  { icon: Youtube, label: "Publish", color: "bg-primary" },
  { icon: CheckCircle2, label: "Repeat", color: "bg-tools-lilac" },
];

const WEEK = [
  { day: "Mon", time: "9:00", img: w1.url, title: "Myths of the deep sea", status: "Live", tone: "bg-primary" },
  { day: "Tue", time: "18:00", img: w2.url, title: "5 habits that change your mornings", status: "Making", tone: "bg-tools-orange" },
  { day: "Wed", time: "12:30", img: w3.url, title: "The lost cities of the Amazon", status: "Planned", tone: "bg-tools-sky" },
  { day: "Thu", time: "17:00", img: w4.url, title: "How bees talk to each other", status: "Planned", tone: "bg-tools-lilac" },
  { day: "Fri", time: "20:00", img: w5.url, title: "Weekend space facts", status: "Planned", tone: "bg-tools-pink" },
  { day: "Sat", time: "10:00", img: w6.url, title: "Cheap meals that taste fancy", status: "Planned", tone: "bg-tools-sky" },
  { day: "Sun", time: "15:00", img: w7.url, title: "History's luckiest escapes", status: "Planned", tone: "bg-tools-orange" },
];

export default function AutopilotHero() {
  const row = [...WEEK, ...WEEK];
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] border border-tools-sky/30 bg-card">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_80%_40%,hsl(var(--tools-sky)/0.25),transparent_55%),radial-gradient(circle_at_10%_90%,hsl(var(--tools-lilac)/0.25),transparent_50%)]" />
        <div aria-hidden className="tools-hero-grid absolute inset-0 opacity-60" />
        <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:p-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-tools-sky/50 bg-tools-sky/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-tools-sky">
              <Rocket className="h-3.5 w-3.5" /> Autopilot
            </span>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[0.98] sm:text-6xl">
              Your channel,<br />
              <span className="bg-gradient-to-r from-tools-sky via-tools-lilac to-tools-pink bg-clip-text text-transparent">on autopilot.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">Plan when each video gets made and when it goes live on YouTube. Set it once, then let Vydora keep your channel posting.</p>
            <div className="mt-6 grid max-w-md grid-cols-3 gap-2">
              {[["1", "Pick topics", "text-tools-sky"], ["2", "Choose times", "text-tools-lilac"], ["3", "Sit back", "text-tools-pink"]].map(([n, t, c]) => (
                <div key={t} className="rounded-2xl border border-border bg-background/60 p-3 backdrop-blur">
                  <p className={`font-display text-2xl font-extrabold ${c}`}>{n}</p>
                  <p className="text-xs font-bold">{t}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[22rem]" aria-hidden>
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-tools-sky/40" />
            <div className="absolute inset-[14%] rounded-full border border-tools-lilac/40" />
            <div className="absolute inset-0 animate-[spin_24s_linear_infinite] motion-reduce:animate-none">
              {ORBIT.map((o, i) => {
                const a = (i / ORBIT.length) * 2 * Math.PI;
                return (
                  <div key={o.label} className="absolute" style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%`, transform: "translate(-50%,-50%)" }}>
                    <div className="animate-[spin_24s_linear_infinite_reverse] motion-reduce:animate-none">
                      <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold text-background shadow-lg ${o.color}`}><o.icon className="h-3.5 w-3.5" /> {o.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="absolute inset-[26%] flex flex-col items-center justify-center rounded-full bg-gradient-to-br from-tools-sky via-tools-lilac to-tools-pink text-background shadow-[0_0_80px_-10px_hsl(var(--tools-sky))]">
              <div className="absolute inset-[6%] rounded-full bg-card" />
              <div className="absolute left-1/2 top-1/2 h-[34%] w-1 origin-bottom -translate-x-1/2 -translate-y-full rounded-full bg-tools-pink animate-[spin_6s_linear_infinite] motion-reduce:animate-none" />
              <div className="absolute left-1/2 top-1/2 h-[24%] w-1.5 origin-bottom -translate-x-1/2 -translate-y-full rotate-90 rounded-full bg-tools-sky" />
              <span className="relative mt-16 text-[10px] font-extrabold uppercase tracking-widest text-tools-sky">Next upload</span>
              <span className="relative font-display text-xl font-extrabold text-foreground">Tue · 18:00</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold"><CalendarClock className="h-4 w-4 text-tools-sky" /> A week on autopilot looks like this</h2>
        <div className="marquee marquee-mask mt-3 overflow-hidden">
          <div className="marquee-track animate-marquee-left flex gap-3 py-1">
            {row.map((d, i) => (
              <div key={i} aria-hidden={i >= WEEK.length || undefined} className="w-60 shrink-0 overflow-hidden rounded-2xl border border-border bg-card">
                <div className="relative aspect-video overflow-hidden"><img src={d.img} alt="" loading="lazy" className="h-full w-full object-cover" /><span className="absolute bottom-2 right-2 rounded bg-background/85 px-1.5 text-[10px] font-bold">0:45</span></div>
                <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-extrabold">{d.day}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold text-background ${d.tone}`}>{d.status}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{d.time}</p>
                <p className="mt-3 text-sm font-bold leading-snug">{d.title}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className={`h-full ${d.tone}`} style={{ width: d.status === "Live" ? "100%" : d.status === "Making" ? "60%" : "15%" }} /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
