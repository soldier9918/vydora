import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Clapperboard, Library, Loader2, Plus, Upload, Users } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCharacters } from "@/lib/useCharacters";

export default function CharacterStudio() {
  const { user } = useAuth();
  const { data: chars } = useCharacters();
  const { data: projects, isLoading } = useQuery({
    queryKey: ["character-projects", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("character_projects").select("id, title, mode, scenes, updated_at, video_id").order("updated_at", { ascending: false }).limit(12);
      if (error) throw error;
      return data ?? [];
    },
  });
  const tiles = [
    { to: "/character-studio/library?new=1", icon: Plus, title: "Create Character", text: "Name and describe a new character." },
    { to: "/character-studio/library?new=upload", icon: Upload, title: "Upload Character", text: "Add your own illustrated artwork." },
    { to: "/character-studio/library", icon: Library, title: "My Character Library", text: `${chars?.list.length ?? 0} saved characters` },
    { to: "/character-studio/create?new=1", icon: Clapperboard, title: "Create Character Video", text: "Build a storyboard with your cast." },
  ];
  return <div className="flex min-h-screen flex-col bg-background"><SiteHeader />
    <main className="container flex-1 py-8">
      <div className="mb-8 max-w-2xl"><p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-primary"><Users className="h-4 w-4" />Character Studio</p>
        <h1 className="font-display text-4xl font-bold">Upload your characters once. Use them in every scene.</h1>
        <p className="mt-3 text-muted-foreground">Exact mode keeps your original artwork unchanged in every scene. AI animation can bring characters to life, though small visual changes can happen.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tiles.map((t) => <Link key={t.title} to={t.to} className="group rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary">
        <t.icon className="mb-3 h-7 w-7 text-primary" /><h2 className="font-display text-lg font-semibold group-hover:text-primary">{t.title}</h2><p className="text-sm text-muted-foreground">{t.text}</p></Link>)}</div>
      <section className="mt-10"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-2xl font-semibold">Recent projects</h2>
        <Button asChild size="sm"><Link to="/character-studio/create?new=1"><Plus className="h-4 w-4" />New project</Link></Button></div>
        {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : !projects?.length ? <p className="text-muted-foreground">No character videos yet.</p>
          : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <Link key={p.id} to={`/character-studio/create?project=${p.id}`} className="rounded-lg border border-border bg-card p-4 hover:border-primary">
            <h3 className="font-semibold">{p.title}</h3>
            <p className="text-sm text-muted-foreground">{Array.isArray(p.scenes) ? p.scenes.length : 0} scenes · {p.mode === "ai" ? "AI animation" : "Exact character"} · {p.video_id ? "Video made" : "Draft"}</p>
            <p className="text-xs text-muted-foreground">Edited {new Date(p.updated_at).toLocaleDateString()}</p></Link>)}</div>}
      </section>
    </main><SiteFooter /></div>;
}
