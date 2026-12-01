import fixWebmDuration from "fix-webm-duration";
import { gainAt, layersFor, trackWindow, segmentLength, type AudioMode, type BackgroundPreset, type Track } from "./ambient";
import { startMusic } from "./music";

export type AspectRatio = "16:9" | "9:16" | "1:1";
export const sizeFor = (a: AspectRatio) => a === "9:16" ? { w: 720, h: 1280 } : a === "1:1" ? { w: 1080, h: 1080 } : { w: 1280, h: 720 };

export type AmbientJob = {
  canvas: HTMLCanvasElement;
  aspect: AspectRatio;
  seconds: number;
  mode: AudioMode;
  tracks: (Track & { url: string })[];
  background: { preset?: BackgroundPreset; url?: string; kind: "preset" | "image" | "video" };
  music?: { mood: string; volume: number };
  narration?: { url: string; volume: number; offset: number } | null;
  record: boolean;
  onProgress?: (seconds: number) => void;
};

// Seeded random so preset backgrounds look the same in preview and download.
function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

function makePreset(preset: BackgroundPreset, W: number, H: number) {
  const r = rng(7);
  const stars = Array.from({ length: 220 }, () => ({ x: r() * W, y: r() * H, s: r() * 1.8 + 0.3, p: r() * 6 }));
  const drops = Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * H, l: r() * 30 + 10, v: r() * 260 + 200, w: r() * 1.5 + 0.5 }));
  return (ctx: CanvasRenderingContext2D, t: number) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (preset === "night-sky") {
      g.addColorStop(0, "#050816"); g.addColorStop(1, "#1b1f3b"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (const s of stars) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + s.p)); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    } else if (preset === "fireplace") {
      g.addColorStop(0, "#120604"); g.addColorStop(1, "#2a0d05"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const f = 0.75 + 0.12 * Math.sin(t * 7) + 0.08 * Math.sin(t * 13.7) + 0.05 * Math.sin(t * 23.1);
      const glow = ctx.createRadialGradient(W / 2, H * 0.95, 10, W / 2, H * 0.95, H * 0.9 * f);
      glow.addColorStop(0, "rgba(255,190,90,0.95)"); glow.addColorStop(0.3, "rgba(255,110,30,0.6)"); glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    } else if (preset === "forest-mist") {
      g.addColorStop(0, "#0c2a1f"); g.addColorStop(1, "#051510"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 18; i++) { const x = ((i * 97) % 100) / 100 * W; ctx.fillStyle = `rgba(3,12,8,${0.5 + (i % 3) * 0.15})`; ctx.fillRect(x, 0, W * 0.02 + (i % 4) * 6, H); }
      for (let i = 0; i < 4; i++) { const y = H * (0.45 + i * 0.13); const x = ((t * (8 + i * 4)) % (W * 2)) - W;
        const m = ctx.createRadialGradient(x + W / 2, y, 10, x + W / 2, y, W * 0.6); m.addColorStop(0, "rgba(200,230,215,0.16)"); m.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = m; ctx.fillRect(0, 0, W, H); }
    } else if (preset === "ocean") {
      g.addColorStop(0, "#3d6a8a"); g.addColorStop(0.45, "#a9c6d6"); g.addColorStop(0.46, "#1d4a66"); g.addColorStop(1, "#0a2233"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 10; i++) { const y = H * 0.48 + i * H * 0.055; ctx.strokeStyle = `rgba(255,255,255,${0.08 + i * 0.015})`; ctx.lineWidth = 1 + i * 0.3; ctx.beginPath();
        for (let x = 0; x <= W; x += 16) ctx.lineTo(x, y + Math.sin(x / (60 + i * 10) + t * (0.6 + i * 0.05)) * (3 + i)); ctx.stroke(); }
    } else {
      g.addColorStop(0, "#14202e"); g.addColorStop(1, "#28384a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const lamp = ctx.createRadialGradient(W * 0.7, H * 0.4, 10, W * 0.7, H * 0.4, W * 0.5); lamp.addColorStop(0, "rgba(255,200,130,0.25)"); lamp.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = lamp; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(190,215,235,0.45)";
      for (const d of drops) { const y = (d.y + t * d.v) % (H + d.l) - d.l; ctx.lineWidth = d.w; ctx.beginPath(); ctx.moveTo(d.x, y); ctx.lineTo(d.x - 2, y + d.l); ctx.stroke(); }
    }
  };
}

function cover(ctx: CanvasRenderingContext2D, el: HTMLImageElement | HTMLVideoElement, W: number, H: number, t: number) {
  const iw = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth, ih = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight;
  if (!iw || !ih) return;
  const zoom = el instanceof HTMLImageElement ? 1.04 + 0.04 * Math.sin(t / 20) : 1; // gentle drift keeps a still photo alive
  const s = Math.max(W / iw, H / ih) * zoom;
  ctx.drawImage(el, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
}

/** Draws a still frame of a background preset, for the idle preview. */
export function drawPresetStill(canvas: HTMLCanvasElement, aspect: AspectRatio, preset: BackgroundPreset) {
  const { w, h } = sizeFor(aspect); canvas.width = w; canvas.height = h;
  const c = canvas.getContext("2d"); if (c) makePreset(preset, w, h)(c, 1);
}

const MIME = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];

