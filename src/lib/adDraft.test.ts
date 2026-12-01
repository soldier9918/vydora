import { beforeEach, describe, expect, it } from "vitest";
import { clearAdDraft, readAdDraft, readAdPhotos, saveAdDraft, saveAdPhotos } from "./adDraft";
import { readCreateDraft, saveCreateDraft } from "./createDraft";

const prepared = { topic: "A travel mug", settings: { url: "https://example.com/mug", framework: "feature-tour", cta: "Shop now", webVisuals: "auto", scenes: "6", length: "60", useFacts: true } };
describe("Product Ads checkout drafts", () => {
  beforeEach(() => sessionStorage.clear());
  it("preserves all product details and settings across reload independently of Create", () => {
    saveCreateDraft({ topic: "Stars", settings: { scenes: "5" } });
    expect(saveAdDraft("one", prepared, 0)).toBe(true);
    expect(readAdDraft("one")).toMatchObject({ ...prepared, photoCount: 0 });
    expect(readCreateDraft()).toEqual({ topic: "Stars", settings: { scenes: "5" } });
  });
  it("isolates account photos and keeps a stable reference across draft updates", () => {
    saveAdDraft("one", prepared, 1);
    const reference = readAdDraft("one")?.photosKey;
    saveAdDraft("one", { ...prepared, topic: "Edited travel mug" }, 2);
    expect(readAdDraft("one")?.photosKey).toBe(reference);
    expect(readAdDraft("two")).toBeNull();
    expect(saveAdDraft(undefined, prepared, 1)).toBe(false);
  });
  it("rejects corrupt or cross-account photo references", () => {
    sessionStorage.setItem("vydora_ad_draft:one", JSON.stringify({ ...prepared, photosKey: "two:private", photoCount: 1 }));
    expect(readAdDraft("one")).toBeNull();
    sessionStorage.setItem("vydora_ad_draft:one", "broken JSON");
    expect(readAdDraft("one")).toBeNull();
  });
  it("allows a photo-free draft without a photo store but never claims unsaved photos were preserved", async () => {
    saveAdDraft("one", prepared, 0);
    expect(await saveAdPhotos("one", [])).toBe(true);
    expect(await readAdPhotos("one")).toEqual([]);
    saveAdDraft("one", prepared, 1);
    expect(await saveAdPhotos("one", [new File(["image"], "mug.png", { type: "image/png" })])).toBe(false);
    await expect(readAdPhotos("one")).rejects.toThrow();
  });
  it("clears only the completed ad's draft and preserves other accounts and Create", async () => {
    saveCreateDraft({ topic: "Stars", settings: {} });
    saveAdDraft("one", prepared, 0); saveAdDraft("two", prepared, 0);
    await clearAdDraft("one");
    expect(readAdDraft("one")).toBeNull();
    expect(readAdDraft("two")?.topic).toBe("A travel mug");
    expect(readCreateDraft()?.topic).toBe("Stars");
  });
});