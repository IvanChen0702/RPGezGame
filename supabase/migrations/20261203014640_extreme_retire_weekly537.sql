-- Phase 3: run only after the new edge endpoint uses game_extreme_*537.
-- Audit snapshots are private and have no grants to game/API roles.
BEGIN;
SET LOCAL lock_timeout='5s';
CREATE SCHEMA extreme537_archive;
REVOKE ALL ON SCHEMA extreme537_archive FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE extreme537_archive.seasons AS TABLE public."ExtremeSeasons130";
CREATE TABLE extreme537_archive.run_metadata AS SELECT run_id,season_id,snapshot FROM public."ExtremeRuns130";
CREATE TABLE extreme537_archive.claims AS SELECT * FROM public."ExtremeClaims130" WHERE claim_key NOT LIKE 'stage:extreme537_stage_%';
ALTER TABLE extreme537_archive.seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE extreme537_archive.run_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE extreme537_archive.claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA extreme537_archive FROM PUBLIC,anon,authenticated,service_role;
-- No runtime caller can use weekly parameters or push an obsolete reward catalog.
DROP FUNCTION public.game_extreme_status130(text,text);
DROP FUNCTION public.game_extreme_start130(text,uuid,jsonb,jsonb);
DROP FUNCTION public.game_extreme_ranks130(text);
DROP FUNCTION public.game_extreme_catalog132(text,jsonb);
ALTER TABLE public."ExtremeRuns130" DROP COLUMN season_id;
DROP TABLE public."ExtremeSeasons130";
UPDATE public."ExtremeRuns130" SET snapshot=snapshot-'stageRows'-'rankRows'-'rankRanges' WHERE snapshot ?| ARRAY['stageRows','rankRows','rankRanges'];
DELETE FROM public."ExtremeClaims130" WHERE claim_key NOT LIKE 'stage:extreme537_stage_%';
UPDATE public."ExtremeRewardPlanning132" SET catalog=catalog-'rankRows';
CREATE OR REPLACE FUNCTION public.game_extreme_planning537()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $f$
DECLARE d jsonb:=NEW.data_json->'data';r jsonb;seen text[]:=ARRAY[]::text[];k text;
BEGIN
 IF NEW.channel<>'production' THEN RETURN NEW;END IF;
 IF jsonb_typeof(d->'ExtremeStageRewards') IS DISTINCT FROM 'array' OR jsonb_array_length(d->'ExtremeStageRewards')=0 OR coalesce(d->'ExtremeRankRewards','[]')<>'[]'::jsonb THEN RAISE EXCEPTION 'EXTREME_PLANNING537_REQUIRED: applyExtreme537';END IF;
 FOR r IN SELECT value FROM jsonb_array_elements(d->'ExtremeStageRewards') LOOP
  k:=r->>'RewardKey';
  IF k IS NULL OR k !~ '^extreme537_stage_[1-9][0-9]*$' OR k=ANY(seen)
   OR coalesce(r->>'Stage','') !~ '^[1-9][0-9]{0,3}$' OR (r->>'Stage')::integer>1000 OR k<>'extreme537_stage_'||(r->>'Stage')
   OR coalesce(r->>'Quantity','') !~ '^[1-9][0-9]{0,5}$' OR upper(coalesce(r->>'RewardType',''))<>'CONSUMABLE'
   OR NOT EXISTS(SELECT 1 FROM jsonb_array_elements(d->'Consumables') c WHERE c->>'ContentID'=r->>'RewardID') THEN RAISE EXCEPTION 'EXTREME_REWARD_INVALID: %',k;END IF;
  seen:=array_append(seen,k);
 END LOOP;
 INSERT INTO public."ExtremeRewardPlanning132"(id,version,catalog)
 VALUES(true,NEW.version,jsonb_build_object('stageRows',d->'ExtremeStageRewards'))
 ON CONFLICT(id) DO UPDATE SET version=excluded.version,catalog=excluded.catalog;
 RETURN NEW;
END $f$;
COMMIT;
