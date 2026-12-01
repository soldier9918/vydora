import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AudioLines, Download, ImagePlus, Loader2, Plus, Save, Square, Play, Trash2, Upload } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SoundPlay from "@/components/ambient/SoundPlay";
import TrackControls from "@/components/ambient/TrackControls";
import UploadSoundDialog from "@/components/ambient/UploadSoundDialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AMBIENT_CATEGORIES, AUDIO_MODES, BACKGROUND_PRESETS, DEFAULT_SETTINGS, DURATIONS, MAX_TRACKS, durationLabel, layersFor, trackWindow,
  type AudioMode, type Background, type BackgroundPreset, type Track } from "@/lib/ambient";
import { drawPresetStill, runAmbient, type AspectRatio } from "@/lib/ambientRender";
import { MUSIC_MOODS } from "@/lib/music";
import { soundUrls, releaseSoundUrls, useLibrarySounds, useMySounds } from "@/lib/useAmbient";
import { signedUrls } from "@/lib/videoApi";
import { cn } from "@/lib/utils";

type Extras = { musicMood: string; musicVolume: number; narrationId: string | null; narrationVolume: number; narrationOffset: number };
const DEFAULT_EXTRAS: Extras = { musicMood: "ambient", musicVolume: 40, narrationId: null, narrationVolume: 100, narrationOffset: 2 };
const TRACK_COLORS = ["bg-primary", "bg-sky-500", "bg-emerald-500", "bg-amber-500", "bg-violet-500", "bg-rose-400"];

