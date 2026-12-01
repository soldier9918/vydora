import { CREDIT_COSTS, estimateCredits } from "./credits";

export function autopilotGenerationCost(settings: Record<string, string | boolean> | null, automatic: boolean) {
  const meta = automatic && settings?.meta === "auto";
  return estimateCredits({ scenes: Number(settings?.scenes) || 6, useFacts: settings?.useFacts === true, seo: meta, thumbnail: meta });
}

/** A retry pays only for missing assets; completed work is not estimated a second time. */
export function autopilotRemainingCost(settings: Record<string, string | boolean> | null,
  scenes: { image_path: string | null; clip_path: string | null; audio_path: string | null }[],
  video: { seo: unknown; thumbnail_path: string | null }) {
  const assets = scenes.reduce((sum, scene) => sum + (!scene.image_path && !scene.clip_path ? CREDIT_COSTS.image : 0) + (!scene.audio_path ? CREDIT_COSTS.voice : 0), 0);
  return assets + (settings?.meta === "auto" ? (!video.seo ? CREDIT_COSTS.seo : 0) + (!video.thumbnail_path ? CREDIT_COSTS.thumbnail : 0) : 0);
}

// Autopilot plans can be at most 20 Minutes long (manual videos keep their plan limits).
export const AUTOPILOT_MAX_SECONDS = 20 * 60;
export const autopilotLengthOk = (seconds: number) => Number(seconds) > 0 && Number(seconds) <= AUTOPILOT_MAX_SECONDS;

// Customer-facing wording for Autopilot (hands-off) errors and the help section.
export function friendlyAutopilotError(raw?: string | null): string | null {
  if (!raw) return null;
  const s = raw.toLowerCase();
  if (s.includes("20 minutes")) return "Autopilot videos can be up to 20 Minutes long. Remove this plan and plan a shorter one.";
  if (s.includes("credit")) return "Skipped: you didn’t have enough credits at the scheduled time. Nothing was charged — top up and press Retry.";
  if (s.includes("creator or pro")) return "Skipped: automatic making needs an active Creator or Pro plan.";
  if (s.includes("youtube") && (s.includes("connect") || s.includes("expired"))) return "The video was made, but YouTube needs reconnecting. Reconnect your channel on My profile, then press Retry.";
  if (s.includes("turned off") || s.includes("plan changed")) return "Cancelled because automatic making was turned off for this plan.";
  if (s.includes("removed")) return "Cancelled because the plan was removed.";
  if (s.includes("3 failed attempts")) return "We tried 3 times and couldn’t finish. Any credits for unfinished steps were refunded. Press Retry to try again.";
  if (s.includes("length") || s.includes("scenes")) return "This plan goes over your plan’s video length or scene limit. Remove it and plan a shorter video.";
  return "Something went wrong while making this video. Any credits for unfinished steps were refunded. Press Retry to try again.";
}

export const AUTOPILOT_HELP: { q: string; a: string }[] = [
  { q: "Do I need to keep my browser open?", a: "No. When “Make it automatically” is on, Vydora makes the video on its own servers at the scheduled time. You can close your browser or turn off your computer." },
  { q: "When are credits taken?", a: "Planning is free. Credits are taken at the scheduled creation time, step by step, as the script, pictures, voiceovers and (if chosen) title, description, tags and thumbnail image are made. They cost the same as making the video yourself." },
  { q: "What if I run out of credits?", a: "The video is skipped and nothing more is charged. Top up or wait for your monthly credits, then press Retry — anything already made is kept, so you never pay twice." },
  { q: "Will it post to YouTube without asking?", a: "Never. Vydora only uploads if you turn on “Upload to my YouTube channel” for that plan. Uploads go up as private and go live at the time you chose." },
  { q: "My video says “Couldn’t finish”. What now?", a: "Vydora tries up to 3 times. Credits for any step that failed are refunded automatically. Press Retry to try again, or remove the plan." },
  { q: "YouTube upload failed", a: "Your channel may have been disconnected. Open My profile, reconnect your YouTube channel, then press Retry. The finished video is still available to download." },
  { q: "How long can Autopilot videos be?", a: "Up to 20 Minutes each. For longer videos, use Create and make them yourself." },
  { q: "Who can use automatic making?", a: "Creator and Pro subscribers. Free accounts can still plan videos and make them with one click." },
  { q: "Can I stop a planned video?", a: "Yes — press the bin icon before its scheduled time. Once it has started, removing it stops any further steps." },
];
