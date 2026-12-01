ALTER TABLE public.ambient_library_sounds ADD COLUMN IF NOT EXISTS uploaded_by uuid;
ALTER TABLE public.ambient_sound_rights ADD COLUMN IF NOT EXISTS reviewed_by uuid;

CREATE OR REPLACE FUNCTION public.stamp_ambient_rights_review() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  NEW.updated_at := now();
  IF TG_OP = 'INSERT' OR NEW.license_status IS DISTINCT FROM OLD.license_status OR NEW.notes IS DISTINCT FROM OLD.notes THEN
    NEW.reviewed_by := auth.uid();
  ELSE
    NEW.reviewed_by := OLD.reviewed_by;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS ambient_rights_review_stamp ON public.ambient_sound_rights;
CREATE TRIGGER ambient_rights_review_stamp BEFORE INSERT OR UPDATE ON public.ambient_sound_rights FOR EACH ROW EXECUTE FUNCTION public.stamp_ambient_rights_review();

CREATE OR REPLACE FUNCTION public.guard_ambient_publish() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  NEW.updated_at := now();
  IF TG_OP = 'UPDATE' THEN NEW.uploaded_by := OLD.uploaded_by; END IF;
  IF NEW.is_public AND NOT EXISTS (SELECT 1 FROM public.ambient_sound_rights r WHERE r.sound_id = NEW.id
      AND r.license_status IN ('owned','licensed_commercial','public_domain')
      AND r.reviewed_by IS NOT NULL
      AND r.reviewed_by IS DISTINCT FROM NEW.uploaded_by
      AND length(btrim(r.notes)) >= 10) THEN
    RAISE EXCEPTION 'A different administrator must record licence evidence before this sound can be made public';
  END IF;
  RETURN NEW;
END $$;

DROP POLICY IF EXISTS "own scenes insert" ON public.video_scenes;
DROP POLICY IF EXISTS "own scenes update" ON public.video_scenes;
CREATE POLICY "own scenes insert" ON public.video_scenes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND public.can_mutate_project(auth.uid())
    AND EXISTS (SELECT 1 FROM public.videos v WHERE v.id = video_id AND v.user_id = auth.uid()));
CREATE POLICY "own scenes update" ON public.video_scenes FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND public.can_mutate_project(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND public.can_mutate_project(auth.uid())
    AND EXISTS (SELECT 1 FROM public.videos v WHERE v.id = video_id AND v.user_id = auth.uid()));