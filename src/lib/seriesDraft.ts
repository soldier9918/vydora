import { z } from "zod";
import type { SeriesPlan } from "./videoApi";

const text = z.string().max(10000);
const draftSchema = z.object({
  topic: z.string().max(300), parts: z.union([z.literal(3), z.literal(5)]),
  style: z.string().max(100), tone: z.string().max(100), voice: z.string().max(100),
  scenes: z.string().regex(/^\d{1,2}$/), length: z.string().regex(/^\d{1,4}$/),
  plan: z.object({ title: text, logline: text, visualMotif: text,
    episodes: z.array(z.object({ title: text, hook: text, synopsis: text })).min(3).max(5),
  }).nullable(),
  made: z.record(z.string().uuid()),
});
export type SeriesDraft = {
  topic: string; parts: 3 | 5; style: string; tone: string; voice: string; scenes: string; length: string;
  plan: SeriesPlan | null; made: Record<number, string>;
};
const key = (userId: string) => `vydora_series_draft:${userId}`;

export function readSeriesDraft(userId: string | undefined): SeriesDraft | null {
  if (!userId) return null;
  try {
    const raw = sessionStorage.getItem(key(userId));
    if (!raw) return null;
    const parsed = draftSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data as SeriesDraft : null;
  } catch { return null; }
}

export function saveSeriesDraft(userId: string | undefined, draft: SeriesDraft): boolean {
  if (!userId) return false;
  try { sessionStorage.setItem(key(userId), JSON.stringify(draft)); return true; }
  catch { return false; }
}

export const remainingSeriesCost = (perEpisode: number, episodes: number, made: Record<number, string>) =>
  perEpisode * Array.from({ length: episodes }, (_, i) => i).filter((i) => !made[i]).length;