export default function AmbientCreate() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const projectId = params.get("project");
  const lib = useLibrarySounds();
  const mine = useMySounds();

  const [title, setTitle] = useState("Untitled ambient video");
  const [aspect, setAspect] = useState<AspectRatio>("16:9");
  const [seconds, setSeconds] = useState(60);
  const [mode, setMode] = useState<AudioMode>("ambient_only");
  const [background, setBackground] = useState<Background>({ kind: "preset", preset: "rain-window" });
  const [tracks, setTracks] = useState<Track[]>([]);
  const [extras, setExtras] = useState<Extras>(DEFAULT_EXTRAS);
  const [pickOpen, setPickOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [bgRights, setBgRights] = useState(false);
  const [busy, setBusy] = useState<"" | "save" | "preview" | "render" | "bg">("");
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runner = useRef<{ stop: () => void } | null>(null);

  const project = useQuery({ queryKey: ["ambient-project", projectId], enabled: !!projectId && !!user, queryFn: async () => {
    if (!projectId) return null;
    const { data, error } = await supabase.from("ambient_projects").select("*").eq("id", projectId).maybeSingle();
    if (error) throw error; return data;
  } });
  useEffect(() => {
    const p = project.data; if (!p) return;
    setTitle(p.title); setAspect(p.aspect_ratio as AspectRatio); setSeconds(p.duration_seconds); setMode(p.audio_mode as AudioMode);
    setBackground(p.background as unknown as Background); setTracks((p.tracks as unknown as Track[]) ?? []); setExtras({ ...DEFAULT_EXTRAS, ...(p.extras as object) });
  }, [project.data]);
  useEffect(() => () => runner.current?.stop(), []);

  const bgUrl = useQuery({ queryKey: ["ambient-bg", background.kind === "preset" ? null : background.path], enabled: background.kind !== "preset",
    queryFn: async () => background.kind === "preset" ? null : (await signedUrls([background.path]))[background.path] ?? null });
  const layers = layersFor(mode);
  const narration = mine.data?.find((s) => s.id === extras.narrationId) ?? null;

  const addTrack = (source: "library" | "mine", s: { id: string; name: string; path: string; duration: number; settings?: typeof DEFAULT_SETTINGS }) => {
    if (tracks.length >= MAX_TRACKS) return toast.error(`Up to ${MAX_TRACKS} sounds per video`);
    setTracks((t) => [...t, { ...DEFAULT_SETTINGS, ...(s.settings ?? {}), volume: s.settings?.volume ?? (t.length ? 40 : 70), id: crypto.randomUUID(), source, soundId: s.id, name: s.name, path: s.path, duration: s.duration, offset: 0 }]);
    setPickOpen(false);
  };
  const patch = (id: string, p: Partial<Track>) => setTracks((t) => t.map((x) => x.id === id ? { ...x, ...p } : x));

  const save = async () => {
    if (!user) return;
    setBusy("save");
    const row = { title: title.trim() || "Untitled ambient video", aspect_ratio: aspect, duration_seconds: seconds, audio_mode: mode,
      background: background as never, tracks: tracks as never, extras: extras as never, updated_at: new Date().toISOString() };
    const res = projectId ? await supabase.from("ambient_projects").update(row).eq("id", projectId).select("id").single()
      : await supabase.from("ambient_projects").insert({ ...row, user_id: user.id }).select("id").single();
    setBusy("");
    if (res.error) return toast.error("Couldn't save the project");
    toast.success("Project saved");
    qc.invalidateQueries({ queryKey: ["ambient-projects"] }); qc.invalidateQueries({ queryKey: ["ambient-project", res.data.id] });
    if (!projectId) navigate(`/ambient-studio/create?project=${res.data.id}`, { replace: true });
  };

  const uploadBg = async (f: File) => {
    if (!user) return;
    const kind = f.type.startsWith("video/") ? "video" : f.type.startsWith("image/") ? "image" : null;
    if (!kind || !["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"].includes(f.type)) return toast.error("Use a JPG, PNG, WebP, MP4 or WebM file");
    if (f.size > (kind === "video" ? 200 : 15) * 1048576) return toast.error(kind === "video" ? "Videos can be up to 200 MB" : "Pictures can be up to 15 MB");
    setBusy("bg");
    const path = `${user.id}/ambient/${crypto.randomUUID()}.${f.name.split(".").pop()?.toLowerCase() ?? "bin"}`;
    const { error } = await supabase.storage.from("video-assets").upload(path, f, { contentType: f.type });
    setBusy("");
    if (error) return toast.error("Upload failed. Please try again.");
    setBackground({ kind, path });
  };

  const urlsFor = async () => {
    const paths = [...tracks.map((t) => t.path), ...(narration && layers.narration ? [narration.audio_path] : [])];
    const map = await soundUrls(paths);
    const missing = tracks.find((t) => !map[t.path]);
    if (missing) { releaseSoundUrls(map); throw new Error(`"${missing.name}" is no longer available. Remove it to continue.`); }
    return map;
  };

  const start = async (record: boolean) => {
    if (!canvasRef.current) return;
    if (layers.ambient && !tracks.length) return toast.error("Add at least one sound, or choose Silent Video");
    if (layers.narration && !narration) return toast.error("Choose your narration recording");
    if (background.kind !== "preset" && !bgUrl.data) return toast.error("Background is still loading");
    setBusy(record ? "render" : "preview"); setProgress(0);
    let map: Record<string, string> = {};
    try {
      map = await urlsFor();
      const renderBackground = background.kind === "preset" ? { kind: "preset" as const, preset: background.preset }
        : bgUrl.data ? { kind: background.kind, url: bgUrl.data } : null;
      if (!renderBackground) throw new Error("Background is still loading");
      const r = await runAmbient({ canvas: canvasRef.current, aspect, seconds: record ? seconds : Math.min(seconds, 60), mode, record,
        tracks: tracks.map((t) => ({ ...t, url: map[t.path] })),
        background: renderBackground,
        music: { mood: extras.musicMood, volume: extras.musicVolume },
        narration: narration && layers.narration ? { url: map[narration.audio_path], volume: extras.narrationVolume, offset: extras.narrationOffset } : null,
        onProgress: setProgress });
      runner.current = r;
      const blob = await r.finished;
      if (blob) {
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
        a.download = `${(title.trim() || "ambient-video").replace(/[^\w\- ]+/g, "").slice(0, 60)}.${r.extension}`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
        toast.success("Your video has downloaded");
      }
    } catch (e) { toast.error((e as Error).message || "Something went wrong"); }
    finally { releaseSoundUrls(map); runner.current = null; setBusy(""); }
  };
  const stop = () => runner.current?.stop();

  useEffect(() => {
    if (busy === "preview" || busy === "render" || !canvasRef.current) return;
    if (background.kind === "preset") drawPresetStill(canvasRef.current, aspect, background.preset);
  }, [background, aspect, busy, project.isLoading]);
  const timelineTotal = seconds;
  const aspectClass = aspect === "9:16" ? "aspect-[9/16] max-h-[520px] mx-auto" : aspect === "1:1" ? "aspect-square max-h-[520px] mx-auto" : "aspect-video";
  const running = busy === "preview" || busy === "render";

  if (projectId && project.isLoading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (projectId && !project.isLoading && !project.data) return <div className="flex min-h-screen flex-col bg-background"><SiteHeader /><main className="container flex-1 py-10"><p>That project wasn't found.</p><Button asChild className="mt-4"><Link to="/ambient-studio">Back to Ambient Sound Studio</Link></Button></main></div>;

  return <div className="flex min-h-screen flex-col bg-background"><SiteHeader />
    <main className="container flex-1 py-8">
      <p className="mb-1 inline-flex items-center gap-2 text-sm font-semibold text-primary"><AudioLines className="h-4 w-4" /><Link to="/ambient-studio">Ambient Sound Studio</Link></p>
      <div className="mb-6 flex flex-wrap items-end gap-3"><div className="min-w-64 flex-1"><Label htmlFor="amb-title">Project name</Label><Input id="amb-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} /></div>
        <Button variant="secondary" onClick={save} disabled={busy === "save"}><Save className="h-4 w-4" />{busy === "save" ? "Saving…" : "Save project"}</Button></div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-lg border border-border bg-card p-4">
            <div className={cn("relative overflow-hidden rounded-md bg-black", aspectClass)}><canvas ref={canvasRef} className="h-full w-full" aria-label="Video preview" />
              {background.kind !== "preset" && bgUrl.data && !running && (background.kind === "image"
                ? <img src={bgUrl.data} alt="" className="absolute inset-0 h-full w-full object-cover" />
                : <video src={bgUrl.data} muted loop autoPlay playsInline className="absolute inset-0 h-full w-full object-cover" />)}</div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {running ? <Button variant="outline" onClick={stop}><Square className="h-4 w-4" />{busy === "render" ? "Cancel" : "Stop preview"}</Button>
                : <Button variant="outline" onClick={() => start(false)}><Play className="h-4 w-4" />Preview</Button>}
              <Button onClick={() => start(true)} disabled={running}><Download className="h-4 w-4" />Render Video</Button>
              <span className="text-sm text-muted-foreground">{running ? `${Math.floor(progress)} of ${busy === "render" ? seconds : Math.min(seconds, 60)} Seconds` : "Free: no credits. Preview plays up to 1 Minute."}</span>
            </div>
            {busy === "render" && <p className="mt-2 text-xs text-muted-foreground">Making your video takes as long as the video itself. Keep this tab open.</p>}
          </section>

          <section className="rounded-lg border border-border bg-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-semibold">Sound layers</h2>
              <div className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => setUploadOpen(true)}><Upload className="h-4 w-4" />Upload My Sound</Button>
                <Button size="sm" onClick={() => setPickOpen(true)} disabled={!layers.ambient}><Plus className="h-4 w-4" />Add sound</Button></div></div>
            {!layers.ambient ? <p className="text-sm text-muted-foreground">Silent Video has no sound layers.</p> : !tracks.length ? <p className="text-sm text-muted-foreground">Add sounds such as rain, a river or birdsong. They can overlap.</p> : <>
              <div className="mb-4 space-y-1.5 rounded-md bg-muted/40 p-3" aria-label="Audio timeline">
                <div className="flex justify-between text-[11px] text-muted-foreground"><span>0 Seconds</span><span>{durationLabel(timelineTotal)}</span></div>
                {tracks.map((t, i) => { const w = trackWindow(t, timelineTotal);
                  return <div key={t.id} className="relative h-5 rounded bg-background"><div className={cn("absolute inset-y-0 rounded opacity-80", TRACK_COLORS[i % TRACK_COLORS.length])}
                    style={{ left: `${w.start / timelineTotal * 100}%`, width: `${Math.max(1, (w.end - w.start) / timelineTotal * 100)}%`, opacity: 0.3 + t.volume / 140 }} />
                    <span className="absolute left-2 top-0.5 text-[11px] font-medium">{t.name} · {t.volume}%</span></div>; })}
              </div>
              <div className="space-y-4">{tracks.map((t, i) => <div key={t.id} className="rounded-md border border-border p-3">
                <div className="mb-3 flex items-center gap-2"><span className={cn("h-3 w-3 rounded-full", TRACK_COLORS[i % TRACK_COLORS.length])} />
                  <SoundPlay path={t.path} label={t.name} trimStart={t.trimStart} volume={t.volume} />
                  <span className="flex-1 truncate font-medium">Track {i + 1}: {t.name}</span>
                  <Button size="icon" variant="ghost" onClick={() => setTracks((x) => x.filter((y) => y.id !== t.id))} aria-label={`Remove ${t.name}`}><Trash2 className="h-4 w-4" /></Button></div>
                <TrackControls idPrefix={t.id} value={t} duration={t.duration} onChange={(v) => patch(t.id, v)} />
                <div className="mt-3"><div className="mb-1 flex justify-between text-xs"><Label htmlFor={`${t.id}-offset`}>Starts at</Label><span className="text-muted-foreground">{Math.round(t.offset)} Seconds</span></div>
                  <Slider id={`${t.id}-offset`} aria-label="Starts at" min={0} max={Math.max(0, seconds - 1)} step={1} value={[t.offset]} onValueChange={([v]) => patch(t.id, { offset: v })} /></div>
              </div>)}</div></>}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-lg border border-border bg-card p-4"><h2 className="mb-3 font-display text-lg font-semibold">Audio</h2>
            <div className="space-y-2" role="radiogroup" aria-label="Audio layers">{AUDIO_MODES.map((m) => <button key={m.value} type="button" role="radio" aria-checked={mode === m.value}
              onClick={() => setMode(m.value)} className={cn("w-full rounded-md border p-3 text-left transition-colors", mode === m.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/60")}>
              <span className="block text-sm font-semibold">{m.label}</span><span className="text-xs text-muted-foreground">{m.text}</span></button>)}</div>
            {layers.music && <div className="mt-4 space-y-3"><div><Label>Music style</Label><Select value={extras.musicMood} onValueChange={(v) => setExtras({ ...extras, musicMood: v })}>
              <SelectTrigger aria-label="Music style"><SelectValue /></SelectTrigger><SelectContent>{MUSIC_MOODS.filter((m) => m.value !== "none" && m.value !== "custom").map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent></Select></div>
              <div><div className="mb-1 flex justify-between text-xs"><Label>Music volume</Label><span>{extras.musicVolume}%</span></div><Slider aria-label="Music volume" min={0} max={100} step={1} value={[extras.musicVolume]} onValueChange={([v]) => setExtras({ ...extras, musicVolume: v })} /></div></div>}
            {layers.narration && <div className="mt-4 space-y-3"><div><Label>Narration recording</Label><Select value={extras.narrationId ?? ""} onValueChange={(v) => setExtras({ ...extras, narrationId: v })}>
              <SelectTrigger aria-label="Narration recording"><SelectValue placeholder={mine.data?.length ? "Choose one of My Sounds" : "Upload a narration first"} /></SelectTrigger>
              <SelectContent>{(mine.data ?? []).map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select>
              <p className="mt-1 text-xs text-muted-foreground">Uses your own recording. No AI voice is created.</p></div>
              <div><div className="mb-1 flex justify-between text-xs"><Label>Narration volume</Label><span>{extras.narrationVolume}%</span></div><Slider aria-label="Narration volume" min={0} max={100} step={1} value={[extras.narrationVolume]} onValueChange={([v]) => setExtras({ ...extras, narrationVolume: v })} /></div></div>}
          </section>

          <section className="rounded-lg border border-border bg-card p-4"><h2 className="mb-3 font-display text-lg font-semibold">Video</h2>
            <div className="space-y-3">
              <div><Label>Shape</Label><div className="mt-1 grid grid-cols-3 gap-2">{([["16:9", "YouTube"], ["9:16", "Shorts"], ["1:1", "Square"]] as const).map(([v, l]) =>
                <Button key={v} type="button" size="sm" variant={aspect === v ? "default" : "outline"} onClick={() => setAspect(v)} aria-pressed={aspect === v}>{v} {l}</Button>)}</div></div>
              <div><Label>Length</Label><Select value={String(seconds)} onValueChange={(v) => setSeconds(Number(v))}><SelectTrigger aria-label="Length"><SelectValue /></SelectTrigger>
                <SelectContent>{DURATIONS.map((d) => <SelectItem key={d} value={String(d)}>{durationLabel(d)}</SelectItem>)}</SelectContent></Select>
                <p className="mt-1 text-xs text-muted-foreground">Up to 10 Minutes for now. Sounds and pictures loop smoothly.</p></div>
              <div><Label>Background</Label><div className="mt-1 grid grid-cols-2 gap-2">{BACKGROUND_PRESETS.map((b) =>
                <Button key={b.value} type="button" size="sm" variant={background.kind === "preset" && background.preset === b.value ? "default" : "outline"} onClick={() => setBackground({ kind: "preset", preset: b.value as BackgroundPreset })}>{b.label}</Button>)}</div>
                <label className="mt-3 flex items-start gap-2 text-xs"><Checkbox checked={bgRights} onCheckedChange={(v) => setBgRights(v === true)} aria-label="I own this picture or video or have permission to use it" className="mt-0.5" />I own the picture or video I upload, or have permission to use it.</label>
                <Button asChild={bgRights && busy !== "bg"} variant="secondary" size="sm" className="mt-2 w-full" disabled={!bgRights || busy === "bg"}>
                  {bgRights && busy !== "bg" ? <label className="cursor-pointer"><ImagePlus className="h-4 w-4" />Upload picture or video<input type="file" hidden accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadBg(f); e.target.value = ""; }} /></label>
                    : <span><ImagePlus className="h-4 w-4" />{busy === "bg" ? "Uploading…" : "Upload picture or video"}</span>}</Button>
                {background.kind !== "preset" && <p className="mt-1 text-xs text-muted-foreground">Using your uploaded {background.kind === "video" ? "video" : "picture"}.</p>}</div>
            </div>
          </section>
        </aside>
      </div>
    </main>

    <Dialog open={pickOpen} onOpenChange={setPickOpen}><DialogContent className="max-h-[85vh] overflow-y-auto">
      <DialogHeader><DialogTitle>Add a sound</DialogTitle><DialogDescription>Listen first. Previews are free.</DialogDescription></DialogHeader>
      <SoundPicker lib={lib.data ?? []} mine={mine.data ?? []} onAdd={addTrack} />
    </DialogContent></Dialog>
    <UploadSoundDialog open={uploadOpen} onOpenChange={setUploadOpen} onDone={async (id) => {
      const fresh = await qc.fetchQuery({ queryKey: ["ambient-mine", user?.id] }) as typeof mine.data;
      const s = fresh?.find((x) => x.id === id); if (s && layers.ambient) addTrack("mine", { id: s.id, name: s.name, path: s.audio_path, duration: s.duration_seconds, settings: s.settings });
    }} />
    <SiteFooter /></div>;
}

function SoundPicker({ lib, mine, onAdd }: { lib: ReturnType<typeof useLibrarySounds>["data"] & object; mine: ReturnType<typeof useMySounds>["data"] & object;
  onAdd: (source: "library" | "mine", s: { id: string; name: string; path: string; duration: number; settings?: typeof DEFAULT_SETTINGS }) => void }) {
  const [q, setQ] = useState(""); const [cat, setCat] = useState("all");
  const libShown = useMemo(() => lib.filter((s) => (cat === "all" || s.category === cat) && (!q || `${s.title} ${s.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()))), [lib, q, cat]);
  const mineShown = mine.filter((s) => !q || s.name.toLowerCase().includes(q.toLowerCase()));
  const row = (key: string, name: string, path: string, sub: string, add: () => void) => <div key={key} className="flex items-center gap-3 rounded-md border border-border p-2">
    <SoundPlay path={path} label={name} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{name}</p><p className="text-xs text-muted-foreground">{sub}</p></div>
    <Button size="sm" onClick={add} aria-label={`Add ${name}`}>Add</Button></div>;
  return <div className="space-y-3">
    <Input aria-label="Search sounds" placeholder="Search sounds" value={q} onChange={(e) => setQ(e.target.value)} />
    <h3 className="text-sm font-semibold">My Sounds</h3>
    {!mineShown.length ? <p className="text-xs text-muted-foreground">No uploaded sounds yet.</p> : mineShown.map((s) => row(s.id, s.name, s.audio_path, "Your recording", () => onAdd("mine", { id: s.id, name: s.name, path: s.audio_path, duration: s.duration_seconds, settings: s.settings })))}
    <h3 className="pt-2 text-sm font-semibold">Vydora Library</h3>
    <div className="flex flex-wrap gap-1">{[{ value: "all", label: "All" }, ...AMBIENT_CATEGORIES].map((c) => <Button key={c.value} size="sm" variant={cat === c.value ? "default" : "outline"} onClick={() => setCat(c.value)}>{c.label}</Button>)}</div>
    {!lib.length ? <p className="text-xs text-muted-foreground">Built-in sounds are being added.</p> : !libShown.length ? <p className="text-xs text-muted-foreground">No sounds match.</p>
      : libShown.map((s) => row(s.id, s.title, s.audio_path, AMBIENT_CATEGORIES.find((c) => c.value === s.category)?.label ?? "", () => onAdd("library", { id: s.id, name: s.title, path: s.audio_path, duration: Number(s.duration_seconds) })))}
  </div>;
}
