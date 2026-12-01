import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Create from "./Create";
import { readAdDraft, saveAdDraft } from "@/lib/adDraft";
import * as adDraftStorage from "@/lib/adDraft";

const state = vi.hoisted(() => ({ account: { balance: 20, canGenerate: false, isAdmin: false, adminAccess: false, pro: false, tier: "free" }, refresh: vi.fn(), generate: vi.fn(), invoke: vi.fn(), navigate: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "test-user" }, loading: false }) }));
vi.mock("@/lib/account", () => ({ useAccount: () => ({ data: state.account, refetch: state.refresh }) }));
vi.mock("@/components/SiteHeader", () => ({ default: () => null }));
vi.mock("@/components/VoiceSelect", () => ({ VoiceSelect: () => null }));
vi.mock("@/components/CurrencyPreview", () => ({ ConvertedPrice: () => null }));
vi.mock("@/lib/conversionTracking", () => ({ recordJourney: vi.fn(), journeyContext: () => null }));
vi.mock("@/lib/videoApi", () => ({ STYLES: ["Cinematic"], TONES: [{ id: "engaging", label: "Engaging" }], CAPTION_STYLES: [{ id: "typewriter", label: "Typewriter" }], generateScript: state.generate }));
vi.mock("react-router-dom", async (load) => ({ ...await load<typeof import("react-router-dom")>(), useNavigate: () => state.navigate }));
vi.mock("@/integrations/supabase/client", () => {
  const query = { select: () => query, eq: () => query, gte: () => query, order: () => query, limit: () => query, maybeSingle: async () => ({ data: null }) };
  return { supabase: { auth: { getUser: async () => ({ data: { user: { id: "test-user" } } }) }, from: () => query, functions: { invoke: state.invoke } } };
});
const prepared = { topic: "A travel mug", settings: { url: "https://example.com/mug", framework: "feature-tour", cta: "Shop now", webVisuals: "auto", scenes: "6", length: "60", voice: "Kore", speed: "1.2", useFacts: true } };
describe("Product Ads deferred payment", () => {
  beforeEach(() => {
    vi.clearAllMocks(); sessionStorage.clear();
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
    window.history.replaceState({}, "", "/ads");
    state.account = { balance: 20, canGenerate: false, isAdmin: false, adminAccess: false, pro: false, tier: "free" };
    state.refresh.mockImplementation(async () => ({ data: state.account, isError: false }));
    state.generate.mockRejectedValue(new Error("Simulated failure; no paid AI"));
    state.invoke.mockResolvedValue({ error: { message: "Simulated checkout" } });
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
  const open = async () => {
    render(<MemoryRouter><Create adMode /></MemoryRouter>);
    await waitFor(() => expect(screen.getByRole("button", { name: "Generate video" })).toBeEnabled());
  };
  const submit = () => fireEvent.click(screen.getByRole("button", { name: "Generate video" }));
  it("allows unpaid ad configuration and saves it before any AI request", async () => {
    await open();
    fireEvent.change(screen.getByLabelText("About your product"), { target: { value: "A travel mug" } });
    fireEvent.change(screen.getByLabelText("Call to action"), { target: { value: "Shop now" } });
    expect(readAdDraft("test-user")).toMatchObject({ topic: "A travel mug", settings: { cta: "Shop now" } });
    expect(state.generate).not.toHaveBeenCalled();
    submit(); await screen.findByRole("dialog");
    expect(state.refresh).toHaveBeenCalledTimes(1); expect(state.generate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Not Now" }));
    expect(readAdDraft("test-user")?.settings.cta).toBe("Shop now");
  });
  it("requires sufficient credits even after verified payment", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 1 };
    await open(); fireEvent.change(screen.getByLabelText("About your product"), { target: { value: "A travel mug" } });
    submit(); await screen.findByRole("dialog"); expect(state.generate).not.toHaveBeenCalled();
  });
  it("requires payment eligibility even with enough legacy credits", async () => {
    state.account.balance = 1000;
    await open(); fireEvent.change(screen.getByLabelText("About your product"), { target: { value: "A travel mug" } });
    submit(); await screen.findByRole("dialog"); expect(state.generate).not.toHaveBeenCalled();
  });
  it("uses fresh server access instead of cached payment eligibility", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 1000 };
    state.refresh.mockResolvedValue({ data: { ...state.account, balance: 0, canGenerate: false }, isError: false });
    await open(); fireEvent.change(screen.getByLabelText("About your product"), { target: { value: "A travel mug" } });
    submit(); await screen.findByRole("dialog"); expect(state.generate).not.toHaveBeenCalled();
  });
  it("fails closed when account refresh fails", async () => {
    state.refresh.mockRejectedValue(new Error("Connection failed"));
    await open(); fireEvent.change(screen.getByLabelText("About your product"), { target: { value: "A travel mug" } });
    submit(); await waitFor(() => expect(state.refresh).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole("button", { name: "Generate video" })).toBeEnabled());
    expect(state.generate).not.toHaveBeenCalled();
  });
  it("saves the ad and opts into the Product Ads checkout return without awarding credits", async () => {
    saveAdDraft("test-user", prepared, 0); await open(); submit(); await screen.findByRole("dialog");
    fireEvent.click(screen.getByRole("button", { name: /^Top up £/ }));
    await waitFor(() => expect(state.invoke).toHaveBeenCalledWith("create-checkout", { body: { amount_gbp: 5, return_path: "/ads", analytics: null } }));
    expect(readAdDraft("test-user")).toMatchObject(prepared);
    expect(state.generate).not.toHaveBeenCalled();
  });
  it("does not leave for checkout when saving the product photos fails", async () => {
    saveAdDraft("test-user", prepared, 0); await open(); submit(); await screen.findByRole("dialog");
    const savePhotos = vi.spyOn(adDraftStorage, "saveAdPhotos").mockResolvedValue(false);
    fireEvent.click(screen.getByRole("button", { name: /^Top up £/ }));
    await waitFor(() => expect(savePhotos).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole("button", { name: /^Top up £/ })).toBeEnabled());
    expect(state.invoke).not.toHaveBeenCalled();
    expect(state.generate).not.toHaveBeenCalled();
    expect(readAdDraft("test-user")).toMatchObject(prepared);
  });
  it.each(["success", "cancelled"])("restores a %s return and waits for an explicit Generate click", async (result) => {
    state.account = { ...state.account, canGenerate: true, balance: 1000 };
    window.history.replaceState({}, "", `/ads?checkout=${result}`);
    saveAdDraft("test-user", prepared, 0); await open();
    expect(state.generate).not.toHaveBeenCalled();
    expect(readAdDraft("test-user")).toMatchObject(prepared);
    submit(); await waitFor(() => expect(state.generate).toHaveBeenCalledTimes(1));
    expect(state.generate).toHaveBeenCalledWith(expect.objectContaining({ topic: "A travel mug", sourceUrl: "https://example.com/mug", ad: { framework: "feature-tour", cta: "Shop now" }, webVisuals: "auto", sceneCount: 6, targetSeconds: 60, narrationSpeed: 1.2, useFacts: true }));
  });
});