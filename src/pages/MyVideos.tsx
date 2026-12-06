import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ArrowUpDown, Copy, Download, ImagePlus, Pencil, Plus, Search, Trash2, Youtube } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { generateThumbnail, signedUrls } from "@/lib/videoApi";
import { CREDIT_COSTS } from "@/lib/credits";
import { estimateCredits } from "@/lib/credits";
import { duplicateVideo, useAccount, isReadOnlyAccount } from "@/lib/account";
import { KIND_GROUPS as GROUPS, KIND_LABELS, videoKind, type Kind } from "@/lib/videoKind";
import { characterVideoCost, type CharacterMode } from "@/lib/characterStudio";

/** Colour for the category pill in the list. */
const badgeClass = (kind: Kind) =>
  kind === "series" ? "bg-primary/15 text-primary"
    : kind === "article" ? "bg-accent text-accent-foreground"
    : kind === "ad" ? "bg-primary text-primary-foreground"
    : kind === "autopilot" ? "border border-primary/40 bg-primary/10 text-primary"
    : kind === "character" ? "border border-tools-sky/40 bg-tools-sky/15 text-tools-sky"
    : "bg-muted text-muted-foreground";

export default function MyVideos() {
  const [thumbBusy, setThumbBusy] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Kind | "all">("all");
  const [q, setQ] = useState("");
  type SortKey = "name" | "category" | "type" | "credits" | "youtube" | "created";
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "created", dir: -1 });
  const toggleSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }));
  const [toDelete, setToDelete] = useState<{ id: string; title: string; draft: boolean } | null>(null);
  const removeVideo = async () => {
    if (!toDelete) return;
    const { error } = toDelete.draft
      ? await supabase.from("character_projects").delete().eq("id", toDelete.id)
      : await supabase.from("videos").delete().eq("id", toDelete.id);
    if (error) toast.error(error.message); else { toast.success(toDelete.draft ? "Draft deleted" : "Video deleted"); queryClient.invalidateQueries({ queryKey: ["videos"] }); queryClient.invalidateQueries({ queryKey: ["character-drafts"] }); }
    setToDelete(null);
  };
  const { data: published } = useQuery({
    queryKey: ["youtube-uploads-list"],
    queryFn: async () => {
      const { data } = await supabase.from("youtube_uploads").select("video_id, youtube_video_id, status").not("youtube_video_id", "is", null);
      const m: Record<string, string> = {};
      (data ?? []).forEach((u) => { if (u.youtube_video_id) m[u.video_id] = u.youtube_video_id; });
      return m;
    },
  });
  const { data: autopilotIds } = useQuery({
    queryKey: ["autopilot-video-ids"],
    queryFn: async () => {
      const { data } = await supabase.from("autopilot_plans").select("video_id").not("video_id", "is", null);
      return new Set((data ?? []).map((p) => p.video_id).filter(Boolean) as string[]);
    },
  });
  const [dupBusy, setDupBusy] = useState<string | null>(null);
  const { data: account } = useAccount();
  const readOnly = isReadOnlyAccount(account);
  const duplicate = async (videoId: string) => {
    setDupBusy(videoId);
    try { const nid = await duplicateVideo(videoId); toast.success("Copy ready"); navigate(`/video/${nid}`); }
    catch (err) { toast.error((err as Error).message); }
    finally { setDupBusy(null); }
  };

  const makeThumbnail = async (videoId: string) => {
    setThumbBusy(videoId);
    try {
      await generateThumbnail(videoId);
      await queryClient.invalidateQueries({ queryKey: ["videos"] });
      toast.success("Thumbnail ready!");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setThumbBusy(null);
    }
  };

  const { data: videos, isLoading } = useQuery({
    queryKey: ["videos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("videos")
        .select("id, title, topic, style, aspect_ratio, thumbnail_path, created_at, sources, seo, quality, source_url, kind")
        .order("created_at", { ascending: false });
      if (error) throw error;
      type VideoRow = (typeof data)[number] & { thumb: string | null; credits: number };
      if (!data.length) return [] as VideoRow[];

      // Fetch each video's scene 1 image and sign URLs for thumbnails.
      const { data: allScenes } = await supabase
        .from("video_scenes")
        .select("video_id, image_path, clip_path, clip_credit, position")
        .in("video_id", data.map((v) => v.id));
      const firstScenes = (allScenes ?? []).filter((s) => s.position === 0);
      const creditsFor = (v: (typeof data)[number]) => {
        const mine = (allScenes ?? []).filter((s) => s.video_id === v.id);
        return estimateCredits({
          scenes: mine.length,
          useFacts: Array.isArray(v.sources) && v.sources.length > 0,
          animated: mine.filter((s) => s.clip_path && !s.clip_credit).length,
          thumbnail: !!v.thumbnail_path,
          seo: !!v.seo,
          quality: v.quality,
          websiteScenes: mine.filter((s) => s.image_path?.includes("-website-")).length,
        });
      };
      const paths = [
        ...firstScenes.map((s) => s.image_path),
        ...data.map((v) => v.thumbnail_path),
      ].filter((p): p is string => !!p);
      const urls = await signedUrls(paths);
      const thumbByVideo: Record<string, string> = {};
      firstScenes.forEach((s) => {
        if (s.image_path && urls[s.image_path]) thumbByVideo[s.video_id] = urls[s.image_path];
      });
      // A generated thumbnail wins over the scene 1 image.
      data.forEach((v) => {
        if (v.thumbnail_path && urls[v.thumbnail_path]) thumbByVideo[v.id] = urls[v.thumbnail_path];
      });
      return data.map((v): VideoRow => ({ ...v, thumb: thumbByVideo[v.id] ?? null, credits: creditsFor(v) }));
    },
  });

  // Character Studio storyboards that haven't become a video yet — they show in this list as drafts.
  const { data: drafts, isLoading: draftsLoading } = useQuery({
    queryKey: ["character-drafts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("character_projects")
        .select("id, title, mode, aspect_ratio, scenes, updated_at")
        .is("video_id", null)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      type DraftScene = { description?: string; narration?: string };
      return (data ?? []).map((p) => {
        const scenes = (Array.isArray(p.scenes) ? p.scenes : []) as DraftScene[];
        const mode: CharacterMode = p.mode === "ai" ? "ai" : "exact";
        return {
          id: p.id,
          title: p.title,
          topic: scenes.map((s) => s.description ?? "").filter(Boolean).join(" ").slice(0, 500),
          created_at: p.updated_at,
          thumb: null as string | null,
          credits: characterVideoCost(scenes.map((s) => ({ narration: (s.narration ?? "").trim() })), mode),
          kind: "character" as Kind,
          typeLabel: p.aspect_ratio === "9:16" ? "9:16 Short" : "16:9 Video",
          isDraft: true,
          thumbnail_path: null,
        };
      });
    },
  });

  // Finished character videos open back in Character Studio through their project.
  const { data: charProjects } = useQuery({
    queryKey: ["character-project-links"],
    queryFn: async () => {
      const { data, error } = await supabase.from("character_projects").select("id, video_id").not("video_id", "is", null);
      if (error) throw error;
      return Object.fromEntries((data ?? []).map((p) => [p.video_id as string, p.id]));
    },
  });

  type ListRow = {
    id: string; title: string; topic: string; created_at: string;
    thumb: string | null; credits: number; kind: Kind; typeLabel: string;
    isDraft: boolean; thumbnail_path: string | null; projectId?: string | null;
  };

  // Finished videos and unsaved-yet character storyboards, in one list.
  const rows: ListRow[] = [
    ...(videos ?? []).map((v): ListRow => {
      const kind = videoKind(v, autopilotIds);
      return {
        id: v.id, title: v.title, topic: v.topic ?? "", created_at: v.created_at,
        thumb: v.thumb, credits: v.credits, kind,
        typeLabel: kind === "series" ? (v.title.match(/\[Part \d+\/\d+\]/)?.[0].slice(1, -1) ?? "Series")
          : v.aspect_ratio === "9:16" ? "9:16 Short" : "16:9 Video",
        isDraft: false, thumbnail_path: v.thumbnail_path, projectId: charProjects?.[v.id] ?? null,
      };
    }),
    ...(drafts ?? []),
  ];

  const SortTh = ({ label, k, className = "" }: { label: string; k: SortKey; className?: string }) => (
    <th className={`px-3 py-2 font-medium ${className}`}>
      <button type="button" onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 uppercase tracking-wide hover:text-foreground">
        {label}
        {sort.key === k ? (sort.dir === 1 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />) : <ArrowUpDown className="h-3 w-3 opacity-40" />}
      </button>
    </th>
  );

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container max-w-7xl py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-4xl font-extrabold">My videos</h1>
            <p className="mt-2 text-muted-foreground">Everything you have made with Vydora. Open one to edit, export or remix it.</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button asChild variant="outline"><Link to="/character-studio/library">Character Studio</Link></Button>
            <Button asChild variant="outline"><Link to="/ambient-studio">Ambient Sound Studio</Link></Button>
            <Button asChild>
              <Link to="/create" className="inline-flex items-center gap-1.5"><Plus className="h-4 w-4" />Create video</Link>
            </Button>
          </div>
        </div>

        {account && !account.pro && account.balance === 0 && <section className="mt-6 border-y border-border py-6">
          <h2 className="text-xl font-bold">Your Credit Balance: 0</h2>
          <p className="mt-2 text-muted-foreground">Add credits to start creating AI videos. Top-ups start from £5, with 125 credits included.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild><Link to="/billing?topup=5#top-ups">Buy Credits</Link></Button>
            <Button asChild variant="outline"><Link to="/billing#subscriptions">View Plans</Link></Button>
          </div>
        </section>}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or prompt…" className="pl-8" />
          </div>
          {([["all", "All"], ...GROUPS.map((g) => [g.kind, g.label])] as [Kind | "all", string][]).map(([k, l]) => (
            <Button key={k} size="sm" variant={filter === k ? "default" : "outline"} onClick={() => setFilter(k)}>{l}</Button>
          ))}
        </div>

        <div className="mt-4">
          {(isLoading || draftsLoading) && <p className="text-muted-foreground">Loading…</p>}
          {!isLoading && !draftsLoading && rows.length === 0 && (
            <div className="rounded-xl border border-dashed border-border p-10 text-center">
              <p className="text-muted-foreground">No videos yet — your finished projects will appear here.</p>
              {account && !account.isAdmin && !account.canGenerate
                ? <Button className="mt-4" asChild><Link to="/billing?topup=5#top-ups">Top up £5 to create your first video</Link></Button>
                : <Button className="mt-4" asChild><Link to="/create">Create your first video</Link></Button>}
            </div>
          )}
          {rows.length > 0 && (() => {
            const term = q.trim().toLowerCase();
            const list = rows
              .filter((v) => (filter === "all" || v.kind === filter) && (!term || v.title.toLowerCase().includes(term) || v.topic.toLowerCase().includes(term)))
              .sort((a, b) => {
                const d = sort.dir;
                switch (sort.key) {
                  case "name": return d * a.title.localeCompare(b.title);
                  case "category": return d * a.kind.localeCompare(b.kind);
                  case "type": return d * a.typeLabel.localeCompare(b.typeLabel);
                  case "credits": return d * (a.credits - b.credits);
                  case "youtube": return d * ((published?.[a.id] ? 1 : 0) - (published?.[b.id] ? 1 : 0));
                  case "created": default: return d * (new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
                }
              });
            return (
              <div className="overflow-x-auto rounded-xl border border-border bg-card">
                <table className="w-full min-w-[1000px] text-sm">
                  <thead className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 font-medium">Output</th>
                      <SortTh label="Name" k="name" />
                      <SortTh label="Category" k="category" />
                      <SortTh label="Type" k="type" />
                      <th className="px-3 py-2 font-medium">Query</th>
                      <SortTh label="Credits" k="credits" />
                      <SortTh label="YouTube" k="youtube" />
                      <SortTh label="Created" k="created" />
                      <th className="px-3 py-2 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.length === 0 && <tr><td colSpan={9} className="px-3 py-6 text-center text-muted-foreground">No videos match.</td></tr>}
                    {list.map((v) => {
                      const yt = published?.[v.id];
                      const open = v.isDraft ? `/character-studio/create?project=${v.id}` : v.kind === "character" && v.projectId ? `/character-studio/create?project=${v.projectId}` : `/video/${v.id}`;
                      return (
                        <tr key={v.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                          <td className="px-3 py-2">
                            <Link to={open}>
                              {v.thumb ? <img src={v.thumb} alt="" className="h-9 w-16 rounded object-cover" />
                                : <div className="flex h-9 w-16 items-center justify-center rounded bg-muted text-[10px] text-muted-foreground">No image</div>}
                            </Link>
                          </td>
                          <td className="max-w-[220px] px-3 py-2"><Link to={open} className="line-clamp-2 font-semibold hover:text-primary">{v.title}</Link></td>
                          <td className="px-3 py-2"><span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${badgeClass(v.kind)}`}>{KIND_LABELS[v.kind]}</span>{v.isDraft && <span className="ml-1 whitespace-nowrap rounded-full border border-dashed border-border px-2 py-0.5 text-xs text-muted-foreground">Draft</span>}</td>
                          <td className="px-3 py-2"><span className="whitespace-nowrap rounded-full border border-border px-2 py-0.5 text-xs">{v.typeLabel}</span></td>
                          <td className="max-w-[240px] px-3 py-2 text-muted-foreground"><span className="line-clamp-2" title={v.topic}>{v.topic}</span></td>
                          <td className="whitespace-nowrap px-3 py-2 font-semibold text-primary">⚡ ~{v.credits}</td>
                          <td className="px-3 py-2">
                            {v.isDraft ? <span className="whitespace-nowrap text-xs text-muted-foreground">Draft · not published</span>
                              : yt ? <><a href={`https://youtu.be/${yt}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary"><Youtube className="h-3.5 w-3.5" />Watch</a>
                              {" "}<a href={`https://studio.youtube.com/video/${yt}/edit`} target="_blank" rel="noreferrer" className="whitespace-nowrap text-xs text-muted-foreground underline hover:text-primary">Studio</a></>
                              : <Link to={`/video/${v.id}?publish=1`} className="whitespace-nowrap text-xs text-muted-foreground hover:text-primary">Not published · <span className="underline">Publish</span></Link>}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{new Date(v.created_at).toLocaleDateString()}</td>
                          <td className="px-3 py-2">
                            <div className="flex justify-end gap-1">
                              {v.isDraft ? <>
                                <Button size="icon" variant="ghost" className="h-8 w-8" title="Edit storyboard" asChild><Link to={open}><Pencil className="h-4 w-4" /></Link></Button>
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" title="Delete draft" onClick={() => setToDelete({ id: v.id, title: v.title, draft: true })}><Trash2 className="h-4 w-4" /></Button>
                              </> : <>
                              <Button size="icon" variant="ghost" className="h-8 w-8" title={`${v.thumbnail_path ? "Regenerate" : "Generate"} thumbnail · ${CREDIT_COSTS.thumbnail} cr`} disabled={thumbBusy === v.id} onClick={() => makeThumbnail(v.id)}><ImagePlus className="h-4 w-4" /></Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8" title="Download (opens the editor to export)" asChild><Link to={`/video/${v.id}`}><Download className="h-4 w-4" /></Link></Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8" title="Publish to YouTube" asChild><Link to={`/video/${v.id}?publish=1`}><Youtube className="h-4 w-4" /></Link></Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8" title="Duplicate" disabled={dupBusy === v.id || readOnly} onClick={() => duplicate(v.id)}><Copy className="h-4 w-4" /></Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" title="Delete" onClick={() => setToDelete({ id: v.id, title: v.title, draft: false })}><Trash2 className="h-4 w-4" /></Button>
                              </>}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </div>
        <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{toDelete?.draft ? "Delete this draft?" : "Delete this video?"}</AlertDialogTitle>
              <AlertDialogDescription>"{toDelete?.title}" will be removed from My videos. This can't be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={removeVideo}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
}
