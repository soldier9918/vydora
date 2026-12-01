import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import AdminMfaGate from "@/components/AdminMfaGate";
import SoundPlay from "@/components/ambient/SoundPlay";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AMBIENT_CATEGORIES, type AmbientCategory } from "@/lib/ambient";
import { AUDIO_ACCEPT, uploadSound, type LibrarySound } from "@/lib/useAmbient";

const LICENCES = [
  { value: "unverified", label: "Not yet checked" },
  { value: "owned", label: "Owned by Vydora" },
  { value: "licensed_commercial", label: "Licensed for commercial use" },
  { value: "public_domain", label: "Public domain" },
  { value: "restricted", label: "Restricted — do not publish" },
];
type Row = LibrarySound & { size_bytes: number; ambient_sound_rights: { license_status: string; notes: string } | null };

function SoundRow({ s, onChanged }: { s: Row; onChanged: () => void }) {
  const [d, setD] = useState({ title: s.title, category: s.category, description: s.description, tags: s.tags.join(", "),
    licence: s.ambient_sound_rights?.license_status ?? "unverified", notes: s.ambient_sound_rights?.notes ?? "" });
  const [busy, setBusy] = useState(false);
  const update = async (p: Partial<Pick<Row, "is_public" | "disabled">> = {}) => {
    setBusy(true);
    const r = await supabase.from("ambient_sound_rights").upsert({ sound_id: s.id, license_status: d.licence, notes: d.notes, updated_at: new Date().toISOString() });
    const { error } = r.error ? r : await supabase.from("ambient_library_sounds").update({ title: d.title.trim() || s.title, category: d.category, description: d.description,
      tags: d.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 20), ...p }).eq("id", s.id);
    setBusy(false);
    if (error) return toast.error(error.message.includes("licence") ? "A different administrator must record licence evidence (at least 10 characters) before this sound can go public" : "Couldn't save");
    toast.success("Saved"); onChanged();
  };
  const replace = async (f: File) => {
    setBusy(true);
    try { await uploadSound(f, { folder: "library", name: s.title, library: { category: s.category, replace_id: s.id } }); toast.success("Recording replaced"); onChanged(); }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!confirm(`Delete "${s.title}" from the library?`)) return;
    const { error } = await supabase.from("ambient_library_sounds").delete().eq("id", s.id);
    if (error) return toast.error("Couldn't delete");
    await supabase.storage.from("ambient-sounds").remove([s.audio_path]); onChanged();
  };
  return <div className="rounded-lg border border-border bg-card p-4">
    <div className="mb-3 flex flex-wrap items-center gap-2"><SoundPlay path={s.audio_path} label={s.title} />
      <Input aria-label="Title" className="min-w-48 flex-1" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} />
      <Select value={d.category} onValueChange={(v) => setD({ ...d, category: v as AmbientCategory })}><SelectTrigger className="w-48" aria-label="Category"><SelectValue /></SelectTrigger>
        <SelectContent>{AMBIENT_CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent></Select>
      <span className="text-xs text-muted-foreground">{Math.round(s.duration_seconds)} Seconds · {(s.size_bytes / 1048576).toFixed(1)} MB</span></div>
    <div className="grid gap-3 md:grid-cols-2">
      <Textarea aria-label="Description" placeholder="Description" value={d.description} maxLength={500} onChange={(e) => setD({ ...d, description: e.target.value })} />
      <div className="space-y-2"><Input aria-label="Tags" placeholder="Tags, separated by commas" value={d.tags} onChange={(e) => setD({ ...d, tags: e.target.value })} />
        <Select value={d.licence} onValueChange={(v) => setD({ ...d, licence: v })}><SelectTrigger aria-label="Licence status"><SelectValue /></SelectTrigger>
          <SelectContent>{LICENCES.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent></Select>
        <Input aria-label="Licence notes" placeholder="Licence notes (internal)" value={d.notes} maxLength={2000} onChange={(e) => setD({ ...d, notes: e.target.value })} /></div></div>
    <div className="mt-3 flex flex-wrap items-center gap-4">
      <label className="flex items-center gap-2 text-sm"><Switch checked={s.is_public} disabled={busy} onCheckedChange={(v) => update({ is_public: v })} aria-label="Public in Vydora" />Public in Vydora</label>
      <label className="flex items-center gap-2 text-sm"><Switch checked={s.disabled} disabled={busy} onCheckedChange={(v) => update({ disabled: v })} aria-label="Disabled" />Disabled</label>
      <Button size="sm" onClick={() => update()} disabled={busy}>Save</Button>
      <Button size="sm" variant="outline" asChild disabled={busy}><label className="cursor-pointer"><RefreshCw className="h-4 w-4" />Replace file<input type="file" hidden accept={AUDIO_ACCEPT} onChange={(e) => { const f = e.target.files?.[0]; if (f) replace(f); e.target.value = ""; }} /></label></Button>
      <Button size="sm" variant="ghost" onClick={remove} aria-label={`Delete ${s.title}`}><Trash2 className="h-4 w-4" /></Button>
    </div></div>;
}

function Manager() {
  const qc = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const [category, setCategory] = useState<AmbientCategory>("rain");
  const [licence, setLicence] = useState("unverified");
  const [rights, setRights] = useState(false);
  const [done, setDone] = useState(0);
  const [busy, setBusy] = useState(false);
  const list = useQuery({ queryKey: ["admin-ambient"], queryFn: async () => {
    const { data, error } = await supabase.from("ambient_library_sounds").select("id, title, category, description, tags, audio_path, duration_seconds, size_bytes, is_public, disabled, ambient_sound_rights(license_status, notes)").order("created_at", { ascending: false });
    if (error) throw error; return data as unknown as Row[];
  } });
  const cfg = useQuery({ queryKey: ["admin-ambient-config"], queryFn: async () => (await supabase.from("ambient_config").select("max_upload_mb, user_storage_mb, max_sound_minutes").single()).data });
  const [limits, setLimits] = useState<Record<string, string>>({});
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-ambient"] }); qc.invalidateQueries({ queryKey: ["ambient-library"] }); };
  const batch = async () => {
    setBusy(true); setDone(0); let failed = 0;
    for (const f of files) {
      try { await uploadSound(f, { folder: "library", name: f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 80), library: { category, license_status: licence } }); }
      catch (e) { failed++; toast.error(`${f.name}: ${(e as Error).message}`); }
      setDone((n) => n + 1);
    }
    setBusy(false); setFiles([]); refresh();
    toast.success(`${files.length - failed} of ${files.length} sounds added (hidden until you make them public)`);
  };
  const saveLimits = async () => {
    const v = { max_upload_mb: Number(limits.max_upload_mb ?? cfg.data?.max_upload_mb), user_storage_mb: Number(limits.user_storage_mb ?? cfg.data?.user_storage_mb), max_sound_minutes: Number(limits.max_sound_minutes ?? cfg.data?.max_sound_minutes) };
    const { error } = await supabase.from("ambient_config").update({ ...v, updated_at: new Date().toISOString() }).eq("id", true);
    if (error) return toast.error("Limits out of range"); toast.success("Limits saved"); cfg.refetch();
  };
  return <main className="container max-w-6xl py-8">
    <p className="text-xs font-semibold uppercase tracking-widest text-primary"><Link to="/admin-kb20">Admin</Link></p>
    <h1 className="mb-6 font-display text-3xl font-bold">Ambient sound library</h1>
    <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_320px]">
      <section className="rounded-lg border border-border bg-card p-4"><h2 className="mb-3 font-semibold">Batch upload</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-3"><Label htmlFor="amb-batch">MP3, WAV or M4A files</Label><Input id="amb-batch" type="file" multiple accept={AUDIO_ACCEPT} onChange={(e) => setFiles(Array.from(e.target.files ?? []))} /></div>
          <div><Label>Category</Label><Select value={category} onValueChange={(v) => setCategory(v as AmbientCategory)}><SelectTrigger aria-label="Batch category"><SelectValue /></SelectTrigger><SelectContent>{AMBIENT_CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent></Select></div>
          <div className="sm:col-span-2"><Label>Licence status</Label><Select value={licence} onValueChange={setLicence}><SelectTrigger aria-label="Batch licence status"><SelectValue /></SelectTrigger><SelectContent>{LICENCES.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent></Select></div>
        </div>
        <label className="mt-3 flex items-start gap-2 text-sm"><Checkbox checked={rights} onCheckedChange={(v) => setRights(v === true)} aria-label="Vydora has rights to these recordings" className="mt-0.5" />Vydora has the rights to use and redistribute these recordings commercially.</label>
        <Button className="mt-3" disabled={!files.length || !rights || busy} onClick={batch}><Upload className="h-4 w-4" />{busy ? `Uploading ${done} of ${files.length}…` : `Upload ${files.length || ""} sounds`}</Button>
        <p className="mt-2 text-xs text-muted-foreground">New sounds stay hidden until you switch on Public. Public needs a commercial licence status.</p></section>
      <section className="rounded-lg border border-border bg-card p-4"><h2 className="mb-3 font-semibold">Limits</h2>
        {cfg.data && <div className="space-y-2">{([["max_upload_mb", "Largest file (MB, up to 200)"], ["user_storage_mb", "Storage per user (MB)"], ["max_sound_minutes", "Longest sound (Minutes)"]] as const).map(([k, l]) =>
          <div key={k}><Label htmlFor={k} className="text-xs">{l}</Label><Input id={k} type="number" value={limits[k] ?? String(cfg.data![k])} onChange={(e) => setLimits({ ...limits, [k]: e.target.value })} /></div>)}
          <Button size="sm" onClick={saveLimits}>Save limits</Button></div>}</section>
    </div>
    {list.isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : list.error ? <p className="text-destructive">Couldn't load sounds.</p> : !list.data?.length ? <p className="text-muted-foreground">No sounds yet.</p>
      : <div className="space-y-3">{list.data.map((s) => <SoundRow key={s.id + s.audio_path + s.is_public + s.disabled} s={s} onChanged={refresh} />)}</div>}
  </main>;
}

export default function AdminAmbientSounds() {
  const { user } = useAuth();
  const role = useQuery({ queryKey: ["admin-role", user?.id], enabled: !!user,
    queryFn: async () => (await supabase.rpc("has_role", { _user_id: user!.id, _role: "admin" })).data === true });
  if (role.isLoading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (role.data !== true) return <Navigate to="/" replace />;
  return <AdminMfaGate><div className="min-h-screen bg-background"><SiteHeader /><Manager /></div></AdminMfaGate>;
}
