CREATE OR REPLACE FUNCTION public.game_quest_apply368(p_account text, p_request text, p_expected bigint, p_state_version bigint, p_body jsonb, p_save jsonb, p_states jsonb, p_result jsonb, p_metrics jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE s public."PlayerSaves"%rowtype;q public.game_quests368%rowtype;r jsonb;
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
 IF (p_save-ARRAY['gold','stones','enhanceStones','enhancementItems','inventory','gems','consumables','skillsOwned','ownedTitles','pets297']) IS DISTINCT FROM (s.save_json-ARRAY['gold','stones','enhanceStones','enhancementItems','inventory','gems','consumables','skillsOwned','ownedTitles','pets297']) THEN RAISE EXCEPTION 'QUEST_UNRELATED_SAVE_CHANGE';END IF;
 PERFORM set_config('game.mutation78','allowed',true);PERFORM set_config('game.pet297','allowed',true);PERFORM set_config('game.quest368','allowed',true);
 UPDATE public."PlayerSaves" SET save_json=p_save,revision=revision+1,updated_at=now() WHERE account_id::text=p_account RETURNING * INTO s;
 IF s.save_json IS DISTINCT FROM p_save THEN RAISE EXCEPTION 'QUEST_SAVE_GUARD_CONFLICT';END IF;
 UPDATE public.game_quests368 SET states=p_states,version=version+1 WHERE account_id=p_account;
 INSERT INTO public.game_quest_receipts368(account_id,request_id,body,result) VALUES(p_account,p_request,p_body-'sessionToken'-'expectedSaveRevision',coalesce(p_result,'{}'));
 PERFORM set_config('game.quest368','',true);PERFORM set_config('game.pet297','',true);PERFORM set_config('game.mutation78','',true);
 RETURN coalesce(p_result,'{}')||jsonb_build_object('ok',true,'accountId',p_account,'save',s.save_json,'revision',s.revision);
END$function$

