import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FastForward, Pause, Play, Rewind, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { formatClock } from "@/lib/durations";
import { dialogueCaptionAt, speakerColour } from "@/lib/dialogueCaptions";
import CharacterScenePlayer from "./CharacterScenePlayer";

const STARTED = "character-scene-started";
export type SceneMedia = { imageUrl?: string; clipUrl?: string; audioUrl?: string; narration: string };

/** One scene's own player: play, pause, stop, skip and a draggable position bar. Only one scene plays at a time. */
export default function ScenePlayback({ id, number, seconds, tall, media, speakers, frameClass, frameStyle, children }: {
  id: string; number: number; seconds: number; tall: boolean; media?: SceneMedia; speakers: string[]; frameClass: string; frameStyle: CSSProperties; children: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  const [frac, setFrac] = useState(0);
  const [voiceSecs, setVoiceSecs] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const at = useRef(0); at.current = frac;
  const audioUrl = media?.audioUrl;
  const total = audioUrl && voiceSecs ? voiceSecs : seconds;

  useEffect(() => { setPlaying(false); setFrac(0); setVoiceSecs(null); }, [audioUrl]);
  useEffect(() => {
    const other = (e: Event) => { if ((e as CustomEvent<string>).detail !== id) setPlaying(false); };
    window.addEventListener(STARTED, other);
    return () => window.removeEventListener(STARTED, other);
  }, [id]);

  useEffect(() => {
    if (!playing) return;
    window.dispatchEvent(new CustomEvent(STARTED, { detail: id }));
    const finish = () => { setPlaying(false); setFrac(0); };
    const a = audio.current;
    if (audioUrl && a) {
      const tick = () => { const d = isFinite(a.duration) && a.duration ? a.duration : total; setFrac(Math.min(1, a.currentTime / d)); };
      const end = () => { a.currentTime = 0; finish(); };
      a.addEventListener("timeupdate", tick); a.addEventListener("ended", end);
      void a.play().catch(() => setPlaying(false));
      return () => { a.removeEventListener("timeupdate", tick); a.removeEventListener("ended", end); a.pause(); };
    }
    let raf = 0, last = performance.now();
    const step = (now: number) => {
      const next = at.current + (now - last) / 1000 / Math.max(1, seconds); last = now;
      if (next >= 1) return finish();
      at.current = next; setFrac(next); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, audioUrl, id, seconds]);

  const seekTo = (v: number) => {
    const to = Math.min(0.999, Math.max(0, v));
    at.current = to; setFrac(to);
    const a = audio.current;
    if (audioUrl && a) { const d = isFinite(a.duration) && a.duration ? a.duration : total; a.currentTime = to * d; }
  };
  const stop = () => { setPlaying(false); seekTo(0); };
  const started = playing || frac > 0;
  const turn = started && media?.narration ? dialogueCaptionAt(media.narration, speakers, frac) : null;

  return <div className="space-y-2">
    <div className={`relative w-full overflow-hidden rounded-md border border-border ${frameClass}`} role="img" aria-label={`Scene ${number} preview`}>
      <div className="absolute inset-0" style={{ ...frameStyle, transform: !media && started ? `scale(${1 + 0.08 * frac})` : undefined }}>{children}</div>
      {media && started && <div className="absolute inset-0 bg-black">
        <CharacterScenePlayer imageUrl={media.imageUrl} clipUrl={media.clipUrl} playing={playing} progress={frac} seconds={total} tall={tall} sceneNumber={number} />
        {turn && <p className="absolute inset-x-4 bottom-4 text-center text-base font-semibold [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]" style={{ color: speakerColour(turn.speaker, speakers) }}>{turn.text}</p>}
      </div>}
      {!playing && <button type="button" onClick={() => setPlaying(true)} aria-label={`Play scene ${number}`} className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors hover:bg-black/25">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"><Play className="ml-0.5 h-7 w-7 fill-current" /></span></button>}
    </div>
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Scene ${number} player`}>
      <Button type="button" size="icon" variant="outline" className="h-8 w-8" aria-label={`Rewind scene ${number} 5 Seconds`} onClick={() => seekTo(frac - 5 / total)}><Rewind className="h-4 w-4" /></Button>
      <Button type="button" size="icon" className="h-8 w-8" aria-label={playing ? `Pause scene ${number}` : `Play scene ${number}`} onClick={() => setPlaying((p) => !p)}>{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</Button>
      <Button type="button" size="icon" variant="outline" className="h-8 w-8" aria-label={`Stop scene ${number}`} disabled={!started} onClick={stop}><Square className="h-4 w-4" /></Button>
      <Button type="button" size="icon" variant="outline" className="h-8 w-8" aria-label={`Forward scene ${number} 5 Seconds`} onClick={() => seekTo(frac + 5 / total)}><FastForward className="h-4 w-4" /></Button>
      <Slider className="min-w-[120px] flex-1" aria-label={`Scene ${number} position`} min={0} max={1000} value={[Math.round(frac * 1000)]} onValueChange={([v]) => seekTo(v / 1000)} />
      <span className="text-xs tabular-nums text-muted-foreground">{formatClock(frac * total)} / {formatClock(total)}</span>
    </div>
    <p className="text-xs text-muted-foreground">{media ? "Plays this scene from your finished video, with its voices and animation." : "Previews this scene's layout and timing. Generate Video to hear the voices and see the animation."}</p>
    {audioUrl && <audio ref={audio} src={audioUrl} preload="metadata" hidden onLoadedMetadata={(e) => { const d = e.currentTarget.duration; if (isFinite(d) && d > 0) setVoiceSecs(d); }} />}
  </div>;
}
