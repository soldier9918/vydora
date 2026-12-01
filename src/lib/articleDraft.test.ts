import { beforeEach, describe, expect, it } from "vitest";
import { clearArticleDraft, readArticleDraft, saveArticleDraft } from "./articleDraft";

describe("Article draft recovery", () => {
  beforeEach(() => sessionStorage.clear());
  it("preserves article, focus and all configuration separately per account", () => {
    const draft = { topic: "Surprising facts", settings: { url: "https://example.com/article", scenes: "5", length: "60", speed: "1.2", useFacts: true, template: "science" } };
    expect(saveArticleDraft("user-a", draft)).toBe(true);
    expect(readArticleDraft("user-a")).toEqual(draft);
    expect(readArticleDraft("user-b")).toBeNull();
    expect(readArticleDraft(undefined)).toBeNull();
    clearArticleDraft("user-a");
    expect(readArticleDraft("user-a")).toBeNull();
  });
  it("rejects malformed storage and refuses anonymous saves", () => {
    sessionStorage.setItem("vydora_article_draft:user-a", JSON.stringify({ topic: 42, settings: [] }));
    expect(readArticleDraft("user-a")).toBeNull();
    expect(saveArticleDraft(undefined, { topic: "", settings: {} })).toBe(false);
  });
});