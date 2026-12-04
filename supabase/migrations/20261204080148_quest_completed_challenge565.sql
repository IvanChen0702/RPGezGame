BEGIN;
SET LOCAL lock_timeout='3s';
-- Match already-published 66–70 stages; keep the epoch and all unrelated guards.
CREATE OR REPLACE FUNCTION public.game_epoch_guard411()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE p jsonb;k text;v jsonb;
BEGIN
 IF TG_OP='INSERT' AND coalesce((new.save_json->>'maxCleared')::integer,0)=0 AND coalesce(new.max_cleared,0)=0 THEN
  new.save_json:=new.save_json||jsonb_build_object('mainProgressEpoch',411,'achievedAchievements411',coalesce(new.save_json->'achievedAchievements411','{}'::jsonb));
 END IF;
 IF coalesce((new.save_json->>'mainProgressEpoch')::integer,0)<>411 THEN RAISE EXCEPTION 'MAIN_PROGRESS_VERSION_CHANGED';END IF;
 IF TG_OP='UPDATE' THEN
  IF new.save_json->'achievedAchievements411' IS DISTINCT FROM old.save_json->'achievedAchievements411' THEN
   -- Existing guest transfer permits one import into a pristine account; subsequent history is immutable.
   IF NOT(coalesce((old.save_json->>'level')::integer,1)=1 AND coalesce((old.save_json->>'maxCleared')::integer,0)=0 AND coalesce(old.save_json->'claimedAchievements','{}'::jsonb)='{}'::jsonb AND coalesce(old.save_json->'achievedAchievements411','{}'::jsonb)='{}'::jsonb) THEN RAISE EXCEPTION 'ACHIEVEMENT_HISTORY_READONLY';END IF;
  END IF;
 END IF;
 IF coalesce((new.save_json->>'maxCleared')::integer,0)>70 THEN RAISE EXCEPTION 'MAIN_STAGE_OUT_OF_RANGE';END IF;
 p:='{}'::jsonb;
 FOR k,v IN SELECT key,value FROM jsonb_each(coalesce(new.save_json#>'{achievementMetrics,perfectClears}','{}')) LOOP
  IF k~'^[0-9]+$' AND k::integer BETWEEN 40 AND 70 THEN p:=p||jsonb_build_object(k,v);
  ELSIF k~'^boss[0-9]+$' AND substring(k FROM 5)::integer BETWEEN 80 AND 120 THEN p:=p||jsonb_build_object(k,v);END IF;
 END LOOP;
 new.save_json:=jsonb_set(new.save_json,'{achievementMetrics}',coalesce(new.save_json->'achievementMetrics','{}')||jsonb_build_object('perfectClears',p),true);
 RETURN new;
END$function$
;
COMMIT;
