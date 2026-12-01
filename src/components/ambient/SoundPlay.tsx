import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { soundUrls } from "@/lib/useAmbient";

/** Free preview of a stored sound: fetches a short-lived link and plays it. Never calls any paid service. */
export default function SoundPlay({ path, label, trimStart = 0, volume = 100 }: { path: string; label: string; trimStart?: number; volume?: number }) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { ref.current?.pause(); }, []);
  useEffect(() => { if (ref.current) ref.current.volume = Math.min(1, volume / 100); }, [volume]);
  const toggle = async () => {
    if (playing) { ref.current?.pause(); return; }
    if (!ref.current) {
      const url = (await soundUrls([path]))[path];
      if (!url) return;
      const a = new Audio(url); a.onpause = () => setPlaying(false); a.onended = () => setPlaying(false); ref.current = a;
    }
    ref.current.volume = Math.min(1, volume / 100);
    if (trimStart && ref.current.currentTime < trimStart) ref.current.currentTime = trimStart;
    await ref.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  return <Button type="button" size="icon" variant={playing ? "default" : "secondary"} onClick={toggle} aria-label={`${playing ? "Pause" : "Preview"} ${label}`}>
    {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</Button>;
}
