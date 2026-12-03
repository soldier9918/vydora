import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { signedUrls } from "@/lib/videoApi";
import type { Character, CharacterImage } from "@/lib/characterStudio";

/** The signed-in user's characters plus short-lived signed links for their artwork. */
export function useCharacters() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["characters", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("characters").select("id, name, description, traits, images, voice").order("created_at", { ascending: false });
      if (error) throw error;
      const list: Character[] = (data ?? []).map((c) => ({ ...c, images: (Array.isArray(c.images) ? c.images : []) as unknown as CharacterImage[] }));
      const urls = await signedUrls(list.flatMap((c) => c.images.map((i) => i.path)));
      return { list, urls };
    },
  });
}
