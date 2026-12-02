-- Retire the old mode's runtime restriction. Keep battle/receipt audit history and player-owned items.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $guard$
BEGIN
 IF EXISTS(SELECT 1 FROM public.game_battles78 WHERE selection->>'mode'='dungeon' AND finished_at IS NULL) THEN
  RAISE EXCEPTION 'ACTIVE_RETIRED_BATTLES: finish or abandon them before cleanup';
 END IF;
END $guard$;
DROP TRIGGER IF EXISTS game_no_consumables395 ON public."PlayerSaves";
DROP FUNCTION IF EXISTS public.game_no_consumables395();
CREATE OR REPLACE FUNCTION public.game_battle_start78(p_account text,p_request uuid,p_expected bigint,p_selection jsonb,p_snapshot jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $function$
BEGIN
 IF p_selection->>'mode' IS DISTINCT FROM 'main' THEN RAISE EXCEPTION 'OPERATION_REJECTED';END IF;
 RETURN public.game_battle_start_before525(p_account,p_request,p_expected,p_selection,p_snapshot);
END $function$;
REVOKE ALL ON FUNCTION public.game_battle_start78(text,uuid,bigint,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.game_battle_start78(text,uuid,bigint,jsonb,jsonb) TO service_role;
COMMIT;
