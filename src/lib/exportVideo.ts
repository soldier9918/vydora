import { drawFx, motionAt, type Motion } from "./motion";
import { TRANSITION_SECS, transitionAt, type Layer } from "./transition";
import fixWebmDuration from "fix-webm-duration";
import { clipRate, smoothClipRate } from "./durations";
import { karaokeAt, typedLine, typedPair, typedWords, type CaptionStyle } from "./typewriter";
import { captionBox, fontCss, highlightColor, safeColor, sizePx } from "./captionLook";
import { captionWrapPx, ratioOf } from "./aspectRatio";
import { dialogueCaptionAt, speakerColour } from "./dialogueCaptions";
import { qualityOf } from "./quality";
import { TEXT_POP_SOUND, TEXT_POP_VOLUME, parseSfx, playSfx, sfxFor } from "./sfx";
import { logoBox } from "./voiceStyle";
import { duckSchedule, shouldPlayMusic, startMusic, type MusicPlayer } from "./music";
import { frameBlend } from "./frameBlend";

export type ExportMusic = { mood: string; volume: number; ducking: boolean; enabled?: boolean; customUrl?: string | null };

export type ExportSfx = { enabled: boolean; type: string; volume: number; mood?: string | null };

/** Intro/outro bumper: a branded title card, or a saved clip. */
export type ExportCard = { title: string; subtitle: string; clipUrl?: string | null; seconds: number };

export type ExportScene = { imageUrl: string; clipUrl?: string | null; audioUrl: string | null; caption: string };

type Pic = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement;
const dims = (p: Pic) => p instanceof HTMLVideoElement ? { w: p.videoWidth || 1280, h: p.videoHeight || 720 } : { w: p.width, h: p.height };

