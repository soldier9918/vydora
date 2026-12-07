import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowUp, Copy, FlipHorizontal, ImagePlus, Loader2, Plus, Save, Sparkles, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import CreatePaymentModal from "@/components/CreatePaymentModal";
import StoryAiPanel from "./StoryAiPanel";
import StoryScript from "./StoryScript";
import CharacterVideoPanel from "./CharacterVideoPanel";
import ScenePlayback from "./ScenePlayback";
import { useCharacterVideo } from "./useCharacterVideo";
import AutoStoryPanel, { type AutoPlan } from "./AutoStoryPanel";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { autoRunCost } from "@/lib/characterAuto";
import { cutOutCharacter } from "@/lib/characterCutout";
import { captureClipEnd } from "@/lib/characterContinuity";
import { DEFAULT_STORY_SETTINGS, mergeSavedScene, saveStudioScenes, storyScenes, storyBackgrounds, storyAudioSettings, defaultStoryCast, type SavedStoryScene, type StudioStorySettings } from "@/lib/characterStory";
import { parseFullStoryInput, parseFullStoryResult } from "../../../supabase/functions/_shared/characterStory";
import { MAX_SCENES_BY_TIER, voiceAllowed } from "@/lib/tiers";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useAccount } from "@/lib/account";
import { useCharacters } from "@/lib/useCharacters";
import { canStartCreateGeneration } from "@/lib/createPayment";
import { VOICES, animateScene, generateCharacterBackground, generateCharacterFullStory, generateSceneAsset, makeAiCharacter, signedUrls } from "@/lib/videoApi";
import {
  BACKDROPS, CAMERAS, IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_SCENES, characterVideoCost, compositeScene, motionForScenes, moveScene, newScene,
  addDialogueLine, resizeFromScene, setSceneFlow, rememberProject, rememberedProject, scenePrompt, type Character, type CharacterMode, type StoryScene,
} from "@/lib/characterStudio";

const sel = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

