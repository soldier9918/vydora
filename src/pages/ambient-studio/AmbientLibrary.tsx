import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AudioLines, Loader2, Search, Trash2, Upload } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SoundPlay from "@/components/ambient/SoundPlay";
import TrackControls from "@/components/ambient/TrackControls";
import UploadSoundDialog from "@/components/ambient/UploadSoundDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { AMBIENT_CATEGORIES, type TrackSettings } from "@/lib/ambient";
import { useLibrarySounds, useMySounds, type MySound } from "@/lib/useAmbient";

const len = (s: number) => s >= 60 ? `${Math.floor(s / 60)} Minutes ${Math.round(s % 60)} Seconds` : `${Math.round(s)} Seconds`;

function MySoundCard({ s }: { s: MySound }) {
  const qc = useQueryClient();
  const [name, setName] = useState(s.name);
  const [settings, setSettings] = useState<TrackSettings>(s.settings);
  const dirty = name !== s.name || JSON.stringify(settings) !== JSON.stringify(s.settings);
  const save = async () => {
    const { error } = await supabase.from("user_ambient_sounds").update({ name: name.trim() || s.name, settings }).eq("id", s.id);
    if (error) return toast.error("Couldn't save changes");
    toast.success("Sound updated"); qc.invalidateQueries({ queryKey: ["ambient-mine"] });
  };
  const remove = async () => {
    if (!confirm(`Remove "${s.name}"? Projects using it will lose this sound.`)) return;
    const { error } = await supabase.from("user_ambient_sounds").delete().eq("id", s.id);
    if (error) return toast.error("Couldn't remove the sound");
    await supabase.storage.from("ambient-sounds").remove([s.audio_path]);
    toast.success("Sound removed"); qc.invalidateQueries({ queryKey: ["ambient-mine"] });
  };
  return <div className="rounded-lg border border-border bg-card p-4">
    <div className="mb-3 flex items-center gap-3"><SoundPlay path={s.audio_path} label={s.name} trimStart={settings.trimStart} volume={settings.volume} />
      <Input aria-label="Sound name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className="flex-1" />
      <Button size="icon" variant="ghost" onClick={remove} aria-label={`Remove ${s.name}`}><Trash2 className="h-4 w-4" /></Button></div>
    <p className="mb-3 text-xs text-muted-foreground">{len(s.duration_seconds)} · {(s.size_bytes / 1048576).toFixed(1)} MB</p>
    <TrackControls idPrefix={s.id} value={settings} duration={s.duration_seconds} onChange={setSettings} />
    {dirty && <Button size="sm" className="mt-3" onClick={save}>Save changes</Button>}
  </div>;
}

export default function AmbientLibrary() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "mine" ? "mine" : "library";
  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "all";
  const [uploadOpen, setUploadOpen] = useState(params.get("upload") === "1");
  useEffect(() => { if (params.get("upload") === "1") setParams((p) => { p.delete("upload"); return p; }, { replace: true }); }, [params, setParams]);
  const set = (k: string, v: string) => setParams((p) => { if (!v || v === "all") p.delete(k); else p.set(k, v); return p; }, { replace: true });
  const lib = useLibrarySounds();
  const mine = useMySounds();
  const shown = useMemo(() => (lib.data ?? []).filter((s) => (cat === "all" || s.category === cat) &&
    (!q || `${s.title} ${s.description} ${s.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()))), [lib.data, cat, q]);
  const mineShown = useMemo(() => (mine.data ?? []).filter((s) => !q || s.name.toLowerCase().includes(q.toLowerCase())), [mine.data, q]);

  return <div className="flex min-h-screen flex-col bg-background"><SiteHeader />
    <main className="container flex-1 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div>
        <p className="mb-1 inline-flex items-center gap-2 text-sm font-semibold text-primary"><AudioLines className="h-4 w-4" /><Link to="/ambient-studio">Ambient Sound Studio</Link></p>
        <h1 className="font-display text-3xl font-bold">Sound library</h1><p className="text-sm text-muted-foreground">Listening is always free.</p></div>
        <div className="flex gap-2"><Button variant="secondary" onClick={() => setUploadOpen(true)}><Upload className="h-4 w-4" />Upload My Sound</Button>
          <Button asChild><Link to="/ambient-studio/create?new=1">Create Ambient Video</Link></Button></div></div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tabs value={tab} onValueChange={(v) => set("tab", v === "mine" ? "mine" : "")}><TabsList><TabsTrigger value="library">Vydora Library</TabsTrigger><TabsTrigger value="mine">My Sounds</TabsTrigger></TabsList></Tabs>
        <div className="relative min-w-56 flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search sounds" placeholder="Search sounds" value={q} onChange={(e) => set("q", e.target.value)} className="pl-9" /></div>
      </div>
      {tab === "library" ? <>
        <div className="mb-5 flex flex-wrap gap-2">{[{ value: "all", label: "All" }, ...AMBIENT_CATEGORIES].map((c) =>
          <Button key={c.value} size="sm" variant={cat === c.value ? "default" : "outline"} onClick={() => set("cat", c.value)}>{c.label}</Button>)}</div>
        {lib.isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : lib.error ? <p className="text-destructive">Couldn't load the library.</p>
          : !lib.data?.length ? <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">Vydora's built-in sounds are being added. Meanwhile, upload your own recordings under My Sounds.</div>
          : !shown.length ? <p className="text-muted-foreground">No sounds match your search.</p>
          : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{shown.map((s) => <div key={s.id} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <SoundPlay path={s.audio_path} label={s.title} />
            <div className="min-w-0"><h3 className="font-semibold">{s.title}</h3>
              <p className="text-xs text-muted-foreground">{AMBIENT_CATEGORIES.find((c) => c.value === s.category)?.label} · {len(s.duration_seconds)}</p>
              {s.description && <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>}
              {!!s.tags.length && <p className="mt-1 text-xs text-primary">{s.tags.map((t) => `#${t}`).join(" ")}</p>}</div></div>)}</div>}
      </> : mine.isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : mine.error ? <p className="text-destructive">Couldn't load your sounds.</p>
        : !mine.data?.length ? <div className="rounded-lg border border-dashed border-border p-8 text-center"><p className="mb-3 text-muted-foreground">You haven't uploaded any sounds yet.</p><Button onClick={() => setUploadOpen(true)}><Upload className="h-4 w-4" />Upload My Sound</Button></div>
        : <div className="grid gap-4 lg:grid-cols-2">{mineShown.map((s) => <MySoundCard key={s.id + s.name + JSON.stringify(s.settings)} s={s} />)}</div>}
    </main>
    <UploadSoundDialog open={uploadOpen} onOpenChange={setUploadOpen} onDone={() => set("tab", "mine")} />
    <SiteFooter /></div>;
}
