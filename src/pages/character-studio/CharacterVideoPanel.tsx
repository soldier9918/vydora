import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Download, Loader2, Pause, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { signedUrls, startExport, completeExport, failExport, type Scene } from "@/lib/videoApi";
import { exportVideo } from "@/lib/exportVideo";
import { fetchCards, isActive, type BrandCard } from "@/lib/brandCards";
import { speedOf } from "@/lib/voiceStyle";
import { elapsedSeconds, formatClock, locateTime, sceneSeconds, smoothClipRate } from "@/lib/durations";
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

  const strip = useRef<HTMLDivElement>(null);
  // Measured voiceover lengths, so the timeline matches the real video.
  const [audioSecs, setAudioSecs] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!data) return;
    const pending = data.scenes.filter((s) => s.audio_path && data.urls[s.audio_path] && audioSecs[s.id] === undefined);
    if (!pending.length) return;
    let cancelled = false;
    const cleanups = pending.map((s) => {
      const a = new Audio();
      a.preload = "metadata";
      const read = () => {
        if (a.duration === Infinity) { a.currentTime = 1e10; return; }
        if (!cancelled && isFinite(a.duration) && a.duration > 0) { const d = a.duration; setAudioSecs((m) => ({ ...m, [s.id]: d })); }
      };
      a.addEventListener("loadedmetadata", read);
      a.addEventListener("durationchange", read);
      a.src = data.urls[s.audio_path!];
      return () => { a.removeEventListener("loadedmetadata", read); a.removeEventListener("durationchange", read); a.src = ""; };
    });
    return () => { cancelled = true; cleanups.forEach((c) => c()); };
  }, [data, audioSecs]);

  const durOf = (s: Scene) => (s.audio_path && audioSecs[s.id] ? audioSecs[s.id] : sceneSeconds(null, s.narration));
  const sceneSecs = data ? data.scenes.map(durOf) : [];
  const totalSecs = sceneSecs.reduce((a, b) => a + b, 0);
  const startOf = (i: number) => sceneSecs.slice(0, i).reduce((a, b) => a + b, 0);

  // A seek waiting for its scene's voiceover to be ready, and whether the last press came from a pointer.
  const seek = useRef<{ index: number; progress: number } | null>(null);
  const scrubbed = useRef(false);

  /** Move the playhead to a point on the whole-video timeline. */
  const jumpTo = (t: number) => {
    if (!data || !sceneSecs.length) return;
    const { index, progress } = locateTime(sceneSecs, t);
    seek.current = { index, progress };
    setIdx(index); setFrac(progress);
    const a = audio.current;
    if (index === idx && a && a.duration && isFinite(a.duration)) a.currentTime = Math.min(progress * a.duration, Math.max(0, a.duration - 0.05));
  };

  /** Seek to the point under a pointer: each scene's part of the strip is its share of the video. */
  const seekAt = (x: number) => {
    const el = strip.current;
    if (!el || !data || !sceneSecs.length) return;
    const tiles = [...el.querySelectorAll<HTMLElement>("[data-scene]")];
    const tile = tiles.find((t) => { const r = t.getBoundingClientRect(); return x >= r.left - 1 && x <= r.right + 1; }) ?? tiles[tiles.length - 1];
    if (!tile) return;
    const i = Number(tile.dataset.scene);
    const r = tile.getBoundingClientRect();
    jumpTo(startOf(i) + Math.min(1, Math.max(0, (x - r.left) / r.width)) * (sceneSecs[i] ?? 0));
  };

  /** Drag along the timeline to move forward or backward; when scenes overflow, a drag scrolls the strip instead. */
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = strip.current;
    if (!el || !data || !sceneSecs.length || e.button > 0) return;
    seekAt(e.clientX);
    scrubbed.current = true;
    const move = (ev: PointerEvent) => seekAt(ev.clientX);
    const done = () => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", done); window.removeEventListener("pointercancel", done);
      setTimeout(() => { scrubbed.current = false; }, 0);
    };
    if (el.scrollWidth > el.clientWidth + 1) { done(); return; }
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", done); window.addEventListener("pointercancel", done);
  };

  // Whether the strip has to be scrolled to reach every scene.
  const [scrollable, setScrollable] = useState(false);
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const check = () => setScrollable(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [data, audioSecs]);

  // Keep the playing scene in view while the strip itself can be scrolled forward/backward.
  useEffect(() => {
    const el = strip.current, tile = el?.querySelector<HTMLElement>(`[data-scene="${idx}"]`);
    if (!el || !tile) return;
    el.scrollTo({ left: tile.offsetLeft - (el.clientWidth - tile.clientWidth) / 2, behavior: "smooth" });
  }, [idx, data]);

  useEffect(() => {
    if (!playing || !scene || !data) return;
    const pend = seek.current, start = pend && pend.index === idx ? Math.min(1, Math.max(0, pend.progress)) : 0;
    seek.current = null;
    setFrac(start);
    const next = () => (idx + 1 < data.scenes.length ? setIdx(idx + 1) : (setPlaying(false), setIdx(0)));
    const a = audio.current;
    if (scene.audio_path && a) { a.src = data.urls[scene.audio_path]; a.onloadedmetadata = () => { if (start > 0 && a.duration && isFinite(a.duration)) a.currentTime = Math.min(start * a.duration, Math.max(0, a.duration - 0.05)); }; a.onended = next; a.ontimeupdate = () => setFrac(a.duration ? a.currentTime / a.duration : 0); void a.play().catch(next); return () => { a.onended = null; a.onloadedmetadata = null; a.pause(); }; }
    const secs = sceneSecs[idx] ?? 4;
    const t0 = Date.now(); const iv = setInterval(() => setFrac(Math.min(1, (Date.now() - t0) / (secs * 1000))), 100); const t = setTimeout(next, secs * 1000); return () => { clearTimeout(t); clearInterval(iv); };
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
      <div ref={strip} onPointerDown={onPointerDown} className={`relative flex gap-2 overflow-x-auto scroll-smooth select-none pb-1 [scrollbar-width:thin] ${scrollable ? "[touch-action:pan-x_pan-y]" : "[touch-action:pan-y]"}`}
        onWheel={(e) => { const el = e.currentTarget; if (el.scrollHeight > el.clientHeight + 1 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; const max = el.scrollWidth - el.clientWidth; const to = el.scrollLeft + e.deltaY; if (to < 0 || to > max) return; el.scrollLeft = to; }}>
        {data.scenes.map((s, i) => <button key={s.id} type="button" data-scene={i} aria-label={`Go to scene ${i + 1}`} aria-current={i === idx ? "true" : undefined} onClick={() => { if (scrubbed.current) return; jumpTo(startOf(i) + 0.01); }} style={{ flexGrow: sceneSecs[i] || 1 }} className={`relative h-12 min-w-[96px] grow basis-0 overflow-hidden rounded-md border bg-muted ${i === idx ? "border-tools-sky" : "border-border/60 hover:border-tools-sky/50"}`}>
          {s.image_path && <img src={data.urls[s.image_path]} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />}
          <span className="absolute inset-x-0 bottom-0 h-1 bg-black/50"><span className="block h-full bg-tools-sky" style={{ width: `${i < idx ? 100 : i === idx ? Math.round(frac * 100) : 0}%` }} /></span>
          <span className="absolute left-1 top-1 rounded bg-black/60 px-1 text-[10px] leading-4 text-white">{i + 1}</span>
        </button>)}
      </div>
      <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground" aria-label="Previous scene" disabled={idx === 0} onClick={() => { setIdx((i) => Math.max(0, i - 1)); setFrac(0); }}><ChevronLeft className="h-4 w-4" /></Button>
          <span>Scene {idx + 1} of {data.scenes.length}</span>
          <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground" aria-label="Next scene" disabled={idx + 1 >= data.scenes.length} onClick={() => { setIdx((i) => Math.min(data.scenes.length - 1, i + 1)); setFrac(0); }}><ChevronRight className="h-4 w-4" /></Button>
        </div>
        <span>{formatClock(elapsedSeconds(sceneSecs, idx, frac))} / {formatClock(totalSecs)}</span>
      </div>
    </div>
    {pct !== null && <Progress value={pct} className="mt-3" />}
    <p className="mt-2 text-xs text-muted-foreground">Change the storyboard below and press Generate Video again to make a new version.</p>
    <audio ref={audio} hidden />
  </section>;
}
