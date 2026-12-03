-- Phase 2: deploy season-free RPCs before switching the edge endpoint.
BEGIN;
ALTER TABLE public."ExtremeRuns130" ALTER COLUMN season_id DROP NOT NULL;
CREATE OR REPLACE FUNCTION public.game_extreme_ranks537()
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
CREATE OR REPLACE FUNCTION public.game_extreme_status537(p_account text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $f$
DECLARE rankings jsonb;mine jsonb;claims jsonb;active jsonb;best integer;
BEGIN
 SELECT coalesce(jsonb_agg(to_jsonb(q)),'[]') INTO rankings FROM(SELECT * FROM public.game_extreme_ranks537() ORDER BY rank LIMIT 100)q;
 SELECT to_jsonb(q) INTO mine FROM public.game_extreme_ranks537() q WHERE q.account_id=p_account;
 SELECT coalesce(jsonb_agg(claim_key),'[]') INTO claims FROM public."ExtremeClaims130" WHERE account_id=p_account;
 SELECT max(stage) INTO best FROM public."ExtremeRuns130" WHERE account_id=p_account;
 SELECT jsonb_build_object('combat',combat,'runId',run_id) INTO active FROM public."ExtremeRuns130" WHERE account_id=p_account AND finished_at IS NULL ORDER BY created_at DESC LIMIT 1;
 RETURN jsonb_build_object('ok',true,'rankingMode','allTime','rankings',rankings,'myRank',mine,'bestStage',coalesce(best,1),'claims',claims,'active',active);
END $f$;
CREATE OR REPLACE FUNCTION public.game_extreme_start537(p_account text,p_request uuid,p_snapshot jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $f$
DECLARE r public."ExtremeRuns130";
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('extreme130:'||p_account,0));
 SELECT * INTO r FROM public."ExtremeRuns130" WHERE account_id=p_account AND (finished_at IS NULL OR request_id=p_request) ORDER BY created_at DESC LIMIT 1;
 IF FOUND THEN RETURN jsonb_build_object('ok',true,'runId',r.run_id,'config',r.snapshot->'config','active',jsonb_build_object('combat',r.combat));END IF;
 INSERT INTO public."ExtremeRuns130"(account_id,request_id,snapshot) VALUES(p_account,p_request,p_snapshot) RETURNING * INTO r;
 RETURN jsonb_build_object('ok',true,'runId',r.run_id,'config',p_snapshot->'config');
END $f$;
REVOKE ALL ON FUNCTION public.game_extreme_ranks537(),public.game_extreme_status537(text),public.game_extreme_start537(text,uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.game_extreme_ranks537(),public.game_extreme_status537(text),public.game_extreme_start537(text,uuid,jsonb) TO service_role;
COMMIT;
