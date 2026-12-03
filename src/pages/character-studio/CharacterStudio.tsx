import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight, BookOpen, Castle, Check, Clapperboard, Download, Film, GraduationCap, Image as ImageIcon, Library, Loader2,
  Move, Plus, Save, Eraser, Undo2, Sparkles, Upload, Users, Wand2, X, Youtube, Info, PenLine,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCharacters } from "@/lib/useCharacters";
import { CREDIT_COSTS } from "@/lib/credits";
import forest from "@/assets/character-studio/forest.jpg.asset.json";
import garden from "@/assets/character-studio/garden.jpg.asset.json";
import classroom from "@/assets/character-studio/classroom.jpg.asset.json";
import castle from "@/assets/character-studio/castle.jpg.asset.json";
import goodRef from "@/assets/character-studio/good.jpg.asset.json";
import badRef from "@/assets/character-studio/bad.jpg.asset.json";
import barnabyCut from "@/assets/character-studio/barnaby-cut.png.asset.json";
import barnabyWhite from "@/assets/character-studio/barnaby-white.jpg.asset.json";
import froggyCut from "@/assets/character-studio/froggy-cut.png.asset.json";
import froggyWhite from "@/assets/character-studio/froggy-white.jpg.asset.json";

const SCENES = [
  { src: forest.url, label: "Magical forest" },
  { src: garden.url, label: "Sunny garden" },
  { src: classroom.url, label: "Classroom" },
  { src: castle.url, label: "Fantasy castle" },
];

const STEPS = [
  { icon: Upload, title: "Upload", text: "Add your character artwork." },
  { icon: Save, title: "Save", text: "Build your reusable character library." },
  { icon: PenLine, title: "Create", text: "Write a story and configure individual scenes." },
  { icon: Wand2, title: "Animate", text: "Choose Exact or AI animation mode." },
  { icon: Download, title: "Export", text: "Render and download your completed video." },
];

const CUTOUT_STEPS = [
  { icon: Upload, title: "Upload on white or transparent", text: "Use a PNG with a see-through background, or artwork on plain white. Coloured, dark or busy backgrounds are turned down with an explanation." },
  { icon: Wand2, title: "White is removed for you", text: "The white touching the edges of your image is cleared automatically, so your character sits cleanly in any scene." },
  { icon: Eraser, title: "Click leftover white patches", text: "Press Remove white under the image, then click any white still trapped, like a gap between an arm and the body or between the legs." },
  { icon: Undo2, title: "Undo, redo or start over", text: "Only white joined to the spot you click is cleared, so white eyes and details stay. Made a mistake? Undo it, or Reset." },
  { icon: Save, title: "Apply and save", text: "Press Apply, check the preview on the chequered background, then Save character." },
];

const EXAMPLES = [
  { name: "Captain Barnaby", text: "A swashbuckling bunny pirate", white: barnabyWhite.url, cut: barnabyCut.url, scene: castle.url, sceneLabel: "Fantasy castle" },
  { name: "Froggy", text: "A cheerful frog in a sun hat", white: froggyWhite.url, cut: froggyCut.url, scene: garden.url, sceneLabel: "Sunny garden" },
];

const GUIDE = [
  "PNG preferred",
  "Transparent or plain white background",
  "At least 1024 × 1024 recommended",
  "One clearly visible character per image",
  "Full-body artwork preferred",
  "Consistent clothing, colours and facial details",
  "Optional front, side and three-quarter views",
];

const USES = [
  { icon: BookOpen, img: garden.url, title: "Children's storybooks", text: "Turn illustrated picture-book characters into narrated, scene-by-scene stories." },
  { icon: GraduationCap, img: classroom.url, title: "Educational animations", text: "Let a friendly guide character explain lessons across a series of scenes." },
  { icon: Castle, img: castle.url, title: "Animated adventures", text: "Follow your hero through castles, forests and far-off places." },
  { icon: Film, img: forest.url, title: "Storytelling channels", text: "Narrate bedtime tales or folklore with a consistent on-screen cast." },
  { icon: Youtube, img: classroom.url, title: "Recurring YouTube characters", text: "Bring the same mascot back in every episode from your saved library." },
  { icon: Clapperboard, img: castle.url, title: "Illustrated short videos", text: "Make quick illustrated clips in widescreen or vertical formats." },
];

