CREATE TABLE public.characters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  traits text NOT NULL DEFAULT '' CHECK (char_length(traits) <= 1000),
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.characters TO authenticated;
GRANT ALL ON public.characters TO service_role;
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
CREATE INDEX characters_user_created_idx ON public.characters (user_id, created_at DESC);
CREATE POLICY "Owners read characters" ON public.characters FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owners add characters" ON public.characters FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners edit characters" ON public.characters FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners delete characters" ON public.characters FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.character_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL DEFAULT 'Untitled character video' CHECK (char_length(title) BETWEEN 1 AND 120),
  mode text NOT NULL DEFAULT 'exact' CHECK (mode IN ('exact','ai')),
  aspect_ratio text NOT NULL DEFAULT '16:9' CHECK (aspect_ratio IN ('16:9','9:16')),
  voice text NOT NULL DEFAULT 'Kore',
  scenes jsonb NOT NULL DEFAULT '[]'::jsonb,
  video_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.character_projects TO authenticated;
GRANT ALL ON public.character_projects TO service_role;
ALTER TABLE public.character_projects ENABLE ROW LEVEL SECURITY;
CREATE INDEX character_projects_user_updated_idx ON public.character_projects (user_id, updated_at DESC);
CREATE POLICY "Owners read character projects" ON public.character_projects FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owners add character projects" ON public.character_projects FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners edit character projects" ON public.character_projects FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners delete character projects" ON public.character_projects FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);