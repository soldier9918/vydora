import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Series from "./Series";
import { readSeriesDraft, saveSeriesDraft, type SeriesDraft } from "@/lib/seriesDraft";
import { estimateCredits } from "@/lib/credits";

const state = vi.hoisted(() => ({ account: { balance: 20, canGenerate: false, pro: false, tier: "free" }, refresh: vi.fn(), outline: vi.fn(), generate: vi.fn(), invoke: vi.fn(), navigate: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "test-user" } }) }));
vi.mock("@/lib/account", () => ({ useAccount: () => ({ data: state.account, refetch: state.refresh }) }));
vi.mock("@/components/SiteHeader", () => ({ default: () => null }));
vi.mock("@/components/SiteFooter", () => ({ default: () => null }));
vi.mock("@/components/VoiceSelect", () => ({ VoiceSelect: () => null }));
vi.mock("@/components/CurrencyPreview", () => ({ ConvertedPrice: () => null }));
vi.mock("@/lib/conversionTracking", () => ({ recordJourney: vi.fn(), journeyContext: () => null }));
vi.mock("@/lib/videoApi", () => ({ STYLES: ["Documentary"], TONES: [{ id: "history", label: "History" }], generateSeries: state.outline, generateScript: state.generate }));
vi.mock("react-router-dom", async (load) => ({ ...await load<typeof import("react-router-dom")>(), useNavigate: () => state.navigate }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: state.invoke } } }));

const perEpisode = estimateCredits({ scenes: 6 });
const prepared: SeriesDraft = {
  topic: "The Cold War", parts: 3, style: "Documentary", tone: "history", voice: "Charon", scenes: "6", length: "60",
  plan: { title: "Cold War", logline: "Story", visualMotif: "Maps", episodes: Array.from({ length: 3 }, (_, i) => ({ title: `Episode ${i + 1}`, hook: "Hook", synopsis: "Edited summary" })) },
  made: { 0: "aabfe3ab-6a20-4da3-b5d9-bdbdc84fd352" },
};
describe("Series deferred payment", () => {
  beforeEach(() => {
    vi.clearAllMocks(); sessionStorage.clear();
    window.history.replaceState({}, "", "/series");
    state.account = { balance: 20, canGenerate: false, pro: false, tier: "free" };
    state.refresh.mockImplementation(async () => ({ data: state.account, isError: false }));
    state.generate.mockRejectedValue(new Error("Simulated AI failure; no spend"));
    state.outline.mockRejectedValue(new Error("Simulated planning failure; no AI"));
    state.invoke.mockResolvedValue({ error: { message: "Simulated checkout" } });
  });
  afterEach(cleanup);
  const open = () => render(<MemoryRouter><Series /></MemoryRouter>);
  const plan = () => fireEvent.click(screen.getByRole("button", { name: "Plan series" }));
  it("saves unpaid configuration and gates AI planning only on click", async () => {
    open();
    fireEvent.change(screen.getByLabelText("Series topic"), { target: { value: "The Cold War" } });
    expect(readSeriesDraft("test-user")?.topic).toBe("The Cold War");
    expect(state.outline).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Plan series" })).toBeEnabled();
    plan(); await screen.findByRole("dialog");
    expect(state.refresh).toHaveBeenCalledTimes(1);
    expect(state.outline).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Not Now" }));
    expect(readSeriesDraft("test-user")?.topic).toBe("The Cold War");
  });
  it("blocks unpaid legacy credits even if enough for the series", async () => {
    state.account.balance = 1000;
    saveSeriesDraft("test-user", prepared); open(); plan(); await screen.findByRole("dialog");
    expect(state.outline).not.toHaveBeenCalled();
  });
  it("checks sufficient full-series credits separately from payment eligibility", async () => {
    state.account = { ...state.account, canGenerate: true, balance: perEpisode * 3 - 1 };
    saveSeriesDraft("test-user", prepared); open(); plan(); await screen.findByRole("dialog");
    expect(state.outline).not.toHaveBeenCalled();
  });
  it("fails closed if the fresh account check fails", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 1000 };
    state.refresh.mockResolvedValue({ data: null, isError: true });
    saveSeriesDraft("test-user", prepared); open(); plan();
    await waitFor(() => expect(state.refresh).toHaveBeenCalled());
    expect(state.outline).not.toHaveBeenCalled();
  });
  it("prechecks the entire remaining series before creating any episode", async () => {
    state.account = { ...state.account, canGenerate: true, balance: perEpisode * 2 - 1 };
    saveSeriesDraft("test-user", prepared); open();
    fireEvent.click(screen.getByRole("button", { name: /Create all episodes/ }));
    await screen.findByRole("dialog"); expect(state.generate).not.toHaveBeenCalled();
    expect(readSeriesDraft("test-user")?.made).toEqual(prepared.made);
  });
  it("allows an individual episode with exactly enough credits even if the whole series is unaffordable", async () => {
    state.account = { ...state.account, canGenerate: true, balance: perEpisode };
    saveSeriesDraft("test-user", prepared); open();
    fireEvent.click(screen.getAllByRole("button", { name: /Create this episode/ })[0]);
    await waitFor(() => expect(state.generate).toHaveBeenCalledTimes(1));
    expect(state.generate).toHaveBeenCalledWith(expect.objectContaining({ sceneCount: 6, targetSeconds: 60, voice: "Charon", topic: expect.stringContaining("Edited summary") }));
  });
  it("preserves the complete draft when invoking the existing checkout with a Series return", async () => {
    saveSeriesDraft("test-user", prepared); open(); plan(); await screen.findByRole("dialog");
    fireEvent.click(screen.getByRole("button", { name: /^Top up £/ }));
    await waitFor(() => expect(state.invoke).toHaveBeenCalledWith("create-checkout", { body: { amount_gbp: 5, return_path: "/series", analytics: null } }));
    expect(readSeriesDraft("test-user")).toEqual(prepared);
    expect(state.generate).not.toHaveBeenCalled(); expect(state.outline).not.toHaveBeenCalled();
  });
  it("restores a confirmed checkout but waits for another explicit action", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 1000 };
    window.history.replaceState({}, "", "/series?checkout=success");
    saveSeriesDraft("test-user", prepared); open();
    await waitFor(() => expect(state.refresh).toHaveBeenCalled());
    expect(readSeriesDraft("test-user")).toEqual(prepared);
    expect(state.outline).not.toHaveBeenCalled(); expect(state.generate).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole("button", { name: /Create this episode/ })[0]);
    await waitFor(() => expect(state.generate).toHaveBeenCalledTimes(1));
  });
});