/** Free-plan "Made with Vydora" pill, bottom-left. */
function drawWatermark(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const fs = Math.max(12, Math.round(Math.min(W, H) * 0.028));
  ctx.save();
  ctx.font = `700 ${fs}px Manrope, sans-serif`;
  const text = "Made with Vydora";
  const pad = fs * 0.7, dot = fs * 0.35;
  const w = ctx.measureText(text).width + pad * 2 + dot * 2 + fs * 0.4, h = fs * 1.9;
  const x = Math.round(W * 0.025), y = H - h - Math.round(H * 0.03);
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = "rgba(10,10,12,0.75)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "hsl(348,84%,60%)";
  ctx.beginPath(); ctx.arc(x + pad + dot, y + h / 2, dot, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f5f1ea"; ctx.textBaseline = "middle";
  ctx.fillText(text, x + pad + dot * 2 + fs * 0.4, y + h / 2);
  ctx.restore();
}

function loadClip(url: string) {
  return new Promise<HTMLVideoElement>((resolve, reject) => {
    const v = document.createElement("video");
    v.crossOrigin = "anonymous"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
    v.oncanplay = () => resolve(v); v.onerror = reject;
    v.src = url; v.load();
  });
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

/** Branded title card (or the saved clip) with a gentle fade in/out. */
function drawCard(ctx: CanvasRenderingContext2D, card: { title: string; subtitle: string; clip: HTMLVideoElement | null; secs: number }, t: number, W: number, H: number) {
  ctx.fillStyle = "#0b0a0c";
  ctx.fillRect(0, 0, W, H);
  if (card.clip) {
    const d = dims(card.clip);
    const r = Math.min(W / d.w, H / d.h);
    ctx.drawImage(card.clip, (W - d.w * r) / 2, (H - d.h * r) / 2, d.w * r, d.h * r);
  } else {
    const fade = Math.min(1, t / 0.5, Math.max(0, (card.secs - t) / 0.5));
    const base = Math.min(W, H);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = "hsl(348,84%,60%)";
    ctx.fillRect(W / 2 - base * 0.06, H / 2 + base * 0.02, base * 0.12, Math.max(3, base * 0.008));
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#f5f1ea";
    ctx.font = `800 ${Math.round(base * 0.09)}px "Bricolage Grotesque", sans-serif`;
    ctx.fillText(card.title, W / 2, H / 2 - base * 0.02, W * 0.9);
    ctx.fillStyle = "#c9f04a";
    ctx.font = `600 ${Math.round(base * 0.045)}px Manrope, sans-serif`;
    ctx.fillText(card.subtitle, W / 2, H / 2 + base * 0.1, W * 0.9);
    ctx.restore();
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawPic(ctx: CanvasRenderingContext2D, img: Pic, m: Motion, l: Layer | null, W: number, H: number) {
  ctx.save();
  if (l) {
    ctx.globalAlpha = l.a;
    if (l.blur) ctx.filter = `blur(${l.blur}px)`;
    if (l.clip) { const [t, r, b, lf] = l.clip; ctx.beginPath(); ctx.rect(lf * W, t * H, W * (1 - lf - r), H * (1 - t - b)); ctx.clip(); }
    ctx.translate(W / 2 + l.x * W, H / 2 + l.y * H);
    if (l.rot) ctx.rotate((l.rot * Math.PI) / 180);
    ctx.scale(l.scale, l.scale);
  } else ctx.translate(W / 2, H / 2);
  ctx.translate(m.x * W, m.y * H);
  if (m.rot) ctx.rotate((m.rot * Math.PI) / 180);
  const d = dims(img);
  const ratio = Math.max(W / d.w, H / d.h) * m.scale;
  const iw = d.w * ratio, ih = d.h * ratio;
  ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
  ctx.restore();
}

/** Renders scenes (image + voiceover + captions) into a downloadable WebM, in real time. */
export async function exportVideo(scenes: ExportScene[], onProgress: (p: number) => void, captionStyle: CaptionStyle | "dialogue" = "typewriter", look: { font?: string; color?: string; size?: string } = {}, aspect = "16:9", quality = "720p", music?: ExportMusic, sfx?: ExportSfx, motion: { enabled: boolean; type: string } = { enabled: true, type: "zoom-in" }, transition: { enabled: boolean; type: string } = { enabled: false, type: "crossfade" }, extra: { speed?: number; logoUrl?: string | null; logoPosition?: string; logoOpacity?: number; format?: "mp4" | "webm"; watermark?: boolean; intro?: ExportCard | null; outro?: ExportCard | null; speakers?: string[]; loopClips?: boolean } = {}): Promise<Blob> {
  const speed = extra.speed && extra.speed > 0 ? extra.speed : 1;
  const logo = extra.logoUrl ? await loadImage(extra.logoUrl).catch(() => null) : null;
  const q = qualityOf(quality);
  const px = Math.round(sizePx(look.size ?? "medium") * q.scale);
  const fontStr = `bold ${px}px ${fontCss(look.font ?? "mono")}`;
  const color = safeColor(look.color ?? "#ffffff");
  const { w, h } = ratioOf(aspect);
  const W = Math.round(w * q.scale), H = Math.round(h * q.scale);
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const audioCtx = new AudioContext();
  const dest = audioCtx.createMediaStreamDestination();
  // Phones start audio paused; without this the recording can stall after scene 1.
  if (audioCtx.state === "suspended") await audioCtx.resume().catch(() => {});

  const loaded = await Promise.all(
    scenes.map(async (s) => {
      const img: Pic = s.clipUrl ? await loadClip(s.clipUrl).catch(() => loadImage(s.imageUrl)) : await loadImage(s.imageUrl);
      let buffer: AudioBuffer | null = null;
      if (s.audioUrl) {
        const arr = await (await fetch(s.audioUrl)).arrayBuffer();
        buffer = await audioCtx.decodeAudioData(arr);
      }
      return { img, buffer, caption: s.caption };
    }),
  );

  const prepCard = async (c?: ExportCard | null) => {
    if (!c) return null;
    const clip = c.clipUrl ? await loadClip(c.clipUrl).catch(() => null) : null;
    const secs = clip && isFinite(clip.duration) && clip.duration > 0 ? Math.min(clip.duration, 30) : c.seconds;
    return { ...c, clip, secs };
  };
  const introCard = await prepCard(extra.intro);
  const outroCard = await prepCard(extra.outro);

  const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const mime = pickMime(extra.format ?? "mp4");
  const isMp4 = mime.startsWith("video/mp4");
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: q.bitrate } : undefined);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise<Blob>((r) => (recorder.onstop = () => r(new Blob(chunks, { type: isMp4 ? "video/mp4" : "video/webm" }))));

  const durations = loaded.map((l) => (l.buffer ? l.buffer.duration / speed + 0.4 : 4));
  const cardSecs = (introCard?.secs ?? 0) + (outroCard?.secs ?? 0);
  const total = durations.reduce((a, b) => a + b, 0) + cardSecs;
  const playCard = async (card: NonNullable<typeof introCard>) => {
    if (card.clip) {
      card.clip.loop = false; card.clip.muted = false; card.clip.currentTime = 0;
      try { audioCtx.createMediaElementSource(card.clip).connect(dest); } catch { /* already wired */ }
      await card.clip.play().catch(() => {});
    }
    const start = performance.now();
    await new Promise<void>((resolve) => {
      const frame = () => {
        const t = (performance.now() - start) / 1000;
        drawCard(ctx, card, t, W, H);
        onProgress(Math.min((elapsedBefore + t) / total, 1));
        if (t < card.secs) setTimeout(frame, 1000 / 30); else { card.clip?.pause(); resolve(); }
      };
      frame();
    });
    elapsedBefore += card.secs;
  };
  let elapsedBefore = 0;

  let player: MusicPlayer | null = null;
  if (music && shouldPlayMusic(music.mood, music.enabled)) {
    let custom: AudioBuffer | null = null;
    if (music.mood === "custom" && music.customUrl) custom = await audioCtx.decodeAudioData(await (await fetch(music.customUrl)).arrayBuffer());
    player = startMusic(audioCtx, dest, music.mood, custom);
  }

  recorder.start(250);
  if (player) {
    const t0 = audioCtx.currentTime;
    const g = player.gain.gain;
    duckSchedule(durations, loaded.map((l) => (l.buffer ? l.buffer.duration / speed : null)), music!.volume, music!.ducking)
      .forEach((p) => g.setTargetAtTime(p.level, t0 + p.t, 0.08));
  }
  if (introCard) await playCard(introCard);
  // Character videos blend the real rendered ending, never a restarted clip or a different still.
  const visual = document.createElement("canvas"); visual.width = W; visual.height = H;
  const visualCtx = visual.getContext("2d")!;
  let endingFrame: HTMLCanvasElement | null = null;
  const snapshot = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d")!.drawImage(visual, 0, 0); return c; };
  for (let i = 0; i < loaded.length; i++) {
    const { img, buffer, caption } = loaded[i];
    const dur = durations[i];
    if (i > 0 && sfx?.enabled) playSfx(audioCtx, dest, sfxFor(sfx.type, i - 1, sfx.mood), audioCtx.currentTime, sfx.volume);
    let popKey = "";
    if (buffer && speed !== 1 && scenes[i].audioUrl) {
      // Faster narration without the chipmunk effect: the browser keeps the pitch.
      const el = new Audio();
      el.crossOrigin = "anonymous";
      el.src = scenes[i].audioUrl!;
      el.preservesPitch = true;
      el.playbackRate = speed;
      audioCtx.createMediaElementSource(el).connect(dest);
      await el.play().catch(() => {});
    } else if (buffer) {
      const src = audioCtx.createBufferSource();
      src.buffer = buffer;
      src.connect(dest);
      src.start();
    }
    if (img instanceof HTMLVideoElement) { img.loop = false; img.currentTime = 0; if (isFinite(img.duration) && img.duration) img.playbackRate = extra.loopClips ? smoothClipRate(img.duration, dur) : clipRate(img.duration, dur); if (extra.loopClips) img.loop = true; await img.play().catch(() => {}); }
    if (i > 0) { const p = loaded[i - 1].img; if (p instanceof HTMLVideoElement) { if (extra.loopClips) p.pause(); else setTimeout(() => p.pause(), TRANSITION_SECS * 1000); } }
    const start = performance.now();
    let lastClipTime = 0, loopStart: number | null = null;
    let loopFrame: HTMLCanvasElement | null = null;
    await new Promise<void>((resolve) => {
      const frame = () => {
        const t = (performance.now() - start) / 1000;
        const k = Math.min(t / dur, 1);
        const m = motionAt(motion.type, i, k, motion.enabled && !(img instanceof HTMLVideoElement));
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, W, H);
        const tr = transitionAt(transition.type, i, t / TRANSITION_SECS, transition.enabled);
        if (extra.loopClips) {
          if (img instanceof HTMLVideoElement) {
            if (img.currentTime + 0.2 < lastClipTime) { loopFrame = snapshot(); loopStart = t; }
            lastClipTime = img.currentTime;
          }
          visualCtx.fillStyle = "#000"; visualCtx.fillRect(0, 0, W, H);
          drawPic(visualCtx, img, m, null, W, H);
          const blend = loopStart === null ? 1 : frameBlend(t - loopStart);
          if (loopFrame && blend < 1) { visualCtx.globalAlpha = 1 - blend; visualCtx.drawImage(loopFrame, 0, 0); visualCtx.globalAlpha = 1; }
          if (tr?.prev && endingFrame) drawPic(ctx, endingFrame, motionAt("none", i - 1, 1, false), tr.prev, W, H);
          drawPic(ctx, visual, motionAt("none", i, k, false), tr?.next ?? null, W, H);
        } else {
          if (tr?.prev) drawPic(ctx, loaded[i - 1].img, motionAt(motion.type, i - 1, 1, motion.enabled), tr.prev, W, H);
          drawPic(ctx, img, m, tr?.next ?? null, W, H);
        }
        if (tr?.overlay) { ctx.globalAlpha = tr.overlay.a; ctx.fillStyle = tr.overlay.color; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
        drawFx(ctx, m.fx, W, H);
        if (logo) {
          const b = logoBox(extra.logoPosition ?? "bottom-right", W, H, logo.width, logo.height);
          ctx.globalAlpha = Math.min(1, Math.max(0.1, (extra.logoOpacity ?? 60) / 100));
          ctx.drawImage(logo, b.x, b.y, b.w, b.h);
          ctx.globalAlpha = 1;
        }
        if (false && extra.watermark) drawWatermark(ctx, W, H);
        if (captionStyle !== "none") {
          ctx.font = fontStr;
          const speak = buffer ? buffer.duration / speed : dur;
          const turn = captionStyle === "dialogue" ? dialogueCaptionAt(caption, extra.speakers ?? [], t / speak) : null;
          const lines = wrap(ctx, turn ? turn.text : caption, Math.round(captionWrapPx(aspect) * q.scale));
          let draw: string[] = [];
          if (captionStyle === "dialogue") draw = turn ? lines : [];
          else if (captionStyle === "full") draw = lines;
          else if (captionStyle === "pop") draw = typedWords(lines, t / speak);
          else if (captionStyle === "sentence" || captionStyle === "cinematic") draw = typedPair(lines, t / speak);
          else if (captionStyle === "karaoke") draw = karaokeAt(lines, t / speak).words.length ? [karaokeAt(lines, t / speak).words.join(" ")] : [];
          else {
            // Typewriter: one line at a time, in step with the voiceover.
            const line = typedLine(lines, t / speak);
            if (line) draw = [line];
          }
          // Caption pop sound: a soft click each time a new caption line appears.
          if (sfx?.enabled && parseSfx(sfx.type).textPop && draw.length) {
            const first = draw[0].trim();
            const key = `${draw.length}:${lines.findIndex((l) => l.trim().startsWith(first))}`;
            if (key !== popKey) {
              popKey = key;
              playSfx(audioCtx, dest, TEXT_POP_SOUND, audioCtx.currentTime, sfx.volume * TEXT_POP_VOLUME);
            }
          }
          const lineHeight = Math.round(px * 1.2);
          // Never draw more lines than the frame can hold.
          const maxLines = Math.max(1, Math.floor((H * 0.7) / lineHeight));
          if (draw.length > maxLines) draw = draw.slice(-maxLines);
          if (draw.length) {
            ctx.fillStyle = turn ? speakerColour(turn.speaker, extra.speakers ?? []) : color;
            ctx.shadowColor = "rgba(0,0,0,0.9)";
            ctx.shadowBlur = 8;
            ctx.shadowOffsetY = 2;
            ctx.textAlign = "center";
            const box = captionBox(aspect);
            const cx = Math.round(W * box.centre);
            const y0 = H - Math.round(Math.min(W, H) * 0.09 + H * box.bottom) - (draw.length - 1) * lineHeight;
            if (captionStyle === "cinematic") {
              // Subtle dark strip behind the text, full width.
              ctx.save(); ctx.shadowColor = "transparent"; ctx.fillStyle = "rgba(0,0,0,0.55)";
              ctx.fillRect(0, y0 - px * 1.05, W, draw.length * lineHeight + px * 0.6); ctx.restore();
            }
            if (captionStyle === "karaoke") {
              // Whole line in the caption colour, spoken word in the highlight colour.
              const k = karaokeAt(lines, t / speak);
              const sp = ctx.measureText(" ").width;
              const widths = k.words.map((w) => ctx.measureText(w).width);
              let x = cx - (widths.reduce((a, b) => a + b, 0) + sp * (k.words.length - 1)) / 2;
              ctx.textAlign = "left";
              k.words.forEach((w, i) => { ctx.fillStyle = i === k.active ? highlightColor(color) : color; ctx.fillText(w, x, y0); x += widths[i] + sp; });
            } else draw.forEach((l, i) => ctx.fillText(l, cx, y0 + i * lineHeight));
            ctx.shadowColor = "transparent";
            ctx.shadowBlur = 0;
            ctx.shadowOffsetY = 0;
          }
        }
        onProgress(Math.min((elapsedBefore + t) / total, 1));
        // Timers keep going even when the browser pauses animations (e.g. screen dims).
        if (t < dur) setTimeout(frame, 1000 / 30); else resolve();
      };
      frame();
    });
    if (extra.loopClips) endingFrame = snapshot();
    elapsedBefore += dur;
  }
  if (outroCard) await playCard(outroCard);
  player?.stop();
  recorder.stop();
  const raw = await done;
  await audioCtx.close();
  // Browser recordings have no length stored, so many players stop after the first part.
  if (isMp4) return raw;
  return await fixWebmDuration(raw, total * 1000, { logger: false });
}

const MP4_TYPES = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a", "video/mp4;codecs=avc1,opus", "video/mp4"];
const WEBM_TYPES = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
const supported = (m: string) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m);
/** True when this browser can record MP4 directly. */
export const canRecordMp4 = () => MP4_TYPES.some(supported);
function pickMime(format: "mp4" | "webm"): string {
  const order = format === "mp4" ? [...MP4_TYPES, ...WEBM_TYPES] : [...WEBM_TYPES, ...MP4_TYPES];
  return order.find(supported) ?? "";
}
