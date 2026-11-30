CREATE OR REPLACE FUNCTION public.admin_adjust_credits(_user uuid, _amount integer, _note text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF coalesce(auth.jwt()->>'aal','') <> 'aal2' THEN RAISE EXCEPTION 'Authenticator code required'; END IF;
  IF _amount = 0 THEN RAISE EXCEPTION 'amount must not be zero'; END IF;
  INSERT INTO credit_ledger(user_id, amount, reason) VALUES (_user, _amount, 'admin_adjustment');
END $function$;

REVOKE EXECUTE ON FUNCTION public.narration_total_char_limit(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.narration_total_char_limit(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.guard_clip_job_id()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' THEN
    IF TG_OP = 'INSERT' THEN NEW.clip_job_id := NULL;
    ELSIF NEW.clip_job_id IS DISTINCT FROM OLD.clip_job_id THEN NEW.clip_job_id := OLD.clip_job_id; END IF;
  END IF;
  RETURN NEW;
END $function$;
DROP TRIGGER IF EXISTS guard_clip_job_id ON public.video_scenes;
CREATE TRIGGER guard_clip_job_id BEFORE INSERT OR UPDATE ON public.video_scenes FOR EACH ROW EXECUTE FUNCTION public.guard_clip_job_id();