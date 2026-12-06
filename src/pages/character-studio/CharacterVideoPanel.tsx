import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2, Pause, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { signedUrls, startExport, completeExport, failExport, type Scene } from "@/lib/videoApi";
import { exportVideo } from "@/lib/exportVideo";
import { fetchCards, isActive, type BrandCard } from "@/lib/brandCards";
import { speedOf } from "@/lib/voiceStyle";
import { smoothClipRate } from "@/lib/durations";
import { dialogueCaptionAt, speakerColour } from "@/lib/dialogueCaptions";

/** The finished character video, played and downloaded without leaving Character Studio. */
export default function CharacterVideoPanel({ videoId }: { videoId: string }) {
  const { data } = useQuery({
    queryKey: ["character-video", videoId],
    queryFn: async () => {
      const [{ data: video }, { data: scenes }] = await Promise.all([
        supabase.from("videos").select("*").eq("id", videoId).maybeSingle(),
        supabase.from("video_scenes").select("*").eq("video_id", videoId).order("position"),
      ]);
      const list = (scenes ?? []) as Scene[];
      const paths = [...list.flatMap((s) => [s.image_path, s.audio_path, s.clip_path]), video?.music_path, video?.logo_path].filter(Boolean) as string[];
      return { video, scenes: list, urls: await signedUrls(paths) };
    },
    refetchOnWindowFocus: false,
  });
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pct, setPct] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const scene = data?.scenes[idx];
  const speakers = Object.keys((data?.video?.voice_cast as Record<string, string> | null) ?? {});
  const [frac, setFrac] = useState(0);
  const turn = scene?.narration ? dialogueCaptionAt(scene.narration, speakers, frac) : null;

  useEffect(() => {
    if (!playing || !scene || !data) return;
    setFrac(0);
    const next = () => (idx + 1 < data.scenes.length ? setIdx(idx + 1) : (setPlaying(false), setIdx(0)));
    const a = audio.current;
    if (scene.audio_path && a) { a.src = data.urls[scene.audio_path]; a.onended = next; a.ontimeupdate = () => setFrac(a.duration ? a.currentTime / a.duration : 0); void a.play().catch(next); return () => { a.onended = null; a.pause(); }; }
    const t0 = Date.now(); const iv = setInterval(() => setFrac(Math.min(1, (Date.now() - t0) / 4000)), 100); const t = setTimeout(next, 4000); return () => { clearTimeout(t); clearInterval(iv); };
  }, [playing, idx, scene, data]);

  const clipRef = useRef<HTMLVideoElement>(null);
  const [clipShown, setClipShown] = useState(true);
  // Stretch the clip over the voiceover (plays once, slowed), and start/stop it with Play.
  const fitClip = () => {
    const v = clipRef.current, d = audio.current?.duration;
    if (v && v.duration && d && isFinite(d)) v.playbackRate = smoothClipRate(v.duration, d);
  };
  useEffect(() => {
    const v = clipRef.current, a = audio.current;
    if (!v) return;
    setClipShown(true);
    if (!playing) { v.pause(); return; }
    fitClip(); void v.play().catch(() => {});
    if (a) a.addEventListener("loadedmetadata", fitClip);
    return () => { a?.removeEventListener("loadedmetadata", fitClip); };
  }, [playing, idx, data]);

  const download = async () => {
    if (!data || pct !== null) return;
    const name = (data.video?.title ?? "video").replace(/[^\w\s-]/g, "").trim() || "video";
    let job: Extract<Awaited<ReturnType<typeof startExport>>, { decision: "render" }> | null = null;
    setPlaying(false); setPct(0);
    try {
      const start = await startExport(videoId, "mp4");
      if (start.decision === "download") { const a = document.createElement("a"); a.href = start.url; a.download = name; a.click(); toast.success("Downloaded your saved video."); return; }
      job = start;
      const v = data.video;
      const cards = await fetchCards(v?.user_id);
      const cardPaths = [cards.intro, cards.outro].filter((c) => isActive(c) && c.mode === "clip" && c.clipPath).map((c) => c.clipPath!);
      const cardUrls = cardPaths.length ? await signedUrls(cardPaths) : {};
      const toCard = (c: BrandCard) => isActive(c) ? { title: c.title, subtitle: c.subtitle, seconds: c.seconds, clipUrl: c.mode === "clip" && c.clipPath ? cardUrls[c.clipPath] : null } : null;
      const blob = await exportVideo(
        data.scenes.map((s) => ({ imageUrl: data.urls[s.image_path!], clipUrl: s.clip_path ? data.urls[s.clip_path] : null, audioUrl: s.audio_path ? data.urls[s.audio_path] : null, caption: s.narration })),
        setPct, "dialogue", { font: v?.caption_font, color: v?.caption_color, size: v?.caption_size },
        v?.aspect_ratio ?? "16:9", job.quality,
        { mood: v?.music_mood ?? "none", enabled: v?.music_enabled ?? true, volume: v?.music_volume ?? 30, ducking: v?.music_ducking ?? true, customUrl: v?.music_path ? data.urls[v.music_path] : null },
        { enabled: v?.sfx_enabled ?? false, type: v?.sfx_type ?? "whoosh", volume: v?.sfx_volume ?? 50, mood: v?.music_enabled === false ? null : v?.music_mood },
        { enabled: v?.motion_enabled ?? true, type: v?.motion_type ?? "zoom-in" },
        { enabled: true, type: v?.transition_enabled ? v?.transition_type ?? "crossfade" : "crossfade" },
        { speed: speedOf(v?.narration_speed), logoUrl: v?.logo_path ? data.urls[v.logo_path] : null, logoPosition: v?.logo_position, logoOpacity: v?.logo_opacity, format: job.format as "mp4" | "webm", watermark: job.watermark, intro: toCard(cards.intro), outro: toCard(cards.outro), speakers, loopClips: true },
      );
      if (blob.size > job.maxBytes) throw new Error("This video is too large to save.");
      const { error } = await supabase.storage.from("video-assets").uploadToSignedUrl(job.path, job.token, blob, { contentType: blob.type });
      if (error) throw error;
      await completeExport(job.exportId); job = null;
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${name}.${blob.type.startsWith("video/mp4") ? "mp4" : "webm"}`; a.click();
      toast.success("Video downloaded.");
    } catch (e) {
      if (job) await failExport(job.exportId, (e as Error).message || "Export failed").catch(() => {});
      toast.error(`Download failed: ${(e as Error).message}. Please try again.`);
    } finally { setPct(null); }
  };

  if (!data) return <div className="flex justify-center rounded-lg border border-border p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  const tall = data.video?.aspect_ratio === "9:16";
  return <section aria-label="Your character video" className="rounded-lg border border-tools-sky/40 bg-card p-4">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-display text-lg font-semibold">Your character video</h2>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setPlaying((p) => !p)} disabled={pct !== null}>{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{playing ? "Pause" : "Play"}</Button>
        <Button onClick={download} disabled={pct !== null}>{pct !== null ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}Download video</Button>
      </div>
    </div>
    <div className={`relative overflow-hidden rounded-md bg-black ${tall ? "mx-auto aspect-[9/16] max-w-sm" : "aspect-video"}`}>
      {scene && <div key={scene.id} className="absolute inset-0 animate-in fade-in duration-700">
        {scene.image_path && <img src={data.urls[scene.image_path]} alt={`Scene ${idx + 1}`} className="absolute inset-0 h-full w-full object-contain transition-transform duration-1000 ease-linear" style={{ transform: playing ? `scale(${1 + 0.08 * frac}) translateX(${(idx % 2 ? -1 : 1) * 1.5 * frac}%)` : undefined }} />}
        {scene.clip_path && <video ref={clipRef} src={data.urls[scene.clip_path]} muted playsInline onLoadedMetadata={fitClip}
          onTimeUpdate={(e) => { const v = e.currentTarget; const left = (v.duration - v.currentTime) / (v.playbackRate || 1); if (v.duration && left < 0.8 && clipShown) setClipShown(false); }}
          onEnded={(e) => { if (playing) { e.currentTarget.currentTime = 0; void e.currentTarget.play(); setClipShown(true); } }}
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${clipShown ? "opacity-100" : "opacity-0"}`} />}
      </div>}
      {!playing && pct === null && <button type="button" onClick={() => setPlaying(true)} aria-label="Play video" className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors hover:bg-black/40"><span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"><Play className="ml-1 h-10 w-10 fill-current" /></span></button>}
      {playing && <button type="button" onClick={() => setPlaying(false)} aria-label="Pause video" className="absolute inset-0" />}
      {playing && turn && <p className="absolute inset-x-4 bottom-4 text-center text-base font-semibold [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]" style={{ color: speakerColour(turn.speaker, speakers) }}>{turn.text}</p>}
    </div>
    <div className="mt-3" aria-label="Timeline">
      <div className="flex h-3 gap-1">{data.scenes.map((s, i) => <button key={s.id} type="button" aria-label={`Go to scene ${i + 1}`} onClick={() => { setIdx(i); setFrac(0); }} className="relative flex-1 overflow-hidden rounded-full bg-muted hover:bg-muted-foreground/30">
        <span className="absolute inset-y-0 left-0 bg-tools-sky" style={{ width: `${i < idx ? 100 : i === idx ? Math.round(frac * 100) : 0}%` }} />
      </button>)}</div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground"><span>Scene {idx + 1} of {data.scenes.length}</span><span>{audio.current && playing && audio.current.duration ? `${Math.floor(audio.current.currentTime / 60)}:${String(Math.floor(audio.current.currentTime % 60)).padStart(2, "0")} / ${Math.floor(audio.current.duration / 60)}:${String(Math.floor(audio.current.duration % 60)).padStart(2, "0")}` : ""}</span></div>
    </div>
    <div className="mt-2 flex flex-wrap gap-1">{data.scenes.map((s, i) => <button key={s.id} type="button" onClick={() => setIdx(i)} className={`rounded px-2 py-0.5 text-xs ${i === idx ? "bg-primary text-primary-foreground" : "bg-muted"}`}>Scene {i + 1}</button>)}</div>
    {pct !== null && <Progress value={pct} className="mt-3" />}
    <p className="mt-2 text-xs text-muted-foreground">Change the storyboard below and press Generate Video again to make a new version.</p>
    <audio ref={audio} hidden />
  </section>;
}
