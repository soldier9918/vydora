import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { TrackSettings } from "@/lib/ambient";

const fmt = (s: number) => `${Math.round(s * 10) / 10} Seconds`;

/** Volume, trim, loop and fade controls shared by My Sounds and the video creator. */
export default function TrackControls({ value, duration, onChange, idPrefix }: { value: TrackSettings; duration: number; onChange: (v: TrackSettings) => void; idPrefix: string }) {
  const set = (p: Partial<TrackSettings>) => onChange({ ...value, ...p });
  const maxTrim = Math.max(0, duration - 0.5);
  const row = (key: keyof TrackSettings, label: string, max: number, step: number, show: string) =>
    <div><div className="mb-1 flex justify-between text-xs"><Label htmlFor={`${idPrefix}-${key}`}>{label}</Label><span className="text-muted-foreground">{show}</span></div>
      <Slider id={`${idPrefix}-${key}`} aria-label={label} min={0} max={max} step={step} value={[Number(value[key])]} onValueChange={([v]) => set({ [key]: v } as Partial<TrackSettings>)} /></div>;
  return <div className="grid gap-3 sm:grid-cols-2">
    {row("volume", "Volume", 100, 1, `${value.volume}%`)}
    <div className="flex items-center justify-between rounded-md border border-border px-3"><Label htmlFor={`${idPrefix}-loop`}>Loop</Label><Switch id={`${idPrefix}-loop`} checked={value.loop} onCheckedChange={(loop) => set({ loop })} /></div>
    {row("trimStart", "Trim start", maxTrim, 0.1, fmt(value.trimStart))}
    {row("trimEnd", "Trim end", maxTrim, 0.1, fmt(value.trimEnd))}
    {row("fadeIn", "Fade in", 20, 0.5, fmt(value.fadeIn))}
    {row("fadeOut", "Fade out", 20, 0.5, fmt(value.fadeOut))}
  </div>;
}