export default function CharacterStudio() {
  const { user } = useAuth();
  const { data: chars, isLoading: charsLoading } = useCharacters();
  const { data: projects, isLoading } = useQuery({
    queryKey: ["character-projects", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("character_projects").select("id, title, mode, scenes, updated_at, video_id").order("updated_at", { ascending: false }).limit(12);
      if (error) throw error;
      return data ?? [];
    },
  });
  const count = chars?.list.length ?? 0;
  const tiles = [
    { to: "/character-studio/library?new=1", icon: Plus, img: forest.url, title: "Create Character", text: "Name and describe a character for your personal library.", cta: "Create" },
    { to: "/character-studio/library?new=upload", icon: Upload, img: goodRef.url, title: "Upload Character", text: "Upload existing illustrated artwork to use throughout your projects.", cta: "Upload" },
    { to: "/character-studio/library", icon: Library, img: garden.url, title: "My Character Library", text: "Manage your saved cast, reference images and character details.", cta: `Open library · ${count} saved` },
    { to: "/character-studio/create?new=1", icon: Clapperboard, img: castle.url, title: "Create Character Video", text: "Build a storyboard, choose characters and animate your scenes.", cta: "Start a video" },
  ];

  return <div className="flex min-h-screen flex-col bg-background"><SiteHeader />
    <main className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.22),transparent_60%)]" />
        <div className="container relative grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-sm font-semibold text-primary"><Users className="h-4 w-4" />Character Studio</p>
            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Your Characters. <span className="text-primary">Every Scene.</span> Every Story.</h1>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">Upload your characters once, build your own cast and bring them into animated stories, scene after scene.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/character-studio/library?new=1"><Plus className="h-4 w-4" />Create Character</Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/character-studio/create?new=1"><Clapperboard className="h-4 w-4" />Create Character Video</Link></Button>
            </div>
          </div>
          <div>
            <div className="grid grid-cols-2 gap-3">
              {SCENES.map((s, i) => <figure key={s.label} className={`group relative overflow-hidden rounded-xl border border-border shadow-2xl ${i % 2 ? "translate-y-4" : ""}`}>
                <img src={s.src} alt={`Example: the same fox character in a ${s.label.toLowerCase()}`} loading={i < 2 ? "eager" : "lazy"} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <figcaption className="absolute bottom-2 left-2 rounded-md bg-background/80 px-2 py-0.5 text-xs font-medium backdrop-blur">{s.label}</figcaption>
              </figure>)}
            </div>
            <p className="mt-7 text-center text-xs text-muted-foreground">Illustrative example artwork showing one character in four settings.</p>
          </div>
        </div>
      </section>

      <div className="container space-y-20 py-14">
        {/* Action cards */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map((t) => <Link key={t.title} to={t.to} className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-[0_12px_40px_-12px_hsl(var(--primary)/0.5)]">
            <div className="relative h-32 overflow-hidden"><img src={t.img} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
              <span className="absolute bottom-3 left-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-lg"><t.icon className="h-5 w-5" /></span></div>
            <div className="flex flex-1 flex-col p-5 pt-3">
              <h2 className="font-display text-lg font-semibold group-hover:text-primary">{t.title}</h2>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{t.text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">{t.cta}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </div>
          </Link>)}
        </section>

        {/* Library preview */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-semibold">Your cast</h2>
            {count > 0 && <Button asChild size="sm" variant="outline"><Link to="/character-studio/library">View all</Link></Button>}</div>
          {charsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : count === 0
            ? <div className="flex flex-col items-center gap-6 rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center sm:flex-row sm:text-left">
                <img src={goodRef.url} alt="" className="h-28 w-28 rounded-xl object-cover" />
                <div className="flex-1"><h3 className="font-display text-xl font-semibold">Your Character Library Is Waiting</h3>
                  <p className="mt-1 text-muted-foreground">Create your first character or upload your own artwork to begin building your cast.</p></div>
                <div className="flex flex-wrap justify-center gap-2"><Button asChild><Link to="/character-studio/library?new=1"><Plus className="h-4 w-4" />Create Character</Link></Button>
                  <Button asChild variant="outline"><Link to="/character-studio/library?new=upload"><Upload className="h-4 w-4" />Upload Character</Link></Button></div>
              </div>
            : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{chars!.list.slice(0, 6).map((c) => {
                const thumb = c.images[0] && chars!.urls[c.images[0].path];
                return <div key={c.id} className="overflow-hidden rounded-xl border border-border bg-card">
                  <div className="flex aspect-square items-center justify-center bg-muted">{thumb ? <img src={thumb} alt={c.name} className="h-full w-full object-contain" /> : <ImageIcon className="h-8 w-8 text-muted-foreground" />}</div>
                  <div className="p-3"><p className="truncate font-semibold">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.images.length} reference{c.images.length === 1 ? "" : "s"}</p>
                    <div className="mt-2 flex gap-1"><Button asChild size="sm" variant="outline" className="h-7 flex-1 px-2 text-xs"><Link to="/character-studio/library">Edit</Link></Button>
                      <Button asChild size="sm" className="h-7 flex-1 px-2 text-xs"><Link to="/character-studio/create?new=1">Use</Link></Button></div></div>
                </div>;
              })}</div>}
        </section>

        {/* Recent projects */}
        <section>
          <div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl font-semibold">Recent projects</h2>
            <Button asChild size="sm"><Link to="/character-studio/create?new=1"><Plus className="h-4 w-4" />New project</Link></Button></div>
          {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : !projects?.length
            ? <div className="relative overflow-hidden rounded-2xl border border-dashed border-border">
                <img src={castle.url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
                <div className="relative p-10 text-center"><Clapperboard className="mx-auto h-10 w-10 text-primary" />
                  <h3 className="mt-3 font-display text-xl font-semibold">No character videos yet</h3>
                  <p className="mx-auto mt-1 max-w-md text-muted-foreground">Pick your cast, plan a few scenes and watch your story come together.</p>
                  <Button asChild className="mt-5"><Link to="/character-studio/create?new=1">Create Character Video</Link></Button></div>
              </div>
            : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <Link key={p.id} to={`/character-studio/create?project=${p.id}`} className="group rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary">
                <div className="flex items-start justify-between gap-2"><h3 className="font-semibold group-hover:text-primary">{p.title}</h3>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${p.video_id ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{p.video_id ? "Video made" : "Draft"}</span></div>
                <p className="mt-2 text-sm text-muted-foreground">{Array.isArray(p.scenes) ? p.scenes.length : 0} scenes · {p.mode === "ai" ? "AI animation" : "Exact character"}</p>
                <p className="mt-1 text-xs text-muted-foreground">Edited {new Date(p.updated_at).toLocaleDateString()}</p></Link>)}</div>}
        </section>

        {/* How it works */}
        <section>
          <h2 className="text-center font-display text-3xl font-bold">From Character to Animated Story</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-5">
            {STEPS.map((s, i) => <li key={s.title} className="relative rounded-xl border border-border bg-card p-5 text-center md:text-left">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 text-primary-foreground md:mx-0"><s.icon className="h-5 w-5" /></div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Step {i + 1}</p>
              <h3 className="font-display text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              {i < STEPS.length - 1 && <ArrowRight className="absolute -right-3 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-primary md:block" />}
            </li>)}
          </ol>
        </section>

        {/* Modes */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-7">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><Move className="h-4 w-4" />Exact Character Mode</p>
            <h3 className="mt-2 font-display text-2xl font-bold">Keep Your Original Artwork</h3>
            <p className="mt-2 text-muted-foreground">Reuse your uploaded character artwork across scenes with simple movement and animation effects.</p>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">{["Positioning", "Zooming", "Gentle movement"].map((l, i) =>
              <div key={l} className="overflow-hidden rounded-lg border border-border"><div className="aspect-video overflow-hidden"><img src={goodRef.url} alt="" loading="lazy" className="h-full w-full object-cover" style={{ transform: i === 0 ? "translateX(-18%) scale(0.8)" : i === 1 ? "scale(1.5)" : "rotate(-4deg) scale(0.95)" }} /></div><p className="py-1.5">{l}</p></div>)}</div>
            <ul className="mt-5 space-y-2 text-sm">{["Original artwork retained", "Consistent visual appearance", "Simple movement effects", "Ideal for illustrated storybooks"].map((h) => <li key={h} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-primary" />{h}</li>)}</ul>
          </div>
          <div className="rounded-2xl border border-primary/40 bg-gradient-to-br from-primary/10 to-card p-7">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><Sparkles className="h-4 w-4" />AI Character Animation</p>
            <h3 className="mt-2 font-display text-2xl font-bold">Bring Your Characters to Life</h3>
            <p className="mt-2 text-muted-foreground">Use reference-guided AI animation to create more expressive character movements.</p>
            <div className="mt-5 overflow-hidden rounded-lg border border-border"><img src={forest.url} alt="" loading="lazy" className="aspect-[21/9] w-full object-cover" /></div>
            <ul className="mt-5 space-y-2 text-sm">{["Each scene animated from your composed artwork", "Dynamic movement", "More expressive scenes", "Suitable for animated storytelling"].map((h) => <li key={h} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-primary" />{h}</li>)}</ul>
            <p className="mt-5 flex gap-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground"><Info className="h-4 w-4 shrink-0" />AI-generated animation may introduce visual differences between frames or scenes.</p>
          </div>
        </section>

        {/* Comparison */}
        <section>
          <h2 className="mb-6 font-display text-2xl font-semibold">Exact Mode vs AI Animation</h2>
          <div className="overflow-x-auto rounded-xl border border-border"><table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-muted/50"><tr><th className="p-4 font-semibold"></th><th className="p-4 font-semibold">Exact Mode</th><th className="p-4 font-semibold text-primary">AI Animation</th></tr></thead>
            <tbody className="divide-y divide-border">{[
              ["Original artwork consistency", "Your artwork is shown unchanged in every scene", "Based on your artwork, but details can shift"],
              ["Type of movement", "Placement, zoom, pan, drift and gentle bounce", "AI-generated motion within each scene"],
              ["Visual flexibility", "Exactly what you upload and arrange", "More expressive, less predictable"],
              ["Suitable use cases", "Storybooks, recurring mascots, brand characters", "Animated adventures and livelier storytelling"],
              ["AI generation requirements", `Optional voiceover only (${CREDIT_COSTS.voice} credits per narrated scene)`, `Voiceover plus ${CREDIT_COSTS.animate} credits per animated scene`],
            ].map(([k, a, b]) => <tr key={k}><td className="p-4 font-medium">{k}</td><td className="p-4 text-muted-foreground">{a}</td><td className="p-4 text-muted-foreground">{b}</td></tr>)}</tbody>
          </table></div>
        </section>

        {/* Guidelines */}
        <section className="grid items-center gap-8 rounded-2xl border border-border bg-card p-7 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold">Get the Best Results From Your Character Images</h2>
            <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">{GUIDE.map((g) => <li key={g} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-primary" />{g}</li>)}</ul>
            <p className="mt-5 text-xs text-muted-foreground">Good references help a lot, but they don't guarantee perfectly consistent results in AI animation.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <figure><div className="relative overflow-hidden rounded-xl border-2 border-primary"><img src={goodRef.url} alt="Suitable reference: one full-body character on a plain white background" loading="lazy" className="aspect-square w-full object-cover" />
              <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-4 w-4" /></span></div>
              <figcaption className="mt-2 text-sm"><b>Suitable</b><span className="block text-muted-foreground">One character, plain background, full body</span></figcaption></figure>
            <figure><div className="relative overflow-hidden rounded-xl border-2 border-destructive"><img src={badRef.url} alt="Unsuitable reference: several overlapping characters on a busy background" loading="lazy" className="aspect-square w-full object-cover" />
              <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-destructive text-destructive-foreground"><X className="h-4 w-4" /></span></div>
              <figcaption className="mt-2 text-sm"><b>Unsuitable</b><span className="block text-muted-foreground">Several characters, busy, cropped</span></figcaption></figure>
          </div>
        </section>

        {/* Cutout guide */}
        <section>
          <h2 className="text-center font-display text-3xl font-bold">How to Remove the White Background</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">Your character is placed on top of each scene, so any white left in the image shows up as a white box. Here's how to get a clean cut-out.</p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CUTOUT_STEPS.map((s, i) => <li key={s.title} className="rounded-xl border border-border bg-card p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground"><s.icon className="h-5 w-5" /></div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Step {i + 1}</p>
              <h3 className="font-display font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </li>)}
          </ol>
          <p className="mt-4 flex gap-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground"><Info className="h-4 w-4 shrink-0" />Characters saved before automatic removal still have their white background. Upload the image again to have it cut out.</p>
        </section>

        {/* Example characters */}
        <section>
          <h2 className="text-center font-display text-3xl font-bold">Meet Our Example Cast</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">Uploaded on white, cut out, then dropped into a scene.</p>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">{EXAMPLES.map((c) => <div key={c.name} className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-display text-xl font-semibold">{c.name}</h3><p className="text-sm text-muted-foreground">{c.text}</p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
              <figure><div className="aspect-square overflow-hidden rounded-lg border border-border bg-white"><img src={c.white} alt={`${c.name} uploaded on a white background`} loading="lazy" className="h-full w-full object-contain" /></div><figcaption className="mt-1.5">1. Uploaded on white</figcaption></figure>
              <figure><div className="aspect-square overflow-hidden rounded-lg border border-border" style={{ backgroundColor: "#e5e5e5", backgroundImage: "linear-gradient(45deg,#bbb 25%,transparent 25%,transparent 75%,#bbb 75%),linear-gradient(45deg,#bbb 25%,transparent 25%,transparent 75%,#bbb 75%)", backgroundSize: "16px 16px", backgroundPosition: "0 0,8px 8px" }}><img src={c.cut} alt={`${c.name} with the white removed`} loading="lazy" className="h-full w-full object-contain" /></div><figcaption className="mt-1.5">2. White removed</figcaption></figure>
              <figure><div className="relative aspect-square overflow-hidden rounded-lg border border-primary"><img src={c.scene} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /><img src={c.cut} alt={`${c.name} in a ${c.sceneLabel.toLowerCase()}`} loading="lazy" className="absolute bottom-0 left-1/2 h-[85%] -translate-x-1/2 object-contain drop-shadow-xl" /></div><figcaption className="mt-1.5">3. In the {c.sceneLabel.toLowerCase()}</figcaption></figure>
            </div>
          </div>)}</div>
        </section>

        {/* Use cases */}
        <section>
          <h2 className="text-center font-display text-3xl font-bold">What Can You Create?</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{USES.map((u) => <div key={u.title} className="group overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary">
            <div className="h-40 overflow-hidden"><img src={u.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
            <div className="p-5"><h3 className="flex items-center gap-2 font-display text-lg font-semibold"><u.icon className="h-5 w-5 text-primary" />{u.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{u.text}</p></div></div>)}</div>
          <p className="mt-4 text-center text-xs text-muted-foreground">Images are illustrative examples.</p>
        </section>

        <section className="rounded-2xl bg-gradient-to-r from-primary/25 via-primary/10 to-transparent p-8 text-center sm:p-12">
          <h2 className="font-display text-3xl font-bold">Ready to meet your cast?</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild size="lg"><Link to="/character-studio/library?new=1"><Plus className="h-4 w-4" />Create Character</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/character-studio/create?new=1"><Clapperboard className="h-4 w-4" />Create Character Video</Link></Button></div>
        </section>
      </div>
    </main><SiteFooter /></div>;
}
