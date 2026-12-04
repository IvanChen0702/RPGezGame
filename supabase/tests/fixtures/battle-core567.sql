CREATE OR REPLACE FUNCTION public.game_battle_commit78_core297(p_account text, p_battle uuid, p_request uuid, p_expected bigint, p_payload jsonb, p_save jsonb, p_record jsonb, p_rewards jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare rec public."PlayerSaves"%rowtype;b public.game_battles78%rowtype;uid uuid;score bigint;floor_num integer;cutoff bigint;cnt integer;response jsonb;metrics jsonb;perfect jsonb;floor_key text;peak bigint;
begin
 select * into strict rec from public."PlayerSaves" where account_id=p_account for update;
 select * into strict b from public.game_battles78 where battle_id=p_battle and account_id=p_account for update;
 if b.finished_at is not null then
  if b.finish_request is distinct from p_request or b.finish_payload is distinct from jsonb_build_object('hash',md5(p_payload::text)) then raise exception 'BATTLE_ALREADY_FINISHED';end if;
  return b.result||jsonb_build_object('duplicate',true,'save',rec.save_json,'revision',rec.revision);
 end if;
 if rec.revision is distinct from p_expected then raise exception 'SAVE_REVISION_CONFLICT';end if;
 if p_payload->>'result'='won' and b.started_at<now()-interval '24 hours' then raise exception 'BATTLE_EXPIRED';end if;
 metrics:=coalesce(rec.save_json->'achievementMetrics','{}');
 if p_payload->>'result' in ('won','lost') then
  peak:=greatest(0,least(9007199254740991,(p_payload->>'peakDamage')::bigint));
  metrics:=jsonb_set(metrics,'{maxRoundDamage}',to_jsonb(greatest(coalesce((metrics->>'maxRoundDamage')::bigint,0),peak)));
  if p_payload->>'result'='won' and b.selection->>'mode'='main' and b.goat_count=0 then
   floor_key:=b.selection->>'floor';perfect:=coalesce(metrics->'perfectClears','{}');
   perfect:=jsonb_set(perfect,array[floor_key],to_jsonb(coalesce((perfect->>floor_key)::bigint,0)+1));
   metrics:=jsonb_set(metrics,'{perfectClears}',perfect);
  end if;
 end if;
 p_save:=jsonb_set(p_save,'{achievementMetrics}',metrics);
 update public."PlayerSaves" set save_json=p_save,revision=revision+1,level=(p_save->>'level')::integer,max_cleared=coalesce((p_save->>'maxCleared')::integer,0),nickname=p_save->>'nickname',updated_at=now() where "PlayerSaves".id=rec.id;
 if p_record is not null and p_record<>'null' then
  floor_num:=(b.selection->>'floor')::integer;score:=(p_record->>'peakDamage')::bigint;
  select auth_user_id into strict uid from public.game_identity_links where legacy_account_id=p_account;
  perform pg_advisory_xact_lock(68390,floor_num);
  select count(*),min(peak_damage) into cnt,cutoff from public.main_clear_damage_top50 where floor=floor_num;
  if exists(select 1 from public.main_clear_damage_top50 where auth_user_id=uid and floor=floor_num and peak_damage<score) or
   (not exists(select 1 from public.main_clear_damage_top50 where auth_user_id=uid and floor=floor_num) and (cnt<50 or score>cutoff)) then
   insert into public.main_clear_damage_top50(auth_user_id,battle_id,account_id,nickname,floor,enemy_key,peak_damage,peak_turn,battle_turns,save_revision,completed_at,equipment_snapshot,skill_snapshot,stats_snapshot,sacrifice_goat_triggers)
   values(uid,p_battle,p_account,p_save->>'nickname',floor_num,b.snapshot#>>'{enemy,id}',score,(p_record->>'peakTurn')::integer,(p_record->>'turns')::integer,rec.revision+1,now(),b.snapshot->'equipment',b.snapshot->'skills',jsonb_build_object('start',b.snapshot->'stats'),b.goat_count)
   on conflict(auth_user_id,floor) do update set battle_id=excluded.battle_id,nickname=excluded.nickname,enemy_key=excluded.enemy_key,peak_damage=excluded.peak_damage,peak_turn=excluded.peak_turn,battle_turns=excluded.battle_turns,save_revision=excluded.save_revision,completed_at=excluded.completed_at,received_at=now(),equipment_snapshot=excluded.equipment_snapshot,skill_snapshot=excluded.skill_snapshot,stats_snapshot=excluded.stats_snapshot,sacrifice_goat_triggers=excluded.sacrifice_goat_triggers;
   delete from public.main_clear_damage_top50 where (auth_user_id,battle_id) in (select auth_user_id,battle_id from public.main_clear_damage_top50 where floor=floor_num order by peak_damage desc,received_at,battle_id offset 50);
  end if;
 end if;
 response:=jsonb_build_object('ok',true,'accountId',p_account,'revision',rec.revision+1,'save',p_save,'rewards',p_rewards,'goatCount',b.goat_count,'outcome',p_payload->>'result');
 update public.game_battles78 set finished_at=now(),finish_request=p_request,finish_payload=jsonb_build_object('hash',md5(p_payload::text)),snapshot='{}'::jsonb,result=response-'save' where battle_id=p_battle;
 return response;
end $function$;

