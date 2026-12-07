import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { signedUrls, type Scene } from "@/lib/videoApi";

/** The finished character video with its scenes and signed media, shared by the big player and each scene's own player. */
export function useCharacterVideo(videoId: string | null) {
  return useQuery({
    queryKey: ["character-video", videoId],
    enabled: !!videoId,
    queryFn: async () => {
      const [{ data: video }, { data: scenes }] = await Promise.all([
        supabase.from("videos").select("*").eq("id", videoId!).maybeSingle(),
        supabase.from("video_scenes").select("*").eq("video_id", videoId!).order("position"),
      ]);
      const list = (scenes ?? []) as Scene[];
      const paths = [...list.flatMap((s) => [s.image_path, s.audio_path, s.clip_path]), video?.music_path, video?.logo_path].filter(Boolean) as string[];
      return { video, scenes: list, urls: await signedUrls(paths) };
    },
    refetchOnWindowFocus: false,
  });
}
