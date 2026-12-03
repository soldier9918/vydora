import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Eraser, ImagePlus, Loader2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { confirmDialog } from "@/components/ConfirmDialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useAccount } from "@/lib/account";
import { VoiceSelect } from "@/components/VoiceSelect";
import { VOICES } from "@/lib/videoApi";
import { useCharacters } from "@/lib/useCharacters";
import { cutOutCharacter } from "@/lib/characterCutout";
import { CutoutEditor } from "./CutoutEditor";
import { IMAGE_TYPES, VIEWS, checkCharacterImage, type Character, type CharacterImage } from "@/lib/characterStudio";

type Pending = { file: File; preview: string; view: string };

const dimensions = (file: File) => new Promise<{ w: number; h: number }>((resolve, reject) => {
  const url = URL.createObjectURL(file); const img = new Image();
  img.onload = () => { resolve({ w: img.naturalWidth, h: img.naturalHeight }); URL.revokeObjectURL(url); };
  img.onerror = () => { reject(new Error("This file isn't a readable image.")); URL.revokeObjectURL(url); };
  img.src = url;
});

export const GUIDE = ["Plain white or transparent background (white is removed automatically; other backgrounds are not accepted)", "At least 1024 × 1024 recommended", "One clearly visible character, full body if possible", "Clear face and clothing, nothing overlapping"];

