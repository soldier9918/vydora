ALTER POLICY "Owners add character projects" ON public.character_projects WITH CHECK ((SELECT auth.uid()) = user_id AND public.can_mutate_project((SELECT auth.uid())));
ALTER POLICY "Owners edit character projects" ON public.character_projects USING ((SELECT auth.uid()) = user_id AND public.can_mutate_project((SELECT auth.uid()))) WITH CHECK ((SELECT auth.uid()) = user_id AND public.can_mutate_project((SELECT auth.uid())));
ALTER POLICY "Owners delete character projects" ON public.character_projects USING ((SELECT auth.uid()) = user_id AND public.can_mutate_project((SELECT auth.uid())));

CREATE OR REPLACE FUNCTION public.enforce_free_video_limits()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE me uuid:=auth.uid(); tier text; m text; scene_cap integer;
BEGIN
 IF me IS NULL THEN RETURN NEW; END IF;
 IF public.has_role(me,'admin') THEN
  SELECT mode INTO m FROM public.admin_test_accounts WHERE user_id=me;
  IF COALESCE(m,'admin')='admin' THEN RETURN NEW; END IF;
  tier:=m;
 ELSIF public.has_active_subscription(me) THEN
  SELECT CASE WHEN plan_tier='pro' THEN 'pro' ELSE 'creator' END INTO tier FROM public.user_subscriptions WHERE user_id=me AND livemode=public.stripe_livemode();
 ELSE tier:='free'; END IF;
 IF tier='pro' THEN RETURN NEW; END IF;
 IF TG_TABLE_NAME='videos' THEN
  IF COALESCE(NEW.target_seconds,0)>(CASE WHEN tier='creator' THEN 1200 ELSE 120 END) AND (TG_OP='INSERT' OR NEW.target_seconds IS DISTINCT FROM OLD.target_seconds) THEN
   RAISE EXCEPTION '%',CASE WHEN tier='creator' THEN 'Creator videos can be up to 20 Minutes.' ELSE 'Free plan videos can be up to 2 Minutes.' END USING ERRCODE='check_violation'; END IF;
  IF NEW.quality='1080p' AND (TG_OP='INSERT' OR NEW.quality IS DISTINCT FROM OLD.quality) THEN RAISE EXCEPTION '1080p needs the Pro plan.' USING ERRCODE='check_violation'; END IF;
 ELSIF TG_TABLE_NAME='video_scenes' THEN
  scene_cap:=CASE WHEN tier='creator' THEN 22 ELSE 6 END;
  -- Serialize writes per destination video before taking a fresh scene count.
  PERFORM 1 FROM public.videos WHERE id=NEW.video_id FOR UPDATE;
  IF NEW.position>=scene_cap OR (SELECT count(*) FROM public.video_scenes WHERE video_id=NEW.video_id AND id<>NEW.id)>=scene_cap THEN
   RAISE EXCEPTION '%',CASE WHEN tier='creator' THEN 'Creator videos can have up to 22 scenes.' ELSE 'Free plan videos can have up to 6 scenes.' END USING ERRCODE='check_violation'; END IF;
 END IF;
 RETURN NEW;
END $function$;
DROP TRIGGER enforce_free_scene_limits ON public.video_scenes;
CREATE TRIGGER enforce_free_scene_limits BEFORE INSERT OR UPDATE OF position,video_id ON public.video_scenes FOR EACH ROW EXECUTE FUNCTION public.enforce_free_video_limits();

DO $patch$
DECLARE fn record; definition text;
BEGIN
 FOR fn IN SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
 WHERE n.nspname='public' AND p.proname IN ('admin_users','admin_user_detail','admin_overview','admin_ledger','admin_videos','admin_credit_sources','admin_hidden_list','admin_feedback','admin_autopilot_queue','admin_failed_exports','admin_community','admin_usage_costs') LOOP
  definition:=pg_get_functiondef(fn.oid);
  IF definition NOT LIKE '%aal2%' THEN
   definition:=regexp_replace(definition,'\mBEGIN\M', E'BEGIN\n IF COALESCE(auth.jwt()->>\'aal\',\'\') <> \'aal2\' THEN RAISE EXCEPTION \'Authenticator verification required\' USING ERRCODE=\'42501\'; END IF;','i');
   EXECUTE definition;
  END IF;
 END LOOP;
END $patch$;