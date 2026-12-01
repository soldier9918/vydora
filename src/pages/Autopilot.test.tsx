import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import Autopilot from "./Autopilot";
import { readAutopilotDraft, saveAutopilotDraft, type AutopilotDraft } from "@/lib/autopilotDraft";

const state = vi.hoisted(() => ({
  account: { balance: 20, canGenerate: false, isAdmin: false, adminAccess: false, pro: false, tier: "free" },
  access: { eligible: false, launched: true, subscribed: false, admin: false },
  plans: [] as Record<string, unknown>[],
  scenes: [] as { image_path: string | null; clip_path: string | null; audio_path: string | null }[],
  video: { seo: {}, thumbnail_path: "thumb.png" },
  refresh: vi.fn(), insert: vi.fn(), update: vi.fn(), retry: vi.fn(), invoke: vi.fn(), navigate: vi.fn(), generate: vi.fn(),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "test-user" }, loading: false }) }));
vi.mock("@/lib/account", () => ({ useAccount: () => ({ data: state.account, refetch: state.refresh }) }));
vi.mock("@/components/SiteHeader", () => ({ default: () => null }));
vi.mock("@/components/SiteFooter", () => ({ default: () => null }));
vi.mock("@/components/VoiceSelect", () => ({ VoiceSelect: () => null }));
vi.mock("@/components/CurrencyPreview", () => ({ ConvertedPrice: () => null }));
vi.mock("@/components/ui/datetime-picker", () => ({ DateTimePicker: ({ value, onChange, ...props }: { value: string; onChange: (value: string) => void; "aria-label": string }) => <input aria-label={props["aria-label"]} value={value} onChange={(event) => onChange(event.target.value)} /> }));
vi.mock("@/lib/conversionTracking", () => ({ recordJourney: vi.fn(), journeyContext: () => null }));
vi.mock("@/lib/videoApi", () => ({ STYLES: ["Cinematic"], TONES: [{ id: "engaging", label: "Engaging" }], CAPTION_STYLES: [{ id: "typewriter", label: "Typewriter" }], generateScript: state.generate }));
vi.mock("react-router-dom", async (load) => ({ ...await load<typeof import("react-router-dom")>(), useNavigate: () => state.navigate }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  functions: { invoke: state.invoke },
  rpc: async (name: string, body: unknown) => name === "autopilot_access" ? { data: state.access } : { data: await state.retry(body) },
  from: (table: string) => {
    const result = () => ({ data: table === "autopilot_plans" ? state.plans : table === "video_scenes" ? state.scenes : [], error: null });
    const query = {
      select: () => query, eq: () => query, order: () => query, not: () => query, in: () => query,
      then: (resolve: (value: unknown) => unknown) => Promise.resolve(result()).then(resolve),
      maybeSingle: async () => ({ data: state.video, error: null }),
      insert: state.insert,
      update: (body: unknown) => { state.update(body); return query; },
    };
    return query;
  },
} }));

const prepared: AutopilotDraft = {
  video: { topic: "Why stars shine", settings: { scenes: "5", length: "60", voice: "Kore", speed: "1.2", useFacts: true } },
  createOn: "2026-12-10T12:00", publishOn: "2026-12-11T18:00", meta: "manual",
  metaTitle: "Stars", metaDescription: "Prepared description", metaTags: "space,stars", consent: true,
};
const existingPlan = { id: "planned-video", topic: "A planned video", settings: { scenes: "6", meta: "auto" }, create_on: "2026-12-10T12:00:00Z", publish_on: null, cloud: true, publish_consent: false, video_id: null, status: "failed", note: null };