/** Plays (and optionally records) an ambient video in real time with Web Audio and a canvas. No paid services are used. */
export async function runAmbient(job: AmbientJob) {
  const { w: W, h: H } = sizeFor(job.aspect);
  job.canvas.width = W; job.canvas.height = H;
  const ctx = job.canvas.getContext("2d")!;
  const ac = new AudioContext();
  if (ac.state === "suspended") await ac.resume().catch(() => {});
  const master = ac.createGain(); master.gain.value = 1;
  const dest = ac.createMediaStreamDestination();
  master.connect(dest); if (!job.record) master.connect(ac.destination);
  const layers = layersFor(job.mode);
  const total = job.seconds;

  let draw: (c: CanvasRenderingContext2D, t: number) => void;
  let videoEl: HTMLVideoElement | null = null;
  if (job.background.kind === "preset" || !job.background.url) draw = makePreset(job.background.preset ?? "rain-window", W, H);
  else if (job.background.kind === "image") {
    const img = new Image(); img.crossOrigin = "anonymous"; img.src = job.background.url; await img.decode();
    draw = (c, t) => { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); cover(c, img, W, H, t); };
  } else {
    const v = document.createElement("video"); v.crossOrigin = "anonymous"; v.muted = true; v.loop = true; v.playsInline = true; v.src = job.background.url;
    await new Promise<void>((ok, bad) => { v.onloadeddata = () => ok(); v.onerror = () => bad(new Error("Couldn't load the background video")); });
    videoEl = v; await v.play().catch(() => {});
    draw = (c, t) => { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); cover(c, v, W, H, t); };
  }

  const decode = async (url: string) => ac.decodeAudioData(await (await fetch(url)).arrayBuffer());
  const t0 = ac.currentTime + 0.3;
  const sources: AudioScheduledSourceNode[] = [];
  if (layers.ambient) {
    const bufs = await Promise.all(job.tracks.map((t) => decode(t.url)));
    job.tracks.forEach((t, i) => {
      const { start, end } = trackWindow(t, total);
      if (end <= start) return;
      const src = ac.createBufferSource(); src.buffer = bufs[i];
      const lo = Math.min(t.trimStart, bufs[i].duration - 0.1);
      src.loop = t.loop; src.loopStart = lo; src.loopEnd = lo + segmentLength({ ...t, duration: bufs[i].duration });
      const g = ac.createGain(); src.connect(g); g.connect(master);
      // Sample the envelope a few times a second; smooth enough for slow fades.
      g.gain.setValueAtTime(0, t0);
      for (let s = start; s <= end + 0.001; s += 0.25) g.gain.linearRampToValueAtTime(gainAt(t, Math.min(s, end), total), t0 + s);
      src.start(t0 + start, lo); src.stop(t0 + end + 0.05); sources.push(src);
    });
  }
  if (layers.narration && job.narration) {
    const buf = await decode(job.narration.url);
    const src = ac.createBufferSource(); src.buffer = buf; const g = ac.createGain(); g.gain.value = job.narration.volume / 100;
    src.connect(g); g.connect(master); src.start(t0 + Math.min(job.narration.offset, total)); src.stop(t0 + total); sources.push(src);
  }
  const music = layers.music && job.music ? startMusic(ac, master, job.music.mood) : null;
  if (music) { music.gain.gain.setValueAtTime(0, t0); music.gain.gain.linearRampToValueAtTime(job.music!.volume / 100 * 0.6, t0 + 3);
    music.gain.gain.setValueAtTime(job.music!.volume / 100 * 0.6, t0 + Math.max(3, total - 3)); music.gain.gain.linearRampToValueAtTime(0, t0 + total); }

  let recorder: MediaRecorder | null = null; const chunks: Blob[] = [];
  const mime = MIME.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ?? "";
  if (job.record) {
    const stream = new MediaStream([...job.canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 4_000_000 } : undefined);
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  }

  let stopped = false; let raf = 0;
  const finished = new Promise<Blob | null>((resolve) => {
    const frame = () => {
      const t = Math.max(0, ac.currentTime - t0);
      draw(ctx, t); job.onProgress?.(Math.min(t, total));
      if (stopped || t >= total) return end();
      raf = requestAnimationFrame(frame);
    };
    const end = () => {
      cancelAnimationFrame(raf); music?.stop(); sources.forEach((s) => { try { s.stop(); } catch { /* */ } }); videoEl?.pause();
      const close = () => ac.close().catch(() => {});
      if (!recorder || recorder.state === "inactive") { close(); return resolve(null); }
      recorder.onstop = async () => {
        close();
        if (stopped) return resolve(null);
        const raw = new Blob(chunks, { type: recorder!.mimeType || "video/webm" });
        resolve(raw.type.includes("webm") ? await fixWebmDuration(raw, total * 1000, { logger: false }) : raw);
      };
      recorder.stop();
    };
    draw(ctx, 0);
    if (recorder) recorder.start(1000);
    // Audio starts at t0, so wait for it before animating.
    setTimeout(() => { raf = requestAnimationFrame(frame); }, Math.max(0, (t0 - ac.currentTime) * 1000));
  });
  return { stop: () => { stopped = true; }, finished, extension: mime.includes("mp4") ? "mp4" : "webm" };
}
