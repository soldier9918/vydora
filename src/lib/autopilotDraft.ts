import { z } from "zod";
import type { CreateDraft } from "./createDraft";

export type AutopilotDraft = {
  video: CreateDraft; createOn: string; publishOn: string; meta: "auto" | "manual";
  metaTitle: string; metaDescription: string; metaTags: string; consent: boolean;
};
const schema = z.object({
  video: z.object({ topic: z.string(), settings: z.record(z.union([z.string(), z.boolean()])) }),
  createOn: z.string(), publishOn: z.string(), meta: z.enum(["auto", "manual"]),
  metaTitle: z.string(), metaDescription: z.string(), metaTags: z.string(), consent: z.boolean(),
});
const key = (userId: string) => `vydora_autopilot_draft:${userId}`;

export function readAutopilotDraft(userId: string | undefined): AutopilotDraft | null {
  if (!userId) return null;
  try {
    const raw = sessionStorage.getItem(key(userId));
    if (!raw) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data as AutopilotDraft : null;
  } catch { return null; }
}
export function saveAutopilotDraft(userId: string | undefined, draft: AutopilotDraft): boolean {
  if (!userId) return false;
  try { sessionStorage.setItem(key(userId), JSON.stringify(draft)); return true; }
  catch { return false; }
}
export function clearAutopilotDraft(userId: string | undefined) {
  if (!userId) return;
  try { sessionStorage.removeItem(key(userId)); } catch { /* Storage may be disabled. */ }
}