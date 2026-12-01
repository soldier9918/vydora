import type { CreateDraft } from "./createDraft";

export type AdDraft = CreateDraft & { photosKey: string; photoCount: number };
const key = (userId: string) => `vydora_ad_draft:${userId}`;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

export function readAdDraft(userId: string | undefined): AdDraft | null {
  if (!userId) return null;
  try {
    const raw = sessionStorage.getItem(key(userId));
    if (!raw) return null;
    const draft = JSON.parse(raw);
    if (typeof draft.topic !== "string" || !draft.settings || typeof draft.settings !== "object" || Array.isArray(draft.settings) || typeof draft.photosKey !== "string" || !draft.photosKey.startsWith(`${userId}:`) || !Number.isInteger(draft.photoCount) || draft.photoCount < 0 || draft.photoCount > 20) return null;
    const settings: CreateDraft["settings"] = {};
    for (const [name, value] of Object.entries(draft.settings)) {
      if (typeof value === "string" || typeof value === "boolean") settings[name] = value;
    }
    return { topic: draft.topic, settings, photosKey: draft.photosKey, photoCount: draft.photoCount };
  } catch { return null; }
}

export function saveAdDraft(userId: string | undefined, draft: CreateDraft, photoCount: number): boolean {
  if (!userId) return false;
  try {
    const photosKey = readAdDraft(userId)?.photosKey ?? `${userId}:${crypto.randomUUID()}`;
    sessionStorage.setItem(key(userId), JSON.stringify({ ...draft, photosKey, photoCount }));
    return true;
  } catch { return false; }
}

/** Files stay on this device; no uploads or AI calls are needed to preserve an unpaid draft. */
async function photoStore<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("vydora-ad-drafts", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error("Couldn't save product photos on this device."));
    request.onblocked = () => reject(new Error("Couldn't open saved product photos. Close other Vydora tabs and try again."));
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction("photos", mode);
      const request = operation(transaction.objectStore("photos"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(new Error("Couldn't save product photos on this device."));
      transaction.onerror = () => reject(new Error("Couldn't save product photos on this device."));
    });
  } finally { db.close(); }
}

export async function readAdPhotos(userId: string | undefined): Promise<File[]> {
  const draft = readAdDraft(userId);
  if (!draft || draft.photoCount === 0) return [];
  const files: unknown = await photoStore("readonly", (store) => store.get(draft.photosKey));
  if (!Array.isArray(files) || files.length !== draft.photoCount || files.some((file) => !(file instanceof File) || !TYPES.includes(file.type) || file.size > 10 * 1024 * 1024)) throw new Error("Couldn't restore your product photos. Please add them again before generating.");
  return files;
}

export async function saveAdPhotos(userId: string | undefined, photos: File[]): Promise<boolean> {
  const draft = readAdDraft(userId);
  if (!draft) return false;
  if (typeof indexedDB === "undefined") return photos.length === 0;
  try { await photoStore("readwrite", (store) => store.put(photos, draft.photosKey)); return true; }
  catch { return false; }
}

export async function clearAdDraft(userId: string | undefined) {
  if (!userId) return;
  const draft = readAdDraft(userId);
  try { sessionStorage.removeItem(key(userId)); } catch { /* Storage may be disabled. */ }
  if (draft && typeof indexedDB !== "undefined") {
    try { await photoStore("readwrite", (store) => store.delete(draft.photosKey)); } catch { /* No generation or billing is triggered by cleanup. */ }
  }
}