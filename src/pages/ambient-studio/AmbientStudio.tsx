import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AudioLines, Clapperboard, Library, Loader2, Plus, Upload } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AUDIO_MODES, durationLabel } from "@/lib/ambient";

export default function AmbientStudio() {
  const { user } = useAuth();
  const { data: projects, isLoading, error } = useQuery({ queryKey: ["ambient-projects", user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from("ambient_projects").select("id, title, audio_mode, duration_seconds, tracks, updated_at").order("updated_at", { ascending: false }).limit(12);
    if (error) throw error; return data ?? [];
  } });
  const tiles = [
    { to: "/ambient-studio/create?new=1", icon: Clapperboard, title: "Create Ambient Video", text: "Mix sounds over a calm background." },
    { to: "/ambient-studio/library", icon: Library, title: "Sound Library", text: "Listen to Vydora's built-in sounds." },
    { to: "/ambient-studio/library?tab=mine&upload=1", icon: Upload, title: "Upload My Sound", text: "Add your own MP3, WAV or M4A recordings." },
  ];
  return <div className="flex min-h-screen flex-col bg-background"><SiteHeader />
    <main className="container flex-1 py-8">
      <div className="mb-8 max-w-2xl"><p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-primary"><AudioLines className="h-4 w-4" />Ambient Sound Studio</p>
        <h1 className="font-display text-4xl font-bold">Relaxation videos from real sounds.</h1>
        <p className="mt-3 text-muted-foreground">Layer rain, rivers, birdsong or your own recordings over a peaceful scene. No narration or music unless you add it. Previewing, mixing and downloading use no credits.</p></div>
      <div className="grid gap-4 sm:grid-cols-3">{tiles.map((t) => <Link key={t.title} to={t.to} className="group rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary">
        <t.icon className="mb-3 h-7 w-7 text-primary" /><h2 className="font-display text-lg font-semibold group-hover:text-primary">{t.title}</h2><p className="text-sm text-muted-foreground">{t.text}</p></Link>)}</div>
      <section className="mt-10"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-2xl font-semibold">Recent ambient projects</h2>
        <Button asChild size="sm"><Link to="/ambient-studio/create?new=1"><Plus className="h-4 w-4" />New project</Link></Button></div>
        {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : error ? <p className="text-destructive">Couldn't load your projects.</p> : !projects?.length ? <p className="text-muted-foreground">No ambient videos yet.</p>
          : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <Link key={p.id} to={`/ambient-studio/create?project=${p.id}`} className="rounded-lg border border-border bg-card p-4 hover:border-primary">
            <h3 className="font-semibold">{p.title}</h3>
            <p className="text-sm text-muted-foreground">{AUDIO_MODES.find((m) => m.value === p.audio_mode)?.label} · {durationLabel(p.duration_seconds)} · {Array.isArray(p.tracks) ? p.tracks.length : 0} sounds</p>
            <p className="text-xs text-muted-foreground">Edited {new Date(p.updated_at).toLocaleDateString()}</p></Link>)}</div>}
      </section>
    </main><SiteFooter /></div>;
}
