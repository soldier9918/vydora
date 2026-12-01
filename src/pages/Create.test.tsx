import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Create from "./Create";
import { readCreateDraft, saveCreateDraft } from "@/lib/createDraft";
import { readArticleDraft, saveArticleDraft } from "@/lib/articleDraft";

const state = vi.hoisted(() => ({
  account: { balance: 20, canGenerate: false, isAdmin: false, adminAccess: false, pro: false, tier: "free" },
  refresh: vi.fn(), generate: vi.fn(), suggest: vi.fn(), navigate: vi.fn(),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "test-user" }, loading: false }) }));
vi.mock("@/lib/account", () => ({ useAccount: () => ({ data: state.account, refetch: state.refresh }) }));
vi.mock("@/components/SiteHeader", () => ({ default: () => null }));
vi.mock("@/components/VoiceSelect", () => ({ VoiceSelect: () => null }));
vi.mock("@/components/CurrencyPreview", () => ({ ConvertedPrice: () => null }));
vi.mock("@/lib/conversionTracking", () => ({ recordJourney: vi.fn(), journeyContext: () => null }));
vi.mock("@/lib/videoApi", () => ({
  STYLES: ["Cinematic"], TONES: [{ id: "engaging", label: "Engaging" }], CAPTION_STYLES: [{ id: "typewriter", label: "Typewriter" }],
  generateScript: state.generate, suggestTopic: state.suggest,
}));
vi.mock("react-router-dom", async (load) => ({ ...await load<typeof import("react-router-dom")>(), useNavigate: () => state.navigate }));
vi.mock("@/integrations/supabase/client", () => {
  const query = { select: () => query, eq: () => query, gte: () => query, order: () => query, limit: () => query, maybeSingle: async () => ({ data: null }) };
  return { supabase: { auth: { getUser: async () => ({ data: { user: { id: "test-user" } } }) }, from: () => query } };
});

describe.each(["/create", "/from-url"])("%s deferred payment gate", (route) => {
  const article = route === "/from-url";
  const readDraft = () => article ? readArticleDraft("test-user") : readCreateDraft();
  const saveDraft = (draft: Parameters<typeof saveCreateDraft>[0]) => article ? saveArticleDraft("test-user", { ...draft, settings: { ...draft.settings, url: "https://example.com/article" } }) : saveCreateDraft(draft);
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
    sessionStorage.clear();
    window.history.replaceState({}, "", route);
    state.account = { balance: 20, canGenerate: false, isAdmin: false, adminAccess: false, pro: false, tier: "free" };
    state.refresh.mockImplementation(async () => ({ data: state.account, isError: false }));
    state.generate.mockRejectedValue(new Error("Simulated service failure; no paid AI"));
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
  const open = () => {
    const result = render(<MemoryRouter><Create fromUrl={article} /></MemoryRouter>);
    if (article && !screen.getByLabelText("Article link").getAttribute("value")) fireEvent.change(screen.getByLabelText("Article link"), { target: { value: "https://example.com/article" } });
    return result;
  };
  const enterIdea = () => fireEvent.change(screen.getByLabelText(article ? "Angle or focus (optional)" : "Video idea"), { target: { value: "Why stars shine" } });
  const submit = () => fireEvent.click(screen.getByRole("button", { name: "Generate video" }));

  it("allows unpaid configuration without calling AI and requires payment on submit", async () => {
    open();
    enterIdea();
    expect(readDraft()?.topic).toBe("Why stars shine");
    expect(state.generate).not.toHaveBeenCalled();
    submit();
    await screen.findByRole("dialog");
    expect(state.refresh).toHaveBeenCalledTimes(1);
    expect(state.generate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Not Now" }));
    expect(readDraft()?.topic).toBe("Why stars shine");
  });
  it("blocks a verified payer with insufficient credits", async () => {
    state.account.canGenerate = true;
    state.account.balance = 1;
    open();
    enterIdea();
    submit();
    await screen.findByRole("dialog");
    expect(state.generate).not.toHaveBeenCalled();
  });
  it("blocks an unpaid account even with enough legacy credits", async () => {
    state.account.balance = 500;
    open();
    enterIdea();
    submit();
    await screen.findByRole("dialog");
    expect(state.generate).not.toHaveBeenCalled();
  });
  it("rechecks fresh server access rather than trusting the cached account", async () => {
    state.account.canGenerate = true;
    state.account.balance = 500;
    state.refresh.mockResolvedValue({ data: { ...state.account, canGenerate: false, balance: 0 }, isError: false });
    open();
    enterIdea();
    submit();
    await screen.findByRole("dialog");
    expect(state.generate).not.toHaveBeenCalled();
  });
  it("restores a paid checkout draft and generates only after another explicit click", async () => {
    state.account.canGenerate = true;
    state.account.balance = 145;
    window.history.replaceState({}, "", `${route}?checkout=success`);
    saveDraft({ topic: "Why stars shine", settings: { scenes: "5", tone: "engaging", speed: "1.2", useFacts: true } });
    open();
    await waitFor(() => expect(state.refresh).toHaveBeenCalled());
    expect(readDraft()?.topic).toBe("Why stars shine");
    expect(state.generate).not.toHaveBeenCalled();
    submit();
    await waitFor(() => expect(state.generate).toHaveBeenCalledTimes(1));
    expect(state.generate).toHaveBeenCalledWith(expect.objectContaining({ topic: "Why stars shine", sceneCount: 5, narrationSpeed: 1.2, useFacts: true }));
    if (article) expect(state.generate).toHaveBeenCalledWith(expect.objectContaining({ sourceUrl: "https://example.com/article" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Generate video" })).toBeEnabled());
  });
});