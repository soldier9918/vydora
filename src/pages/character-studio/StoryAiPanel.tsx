import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { VoiceSelect } from "@/components/VoiceSelect";
import { MUSIC_MOODS } from "@/lib/music";
import type { Character } from "@/lib/characterStudio";
import { autoCharacterVoices, type StudioStorySettings } from "@/lib/characterStory";

type Props = { settings: StudioStorySettings; onChange: (settings: StudioStorySettings) => void; cast: Character[]; urls: Record<string, string>; voice: string; onVoice: (voice: string) => void; maxScenes: number; pro: boolean; busy: boolean; onGenerate: () => void };

export default function StoryAiPanel({ settings, onChange, cast, urls, voice, onVoice, maxScenes, pro, busy, onGenerate }: Props) {
  const patch = (value: Partial<StudioStorySettings>) => onChange({ ...settings, ...value });
  const setCount = (value: number) => {
    const sceneCount = Math.min(maxScenes, Math.max(1, Math.round(value) || 1));
    patch({ sceneCount, totalSeconds: Math.min(sceneCount * 10, Math.max(sceneCount * 3, settings.totalSeconds)) });
  };
  return <section aria-label="Generate Story AI" className="border-y border-primary/40 py-5">
    <div className="mb-4 flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /><h2 className="font-display text-xl font-semibold">Generate Story AI</h2><span className="ml-auto text-sm font-semibold text-primary">2 credits</span></div>
    <div className="space-y-5">
      <div><Label htmlFor="story-idea">Story idea (optional)</Label><Textarea id="story-idea" maxLength={600} value={settings.idea} onChange={(e) => patch({ idea: e.target.value })} placeholder="Leave blank for an original adventure, or add an idea of your own" /></div>
      <fieldset><legend className="mb-2 text-sm font-medium">Story characters</legend><div className="flex flex-wrap gap-2">{cast.map((character) => {
        const selected = settings.characterIds.includes(character.id);
        return <Button key={character.id} type="button" variant={selected ? "default" : "outline"} aria-pressed={selected} disabled={!selected && settings.characterIds.length >= 10} onClick={() => patch({ characterIds: selected ? settings.characterIds.filter((id) => id !== character.id) : [...settings.characterIds, character.id] })}>
          {urls[character.images[0]?.path] && <img className="h-7 w-7 object-contain" src={urls[character.images[0]?.path]} alt="" />}{character.name}</Button>;
      })}</div></fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="story-scene-count">Number of scenes</Label><Input id="story-scene-count" type="number" min={1} max={maxScenes} value={settings.sceneCount} onChange={(e) => setCount(Number(e.target.value))} /></div>
        <div><Label htmlFor="story-total-length">Whole story length (Seconds)</Label><Input id="story-total-length" type="number" min={settings.sceneCount * 3} max={settings.sceneCount * 10} value={settings.totalSeconds} onChange={(e) => patch({ totalSeconds: Number(e.target.value) })} onBlur={() => patch({ totalSeconds: Math.min(settings.sceneCount * 10, Math.max(settings.sceneCount * 3, Math.round(settings.totalSeconds) || settings.sceneCount * 6)) })} />
          <p className="mt-1 text-xs text-muted-foreground">{settings.sceneCount * 3}–{settings.sceneCount * 10} Seconds across {settings.sceneCount} scenes. Spoken timing is approximate.</p></div>
      </div>
      <fieldset><legend className="mb-2 text-sm font-medium">Who speaks?</legend><RadioGroup value={settings.speakingMode} onValueChange={(value) => patch({ speakingMode: value === "narrator" ? "narrator" : "characters" })} className="grid gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer items-center gap-2 border border-border p-3 text-sm"><RadioGroupItem value="narrator" />One narrator</label>
        <label className="flex cursor-pointer items-center gap-2 border border-border p-3 text-sm"><RadioGroupItem value="characters" />Characters speak individually</label>
      </RadioGroup></fieldset>
      <div><Label>{settings.speakingMode === "characters" ? "Narrator for introductions" : "Narrator voice"}</Label><VoiceSelect value={voice} onChange={onVoice} pro={pro} disabled={busy} /></div>
      {settings.speakingMode === "characters" && <div className="grid gap-3 sm:grid-cols-2">{(() => { const picked = cast.filter((c) => settings.characterIds.includes(c.id)); const auto = autoCharacterVoices(picked, settings.characterVoices, voice, pro); return picked.map((character) => <div key={character.id}>
        <Label>{character.name}'s voice</Label><VoiceSelect value={auto[character.id]} onChange={(value) => patch({ characterVoices: { ...settings.characterVoices, [character.id]: value } })} pro={pro} disabled={busy} /></div>); })()}<p className="text-xs text-muted-foreground sm:col-span-2">Each character gets their own voice automatically. Change any voice above if you like.</p></div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label>Background music</Label><Select value={settings.musicMood} onValueChange={(musicMood) => patch({ musicMood })}><SelectTrigger aria-label="Background music"><SelectValue /></SelectTrigger><SelectContent>{MUSIC_MOODS.filter((m) => m.value !== "custom").map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>Music volume · {settings.musicVolume}%</Label><Slider aria-label="Story music volume" min={0} max={100} step={5} value={[settings.musicVolume]} disabled={settings.musicMood === "none"} onValueChange={([musicVolume]) => patch({ musicVolume })} /></div>
      </div>
      <div className="flex flex-wrap items-center gap-3"><Button type="button" size="lg" disabled={busy} onClick={onGenerate}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{busy ? "Writing your story…" : "Generate Story AI (2 credits)"}</Button><span className="text-xs text-muted-foreground">Story only · voices and images are generated separately · music is free</span></div>
    </div>
  </section>;
}