CREATE OR REPLACE FUNCTION public.handle_new_credit_account()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ BEGIN
 INSERT INTO public.credit_accounts(user_id,referral_code) VALUES(NEW.id,public.new_referral_code()) ON CONFLICT(user_id) DO NOTHING;
 IF NOT EXISTS (SELECT 1 FROM public.credit_ledger WHERE user_id=NEW.id AND reason='starter') THEN
  INSERT INTO public.credit_ledger(user_id,amount,reason) VALUES(NEW.id,20,'starter');
 END IF;
 RETURN NEW;
END $function$;