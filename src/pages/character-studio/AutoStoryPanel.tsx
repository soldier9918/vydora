import { useState } from "react";
import { ImagePlus, Loader2, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { signedUrls } from "@/lib/videoApi";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/characterStudio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { MUSIC_MOODS } from "@/lib/music";
import { VOICES } from "@/lib/videoApi";
import { voiceAllowed } from "@/lib/tiers";
import type { Character, CharacterMode } from "@/lib/characterStudio";
import { AI_NAMES, MAX_AI_CHARACTERS, autoRunCost, pickVoice, voicesForGender, type AiCharacterPlan, type Gender } from "@/lib/characterAuto";

export type AutoPlan = {
  source: "mine" | "ai"; mine: { id: string; gender: Gender; voice: string }[]; ai: AiCharacterPlan[];
  idea: string; sceneCount: number; totalSeconds: number; musicMood: string; musicVolume: number; backgroundPath: string | null; backgroundPrompt: string;
};

type Props = { library: Character[]; urls: Record<string, string>; narrator: string; pro: boolean; maxScenes: number; busy: boolean; progress: string | null;
  aspect: "16:9" | "9:16"; onAspect: (a: "16:9" | "9:16") => void; mode: CharacterMode; onMode: (m: CharacterMode) => void; userId: string | null; onStart: (plan: AutoPlan) => void };

/** Each AI scene runs about 30 Seconds, so the story length follows the scene count. */
const SCENE_SECONDS = 30;

const GENDERS: { value: Gender; label: string }[] = [{ value: "female", label: "Female" }, { value: "male", label: "Male" }, { value: "other", label: "Other" }];

function VoicePick({ gender, value, onChange, pro, label }: { gender: Gender; value: string; onChange: (v: string) => void; pro: boolean; label: string }) {
  const ids = voicesForGender(gender).filter((id) => voiceAllowed(id, pro));
  return <Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
    <SelectContent>{ids.map((id) => <SelectItem key={id} value={id}>{VOICES.find((v) => v.id === id)?.label.split(" — ").join(" · ")}</SelectItem>)}</SelectContent></Select>;
}

function GenderPick({ value, onChange, label }: { value: Gender; onChange: (g: Gender) => void; label: string }) {
  return <Select value={value} onValueChange={(v) => onChange(v as Gender)}><SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
    <SelectContent>{GENDERS.map((g) => <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>)}</SelectContent></Select>;
}

export default function AutoStoryPanel({ library, urls, narrator, pro, maxScenes, busy, progress, aspect, onAspect, mode, onMode, userId, onStart }: Props) {
  const allowed = (id: string) => voiceAllowed(id, pro);
  const [source, setSource] = useState<"mine" | "ai">(library.length ? "mine" : "ai");
  const [mine, setMine] = useState<AutoPlan["mine"]>([]);
  const [ai, setAi] = useState<AiCharacterPlan[]>(() => [
    { key: "a", name: AI_NAMES[0], gender: "male", look: "", voice: pickVoice("male", [], narrator, allowed) },
    { key: "b", name: AI_NAMES[1], gender: "female", look: "", voice: pickVoice("female", [], narrator, allowed) },
  ]);
  const [idea, setIdea] = useState("");
  const [bgPrompt, setBgPrompt] = useState("");
  const [sceneCount, setSceneCount] = useState(Math.min(4, maxScenes));
    const [musicMood, setMusicMood] = useState("upbeat");
  const [musicVolume] = useState(30);
  const [bgSource, setBgSource] = useState<"ai" | "own">("ai");
  const [bg, setBg] = useState<{ path: string; url: string } | null>(null);
  const [bgBusy, setBgBusy] = useState(false);
  const ownBg = bgSource === "own";
  const uploadBg = async (file: File | undefined) => {
    if (!file || !userId) return;
    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) return toast.error("Use a PNG, JPG or WebP image under 10 MB.");
    setBgBusy(true);
    try {
      const path = `${userId}/characters/backgrounds/${Date.now()}.${file.type.split("/")[1]}`;
      const { error } = await supabase.storage.from("video-assets").upload(path, file, { contentType: file.type });
      if (error) throw error;
      setBg({ path, url: (await signedUrls([path]))[path] });
    } catch { toast.error("Couldn't upload this background."); } finally { setBgBusy(false); }
  };
  const taken = (except: string) => [...mine.filter((m) => m.id !== except).map((m) => m.voice), ...ai.filter((a) => a.key !== except).map((a) => a.voice)];
  const toggleMine = (c: Character) => setMine((l) => l.some((m) => m.id === c.id) ? l.filter((m) => m.id !== c.id)
    : l.length >= 6 ? l : [...l, { id: c.id, gender: "other", voice: c.voice || pickVoice("other", l.map((m) => m.voice), narrator, allowed) }]);
  const cast = source === "mine" ? mine.length : ai.length;
  const cost = autoRunCost({ aiCharacters: source === "ai" ? ai.length : 0, scenes: sceneCount, animate: mode === "ai", ownBackground: ownBg });
  const moods = MUSIC_MOODS.filter((m) => m.value !== "custom");

  return <div className="space-y-6">
    <fieldset><legend className="mb-2 text-sm font-medium">Characters</legend>
      <RadioGroup value={source} onValueChange={(v) => setSource(v as "mine" | "ai")} className="grid gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer items-start gap-2 rounded-md border border-border p-3 text-sm"><RadioGroupItem value="mine" className="mt-0.5" /><span><b>Use my own characters</b><span className="block text-xs text-muted-foreground">Pick characters you've uploaded.</span></span></label>
        <label className="flex cursor-pointer items-start gap-2 rounded-md border border-border p-3 text-sm"><RadioGroupItem value="ai" className="mt-0.5" /><span><b>AI creates the characters</b><span className="block text-xs text-muted-foreground">3 credits each. They're saved to your library.</span></span></label>
      </RadioGroup></fieldset>

    {source === "mine" ? <div className="space-y-3">
      {!library.length && <p className="text-sm text-muted-foreground">You have no characters yet. Upload one in your library, or let AI create them.</p>}
      <div className="flex flex-wrap gap-2">{library.map((c) => { const on = mine.some((m) => m.id === c.id);
        return <Button key={c.id} type="button" variant={on ? "default" : "outline"} aria-pressed={on} onClick={() => toggleMine(c)}>
          {urls[c.images[0]?.path] && <img src={urls[c.images[0]?.path]} alt="" className="h-7 w-7 object-contain" />}{c.name}</Button>; })}</div>
      {mine.map((m) => { const c = library.find((x) => x.id === m.id); if (!c) return null;
        const set = (patch: Partial<typeof m>) => setMine((l) => l.map((x) => x.id === m.id ? { ...x, ...patch } : x));
        return <div key={m.id} className="grid items-end gap-3 rounded-md border border-border p-3 sm:grid-cols-[1fr_1fr_2fr]">
          <p className="self-center font-semibold">{c.name}</p>
          <div><Label>Gender</Label><GenderPick label={`${c.name} gender`} value={m.gender} onChange={(gender) => set({ gender, voice: voicesForGender(gender).includes(m.voice) ? m.voice : pickVoice(gender, taken(m.id), narrator, allowed) })} /></div>
          <div><Label>Voice</Label><VoicePick label={`${c.name} voice`} gender={m.gender} value={m.voice} pro={pro} onChange={(voice) => set({ voice })} /></div>
        </div>; })}
    </div> : <div className="space-y-3">
      {ai.map((a, i) => { const set = (patch: Partial<AiCharacterPlan>) => setAi((l) => l.map((x) => x.key === a.key ? { ...x, ...patch } : x));
        return <div key={a.key} className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_2fr_auto] lg:items-end">
          <div><Label htmlFor={`ai-name-${a.key}`}>Name</Label><Input id={`ai-name-${a.key}`} maxLength={40} value={a.name} onChange={(e) => set({ name: e.target.value })} /></div>
          <div><Label>Gender</Label><GenderPick label={`Character ${i + 1} gender`} value={a.gender} onChange={(gender) => set({ gender, voice: pickVoice(gender, taken(a.key), narrator, allowed) })} /></div>
          <div><Label>Voice</Label><VoicePick label={`Character ${i + 1} voice`} gender={a.gender} value={a.voice} pro={pro} onChange={(voice) => set({ voice })} /></div>
          <div><Label htmlFor={`ai-look-${a.key}`}>Looks like (optional)</Label><Input id={`ai-look-${a.key}`} maxLength={400} value={a.look} onChange={(e) => set({ look: e.target.value })} placeholder="e.g. a brave little frog in a sun hat" /></div>
          <Button type="button" size="icon" variant="ghost" aria-label={`Remove character ${i + 1}`} disabled={ai.length === 1} onClick={() => setAi((l) => l.filter((x) => x.key !== a.key))}><Trash2 className="h-4 w-4" /></Button>
        </div>; })}
      <Button type="button" variant="outline" size="sm" disabled={ai.length >= MAX_AI_CHARACTERS} onClick={() => setAi((l) => [...l, { key: crypto.randomUUID(), name: AI_NAMES[l.length % AI_NAMES.length], gender: "other", look: "", voice: pickVoice("other", l.map((x) => x.voice), narrator, allowed) }])}><Plus className="h-4 w-4" />Add character</Button>
    </div>}

    <div><Label htmlFor="auto-idea">Story idea (optional)</Label><Textarea id="auto-idea" maxLength={600} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="Leave blank and AI invents an original story" /></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div><Label>Number of scenes</Label><Select value={String(sceneCount)} onValueChange={(v) => { const n = Number(v); setSceneCount(n); }}><SelectTrigger aria-label="Number of scenes"><SelectValue /></SelectTrigger>
        <SelectContent>{Array.from({ length: Math.min(maxScenes, 12) }, (_, i) => i + 1).map((n) => <SelectItem key={n} value={String(n)}>{n} {n === 1 ? "scene" : "scenes"} · about {n * SCENE_SECONDS >= 60 ? `${Math.round(n * SCENE_SECONDS / 6) / 10} Minutes` : `${n * SCENE_SECONDS} Seconds`}</SelectItem>)}</SelectContent></Select></div>
      <div><Label>Shape</Label><Select value={aspect} onValueChange={(v) => onAspect(v as "16:9" | "9:16")}><SelectTrigger aria-label="Shape"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="16:9">Wide 16:9</SelectItem><SelectItem value="9:16">Shorts 9:16</SelectItem></SelectContent></Select></div>
      <div><Label>Background music</Label><Select value={musicMood} onValueChange={setMusicMood}><SelectTrigger aria-label="Background music"><SelectValue /></SelectTrigger><SelectContent>{moods.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent></Select></div>
    </div>
    <fieldset><legend className="mb-2 text-sm font-medium">Background</legend>
      <RadioGroup value={bgSource} onValueChange={(v) => setBgSource(v as "ai" | "own")} className="grid gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer items-start gap-2 rounded-md border border-border p-3 text-sm"><RadioGroupItem value="ai" className="mt-0.5" /><span><b>AI draws the backgrounds</b><span className="block text-xs text-muted-foreground">A new background for each scene, 3 credits each.</span></span></label>
        <label className="flex cursor-pointer items-start gap-2 rounded-md border border-border p-3 text-sm"><RadioGroupItem value="own" className="mt-0.5" /><span><b>Upload my own background</b><span className="block text-xs text-muted-foreground">Free. Used for every scene, and the story is written to fit it.</span></span></label>
      </RadioGroup>
      {!ownBg && <div className="mt-3"><label htmlFor="auto-bg-prompt" className="text-sm font-medium">Describe the background you want (optional)</label>
        <Textarea id="auto-bg-prompt" value={bgPrompt} onChange={(e) => setBgPrompt(e.target.value.slice(0, 300))} placeholder="e.g. a sunny meadow with tall flowers and a little wooden bridge" className="mt-1" rows={2} />
        <p className="mt-1 text-xs text-muted-foreground">Used for every scene's background. Leave blank and AI picks a setting that fits each scene.</p></div>}
      {ownBg && <div className="mt-3 flex flex-wrap items-center gap-3">
        {bg && <img src={bg.url} alt="Your background" className={`rounded-md border border-border object-cover ${aspect === "9:16" ? "aspect-[9/16] w-24" : "aspect-video w-48"}`} />}
        <Button type="button" variant="outline" size="sm" disabled={bgBusy} asChild><label className="cursor-pointer">{bgBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}{bg ? "Change background" : "Upload background"}
          <input type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" aria-label="Upload your own background" onChange={(e) => { void uploadBg(e.target.files?.[0]); e.target.value = ""; }} /></label></Button>
        {bg && <Button type="button" variant="ghost" size="sm" onClick={() => setBg(null)}><Trash2 className="h-4 w-4" />Remove</Button>}
        <span className="text-xs text-muted-foreground">PNG, JPG or WebP under 10 MB, ideally {aspect === "9:16" ? "tall (9:16)" : "wide (16:9)"}.</span>
      </div>}
    </fieldset>
    <fieldset><legend className="mb-2 text-sm font-medium">Animation</legend><RadioGroup value={mode} onValueChange={(v) => onMode(v as CharacterMode)} className="grid gap-3 sm:grid-cols-2">
      <label className="flex cursor-pointer items-center gap-2 rounded-md border border-border p-3 text-sm"><RadioGroupItem value="exact" />Exact artwork with camera movement</label>
      <label className="flex cursor-pointer items-center gap-2 rounded-md border border-border p-3 text-sm"><RadioGroupItem value="ai" />AI animation (25 credits per scene)</label>
    </RadioGroup></fieldset>

    <div className="rounded-md border border-primary/40 bg-primary/5 p-4 text-sm">
      <div className="flex justify-between font-semibold"><span>Estimated cost</span><span>{cost} credits</span></div>
      <p className="mt-1 text-xs text-muted-foreground">{source === "ai" ? `${ai.length} AI characters × 3, ` : ""}story 2, {ownBg ? "a voiceover (2)" : "an AI background (3) and voiceover (2)"} for each scene{mode === "ai" ? ", plus 25 per animated scene" : ""}. Failed steps are refunded.</p>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <Button size="lg" disabled={busy || !cast || (ownBg && !bg)} onClick={() => onStart({ source, mine, ai: ai.map((a, i) => ({ ...a, name: a.name.trim() || AI_NAMES[i] })), idea: idea.trim(), sceneCount, totalSeconds: sceneCount * SCENE_SECONDS, musicMood, musicVolume, backgroundPath: ownBg ? bg?.path ?? null : null, backgroundPrompt: ownBg ? "" : bgPrompt.trim() })}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}Generate story and video with AI</Button>
      {!cast ? <span className="text-sm text-muted-foreground">Choose at least one character.</span> : ownBg && !bg && <span className="text-sm text-muted-foreground">Upload your background first.</span>}
      {progress && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Sparkles className="h-4 w-4 text-primary" />{progress}</p>}
    </div>
  </div>;
}
