import { useEffect, useRef } from "react";
import { drawContained, frameBlend } from "@/lib/frameBlend";
import { smoothClipRate } from "@/lib/durations";

/** Keeps live animation visible, blending clip restarts and actual scene-ending frames without a still-image swap. */
export default function CharacterScenePlayer({ imageUrl, clipUrl, playing, progress, seconds, tall, sceneNumber }: {
  imageUrl?: string; clipUrl?: string; playing: boolean; progress: number; seconds: number; tall: boolean; sceneNumber: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const media = useRef<HTMLVideoElement | HTMLImageElement | null>(null);
  const mediaKey = useRef<string | undefined>(undefined);
  const running = useRef(playing);
  const fraction = useRef(progress);
  const length = useRef(seconds);
  const number = useRef(sceneNumber);
  const ending = useRef<HTMLCanvasElement | null>(null);
  const blendStart = useRef<number | null>(null);
  const initialized = useRef(false);
  const lastTime = useRef(0);
  const loopCount = useRef(0);

  useEffect(() => {
    running.current = playing;
    const v = media.current;
    if (v instanceof HTMLVideoElement) {
      if (playing) void v.play().catch(() => {}); else v.pause();
    }
  }, [playing]);
  useEffect(() => {
    const v = media.current;
    if (number.current === sceneNumber && mediaKey.current === (clipUrl ?? imageUrl) && v instanceof HTMLVideoElement && v.duration && Math.abs(progress - fraction.current) > 0.15) {
      v.currentTime = (progress * seconds * v.playbackRate) % v.duration;
      lastTime.current = v.currentTime;
    }
    fraction.current = progress; length.current = seconds; number.current = sceneNumber;
  }, [progress, seconds, sceneNumber, clipUrl, imageUrl]);

  useEffect(() => {
    let cancelled = false;
    const old = media.current;
    // Keep the already-painted ending frozen while the incoming shot loads.
    media.current = null;
    const capture = () => {
      const c = canvas.current;
      if (!c || !initialized.current) return;
      const snap = document.createElement("canvas"); snap.width = c.width; snap.height = c.height;
      snap.getContext("2d")!.drawImage(c, 0, 0); ending.current = snap; blendStart.current = performance.now();
    };
    const ready = (source: HTMLVideoElement | HTMLImageElement) => {
      if (cancelled) return;
      capture();
      if (old instanceof HTMLVideoElement) old.pause();
      media.current = source; lastTime.current = 0;
      mediaKey.current = clipUrl ?? imageUrl;
      loopCount.current = 0;
      if (source instanceof HTMLVideoElement) {
        source.playbackRate = smoothClipRate(source.duration, length.current);
        if (running.current) void source.play().catch(() => {});
      }
    };
    const image = () => {
      if (!imageUrl) return;
      const img = new Image(); img.crossOrigin = "anonymous";
      img.onload = () => ready(img); img.src = imageUrl;
    };
    let video: HTMLVideoElement | null = null;
    if (clipUrl) {
      video = document.createElement("video"); video.crossOrigin = "anonymous"; video.muted = true;
      video.loop = true; video.playsInline = true; video.preload = "auto";
      video.onloadeddata = () => ready(video!); video.onerror = image; video.src = clipUrl; video.load();
    } else image();
    return () => { cancelled = true; video?.pause(); if (video) { video.onloadeddata = null; video.onerror = null; } };
  }, [clipUrl, imageUrl]);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    c.width = tall ? 720 : 1280; c.height = tall ? 1280 : 720;
    const ctx = c.getContext("2d")!;
    let raf = 0;
    const frame = (now: number) => {
      const source = media.current;
      if (source && (!(source instanceof HTMLVideoElement) || source.readyState >= 2)) {
        if (source instanceof HTMLVideoElement) {
          // A native loop restarted: blend from the real final frame, never the original still.
          if (source.currentTime + 0.2 < lastTime.current && running.current && initialized.current) {
            const snap = document.createElement("canvas"); snap.width = c.width; snap.height = c.height;
            snap.getContext("2d")!.drawImage(c, 0, 0); ending.current = snap; blendStart.current = now;
            loopCount.current += 1;
          }
          lastTime.current = source.currentTime;
          c.dataset.mediaTime = String(source.currentTime.toFixed(1));
          c.dataset.loops = String(loopCount.current);
          source.playbackRate = smoothClipRate(source.duration, length.current);
        }
        ctx.fillStyle = "black"; ctx.fillRect(0, 0, c.width, c.height);
        const amount = blendStart.current === null ? 1 : frameBlend((now - blendStart.current) / 1000);
        if (ending.current && amount < 1) {
          drawContained(ctx, ending.current, c.width, c.height);
          drawContained(ctx, source, c.width, c.height, amount);
        } else {
          ctx.save();
          if (source instanceof HTMLImageElement && running.current) {
            const scale = 1 + 0.08 * fraction.current;
            ctx.translate(c.width / 2, c.height / 2); ctx.scale(scale, scale); ctx.translate(-c.width / 2 + (number.current % 2 ? 1 : -1) * c.width * 0.015 * fraction.current, -c.height / 2);
          }
          drawContained(ctx, source, c.width, c.height); ctx.restore();
          ending.current = null; blendStart.current = null;
        }
        c.dataset.transition = amount < 1 ? "blending" : "complete";
        c.dataset.source = source instanceof HTMLVideoElement ? "animation" : "image";
        initialized.current = true;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); };
  }, [tall]);

  return <canvas ref={canvas} role="img" aria-label={`Scene ${sceneNumber} animation preview`} className="absolute inset-0 h-full w-full object-contain" />;
}