export default function CharacterCreate() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const { data: cast } = useCharacters();
  const { data: account, refetch: refreshAccount } = useAccount();
  const [projectId, setProjectId] = useState<string | null>(null);
  const [madeVideoId, setMadeVideoId] = useState<string | null>(null);
  const [title, setTitle] = useState("My character video");
  const [rewriteAsk, setRewriteAsk] = useState<((ok: boolean) => void) | null>(null);
  const askRewrite = () => new Promise<boolean>((resolve) => setRewriteAsk(() => resolve));
  const answerRewrite = (ok: boolean) => { rewriteAsk?.(ok); setRewriteAsk(null); };
  const [mode, setMode] = useState<CharacterMode>("exact");
  const [aspect, setAspect] = useState<"16:9" | "9:16">("16:9");
  const [voice, setVoice] = useState("Kore");
  const [scenes, setScenes] = useState<StoryScene[]>([newScene(0)]);
  const [bgUrls, setBgUrls] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingSceneId, setSavingSceneId] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [payment, setPayment] = useState<{ balance: number; required: number } | null>(null);
  const [aiBg, setAiBg] = useState<{ scene: number; text: string } | null>(null);
  const [aiBgBusy, setAiBgBusy] = useState(false);
  const [storySettings, setStorySettings] = useState<StudioStorySettings>(DEFAULT_STORY_SETTINGS);
  const [storyBusy, setStoryBusy] = useState(false);
  const [selScene, setSelScene] = useState(0);
  const bgInput = useRef<HTMLInputElement>(null);
  const bgTarget = useRef<number>(0);

  // Open the requested project, the one kept through checkout, or a fresh storyboard.
  useEffect(() => {
    if (!user || loaded) return;
    const id = params.get("new") ? null : params.get("project") ?? (params.get("checkout") ? rememberedProject(user.id) : null);
    (async () => {
      if (id) {
        const { data } = await supabase.from("character_projects").select("*").eq("id", id).maybeSingle();
        if (data) {
          setProjectId(data.id); setTitle(data.title); setMode(data.mode as CharacterMode); setAspect(data.aspect_ratio as "16:9" | "9:16"); setVoice(data.voice); setMadeVideoId(data.video_id ?? null);
          const list = (Array.isArray(data.scenes) ? data.scenes : []) as unknown as SavedStoryScene[];
          if (list.length) setScenes(list);
          if (list[0]?.studioSettings) setStorySettings({ ...DEFAULT_STORY_SETTINGS, ...list[0].studioSettings });
          const bgs = list.flatMap((s) => s.background.kind === "image" ? [s.background.path] : []);
          if (bgs.length) setBgUrls(await signedUrls(bgs));
        } else toast.error("That project couldn't be found.");
      }
      const checkout = params.get("checkout");
      if (checkout === "success") toast.info("Your storyboard is saved. Credits appear once payment is confirmed. Click Generate Video when you're ready.");
      if (checkout === "cancelled") toast.info("Checkout cancelled. Your storyboard is still here.");
      if (checkout) { void refreshAccount(); setParams((p) => { p.delete("checkout"); return p; }, { replace: true }); }
      setLoaded(true);
    })();
  }, [user, loaded, params, setParams, refreshAccount]);

  // Pre-select the characters already in the storyboard so Generate Story uses them automatically.
  useEffect(() => {
    if (!loaded || !cast?.list.length) return;
    setStorySettings((v) => { const ids = defaultStoryCast(v.characterIds, scenes, cast.list); return ids.join() === v.characterIds.join() ? v : { ...v, characterIds: ids }; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, cast]);

  const urls = useMemo(() => ({ ...(cast?.urls ?? {}), ...bgUrls }), [cast, bgUrls]);
  const cost = characterVideoCost(scenes, mode);
  const maxSceneCount = Math.min(MAX_SCENES, MAX_SCENES_BY_TIER[account?.tier ?? "free"]);
  const update = (i: number, patch: Partial<StoryScene>) => setScenes((l) => l.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  const save = (quiet = false, o?: { scenes: StoryScene[]; title: string; storySettings: StudioStorySettings }) => saveWith(quiet, o?.scenes ?? scenes, o?.title ?? title, o?.storySettings ?? storySettings);
  const saveScene = async (scene: StoryScene, index: number) => {
    if (!user || saving || savingSceneId) return;
    setSavingSceneId(scene.id);
    try {
      if (!projectId) {
        if (!(await save(true))) return;
      } else {
        const { data, error } = await supabase.from("character_projects").select("scenes").eq("id", projectId).eq("user_id", user.id).single();
        if (error || !data) throw new Error();
        const saved = (Array.isArray(data.scenes) ? data.scenes : []) as unknown as SavedStoryScene[];
        const { error: writeError } = await supabase.from("character_projects").update({ scenes: mergeSavedScene(saved, scene) as never, updated_at: new Date().toISOString() }).eq("id", projectId).eq("user_id", user.id).select("id").single();
        if (writeError) throw writeError;
        void qc.invalidateQueries({ queryKey: ["character-projects"] });
      }
      toast.success(`Scene ${index + 1} saved. Your finished video is unchanged.`);
    } catch { toast.error(`Couldn't save Scene ${index + 1}. Please try again.`); }
    finally { setSavingSceneId(null); }
  };
  const saveWith = async (quiet: boolean, scenes: StoryScene[], title: string, storySettings: StudioStorySettings): Promise<string | null> => {
    if (!user) return null;
    setSaving(true);
    try {
      const row = { title: title.trim().slice(0, 120) || "My character video", mode, aspect_ratio: aspect, voice, scenes: saveStudioScenes(scenes, storySettings) as never, updated_at: new Date().toISOString() };
      const res = projectId
        ? await supabase.from("character_projects").update(row).eq("id", projectId).select("id").single()
        : await supabase.from("character_projects").insert({ user_id: user.id, ...row }).select("id").single();
      if (res.error || !res.data) throw new Error();
      setProjectId(res.data.id); rememberProject(user.id, res.data.id);
      if (!params.get("project")) setParams({ project: res.data.id }, { replace: true });
      void qc.invalidateQueries({ queryKey: ["character-projects"] });
      if (!quiet) toast.success("Project saved.");
      return res.data.id;
    } catch { toast.error("Couldn't save your project. Please try again."); return null; }
    finally { setSaving(false); }
  };

  const uploadBackground = async (file: File | undefined) => {
    if (!file || !user) return;
    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) return toast.error("Use a PNG, JPG or WebP image under 10 MB.");
    const path = `${user.id}/characters/backgrounds/${Date.now()}.${file.type.split("/")[1]}`;
    const { error } = await supabase.storage.from("video-assets").upload(path, file, { contentType: file.type });
    if (error) return toast.error("Couldn't upload this background.");
    setBgUrls({ ...bgUrls, ...(await signedUrls([path])) });
    update(bgTarget.current, { background: { kind: "image", path } });
    if (bgInput.current) bgInput.current.value = "";
  };

  const makeAiBackground = async () => {
    if (!aiBg || aiBgBusy) return;
    const sceneId = scenes[aiBg.scene]?.id;
    if (!sceneId) return;
    setAiBgBusy(true);
    try {
      const { path } = await generateCharacterBackground(aiBg.text.trim(), aspect);
      const signed = await signedUrls([path]);
      setBgUrls((u) => ({ ...u, ...signed }));
      setScenes((list) => list.map((scene) => scene.id === sceneId ? { ...scene, background: { kind: "image", path } } : scene));
      setAiBg(null);
      void refreshAccount();
      toast.success("Your AI background is ready. Save the project to keep it.");
    } catch (e) { toast.error((e as Error).message || "Couldn't create the background."); }
    finally { setAiBgBusy(false); }
  };

  const writeStory = async () => {
    if (storyBusy || progress || aiBgBusy) return;
    const ids = defaultStoryCast(storySettings.characterIds, scenes, cast?.list ?? []);
    if (ids.join() !== storySettings.characterIds.join()) setStorySettings((v) => ({ ...v, characterIds: ids }));
    const selected = (cast?.list ?? []).filter((c) => ids.includes(c.id));
    let input;
    try {
      const backgrounds = storyBackgrounds(scenes, storySettings.sceneCount);
      input = parseFullStoryInput({ fullStory: true, idea: storySettings.idea.trim(), cast: selected.map((c) => ({ name: c.name, about: [c.description, c.traits].filter(Boolean).join(". ").slice(0, 200) })), sceneCount: storySettings.sceneCount, totalSeconds: storySettings.totalSeconds, speakingMode: storySettings.speakingMode, backgroundPaths: backgrounds.map((bg) => bg.kind === "image" ? bg.path : null) });
      if (input.sceneCount > maxSceneCount) throw new Error(`Choose up to ${maxSceneCount} scenes for your account.`);
    } catch (e) { toast.error((e as Error).message); return; }
    if (scenes.some((s) => s.narration.trim() || s.description.trim() || s.characters.length) && !(await askRewrite())) return;
    setStoryBusy(true);
    try {
      const result = parseFullStoryResult(await generateCharacterFullStory(input), input);
      setScenes(storyScenes(result, selected, scenes));
      setSelScene(0);
      setTitle(result.title);
      setStorySettings((settings) => ({ ...settings, idea: result.idea }));
      void refreshAccount();
      toast.success("Your whole story is ready. Review the scenes and save your project.");
    } catch (e) { toast.error((e as Error).message || "Couldn't write the story."); }
    finally { setStoryBusy(false); }
  };

  const toggleCharacter = (i: number, id: string) => {
    const s = scenes[i];
    const has = s.characters.some((p) => p.characterId === id);
    const n = s.characters.length;
    update(i, { characters: has ? s.characters.filter((p) => p.characterId !== id) : [...s.characters, { characterId: id, x: n % 2 ? 70 : 30, y: 92, size: 60, flip: false }] });
  };

  const generate = (o?: { scenes: StoryScene[]; title: string; list: Character[]; urls: Record<string, string>; storySettings: StudioStorySettings }) =>
    runGenerate(o?.scenes ?? scenes, o?.title ?? title, o?.list ?? cast?.list ?? [], o?.urls ?? urls, o?.storySettings ?? storySettings, !!o);
  const runGenerate = async (scenes: StoryScene[], title: string, list: Character[], urls: Record<string, string>, storySettings: StudioStorySettings, auto: boolean) => {
    const cost = characterVideoCost(scenes, mode);
    if (!user || (!auto && (progress || storyBusy || aiBgBusy))) return;
    if (!scenes.some((s) => s.characters.length)) return toast.error("Add a character to at least one scene.");
    if (!scenes.every((s) => s.narration.trim() || s.description.trim())) return toast.error("Give every scene a description or narration.");
    const fresh = await refreshAccount();
    if (fresh.isError || !fresh.data) return toast.error("Couldn't check your credits. Please try again.");
    if (!canStartCreateGeneration(fresh.data, cost)) {
      if (await save(true, { scenes, title, storySettings })) setPayment({ balance: fresh.data.balance, required: cost });
      return;
    }
    const pid = await save(true, { scenes, title, storySettings });
    if (!pid) return;
    let videoId: string | null = null;
    try {
      setProgress("Placing your characters…");
      const motion = motionForScenes(scenes);
      const { data: video, error } = await supabase.from("videos").insert({
        user_id: user.id, title: title.trim() || "My character video", kind: "character", transition_enabled: true, transition_type: "crossfade", topic: scenes.map((s) => s.description).filter(Boolean).join(" ").slice(0, 500) || title,
        style: "Character Studio", voice, ...storyAudioSettings(storySettings, list, voice, fresh.data.tier !== "free"), aspect_ratio: aspect, motion_enabled: motion.enabled, motion_type: motion.type,
        target_seconds: scenes.reduce((n, s) => n + s.seconds, 0),
      }).select("id").single();
      if (error || !video) throw new Error("Couldn't create the video.");
      videoId = video.id;
      const rows = [];
      for (const [i, s] of scenes.entries()) {
        setProgress(`Placing your characters (${i + 1} of ${scenes.length})…`);
        const blob = await compositeScene(s, list, urls, aspect);
        const path = `${user.id}/${video.id}/${i}-character-${Date.now()}.png`;
        const up = await supabase.storage.from("video-assets").upload(path, blob, { contentType: "image/png" });
        if (up.error) throw new Error("Couldn't save a scene image.");
        rows.push({ user_id: user.id, video_id: video.id, position: i, heading: `Scene ${i + 1}`, narration: s.narration.trim(), visual_prompt: scenePrompt(s, list), image_path: path });
      }
      const { data: made, error: se } = await supabase.from("video_scenes").insert(rows).select("id, position").order("position");
      if (se || !made) throw new Error("Couldn't save the scenes.");
      await supabase.from("character_projects").update({ video_id: video.id }).eq("id", pid);
      for (const [i, row] of made.entries()) {
        if (!rows[i].narration) continue;
        setProgress(`Recording voiceovers (${i + 1} of ${made.length})…`);
        try { await generateSceneAsset(row.id, "audio"); }
        catch (e) { toast.error(`Scene ${i + 1} voiceover: ${(e as Error).message || "failed"}. Its credits were returned; the video carries on without it.`); }
      }
      if (mode === "ai") {
        let endingPath: string | undefined;
        for (const [i, row] of made.entries()) {
          setProgress(`Animating scene ${i + 1} of ${made.length}. This can take a few Minutes…`);
          try {
            await animateScene(row.id, "start", scenes[i].seconds, scenes[i].continueFromPrevious !== false ? endingPath : undefined);
            endingPath = undefined;
            for (;;) {
              await new Promise((r) => setTimeout(r, 8000));
              const st = await animateScene(row.id, "status");
              if (st.status === "completed" || st.path) {
                if (st.path && i + 1 < made.length && scenes[i + 1].continueFromPrevious !== false) {
                  try {
                    const signed = await signedUrls([st.path]);
                    const frame = await captureClipEnd(signed[st.path]);
                    const path = `${user.id}/${video.id}/continuity/${row.id}-end.png`;
                    const { error } = await supabase.storage.from("video-assets").upload(path, frame, { contentType: "image/png", upsert: true });
                    if (error) throw error;
                    endingPath = path;
                  } catch { toast.warning(`Scene ${i + 2} will use its own artwork because the previous ending couldn't be captured.`); }
                }
                break;
              }
              if (st.status === "failed") { toast.error(`Scene ${i + 1}: ${st.error ?? "Animation failed"}. Its credits were returned and the still artwork is kept.`); break; }
            }
          } catch (e) { endingPath = undefined; toast.error(`Scene ${i + 1} animation: ${(e as Error).message || "failed"}. Its credits were returned and the still artwork is kept.`); }
        }
      }
      toast.success("Your character video is ready to play and download.");
      setMadeVideoId(video.id);
      void qc.invalidateQueries({ queryKey: ["character-video", video.id] });
      setTimeout(() => document.getElementById("character-video")?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    } catch (e) {
      toast.error((e as Error).message || "Something went wrong.");
      if (videoId) toast.info("Anything already made is saved in My videos.");
    } finally { setProgress(null); }
  };

  // Option 1: AI makes any new characters, writes the story, paints every background, then makes the video.
  const [autoBusy, setAutoBusy] = useState(false);
  const autoMake = async (plan: AutoPlan) => {
    if (!user || autoBusy || progress || storyBusy) return;
    const fresh = await refreshAccount();
    if (fresh.isError || !fresh.data) return toast.error("Couldn't check your credits. Please try again.");
    const need = autoRunCost({ aiCharacters: plan.source === "ai" ? plan.ai.length : 0, scenes: plan.sceneCount, animate: mode === "ai", ownBackground: !!plan.backgroundPath });
    if (fresh.data.balance < need || !canStartCreateGeneration(fresh.data, need)) return setPayment({ balance: fresh.data.balance, required: need });
    setAutoBusy(true);
    try {
      const library = cast?.list ?? [];
      const list: Character[] = []; const voices: Record<string, string> = {}; const genders: Record<string, string> = {};
      let allUrls: Record<string, string> = { ...urls };
      if (plan.source === "mine") {
        for (const m of plan.mine) { const c = library.find((x) => x.id === m.id); if (c) { list.push(c); voices[c.id] = m.voice; genders[c.id] = m.gender; } }
      } else {
        for (const [i, a] of plan.ai.entries()) {
          setProgress(`Creating ${a.name} (${i + 1} of ${plan.ai.length})…`);
          const { path: raw } = await makeAiCharacter(a.gender, a.look);
          const signed = await signedUrls([raw]);
          const blob = await (await fetch(signed[raw])).blob();
          const cut = await cutOutCharacter(new File([blob], "character.png", { type: blob.type || "image/png" }));
          const id = crypto.randomUUID();
          const path = `${user.id}/characters/${id}/${Date.now()}-0.png`;
          const up = await supabase.storage.from("video-assets").upload(path, cut, { contentType: cut.type || "image/png" });
          if (up.error) throw new Error(`Couldn't save ${a.name}.`);
          const c: Character = { id, name: a.name.slice(0, 60), description: a.look || `A ${a.gender === "other" ? "" : a.gender + " "}cartoon character`, traits: "", images: [{ path, view: "Front" }], voice: a.voice };
          const { error } = await supabase.from("characters").insert({ id, user_id: user.id, name: c.name, description: c.description, traits: "", images: c.images as never, voice: a.voice });
          if (error) throw new Error(`Couldn't save ${a.name}.`);
          list.push(c); voices[id] = a.voice; genders[id] = a.gender;
          allUrls = { ...allUrls, ...(await signedUrls([path])) };
        }
        void qc.invalidateQueries({ queryKey: ["characters"] });
      }
      if (!list.length) throw new Error("Choose at least one character.");
      setProgress("Writing your story…");
      const settings: StudioStorySettings = { ...storySettings, idea: plan.idea, sceneCount: plan.sceneCount, totalSeconds: plan.totalSeconds, speakingMode: "characters", characterIds: list.map((c) => c.id), characterVoices: voices, musicMood: plan.musicMood, musicVolume: plan.musicVolume };
      const input = parseFullStoryInput({ fullStory: true, idea: plan.idea, cast: list.map((c) => ({ name: c.name, about: [genders[c.id] !== "other" ? genders[c.id] : "", c.description, c.traits].filter(Boolean).join(". ").slice(0, 200) })), sceneCount: plan.sceneCount, totalSeconds: plan.totalSeconds, speakingMode: "characters", ...(plan.backgroundPath ? { backgroundPaths: Array(plan.sceneCount).fill(plan.backgroundPath) } : {}) });
      const result = parseFullStoryResult(await generateCharacterFullStory(input), input);
      const made = storyScenes(result, list, []);
      // One shared background continues scene to scene; a freshly painted background per scene is a new place each time.
      made.forEach((sc, i) => { made[i] = plan.backgroundPath ? { ...sc, continueFromPrevious: true, background: { kind: "image", path: plan.backgroundPath } } : { ...sc, continueFromPrevious: false }; });
      // Show the story in the shared editor as soon as it is written, even while artwork is being made.
      setScenes([...made]); setSelScene(0); setTitle(result.title); setStorySettings({ ...settings, idea: result.idea });
      if (!plan.backgroundPath) for (const [i, sc] of made.entries()) {
        setProgress(`Painting background ${i + 1} of ${made.length}…`);
        try { const { path } = await generateCharacterBackground(plan.backgroundPrompt ? `${plan.backgroundPrompt}. This scene: ${sc.description}` : sc.description, aspect); made[i] = { ...sc, background: { kind: "image", path } }; }
        catch (e) { toast.error(`Scene ${i + 1}: ${(e as Error).message || "Background failed"}. A plain colour is used instead.`); }
      }
      const bgPaths = made.flatMap((sc) => sc.background.kind === "image" ? [sc.background.path] : []);
      const bgSigned = bgPaths.length ? await signedUrls(bgPaths) : {};
      setBgUrls((u) => ({ ...u, ...bgSigned })); allUrls = { ...allUrls, ...bgSigned };
      setScenes(made); setTitle(result.title); setStorySettings({ ...settings, idea: result.idea });
      await generate({ scenes: made, title: result.title, list, urls: allUrls, storySettings: { ...settings, idea: result.idea } });
    } catch (e) { toast.error((e as Error).message || "Something went wrong."); setProgress(null); }
    finally { setAutoBusy(false); void refreshAccount(); }
  };

  const noCast = cast && !cast.list.length;
  const { data: madeVideo } = useCharacterVideo(madeVideoId);
  const madeSpeakers = Object.keys((madeVideo?.video?.voice_cast as Record<string, string> | null) ?? {});

  return <div className="flex min-h-screen flex-col bg-background"><SiteHeader />
    <main className="container flex-1 py-8">
      <Link to="/character-studio" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" />Character Studio</Link>
      <h1 className="mb-6 font-display text-3xl font-bold">Create a character video</h1>
      {noCast && <div className="mb-6 rounded-lg border border-primary/40 bg-primary/5 p-4 text-sm">You have no characters yet. <Link className="font-semibold text-primary underline" to="/character-studio/library?new=upload">Upload a character</Link> to add it to your scenes.</div>}
      {madeVideoId && <div id="character-video" className="mb-6 scroll-mt-40"><CharacterVideoPanel videoId={madeVideoId} />
        <Button variant="outline" className="mt-3" onClick={() => document.getElementById("character-scenes")?.scrollIntoView({ behavior: "smooth", block: "start" })}>Edit story scenes</Button>
      </div>}
      <Accordion type="single" collapsible defaultValue="auto" className="space-y-4">
        <AccordionItem value="auto" className="rounded-lg border border-primary/40 bg-card px-4">
          <AccordionTrigger className="text-left hover:no-underline"><span><span className="flex items-center gap-2 font-display text-xl font-semibold"><Sparkles className="h-5 w-5 text-primary" />1. Generate full story and video with AI</span>
            <span className="mt-1 block text-sm font-normal text-muted-foreground">Use your own characters or let AI create them. AI writes the story, draws the backgrounds and makes the video.</span></span></AccordionTrigger>
          <AccordionContent className="pt-2">
            <AutoStoryPanel library={cast?.list ?? []} urls={urls} narrator={voice} pro={account?.tier !== "free" && !!account} maxScenes={maxSceneCount} busy={autoBusy || !!progress || storyBusy}
              progress={autoBusy ? progress : null} aspect={aspect} onAspect={setAspect} mode={mode} onMode={setMode} userId={user?.id ?? null} onStart={autoMake} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="manual" className="rounded-lg border border-border bg-card px-4">
          <AccordionTrigger className="text-left hover:no-underline"><span><span className="flex items-center gap-2 font-display text-xl font-semibold"><Wand2 className="h-5 w-5 text-primary" />2. Everything you choose</span>
            <span className="mt-1 block text-sm font-normal text-muted-foreground">Build each scene yourself: backgrounds, characters, positions, dialogue and voices.</span></span></AccordionTrigger>
          <AccordionContent className="pt-2">
            <StoryAiPanel settings={storySettings} onChange={setStorySettings} cast={cast?.list ?? []} urls={urls} voice={voice} onVoice={setVoice} maxScenes={maxSceneCount} pro={account?.tier !== "free" && !!account} busy={storyBusy || aiBgBusy || autoBusy || !!progress} onGenerate={writeStory} />
            <Button variant="outline" className="mt-4" onClick={() => document.getElementById("character-scenes")?.scrollIntoView({ behavior: "smooth", block: "start" })}>Edit story scenes</Button>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <section id="character-scenes" aria-label="Your story scenes" className="mt-6 scroll-mt-40 rounded-lg border border-border bg-card p-4 md:p-6">
        <h2 className="font-display text-2xl font-semibold">Your story scenes</h2>
        <p className="mb-5 mt-2 text-sm text-muted-foreground">AI-written stories appear here too. Each scene has its own settings and Save button, in story order.</p>
        {madeVideoId && <p className="mb-5 rounded-md border border-tools-sky/30 bg-tools-sky/5 p-3 text-sm">Editing and saving your story is free. Your current video stays unchanged until you choose Generate Video again; new voiceovers and AI animation cost credits.</p>}
      <fieldset disabled={storyBusy || autoBusy || !!progress} className="grid min-w-0 gap-6">
        <div className="min-w-0 space-y-4">
          {(() => { const cur = Math.min(selScene, scenes.length - 1);
            const pic = (s: StoryScene) => ({ style: s.background.kind === "colour" ? { background: s.background.value } : { backgroundImage: `url(${urls[s.background.path]})`, backgroundSize: "cover", backgroundPosition: "center" } });
            return <div aria-label="Scenes" className="flex gap-3 overflow-x-auto pb-1">{scenes.map((s, i) => <button key={s.id} type="button" onClick={() => { setSelScene(i); document.getElementById(`edit-scene-${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} aria-pressed={i === cur}
              className={`shrink-0 text-left text-xs font-semibold ${i === cur ? "text-primary" : "text-muted-foreground"}`}>
              <div className={`relative overflow-hidden rounded-md border-2 ${i === cur ? "border-primary" : "border-border"} ${aspect === "9:16" ? "aspect-[9/16] w-20" : "aspect-video w-36"}`} {...pic(s)}>
                {s.characters.map((p) => { const c = cast?.list.find((x) => x.id === p.characterId); const src = c && urls[c.images[0]?.path];
                  return src ? <img key={p.characterId} src={src} alt="" className="absolute max-w-none" style={{ height: `${p.size}%`, left: `${p.x}%`, top: `${p.y}%`, transform: `translate(-50%, -100%) ${p.flip ? "scaleX(-1)" : ""}` }} /> : null; })}
              </div><span className="mt-1 block">Scene {i + 1}</span></button>)}
              <button type="button" disabled={scenes.length >= maxSceneCount} onClick={() => { setScenes((l) => [...l, newScene(l.length)]); setSelScene(scenes.length); }}
                className={`flex shrink-0 items-center justify-center rounded-md border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary disabled:opacity-50 ${aspect === "9:16" ? "aspect-[9/16] w-20" : "aspect-video w-36"}`} aria-label="Add scene"><Plus className="h-5 w-5" /></button></div>; })()}
          {scenes.map((s, i) => <section key={s.id} id={`edit-scene-${s.id}`} aria-label={`Scene ${i + 1}`} className="scroll-mt-40 rounded-lg border border-border bg-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-semibold">Scene {i + 1}</h2>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" aria-label={`Move scene ${i + 1} up`} disabled={i === 0} onClick={() => { setScenes((l) => moveScene(l, i, i - 1)); setSelScene(i - 1); }}><ArrowUp className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`Move scene ${i + 1} down`} disabled={i === scenes.length - 1} onClick={() => { setScenes((l) => moveScene(l, i, i + 1)); setSelScene(i + 1); }}><ArrowDown className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`Duplicate scene ${i + 1}`} disabled={scenes.length >= maxSceneCount} onClick={() => { setScenes((l) => [...l.slice(0, i + 1), { ...structuredClone(s), id: crypto.randomUUID() }, ...l.slice(i + 1)]); setSelScene(i + 1); }}><Copy className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`Remove scene ${i + 1}`} disabled={scenes.length === 1} onClick={() => setScenes((l) => l.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
              </div></div>
            <div className="grid min-w-0 gap-4">
              <div className="space-y-3">
                {(() => { const row = madeVideo?.scenes[i]; const u = madeVideo?.urls ?? {};
                  const media = row?.image_path && u[row.image_path] ? { imageUrl: u[row.image_path], clipUrl: row.clip_path ? u[row.clip_path] : undefined, audioUrl: row.audio_path ? u[row.audio_path] : undefined, narration: row.narration ?? "" } : undefined;
                  return <ScenePlayback id={s.id} number={i + 1} seconds={s.seconds} tall={aspect === "9:16"} media={media} speakers={madeSpeakers}
                    frameClass={aspect === "9:16" ? "mx-auto aspect-[9/16] max-w-lg" : "aspect-video"}
                    frameStyle={s.background.kind === "colour" ? { background: s.background.value } : { backgroundImage: `url(${urls[s.background.path]})`, backgroundSize: "cover", backgroundPosition: "center" }}>
                    {s.characters.map((p) => { const c = cast?.list.find((x) => x.id === p.characterId); const src = c && urls[c.images[0]?.path];
                      return src ? <img key={p.characterId} src={src} alt={c.name} className="absolute max-w-none" style={{ height: `${p.size}%`, left: `${p.x}%`, top: `${p.y}%`, transform: `translate(-50%, -100%) ${p.flip ? "scaleX(-1)" : ""}` }} /> : null; })}
                  </ScenePlayback>; })()}
                <div className="flex flex-wrap gap-2">{BACKDROPS.map((b) => <button key={b.value} type="button" aria-label={`${b.label} background`} title={b.label} onClick={() => update(i, { background: { kind: "colour", value: b.value } })}
                  className={`h-7 w-7 rounded-full border-2 ${s.background.kind === "colour" && s.background.value === b.value ? "border-primary" : "border-border"}`} style={{ background: b.value }} />)}
                  <Button type="button" size="sm" variant="outline" onClick={() => { bgTarget.current = i; bgInput.current?.click(); }}><ImagePlus className="h-4 w-4" />Background image</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setAiBg(aiBg?.scene === i ? null : { scene: i, text: s.description })}><Sparkles className="h-4 w-4" />AI background (3 credits)</Button></div>
                {aiBg?.scene === i && <div className="space-y-2 rounded-md border border-primary/40 p-3">
                  <Label htmlFor={`aibg-${s.id}`}>Describe the background (optional)</Label>
                  <Textarea id={`aibg-${s.id}`} maxLength={600} value={aiBg.text} onChange={(e) => setAiBg({ scene: i, text: e.target.value })} placeholder="Leave blank for a random setting, or describe one (e.g. an underwater coral reef)" />
                  <p className="text-xs text-muted-foreground">Only the setting is drawn, with space at the bottom for your characters. Costs 3 credits; failed attempts are refunded.</p>
                  <div className="flex gap-2"><Button type="button" size="sm" disabled={aiBgBusy} onClick={makeAiBackground}>{aiBgBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{aiBgBusy ? "Creating…" : "Generate background"}</Button>
                    <Button type="button" size="sm" variant="ghost" disabled={aiBgBusy} onClick={() => setAiBg(null)}>Cancel</Button></div></div>}
                <div><Label className="mb-2 block">Characters in this scene</Label>
                  <div className="flex flex-wrap gap-2">{cast?.list.map((c) => { const on = s.characters.some((p) => p.characterId === c.id);
                    return <button key={c.id} type="button" aria-pressed={on} onClick={() => toggleCharacter(i, c.id)} className={`flex items-center gap-2 rounded-full border px-2 py-1 text-sm ${on ? "border-primary bg-primary/10 text-primary" : "border-border"}`}>
                      <img src={urls[c.images[0]?.path]} alt="" className="h-6 w-6 rounded-full object-contain" />{c.name}</button>; })}</div></div>
                {s.characters.map((p, k) => { const c = cast?.list.find((x) => x.id === p.characterId); if (!c) return null;
                  const set = (patch: Partial<typeof p>) => update(i, { characters: s.characters.map((q, j) => (j === k ? { ...q, ...patch } : q)) });
                  return <div key={p.characterId} className="space-y-2 rounded-md border border-border p-3 text-sm"><div className="flex items-center justify-between font-medium">{c.name}
                    <Button size="sm" variant="ghost" aria-pressed={p.flip} onClick={() => set({ flip: !p.flip })}><FlipHorizontal className="h-4 w-4" />Face other way</Button></div>
                    <Label>Left to right</Label><Slider aria-label={`${c.name} left to right`} min={0} max={100} value={[p.x]} onValueChange={([v]) => set({ x: v })} />
                    <Label>Height in frame</Label><Slider aria-label={`${c.name} height`} min={10} max={120} value={[p.size]} onValueChange={([v]) => setScenes((l) => resizeFromScene(l, i, c.id, v))} />
                    {i < scenes.length - 1 && <p className="text-xs text-muted-foreground">{c.name} keeps this size in every scene after this one. Save project to keep it.</p>}
                    <Label>Up and down</Label><Slider aria-label={`${c.name} up and down`} min={20} max={120} value={[p.y]} onValueChange={([v]) => set({ y: v })} /></div>; })}
              </div>
              <div className="space-y-3">
                <div><Label htmlFor={`desc-${s.id}`}>Scene description</Label><Textarea id={`desc-${s.id}`} maxLength={600} value={s.description} onChange={(e) => update(i, { description: e.target.value })} placeholder="A sunny garden in the morning" /></div>
                <div><Label htmlFor={`act-${s.id}`}>Character action</Label><Input id={`act-${s.id}`} maxLength={300} value={s.action} onChange={(e) => update(i, { action: e.target.value })} placeholder="The fox waves while the rabbit walks towards him" />
                  {mode === "exact" && <p className="mt-1 text-xs text-muted-foreground">Exact mode keeps the artwork still and moves the camera. Choose AI animation for actions like walking or waving.</p>}</div>
                <div><Label htmlFor={`env-${s.id}`}>Background motion</Label><Textarea id={`env-${s.id}`} maxLength={300} value={s.environmentMotion ?? ""} onChange={(e) => update(i, { environmentMotion: e.target.value })} placeholder="The river flows, leaves sway in the wind and birds fly overhead" />
                  <p className="mt-1 text-xs text-muted-foreground">For AI animation: describe what moves, not a new location. Leave blank for natural movement that fits the scene.</p></div>
                {i > 0 && <fieldset className="rounded-md border border-border p-3 text-sm"><legend className="px-1 font-medium">How Scene {i + 1} starts</legend>
                  <div className="grid gap-2 sm:grid-cols-2">{([[true, `Continue from Scene ${i}`, `Scene ${i}'s ending is this scene's start: same place, same background.`], [false, "New scene, new place", "A fresh start with its own background, for a new part of the story."]] as const).map(([v, l, d]) =>
                    <label key={String(v)} className={`block cursor-pointer rounded-md border p-3 ${(s.continueFromPrevious !== false) === v ? "border-primary bg-primary/5" : "border-border"}`}>
                      <input type="radio" name={`flow-${s.id}`} className="mr-2" checked={(s.continueFromPrevious !== false) === v} onChange={() => setScenes((list) => setSceneFlow(list, i, v))} /><span className="font-semibold">{l}</span><span className="mt-1 block text-xs text-muted-foreground">{d}</span></label>)}</div>
                  <p className="mt-2 text-xs text-muted-foreground">{s.continueFromPrevious !== false ? "With AI animation, this scene opens on the last moment of the scene before it." : "Pick this scene's new background above: a colour, your own image or an AI background."} Scenes always blend smoothly into each other.</p></fieldset>}
                <div><Label htmlFor={`nar-${s.id}`}>Scene {i + 1} script (narration and dialogue)</Label><Textarea id={`nar-${s.id}`} rows={8} maxLength={1000} value={s.narration} onChange={(e) => update(i, { narration: e.target.value })} placeholder={'One sunny morning, the two friends went exploring.\nZeb: "Look over there!"'} />
                  {(() => { const here = s.characters.map((p) => cast?.list.find((c) => c.id === p.characterId)).filter(Boolean) as typeof cast.list;
                    return here.length ? <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span>Add a line:</span>
                      {here.map((c) => <Button key={c.id} type="button" size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => update(i, { narration: addDialogueLine(s.narration, c.name) })}>
                        <Plus className="h-3 w-3" />{c.name}{c.voice ? "" : " (narrator voice)"}</Button>)}</div>
                      : <p className="mt-1 text-xs text-muted-foreground">Write "Name: line" to have a character speak in their own voice.</p>; })()}</div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label htmlFor={`dur-${s.id}`}>Length (Seconds)</Label><Input id={`dur-${s.id}`} type="number" min={3} max={30} value={s.seconds} onChange={(e) => update(i, { seconds: Math.min(30, Math.max(3, Number(e.target.value) || 6)) })} /></div>
                  <div><Label htmlFor={`cam-${s.id}`}>Camera movement</Label><select id={`cam-${s.id}`} className={sel} value={s.camera} disabled={mode === "ai"} onChange={(e) => update(i, { camera: e.target.value })}>
                    {CAMERAS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">Saves this scene's settings. Generate Video again to update the finished video.</p>
              <Button type="button" variant="outline" disabled={saving || !!savingSceneId || aiBgBusy} onClick={() => saveScene(s, i)}>{savingSceneId === s.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save Scene {i + 1}</Button>
            </div>
          </section>)}
          <Button variant="outline" className="w-full" disabled={scenes.length >= maxSceneCount} onClick={() => { setScenes((l) => [...l, newScene(l.length)]); setSelScene(scenes.length); }}><Plus className="h-4 w-4" />Add scene</Button>
          <input ref={bgInput} type="file" accept={IMAGE_TYPES.join(",")} className="hidden" aria-label="Upload background image" onChange={(e) => uploadBackground(e.target.files?.[0])} />
          <StoryScript title={title} scenes={scenes} />
        </div>
        <aside className="grid h-fit gap-4 border-t border-border pt-6 md:grid-cols-2">
          <div><Label htmlFor="cs-title">Project title</Label><Input id="cs-title" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <fieldset><legend className="mb-2 text-sm font-medium">Character mode</legend>
            {([["exact", "Exact character", "Your original artwork in every scene, with camera movement. Lowest cost."], ["ai", "AI animation", "Animates each scene from your artwork (walking, waving and more). Small visual changes can happen."]] as const).map(([v, l, d]) =>
              <label key={v} className={`mb-2 block cursor-pointer rounded-md border p-3 text-sm ${mode === v ? "border-primary bg-primary/5" : "border-border"}`}>
                <input type="radio" name="mode" className="mr-2" checked={mode === v} onChange={() => setMode(v)} /><span className="font-semibold">{l}</span><span className="mt-1 block text-xs text-muted-foreground">{d}</span></label>)}
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <div><Label htmlFor="cs-aspect">Shape</Label><select id="cs-aspect" className={sel} value={aspect} onChange={(e) => setAspect(e.target.value as "16:9" | "9:16")}><option value="16:9">Wide 16:9</option><option value="9:16">Shorts 9:16</option></select></div>
            <div><Label htmlFor="cs-voice">Voice</Label><select id="cs-voice" className={sel} value={voice} onChange={(e) => setVoice(e.target.value)}>{VOICES.filter((v) => voiceAllowed(v.id, account?.tier !== "free" && !!account)).map((v) => <option key={v.id} value={v.id}>{v.label.split(" — ")[0]}</option>)}</select></div>
          </div>
          <div className="rounded-md border border-border p-3 text-sm"><div className="flex justify-between font-semibold"><span>Estimated cost</span><span>{cost} credits</span></div>
            <p className="mt-1 text-xs text-muted-foreground">Voiceovers 2 credits per scene with narration{mode === "ai" ? ", plus 25 credits per animated scene" : ""}. Editing and previews are free.</p></div>
          <Button variant="outline" className="w-full" disabled={saving || !!savingSceneId || !!progress || storyBusy} onClick={() => save()}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save project</Button>
          <Button size="lg" className="w-full" disabled={saving || !!savingSceneId || !!progress || storyBusy || aiBgBusy} onClick={() => generate()}>{progress ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === "ai" ? <Sparkles className="h-4 w-4" /> : <Wand2 className="h-4 w-4" />}Generate Video</Button>
          {progress && <p role="status" className="text-sm text-muted-foreground">{progress}</p>}
        </aside>
      </fieldset>
      </section>
      {payment && <CreatePaymentModal balance={payment.balance} required={payment.required} returnPath="/character-studio/create" onClose={() => setPayment(null)} saveDraft={async () => !!(await save(true))} />}
    </main>
    <AlertDialog open={!!rewriteAsk} onOpenChange={(open) => { if (!open) answerRewrite(false); }}>
      <AlertDialogContent className="max-w-md border-primary/30">
        <AlertDialogHeader>
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-primary/15 text-primary"><Sparkles className="h-5 w-5" /></div>
          <AlertDialogTitle className="font-display text-xl">Write a new AI story?</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2 text-sm">
            <span className="block">Your scenes and narration will be rewritten with a brand new story.</span>
            <span className="block rounded-md border border-border bg-muted/50 px-3 py-2 text-foreground">Your backgrounds stay as they are, and the story is written to fit them.</span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => answerRewrite(false)}>Keep my story</AlertDialogCancel>
          <AlertDialogAction onClick={() => answerRewrite(true)}><Wand2 className="mr-2 h-4 w-4" />Write new story</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <SiteFooter /></div>;
}
