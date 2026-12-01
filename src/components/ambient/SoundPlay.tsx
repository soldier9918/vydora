import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { soundUrls, releaseSoundUrls } from "@/lib/useAmbient";

/** Free preview of a stored sound: fetches a short-lived link and plays it. Never calls any paid service. */
export default function SoundPlay({ path, label, trimStart = 0, volume = 100 }: { path: string; label: string; trimStart?: number; volume?: number }) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const urls = useRef<Record<string, string>>({});
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { ref.current?.pause(); releaseSoundUrls(urls.current); ref.current = null; urls.current = {}; }, [path]);
  useEffect(() => { if (ref.current) ref.current.volume = Math.min(1, volume / 100); }, [volume]);
  const toggle = async () => {
    if (playing) { ref.current?.pause(); return; }
    // Do not reuse downloaded managed audio when playback is restarted.
    if (path.startsWith("library/")) {
      ref.current?.pause(); ref.current = null;
      releaseSoundUrls(urls.current); urls.current = {};
    }
    if (!ref.current) {
      urls.current = await soundUrls([path]);
      const url = urls.current[path];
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