function CharacterForm({ initial, onClose, pickOnOpen }: { initial: Character | null; onClose: () => void; pickOnOpen: boolean }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data } = useCharacters();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [traits, setTraits] = useState(initial?.traits ?? "");
  const [voice, setVoice] = useState<string>(initial?.voice ?? "");
  const { data: account } = useAccount();
  const [images, setImages] = useState<CharacterImage[]>(initial?.images ?? []);
  const [pending, setPending] = useState<Pending[]>([]);
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [editingImg, setEditingImg] = useState<{ kind: "pending"; index: number } | { kind: "saved"; path: string } | null>(null);
  const closeEditor = useCallback(() => setEditingImg(null), []);
  const applyEdit = (file: File) => {
    const e = editingImg; setEditingImg(null); if (!e) return;
    const preview = URL.createObjectURL(file);
    if (e.kind === "pending") setPending((l) => l.map((x, j) => { if (j !== e.index) return x; URL.revokeObjectURL(x.preview); return { ...x, file, preview }; }));
    else { const old = images.find((i) => i.path === e.path); setImages((l) => l.filter((i) => i.path !== e.path)); setPending((l) => [...l, { file, preview, view: old?.view ?? "Front" }]); }
    toast.success("White areas removed. Save the character to keep the change.");
  };
  useEffect(() => { if (pickOnOpen) setTimeout(() => input.current?.click(), 50); }, [pickOnOpen]);

  const add = async (files: FileList | null) => {
    for (const file of Array.from(files ?? [])) {
      try {
        const { w, h } = await dimensions(file);
        const check = checkCharacterImage(file, w, h);
        if (check.error) { toast.error(`${file.name}: ${check.error}`); continue; }
        if (check.warning && !check.warning.includes("transparent")) toast.info(`${file.name}: ${check.warning.replace("Saved. ", "")}`);
        const cut = await cutOutCharacter(file);
        setPending((p) => [...p, { file: cut, preview: URL.createObjectURL(cut), view: images.length + p.length === 0 ? "Front" : "Side" }]);
      } catch (e) { toast.error(`${file.name}: ${(e as Error).message}`); }
    }
    if (input.current) input.current.value = "";
  };

  const save = async () => {
    if (!user) return;
    if (!name.trim()) return toast.error("Give your character a name.");
    if (!images.length && !pending.length) return toast.error("Upload at least one image of your character.");
    setSaving(true);
    try {
      const id = initial?.id ?? crypto.randomUUID();
      const uploaded: CharacterImage[] = [];
      for (const p of pending) {
        const ext = p.file.type === "image/png" ? "png" : p.file.type === "image/webp" ? "webp" : "jpg";
        const path = `${user.id}/characters/${id}/${Date.now()}-${uploaded.length}.${ext}`;
        const { error } = await supabase.storage.from("video-assets").upload(path, p.file, { contentType: p.file.type });
        if (error) throw new Error(`Couldn't upload ${p.file.name}.`);
        uploaded.push({ path, view: p.view });
      }
      const row = { name: name.trim().slice(0, 60), description: description.trim().slice(0, 1000), traits: traits.trim().slice(0, 1000), images: [...images, ...uploaded], voice: voice || null, updated_at: new Date().toISOString() };
      const removed = (initial?.images ?? []).filter((i) => !images.some((k) => k.path === i.path)).map((i) => i.path);
      const { error } = initial
        ? await supabase.from("characters").update(row).eq("id", id)
        : await supabase.from("characters").insert({ id, user_id: user.id, ...row });
      if (error) throw new Error("Couldn't save your character. Please try again.");
      if (removed.length) await supabase.storage.from("video-assets").remove(removed);
      await qc.invalidateQueries({ queryKey: ["characters"] });
      toast.success(`${row.name} saved to your library.`);
      onClose();
    } catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  };

  return <Dialog open onOpenChange={(o) => { if (!o && !saving) onClose(); }}>
    <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-2xl">
      <DialogHeader className="text-left"><DialogTitle className="font-display text-2xl">{initial ? `Edit ${initial.name}` : "New character"}</DialogTitle>
        <DialogDescription>Upload your character once and reuse it in any scene. One image is enough to start; extra views are optional.</DialogDescription></DialogHeader>
      <div className="space-y-4">
        <div className="space-y-2"><Label htmlFor="char-name">Character name</Label><Input id="char-name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Captain Barnaby" /></div>
        <div className="space-y-2"><Label htmlFor="char-desc">Description</Label><Textarea id="char-desc" maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Illustrated children's storybook character" /></div>
        <div className="space-y-2"><Label htmlFor="char-traits">Clothing and visual features</Label><Textarea id="char-traits" maxLength={1000} value={traits} onChange={(e) => setTraits(e.target.value)} placeholder="Blue jacket, red trainers, curly brown hair" /></div>
        <div className="space-y-2">
          <Label>Character voice</Label>
          <VoiceSelect value={voice || "Kore"} onChange={setVoice} pro={account?.pro ?? false} />
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{voice ? `Lines starting with "${name.trim() || "Name"}:" are spoken in this voice.` : "No voice yet: this character's lines use the video's narrator."}</span>
            {voice && <button type="button" className="shrink-0 underline" onClick={() => setVoice("")}>Use narrator</button>}
          </div>
        </div>
        <div className="space-y-2">
          <Label>Reference images</Label>
          <ul className="list-disc pl-5 text-xs text-muted-foreground">{GUIDE.map((g) => <li key={g}>{g}</li>)}</ul>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((img, i) => <figure key={img.path} className="relative rounded-md border border-border bg-[repeating-conic-gradient(hsl(var(--muted))_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] p-2">
              <img src={data?.urls[img.path]} alt={`${name || "Character"} ${img.view} view`} className="mx-auto h-32 object-contain" />
              <figcaption className="mt-1 text-center text-xs">{img.view}{i === 0 && " · main"}</figcaption>
              <Button type="button" size="sm" variant="secondary" className="absolute left-1 top-1 h-7 px-2 text-xs" onClick={() => setEditingImg({ kind: "saved", path: img.path })}><Eraser className="h-3.5 w-3.5" />Remove white</Button>
              <Button type="button" size="icon" variant="secondary" className="absolute right-1 top-1 h-7 w-7" aria-label={`Remove ${img.view} image`} onClick={() => setImages((l) => l.filter((x) => x.path !== img.path))}><X className="h-4 w-4" /></Button>
            </figure>)}
            {pending.map((p, i) => <figure key={p.preview} className="relative rounded-md border border-primary/40 bg-[repeating-conic-gradient(hsl(var(--muted))_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] p-2">
              <img src={p.preview} alt="New upload" className="mx-auto h-32 object-contain" />
              <select aria-label="View" className="mt-1 w-full rounded border border-input bg-background p-1 text-xs" value={p.view} onChange={(e) => setPending((l) => l.map((x, j) => j === i ? { ...x, view: e.target.value } : x))}>
                {VIEWS.map((v) => <option key={v}>{v}</option>)}</select>
              <Button type="button" size="sm" variant="secondary" className="absolute left-1 top-1 h-7 px-2 text-xs" onClick={() => setEditingImg({ kind: "pending", index: i })}><Eraser className="h-3.5 w-3.5" />Remove white</Button>
              <Button type="button" size="icon" variant="secondary" className="absolute right-1 top-1 h-7 w-7" aria-label="Remove new image" onClick={() => setPending((l) => l.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
            </figure>)}
            <button type="button" onClick={() => input.current?.click()} className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border text-sm text-muted-foreground hover:border-primary hover:text-primary">
              <ImagePlus className="h-6 w-6" />Add image
            </button>
          </div>
          <input ref={input} type="file" accept={IMAGE_TYPES.join(",")} multiple className="hidden" aria-label="Upload character images" onChange={(e) => add(e.target.files)} />
        </div>
        {editingImg && <CutoutEditor src={editingImg.kind === "pending" ? pending[editingImg.index]?.preview ?? "" : data?.urls[editingImg.path] ?? ""} fileName={editingImg.kind === "pending" ? pending[editingImg.index]?.file.name ?? "character.png" : "character.png"} onApply={applyEdit} onClose={closeEditor} />}
        <Button className="w-full" onClick={save} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}Save character</Button>
      </div>
    </DialogContent>
  </Dialog>;
}