describe("Autopilot deferred payment", () => {
  beforeEach(() => {
    vi.clearAllMocks(); sessionStorage.clear(); window.history.replaceState({}, "", "/autopilot");
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
    state.account = { balance: 20, canGenerate: false, isAdmin: false, adminAccess: false, pro: false, tier: "free" };
    state.access = { eligible: false, launched: true, subscribed: false, admin: false };
    state.plans = []; state.scenes = [];
    state.refresh.mockImplementation(async () => ({ data: state.account, isError: false }));
    state.insert.mockResolvedValue({ error: null }); state.retry.mockResolvedValue(true);
    state.invoke.mockResolvedValue({ error: { message: "Simulated checkout" } });
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
  const open = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })}><MemoryRouter><Autopilot /></MemoryRouter></QueryClientProvider>);
  const fill = () => {
    fireEvent.change(screen.getByLabelText("Video idea"), { target: { value: "Why stars shine" } });
    fireEvent.change(screen.getByLabelText("Make it on"), { target: { value: prepared.createOn } });
  };
  const add = () => fireEvent.click(screen.getByRole("button", { name: "Add to plan" }));

  it("allows unpaid configuration and opens payment only on Add to plan", async () => {
    open(); fill();
    expect(screen.getByRole("button", { name: "Add to plan" })).toBeEnabled();
    expect(readAutopilotDraft("test-user")?.video.topic).toBe("Why stars shine");
    expect(state.insert).not.toHaveBeenCalled(); expect(state.generate).not.toHaveBeenCalled();
    add(); await screen.findByRole("dialog");
    expect(state.refresh).toHaveBeenCalledTimes(1); expect(state.insert).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Not Now" }));
    expect(readAutopilotDraft("test-user")?.createOn).toBe(prepared.createOn);
  });
  it("requires sufficient credits independently of verified payment", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 1 };
    open(); fill(); add(); await screen.findByRole("dialog"); expect(state.insert).not.toHaveBeenCalled();
  });
  it("requires verified eligibility even with enough legacy credits", async () => {
    state.account.balance = 1000;
    open(); fill(); add(); await screen.findByRole("dialog"); expect(state.insert).not.toHaveBeenCalled();
  });
  it("uses fresh server access and fails closed on a refresh failure", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 1000 };
    state.refresh.mockResolvedValue({ data: null, isError: true });
    open(); fill(); add();
    await waitFor(() => expect(state.refresh).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole("button", { name: "Add to plan" })).toBeEnabled());
    expect(state.insert).not.toHaveBeenCalled();
  });
  it("saves the whole schedule before requesting an Autopilot checkout return", async () => {
    saveAutopilotDraft("test-user", prepared); open(); add(); await screen.findByRole("dialog");
    fireEvent.click(screen.getByRole("button", { name: /^Top up £/ }));
    await waitFor(() => expect(state.invoke).toHaveBeenCalledWith("create-checkout", { body: { amount_gbp: 5, return_path: "/autopilot", analytics: null } }));
    expect(readAutopilotDraft("test-user")).toMatchObject(prepared);
    expect(state.insert).not.toHaveBeenCalled(); expect(state.retry).not.toHaveBeenCalled();
  });
  it.each(["success", "cancelled"])("restores %s checkout without adding, generating or retrying automatically", async (result) => {
    state.account = { ...state.account, canGenerate: true, balance: 1000 };
    window.history.replaceState({}, "", `/autopilot?checkout=${result}`);
    saveAutopilotDraft("test-user", prepared); open();
    await waitFor(() => expect(state.refresh).toHaveBeenCalled());
    expect(readAutopilotDraft("test-user")).toMatchObject(prepared);
    expect(state.insert).not.toHaveBeenCalled(); expect(state.generate).not.toHaveBeenCalled(); expect(state.retry).not.toHaveBeenCalled();
    add(); await waitFor(() => expect(state.insert).toHaveBeenCalledTimes(1));
    expect(state.insert).toHaveBeenCalledWith(expect.objectContaining({ topic: "Why stars shine", cloud: false, publish_consent: false, create_on: new Date(prepared.createOn).toISOString(), publish_on: new Date(prepared.publishOn).toISOString(), settings: expect.objectContaining({ scenes: "5", speed: "1.2", useFacts: true, meta: "manual", metaTitle: "Stars", metaTags: "space,stars" }) }));
    expect(state.generate).not.toHaveBeenCalled();
  });
  it("retains explicit publishing consent only when automatic making is eligible", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 1000, pro: true, tier: "pro" };
    state.access = { ...state.access, eligible: true, subscribed: true };
    saveAutopilotDraft("test-user", prepared); open();
    await screen.findByRole("switch", { name: "Upload to my YouTube channel" });
    expect(state.insert).not.toHaveBeenCalled();
    add(); await waitFor(() => expect(state.insert).toHaveBeenCalledTimes(1));
    expect(state.insert).toHaveBeenCalledWith(expect.objectContaining({ cloud: true, publish_consent: true }));
  });
  it("preserves template and all video settings if adding the schedule fails", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 1000 };
    state.insert.mockResolvedValue({ error: { message: "Simulated scheduling failure" } });
    saveAutopilotDraft("test-user", { ...prepared, video: { ...prepared.video, settings: { ...prepared.video.settings, template: "faceless-top10" } } });
    open();
    const before = readAutopilotDraft("test-user");
    add(); await waitFor(() => expect(state.insert).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByRole("button", { name: "Add to plan" })).toBeEnabled());
    expect(readAutopilotDraft("test-user")).toEqual(before);
  });
  it("includes automatic title and thumbnail credits before scheduling", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 32, pro: true, tier: "pro" };
    state.access = { ...state.access, eligible: true, subscribed: true };
    open(); fill();
    await waitFor(() => expect(screen.getByRole("link", { name: /⚡ 33 credits/ })).toBeInTheDocument());
    add(); await screen.findByRole("dialog"); expect(state.insert).not.toHaveBeenCalled();
  });
  it("checks both gates before retrying a failed plan", async () => {
    state.plans = [existingPlan]; open();
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    await screen.findByRole("dialog"); expect(state.retry).not.toHaveBeenCalled();
  });
  it("does not require repurchasing already completed assets on retry", async () => {
    state.account = { ...state.account, canGenerate: true, balance: 2, pro: true, tier: "pro" };
    state.access = { ...state.access, eligible: true, subscribed: true };
    state.scenes = [{ image_path: null, clip_path: "clip.mp4", audio_path: null }];
    state.plans = [{ ...existingPlan, video_id: "partial-video" }]; open();
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    await waitFor(() => expect(state.retry).toHaveBeenCalledWith({ _plan: "planned-video" }));
    expect(state.generate).not.toHaveBeenCalled();
  });
  it("checks payment before marking a manual plan as made or navigating", async () => {
    state.plans = [{ ...existingPlan, cloud: false, status: "planned" }]; open();
    fireEvent.click(await screen.findByRole("button", { name: "Make video" }));
    await screen.findByRole("dialog"); expect(state.update).not.toHaveBeenCalled(); expect(state.navigate).not.toHaveBeenCalled();
  });
});