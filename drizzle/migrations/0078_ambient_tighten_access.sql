DROP POLICY "Signed-in users read ambient limits" ON public.ambient_config;
CREATE POLICY "Admins read ambient limits" ON public.ambient_config FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
DROP POLICY "Ambient owners and library read" ON storage.objects;
CREATE POLICY "Ambient owners and admins read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'ambient-sounds' AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR ((storage.foldername(name))[1] = 'library' AND (select public.has_role((select auth.uid()), 'admin')))));