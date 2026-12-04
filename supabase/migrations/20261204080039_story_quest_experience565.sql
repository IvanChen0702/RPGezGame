BEGIN;
SET LOCAL lock_timeout='3s';
CREATE OR REPLACE FUNCTION public.game_quest_apply368(p_account text, p_request text, p_expected bigint, p_state_version bigint, p_body jsonb, p_save jsonb, p_states jsonb, p_result jsonb, p_metrics jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE s public."PlayerSaves"%rowtype;q public.game_quests368%rowtype;r jsonb;expected_exp_save jsonb;planning565 jsonb;exp565 bigint:=0;declared565 bigint;level565 integer;balance565 numeric;talent565 numeric;points565 integer;pending565 jsonb;field565 text;
BEGIN
 IF p_request IS NULL OR p_request!~'^[a-zA-Z0-9_-]{8,100}$' OR p_account IS NULL THEN RAISE EXCEPTION 'QUEST_REQUEST_INVALID';END IF;
 SELECT * INTO STRICT s FROM public."PlayerSaves" WHERE account_id::text=p_account FOR UPDATE;
 PERFORM 1 FROM public."Accounts" WHERE account_id::text=p_account AND NOT disabled FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'ACCOUNT_DISABLED';END IF;
 r:=public.game_quest_receipt368(p_account,p_request,p_body);IF r IS NOT NULL THEN RETURN r;END IF;
 IF s.revision IS DISTINCT FROM p_expected THEN RAISE EXCEPTION 'SAVE_REVISION_CONFLICT';END IF;
 IF public.game_quest_battle_active392(p_account) THEN RAISE EXCEPTION 'QUEST_BATTLE_ACTIVE';END IF;
 INSERT INTO public.game_quests368(account_id) VALUES(p_account) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT q FROM public.game_quests368 WHERE account_id=p_account FOR UPDATE;
 IF q.version IS DISTINCT FROM p_state_version THEN RAISE EXCEPTION 'QUEST_STATE_CHANGED';END IF;
 INSERT INTO public.game_quest_metrics368(account_id) VALUES(p_account) ON CONFLICT DO NOTHING;
 PERFORM 1 FROM public.game_quest_metrics368 WHERE account_id=p_account AND metrics=p_metrics FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'QUEST_STATE_CHANGED';END IF;
 IF p_save IS NULL OR p_states IS NULL OR jsonb_typeof(p_save)<>'object' OR octet_length(p_save::text)>520000 OR jsonb_typeof(p_states)<>'object' OR octet_length(p_states::text)>100000 THEN RAISE EXCEPTION 'QUEST_PAYLOAD_INVALID';END IF;

 -- Recompute the only newly permitted save fields from published, fixed EXP rewards.
 expected_exp_save := s.save_json;
 SELECT data_json->'data' INTO planning565 FROM public."GameDataCurrent" WHERE channel='production';
 IF p_body->>'action'='quest/claim' THEN
  SELECT coalesce(sum((x->>'Quantity')::bigint),0) INTO exp565
  FROM jsonb_array_elements(coalesce(planning565->'QuestRewards','[]'::jsonb)) x
  WHERE x->>'QuestID'=p_body->>'questId' AND x->>'Type'='EXP' AND x->>'Timing'='complete' AND coalesce(x->>'ChoiceGroup','')='';
 END IF;
 IF exp565>0 THEN
  IF coalesce((q.states->(p_body->>'questId')->>'completed')::boolean,false)
   OR NOT coalesce((q.states->(p_body->>'questId')->>'accepted')::boolean,false)
   OR NOT coalesce((p_states->(p_body->>'questId')->>'completed')::boolean,false)
   THEN RAISE EXCEPTION 'QUEST_EXP_NOT_READY'; END IF;
  SELECT coalesce(sum((x->>'Quantity')::bigint),0) INTO declared565 FROM jsonb_array_elements(coalesce(p_result->'rewards','[]')) x WHERE x->>'Type'='EXP';
  IF declared565<>exp565 THEN RAISE EXCEPTION 'QUEST_EXP_REWARD_MISMATCH';END IF;
  SELECT coalesce((x->>'Value')::integer,3) INTO points565 FROM jsonb_array_elements(coalesce(planning565->'GameConfig','[]')) x WHERE x->>'Key'='TalentPointsPerLevel';
  points565:=coalesce(points565,3);
  IF points565<0 OR exp565>1000000 THEN RAISE EXCEPTION 'QUEST_EXP_INVALID';END IF;
  level565:=coalesce((s.save_json->>'level')::integer,1);
  balance565:=coalesce((s.save_json->>'exp')::numeric,0)+exp565;
  talent565:=coalesce((s.save_json->>'talent')::numeric,0);
  pending565:=coalesce(s.save_json->'pendingLevelUps','[]'::jsonb);
  WHILE level565<250 AND balance565>=CASE WHEN level565<=2 THEN 10 ELSE 10+level565*10 END LOOP
   balance565:=balance565-CASE WHEN level565<=2 THEN 10 ELSE 10+level565*10 END;
   level565:=level565+1;talent565:=talent565+points565;pending565:=pending565||to_jsonb(level565);
  END LOOP;
  IF level565>=250 THEN level565:=250;balance565:=0;END IF;
  expected_exp_save:=expected_exp_save||jsonb_build_object('level',level565,'exp',balance565);
  IF level565>coalesce((s.save_json->>'level')::integer,1) THEN expected_exp_save:=expected_exp_save||jsonb_build_object('talent',talent565,'pendingLevelUps',pending565);END IF;
 END IF;
 FOREACH field565 IN ARRAY ARRAY['level','exp','talent','pendingLevelUps'] LOOP
  IF p_save->field565 IS DISTINCT FROM expected_exp_save->field565 THEN RAISE EXCEPTION 'QUEST_EXP_SAVE_MISMATCH';END IF;
 END LOOP;
 IF (p_save-ARRAY['gold','stones','enhanceStones','enhancementItems','inventory','gems','consumables','skillsOwned','ownedTitles','pets297','level','exp','talent','pendingLevelUps']) IS DISTINCT FROM (s.save_json-ARRAY['gold','stones','enhanceStones','enhancementItems','inventory','gems','consumables','skillsOwned','ownedTitles','pets297','level','exp','talent','pendingLevelUps']) THEN RAISE EXCEPTION 'QUEST_UNRELATED_SAVE_CHANGE';END IF;
 PERFORM set_config('game.mutation78','allowed',true);PERFORM set_config('game.pet297','allowed',true);PERFORM set_config('game.quest368','allowed',true);
 UPDATE public."PlayerSaves" SET save_json=p_save,revision=revision+1,updated_at=now() WHERE account_id::text=p_account RETURNING * INTO s;
 IF s.save_json IS DISTINCT FROM p_save THEN RAISE EXCEPTION 'QUEST_SAVE_GUARD_CONFLICT';END IF;
 UPDATE public.game_quests368 SET states=p_states,version=version+1 WHERE account_id=p_account;
 INSERT INTO public.game_quest_receipts368(account_id,request_id,body,result) VALUES(p_account,p_request,p_body-'sessionToken'-'expectedSaveRevision',coalesce(p_result,'{}'));
 PERFORM set_config('game.quest368','',true);PERFORM set_config('game.pet297','',true);PERFORM set_config('game.mutation78','',true);
 RETURN coalesce(p_result,'{}')||jsonb_build_object('ok',true,'accountId',p_account,'save',s.save_json,'revision',s.revision);
END$function$;
REVOKE ALL ON FUNCTION public.game_quest_apply368(text,text,bigint,bigint,jsonb,jsonb,jsonb,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.game_quest_apply368(text,text,bigint,bigint,jsonb,jsonb,jsonb,jsonb,jsonb) TO service_role;
COMMIT;
