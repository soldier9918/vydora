import { z } from "zod";
import type { CreateDraft } from "./createDraft";

const schema = z.object({ topic: z.string(), settings: z.record(z.union([z.string(), z.boolean()])) });
const key = (userId: string) => `vydora_article_draft:${userId}`;

export function readArticleDraft(userId: string | undefined): CreateDraft | null {
  if (!userId) return null;
  try {
    const raw = sessionStorage.getItem(key(userId));
    if (!raw) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success || typeof parsed.data.topic !== "string" || !parsed.data.settings) return null;
    return { topic: parsed.data.topic, settings: parsed.data.settings };
  } catch { return null; }
}

export function saveArticleDraft(userId: string | undefined, draft: CreateDraft): boolean {
  if (!userId) return false;
  try { sessionStorage.setItem(key(userId), JSON.stringify(draft)); return true; }
  catch { return false; }
}

export function clearArticleDraft(userId: string | undefined) {
  if (!userId) return;
  try { sessionStorage.removeItem(key(userId)); } catch { /* Storage may be disabled. */ }
}