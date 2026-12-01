CREATE TABLE public.ambient_config (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  max_upload_mb integer NOT NULL DEFAULT 100 CHECK (max_upload_mb BETWEEN 1 AND 200),
  user_storage_mb integer NOT NULL DEFAULT 1000 CHECK (user_storage_mb BETWEEN 10 AND 100000),
  max_sound_minutes integer NOT NULL DEFAULT 60 CHECK (max_sound_minutes BETWEEN 1 AND 240),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.ambient_config TO authenticated;
GRANT ALL ON public.ambient_config TO service_role;
ALTER TABLE public.ambient_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read ambient limits" ON public.ambient_config FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins edit ambient limits" ON public.ambient_config FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2')
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2');
INSERT INTO public.ambient_config (id) VALUES (true);

CREATE TABLE public.ambient_library_sounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 80),
  category text NOT NULL CHECK (category IN ('rain','water','nature','relax')),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
  tags text[] NOT NULL DEFAULT '{}',
  audio_path text NOT NULL UNIQUE,
  content_type text NOT NULL,
  size_bytes bigint NOT NULL,
  duration_seconds numeric NOT NULL CHECK (duration_seconds > 0),
  is_public boolean NOT NULL DEFAULT false,
  disabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE, DELETE ON public.ambient_library_sounds TO authenticated;
GRANT ALL ON public.ambient_library_sounds TO service_role;
ALTER TABLE public.ambient_library_sounds ENABLE ROW LEVEL SECURITY;
CREATE INDEX ambient_library_sounds_category_idx ON public.ambient_library_sounds (category, title);
CREATE POLICY "Read public sounds or admin" ON public.ambient_library_sounds FOR SELECT TO authenticated
  USING ((is_public AND NOT disabled) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins edit library sounds" ON public.ambient_library_sounds FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2')
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2');
CREATE POLICY "Admins delete library sounds" ON public.ambient_library_sounds FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2');

CREATE TABLE public.ambient_sound_rights (
  sound_id uuid PRIMARY KEY REFERENCES public.ambient_library_sounds(id) ON DELETE CASCADE,
  license_status text NOT NULL DEFAULT 'unverified' CHECK (license_status IN ('unverified','owned','licensed_commercial','public_domain','restricted')),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.ambient_sound_rights TO authenticated;
GRANT ALL ON public.ambient_sound_rights TO service_role;
ALTER TABLE public.ambient_sound_rights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read sound rights" ON public.ambient_sound_rights FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2');
CREATE POLICY "Admins add sound rights" ON public.ambient_sound_rights FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2');
CREATE POLICY "Admins edit sound rights" ON public.ambient_sound_rights FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2')
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2');

-- Only public, enabled, commercially cleared sounds may be published.
CREATE OR REPLACE FUNCTION public.guard_ambient_publish() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  IF NEW.is_public AND NOT EXISTS (SELECT 1 FROM public.ambient_sound_rights r WHERE r.sound_id = NEW.id
      AND r.license_status IN ('owned','licensed_commercial','public_domain')) THEN
    RAISE EXCEPTION 'Set a commercial licence status before making this sound public';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER ambient_library_publish_guard BEFORE INSERT OR UPDATE ON public.ambient_library_sounds
  FOR EACH ROW EXECUTE FUNCTION public.guard_ambient_publish();

CREATE TABLE public.user_ambient_sounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  audio_path text NOT NULL UNIQUE,
  content_type text NOT NULL,
  size_bytes bigint NOT NULL,
  duration_seconds numeric NOT NULL CHECK (duration_seconds > 0),
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  rights_confirmed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, DELETE ON public.user_ambient_sounds TO authenticated;
GRANT UPDATE (name, settings) ON public.user_ambient_sounds TO authenticated;
GRANT ALL ON public.user_ambient_sounds TO service_role;
ALTER TABLE public.user_ambient_sounds ENABLE ROW LEVEL SECURITY;
CREATE INDEX user_ambient_sounds_user_created_idx ON public.user_ambient_sounds (user_id, created_at DESC);
CREATE POLICY "Owners read their sounds" ON public.user_ambient_sounds FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owners edit their sounds" ON public.user_ambient_sounds FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners remove their sounds" ON public.user_ambient_sounds FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.ambient_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL DEFAULT 'Untitled ambient video' CHECK (char_length(title) BETWEEN 1 AND 120),
  aspect_ratio text NOT NULL DEFAULT '16:9' CHECK (aspect_ratio IN ('16:9','9:16','1:1')),
  duration_seconds integer NOT NULL DEFAULT 60 CHECK (duration_seconds BETWEEN 10 AND 600),
  audio_mode text NOT NULL DEFAULT 'ambient_only' CHECK (audio_mode IN ('ambient_only','narration_ambient','music_ambient','silent')),
  background jsonb NOT NULL DEFAULT '{"kind":"preset","preset":"rain-window"}'::jsonb,
  tracks jsonb NOT NULL DEFAULT '[]'::jsonb,
  extras jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ambient_projects TO authenticated;
GRANT ALL ON public.ambient_projects TO service_role;
ALTER TABLE public.ambient_projects ENABLE ROW LEVEL SECURITY;
CREATE INDEX ambient_projects_user_updated_idx ON public.ambient_projects (user_id, updated_at DESC);
CREATE POLICY "Owners read ambient projects" ON public.ambient_projects FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owners add ambient projects" ON public.ambient_projects FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND public.can_mutate_project((select auth.uid())));
CREATE POLICY "Owners edit ambient projects" ON public.ambient_projects FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id AND public.can_mutate_project((select auth.uid())));
CREATE POLICY "Owners delete ambient projects" ON public.ambient_projects FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

-- Storage: users own <uid>/..., library files live under library/.
CREATE POLICY "Ambient owners upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'ambient-sounds' AND (storage.foldername(name))[1] = (select auth.uid())::text AND public.can_mutate_project((select auth.uid())));
CREATE POLICY "Ambient owners and library read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'ambient-sounds' AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR ((storage.foldername(name))[1] = 'library' AND (
      EXISTS (SELECT 1 FROM public.ambient_library_sounds s WHERE s.audio_path = name AND s.is_public AND NOT s.disabled)
      OR (select public.has_role((select auth.uid()), 'admin'))))));
CREATE POLICY "Ambient owners and admins delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'ambient-sounds' AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR ((storage.foldername(name))[1] = 'library' AND (select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2')));
CREATE POLICY "Ambient admins upload library" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'ambient-sounds' AND (storage.foldername(name))[1] = 'library'
    AND (select public.has_role((select auth.uid()), 'admin')) AND (select auth.jwt()->>'aal') = 'aal2');