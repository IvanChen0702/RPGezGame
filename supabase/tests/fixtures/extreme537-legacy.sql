CREATE OR REPLACE FUNCTION public.game_extreme_ranks130(p_season text)
 RETURNS TABLE(account_id text, nickname text, score bigint, stage integer, rank bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
 with best as (
 select distinct on(r.account_id) r.account_id,r.score,r.stage,r.finished_at
 from "ExtremeRuns130" r join "ExtremeSeasons130" s on s.season_id=r.season_id
 where r.season_id=p_season and r.finished_at is not null and r.finished_at<(s.config->>'endAt')::timestamptz
 order by r.account_id,r.score desc,r.finished_at,r.run_id)
 select b.account_id,coalesce(p.nickname,'冒險者'),b.score,b.stage,
 row_number() over(order by b.score desc,b.finished_at,b.account_id)
 from best b left join "PlayerSaves" p on p.account_id::text=b.account_id;
$function$;

CREATE OR REPLACE FUNCTION public.game_extreme_start130(p_account text, p_request uuid, p_snapshot jsonb, p_season jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r "ExtremeRuns130"; sid text:=p_season->>'seasonId';
begin
 perform pg_advisory_xact_lock(hashtextextended('extreme130:'||p_account,0));
 insert into "ExtremeSeasons130" values(sid,p_season) on conflict do nothing;
 select * into r from "ExtremeRuns130" where account_id=p_account and (finished_at is null or request_id=p_request) order by created_at desc limit 1;
 if found then return jsonb_build_object('ok',true,'runId',r.run_id,'config',r.snapshot->'config','active',jsonb_build_object('combat',r.combat));end if;
 insert into "ExtremeRuns130"(account_id,request_id,season_id,snapshot) values(p_account,p_request,sid,p_snapshot) returning * into r;
 return jsonb_build_object('ok',true,'runId',r.run_id,'config',p_snapshot->'config');
end $function$;

CREATE OR REPLACE FUNCTION public.game_extreme_catalog132(p_version text, p_catalog jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
 if jsonb_typeof(p_catalog->'stageRows')<>'array' or jsonb_typeof(p_catalog->'rankRows')<>'array' then raise exception 'EXTREME_CATALOG_INVALID';end if;
 insert into "ExtremeRewardPlanning132" values(true,p_version,p_catalog) on conflict(id) do update set version=excluded.version,catalog=excluded.catalog where "ExtremeRewardPlanning132".version<=excluded.version;
 return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION public.game_extreme_progress130(p_account text, p_run uuid, p_seq integer, p_score bigint, p_stage integer, p_combat jsonb, p_finish boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r "ExtremeRuns130"; hp numeric; g numeric; total numeric:=0; i integer;
begin
 select * into r from "ExtremeRuns130" where run_id=p_run and account_id=p_account for update;
 if not found then raise exception 'EXTREME_RUN_NOT_FOUND';end if;
 if r.finished_at is not null then return jsonb_build_object('ok',true,'sequence',r.seq,'finished',true);end if;
 if p_seq=r.seq then
  if p_score<>r.score or p_stage<>r.stage then raise exception 'EXTREME_PROGRESS_CONFLICT';end if;
  return jsonb_build_object('ok',true,'sequence',r.seq,'finished',false);
 end if;
 if p_seq<>r.seq+1 or p_score<r.score or p_stage<r.stage or p_stage<1 or p_stage>1000 or p_score>9007199254740991 then raise exception 'EXTREME_PROGRESS_INVALID';end if;
 hp:=(r.snapshot->'config'->>'hp')::numeric;g:=(r.snapshot->'config'->>'growth')::numeric;
 for i in 1..p_stage-1 loop total:=total+floor(hp*power(g,i-1));end loop;
 -- Dark erosion heals the enemy: damage can exceed the sum of stage HP.
 if p_score<total then raise exception 'EXTREME_SCORE_INVALID';end if;
 if (p_combat->>'extremeId130')::uuid<>p_run or (p_combat->>'extremeScore130')::bigint<>p_score or (p_combat->>'extremeStage130')::integer<>p_stage then raise exception 'EXTREME_PROGRESS_INVALID';end if;
 p_combat:=jsonb_set(p_combat,'{extremeSeq130}',to_jsonb(p_seq));
 p_combat:=jsonb_set(p_combat,'{extremeConfig130}',r.snapshot->'config');
 p_combat:=p_combat-'extremeSync130'-'extremeBlocked130'-'extremeSettling130';
 update "ExtremeRuns130" set seq=p_seq,score=p_score,stage=p_stage,combat=p_combat,finished_at=case when p_finish then now() else null end where run_id=p_run;
 return jsonb_build_object('ok',true,'sequence',p_seq,'finished',p_finish);
end $function$;

CREATE OR REPLACE FUNCTION public.game_extreme_claim_info130(p_account text, p_kind text, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare rewards jsonb; best integer; s "ExtremeSeasons130"; rk bigint;
begin
 if exists(select 1 from "ExtremeClaims130" where account_id=p_account and claim_key=p_kind||':'||p_key) then return jsonb_build_object('claimed',true);end if;
 if p_kind='stage' then
 select max(stage) into best from "ExtremeRuns130" where account_id=p_account;
 select jsonb_agg(x) into rewards from "ExtremeRewardPlanning132" p cross join lateral jsonb_array_elements(p.catalog->'stageRows') x where x->>'RewardKey'=p_key and (x->>'Stage')::integer<=best;
 elsif p_kind='rank' then
 select * into s from "ExtremeSeasons130" where season_id=p_key;
 if not found or now()<(s.config->>'endAt')::timestamptz then raise exception 'EXTREME_SEASON_NOT_ENDED';end if;
 select rank into rk from game_extreme_ranks130(p_key) where account_id=p_account;
 if not exists(select 1 from jsonb_array_elements(s.config->'rankRanges') x where rk between (x->>'RankMin')::integer and (x->>'RankMax')::integer) then raise exception 'EXTREME_REWARD_NOT_READY';end if;
 select jsonb_agg(x) into rewards from "ExtremeRewardPlanning132" p cross join lateral jsonb_array_elements(p.catalog->'rankRows') x where rk between (x->>'RankMin')::integer and (x->>'RankMax')::integer;
 else raise exception 'EXTREME_CLAIM_INVALID';end if;
 if rewards is null or jsonb_array_length(rewards)=0 then raise exception 'EXTREME_REWARD_NOT_READY';end if;
 return jsonb_build_object('claimed',false,'rewards',rewards);
end $function$;

CREATE OR REPLACE FUNCTION public.game_extreme_claim130(p_account text, p_kind text, p_key text, p_expected bigint, p_save jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare s "PlayerSaves"; info jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended('extreme130:'||p_account,0));
 select * into s from "PlayerSaves" where account_id::text=p_account for update;
 if not found then raise exception 'SAVE_NOT_FOUND';end if;
 info:=game_extreme_claim_info130(p_account,p_kind,p_key);
 if coalesce((info->>'claimed')::boolean,false) then return jsonb_build_object('ok',true,'duplicate',true,'accountId',p_account,'save',s.save_json,'revision',s.revision);end if;
 if s.revision<>p_expected then raise exception 'SAVE_REVISION_CONFLICT';end if;
 update "PlayerSaves" set save_json=p_save,revision=revision+1,updated_at=now() where account_id::text=p_account returning * into s;
 insert into "ExtremeClaims130" values(p_account,p_kind||':'||p_key,info->'rewards',now());
 return jsonb_build_object('ok',true,'accountId',p_account,'save',s.save_json,'revision',s.revision);
end $function$;

CREATE OR REPLACE FUNCTION public.game_extreme_status130(p_account text, p_season text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare rankings jsonb; pending jsonb; claims jsonb; active jsonb; best integer; season jsonb;
begin
 select coalesce(jsonb_agg(to_jsonb(q)),'[]') into rankings from(select * from game_extreme_ranks130(p_season) order by rank limit 100)q;
 select coalesce(jsonb_agg(claim_key),'[]') into claims from "ExtremeClaims130" where account_id=p_account;
 select max(stage) into best from "ExtremeRuns130" where account_id=p_account;
 select jsonb_build_object('combat',combat,'runId',run_id) into active from "ExtremeRuns130" where account_id=p_account and finished_at is null;
 select config into season from "ExtremeSeasons130" where season_id=p_season;
 select coalesce(jsonb_agg(jsonb_build_object('seasonId',s.season_id,'rank',r.rank)),'[]') into pending from "ExtremeSeasons130" s cross join lateral game_extreme_ranks130(s.season_id) r where r.account_id=p_account and now()>=(s.config->>'endAt')::timestamptz and exists(select 1 from "ExtremeRewardPlanning132" p cross join lateral jsonb_array_elements(p.catalog->'rankRows') x where r.rank between (x->>'RankMin')::integer and (x->>'RankMax')::integer) and exists(select 1 from jsonb_array_elements(s.config->'rankRanges') x where r.rank between (x->>'RankMin')::integer and (x->>'RankMax')::integer) and not exists(select 1 from "ExtremeClaims130" c where c.account_id=p_account and c.claim_key='rank:'||s.season_id);
 return jsonb_build_object('ok',true,'season',season,'rankings',rankings,'bestStage',coalesce(best,1),'claims',claims,'active',active,'pendingRanks',pending);
end $function$;