export default function CharacterLibrary() {
  const { data, isLoading } = useCharacters();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const editing = params.get("edit");
  const isNew = params.get("new");
  const close = () => setParams({}, { replace: true });
  const target = editing ? data?.list.find((c) => c.id === editing) ?? null : null;

  const remove = async (c: Character) => {
    if (!await confirmDialog({ title: `Delete ${c.name}?`, message: "This removes the character and its images. Videos you already made keep their scenes.", confirmText: "Delete", destructive: true })) return;
    const { error } = await supabase.from("characters").delete().eq("id", c.id);
    if (error) return toast.error("Couldn't delete this character.");
    if (c.images.length) await supabase.storage.from("video-assets").remove(c.images.map((i) => i.path));
    await qc.invalidateQueries({ queryKey: ["characters"] });
    toast.success(`${c.name} deleted.`);
  };

  return <div className="flex min-h-screen flex-col bg-background"><SiteHeader />
    <main className="container flex-1 py-8">
      <Link to="/character-studio" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" />Character Studio</Link>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-3xl font-bold">My Character Library</h1><p className="text-muted-foreground">Your characters are private to your account.</p></div>
        <div className="flex gap-2"><Button variant="outline" onClick={() => setParams({ new: "upload" })}><Upload className="h-4 w-4" />Upload Character</Button>
          <Button onClick={() => setParams({ new: "1" })}><Plus className="h-4 w-4" />Create Character</Button></div>
      </div>
      {isLoading ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : !data?.list.length ? <div className="rounded-lg border border-dashed border-border p-10 text-center">
        <p className="mb-4 text-muted-foreground">No characters yet. Upload your first one to start.</p><Button onClick={() => setParams({ new: "upload" })}><Upload className="h-4 w-4" />Upload Character</Button></div>
        : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{data.list.map((c) => <article key={c.id} className="flex flex-col rounded-lg border border-border bg-card p-4">
          <img src={data.urls[c.images[0]?.path]} alt={c.name} className="mx-auto mb-3 h-44 object-contain" />
          <h2 className="font-display text-lg font-semibold">{c.name}</h2>
          <p className="line-clamp-2 flex-1 text-sm text-muted-foreground">{c.description || c.traits || "No description yet"}</p>
          <p className="mt-1 text-xs text-muted-foreground">{c.images.length} {c.images.length === 1 ? "image" : "images"} · {c.voice ? `Voice: ${VOICES.find((v) => v.id === c.voice)?.label.split(" — ")[0] ?? c.voice}` : "Narrator voice"}</p>
          <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" className="flex-1" onClick={() => setParams({ edit: c.id })}><Pencil className="h-4 w-4" />Edit</Button>
            <Button size="sm" variant="ghost" aria-label={`Delete ${c.name}`} onClick={() => remove(c)}><Trash2 className="h-4 w-4" /></Button></div>
        </article>)}</div>}
      {(isNew || target) && <CharacterForm key={editing ?? "new"} initial={target} pickOnOpen={isNew === "upload"} onClose={close} />}
    </main><SiteFooter /></div>;
}
