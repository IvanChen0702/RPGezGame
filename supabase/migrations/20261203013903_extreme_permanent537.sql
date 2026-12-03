-- All-time ranking, a new one-time milestone reward edition, and no rank payouts.
-- Historical runs/receipts remain intact. RPC argument shapes remain compatible with old clients.
BEGIN;
SET LOCAL lock_timeout='5s';
CREATE OR REPLACE FUNCTION public.game_extreme_ranks130(p_season text)
RETURNS TABLE(account_id text,nickname text,score bigint,stage integer,rank bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $f$
 WITH best AS (
  SELECT DISTINCT ON(r.account_id) r.account_id,r.score,r.stage,r.finished_at,r.run_id
  FROM public."ExtremeRuns130" r WHERE r.finished_at IS NOT NULL
  ORDER BY r.account_id,r.score DESC,r.finished_at,r.run_id
 )
 SELECT b.account_id,coalesce(p.nickname,'冒險者'),b.score,b.stage,
 row_number() OVER(ORDER BY b.score DESC,b.finished_at,b.account_id)
 FROM best b LEFT JOIN public."PlayerSaves" p ON p.account_id::text=b.account_id;
$f$;
CREATE INDEX IF NOT EXISTS extreme_all_time537 ON public."ExtremeRuns130"(account_id,score DESC,finished_at,run_id) WHERE finished_at IS NOT NULL;

CREATE OR REPLACE FUNCTION public.game_extreme_start130(p_account text,p_request uuid,p_snapshot jsonb,p_season jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $f$
DECLARE r public."ExtremeRuns130";
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('extreme130:'||p_account,0));
 -- One stable compatibility bucket, never another weekly season. Old runs keep their IDs.
 INSERT INTO public."ExtremeSeasons130" VALUES('PERMANENT','{"seasonId":"PERMANENT","status":"ACTIVE","permanent":true}') ON CONFLICT DO NOTHING;
 SELECT * INTO r FROM public."ExtremeRuns130" WHERE account_id=p_account AND (finished_at IS NULL OR request_id=p_request) ORDER BY created_at DESC LIMIT 1;
 IF FOUND THEN RETURN jsonb_build_object('ok',true,'runId',r.run_id,'config',r.snapshot->'config','active',jsonb_build_object('combat',r.combat));END IF;
 INSERT INTO public."ExtremeRuns130"(account_id,request_id,season_id,snapshot) VALUES(p_account,p_request,'PERMANENT',p_snapshot) RETURNING * INTO r;
 RETURN jsonb_build_object('ok',true,'runId',r.run_id,'config',p_snapshot->'config');
END $f$;

CREATE OR REPLACE FUNCTION public.game_extreme_claim_info130(p_account text,p_kind text,p_key text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $f$
DECLARE rewards jsonb;best integer;
BEGIN
 IF p_kind IS DISTINCT FROM 'stage' THEN RAISE EXCEPTION 'EXTREME_RANK_REWARDS_REMOVED';END IF;
 -- Only the currently published edition can be claimed, including by stale clients.
 SELECT jsonb_agg(x) INTO rewards FROM public."ExtremeRewardPlanning132" p
 CROSS JOIN LATERAL jsonb_array_elements(p.catalog->'stageRows') x
 WHERE x->>'RewardKey'=p_key AND lower(coalesce(x->>'Enabled','false')) IN ('true','1');
 IF rewards IS NULL THEN RAISE EXCEPTION 'EXTREME_REWARD_NOT_READY';END IF;
 IF EXISTS(SELECT 1 FROM public."ExtremeClaims130" WHERE account_id=p_account AND claim_key='stage:'||p_key) THEN RETURN jsonb_build_object('claimed',true);END IF;
 SELECT max(stage) INTO best FROM public."ExtremeRuns130" WHERE account_id=p_account;
 IF best IS NULL OR EXISTS(SELECT 1 FROM jsonb_array_elements(rewards) x WHERE (x->>'Stage')::integer>best) THEN RAISE EXCEPTION 'EXTREME_REWARD_NOT_READY';END IF;
 RETURN jsonb_build_object('claimed',false,'rewards',rewards);
END $f$;

CREATE OR REPLACE FUNCTION public.game_extreme_status130(p_account text,p_season text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $f$
DECLARE rankings jsonb;mine jsonb;claims jsonb;active jsonb;best integer;
BEGIN
 SELECT coalesce(jsonb_agg(to_jsonb(q)),'[]') INTO rankings FROM(SELECT * FROM public.game_extreme_ranks130('PERMANENT') ORDER BY rank LIMIT 100)q;
 SELECT to_jsonb(q) INTO mine FROM public.game_extreme_ranks130('PERMANENT') q WHERE q.account_id=p_account;
 SELECT coalesce(jsonb_agg(claim_key),'[]') INTO claims FROM public."ExtremeClaims130" WHERE account_id=p_account;
 SELECT max(stage) INTO best FROM public."ExtremeRuns130" WHERE account_id=p_account;
 SELECT jsonb_build_object('combat',combat,'runId',run_id) INTO active FROM public."ExtremeRuns130" WHERE account_id=p_account AND finished_at IS NULL ORDER BY created_at DESC LIMIT 1;
 RETURN jsonb_build_object('ok',true,'season',jsonb_build_object('seasonId','PERMANENT','status','ACTIVE','permanent',true),'rankings',rankings,'myRank',mine,'bestStage',coalesce(best,1),'claims',claims,'active',active,'pendingRanks','[]'::jsonb);
END $f$;

-- The published package is authoritative; old edge instances cannot restore an old reward catalog.
CREATE OR REPLACE FUNCTION public.game_extreme_catalog132(p_version text,p_catalog jsonb)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $f$
 SELECT jsonb_build_object('ok',true);
$f$;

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
 VALUES(true,NEW.version,jsonb_build_object('stageRows',d->'ExtremeStageRewards','rankRows','[]'::jsonb))
 ON CONFLICT(id) DO UPDATE SET version=excluded.version,catalog=excluded.catalog;
 RETURN NEW;
END $f$;
CREATE TRIGGER extreme_planning537 BEFORE INSERT OR UPDATE ON public."GameDataCurrent" FOR EACH ROW EXECUTE FUNCTION public.game_extreme_planning537();

REVOKE ALL ON FUNCTION public.game_extreme_ranks130(text),public.game_extreme_start130(text,uuid,jsonb,jsonb),public.game_extreme_claim_info130(text,text,text),public.game_extreme_status130(text,text),public.game_extreme_catalog132(text,jsonb),public.game_extreme_planning537() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.game_extreme_ranks130(text),public.game_extreme_start130(text,uuid,jsonb,jsonb),public.game_extreme_claim_info130(text,text,text),public.game_extreme_status130(text,text),public.game_extreme_catalog132(text,jsonb),public.game_extreme_planning537() TO service_role;

DO $publish$
DECLARE oldrow public."GameDataCurrent"%ROWTYPE;d jsonb;pkg jsonb;rewards jsonb;stamp timestamptz:=clock_timestamp();v text;
BEGIN
 SELECT * INTO STRICT oldrow FROM public."GameDataCurrent" WHERE channel='production' FOR UPDATE;
 d:=oldrow.data_json->'data';
 rewards:='[{"RewardKey":"extreme537_stage_5","Enabled":true,"Stage":5,"RewardType":"CONSUMABLE","RewardID":"legendaryHammer","Quantity":5},{"RewardKey":"extreme537_stage_10","Enabled":true,"Stage":10,"RewardType":"CONSUMABLE","RewardID":"legendaryHammer","Quantity":10},{"RewardKey":"extreme537_stage_15","Enabled":true,"Stage":15,"RewardType":"CONSUMABLE","RewardID":"gemPowder","Quantity":150},{"RewardKey":"extreme537_stage_20","Enabled":true,"Stage":20,"RewardType":"CONSUMABLE","RewardID":"gemPowder","Quantity":200},{"RewardKey":"extreme537_stage_23","Enabled":true,"Stage":23,"RewardType":"CONSUMABLE","RewardID":"wargodBox","Quantity":50},{"RewardKey":"extreme537_stage_26","Enabled":true,"Stage":26,"RewardType":"CONSUMABLE","RewardID":"luckyBox","Quantity":50},{"RewardKey":"extreme537_stage_29","Enabled":true,"Stage":29,"RewardType":"CONSUMABLE","RewardID":"wargodBox","Quantity":100},{"RewardKey":"extreme537_stage_30","Enabled":true,"Stage":30,"RewardType":"CONSUMABLE","RewardID":"luckyBox","Quantity":100},{"RewardKey":"extreme537_stage_32","Enabled":true,"Stage":32,"RewardType":"CONSUMABLE","RewardID":"wargodBox","Quantity":200},{"RewardKey":"extreme537_stage_35","Enabled":true,"Stage":35,"RewardType":"CONSUMABLE","RewardID":"luckyBox","Quantity":200},{"RewardKey":"extreme537_stage_38","Enabled":true,"Stage":38,"RewardType":"CONSUMABLE","RewardID":"wargodBox","Quantity":300},{"RewardKey":"extreme537_stage_40","Enabled":true,"Stage":40,"RewardType":"CONSUMABLE","RewardID":"luckyBox","Quantity":300}]'::jsonb;
 d:=jsonb_set(d-'ExtremeRankRewards','{ExtremeStageRewards}',rewards);
 v:=to_char(stamp AT TIME ZONE 'UTC','YYYYMMDDHH24MISS')||'-extreme537';
 pkg:=jsonb_set(oldrow.data_json,'{data}',d)||jsonb_build_object('dataVersion',v,'generatedAt',stamp);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) SELECT oldrow.version,oldrow.published_at,'extreme537-backup',oldrow.data_json WHERE NOT EXISTS(SELECT 1 FROM public."GameDataVersions" WHERE version=oldrow.version);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) VALUES(v,stamp,'extreme537-approved',pkg);
 UPDATE public."GameDataCurrent" SET version=v,published_at=stamp,data_json=pkg WHERE channel='production';
END $publish$;
COMMIT;
