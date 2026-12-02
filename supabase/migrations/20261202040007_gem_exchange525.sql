-- All costs, random rolls and outputs are resolved inside the existing locked,
-- revision-checked, idempotent game_inventory_action transaction.
DO $$ BEGIN
 IF to_regprocedure('public.game_apply_inventory_before525(jsonb,jsonb,jsonb)') IS NULL THEN
  ALTER FUNCTION public.game_apply_inventory_operation(jsonb,jsonb,jsonb) RENAME TO game_apply_inventory_before525;
 END IF;
END $$;

CREATE OR REPLACE FUNCTION public.game_apply_inventory_operation(s jsonb, op jsonb, rules jsonb)
RETURNS jsonb LANGUAGE plpgsql SET search_path='' AS $$
DECLARE
 action text:=op->>'action'; bag jsonb:=s->'gems'; ids jsonb:=op->'ids';
 recipe jsonb; t jsonb; it jsonb; stats jsonb; sockets jsonb; cfg jsonb;
 id text; kind text; target text; costkind text; costid text; k text; col text;
 cnt integer; idx integer; i integer; qty integer; cost integer; reward integer;
 powder bigint; gained integer:=0; lo integer; hi integer; bosslo integer; bosshi integer; n integer; worldgem boolean;
BEGIN
 IF action NOT IN ('dismantleGem','exchange') OR action IS NULL THEN
  RETURN public.game_apply_inventory_before525(s,op,rules);
 END IF;
 IF jsonb_typeof(bag) IS DISTINCT FROM 'array' OR jsonb_typeof(s->'inventory') IS DISTINCT FROM 'array'
 OR jsonb_typeof(coalesce(s->'consumables','{}')) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'SAVE_SCHEMA_INVALID'; END IF;
 SELECT jsonb_object_agg(r->>'Key',r->'Value') INTO cfg FROM jsonb_array_elements(coalesce(rules->'ExchangeConfig','[]')) r;
 IF lower(coalesce(cfg->>'Enabled','false')) NOT IN ('true','1') THEN RAISE EXCEPTION 'EXCHANGE_NOT_OPEN'; END IF;
 powder:=coalesce((s#>>'{consumables,gemPowder}')::bigint,0);
 IF powder<0 OR powder>2147483647 THEN RAISE EXCEPTION 'POWDER_COUNT_INVALID'; END IF;
 IF action='dismantleGem' THEN
  lo:=(cfg->>'PowderMin')::integer;hi:=(cfg->>'PowderMax')::integer;
  IF lo IS NULL OR hi IS NULL OR lo<1 OR hi<lo OR hi>100 THEN RAISE EXCEPTION 'POWDER_RULES_INVALID'; END IF;
  bosslo:=(cfg->>'WorldBossPowderMin')::integer;bosshi:=(cfg->>'WorldBossPowderMax')::integer;
  IF bosslo IS NULL OR bosshi IS NULL OR bosslo<1 OR bosshi<bosslo OR bosshi>100 THEN RAISE EXCEPTION 'POWDER_RULES_INVALID'; END IF;
  costkind:='GEM';
 ELSE
  SELECT count(*),min(r::text)::jsonb INTO cnt,recipe FROM jsonb_array_elements(coalesce(rules->'ExchangeRecipes','[]')) r WHERE r->>'RecipeID'=op->>'recipeId';
  IF cnt<>1 OR lower(coalesce(recipe->>'Enabled','false')) NOT IN ('true','1') THEN RAISE EXCEPTION 'EXCHANGE_RECIPE_DISABLED'; END IF;
  IF coalesce(op->>'quantity','1') !~ '^[1-9][0-9]?$' THEN RAISE EXCEPTION 'EXCHANGE_QUANTITY_INVALID'; END IF;
  qty:=coalesce((op->>'quantity')::integer,1);
  IF coalesce(recipe->>'CostQuantity','') !~ '^[1-9][0-9]{0,5}$' OR coalesce(recipe->>'RewardQuantity','') !~ '^[1-9][0-9]?$' THEN RAISE EXCEPTION 'EXCHANGE_RULES_INVALID'; END IF;
  cost:=(recipe->>'CostQuantity')::integer*qty;reward:=(recipe->>'RewardQuantity')::integer*qty;
  IF reward>100 OR cost>1000000 THEN RAISE EXCEPTION 'EXCHANGE_QUANTITY_INVALID'; END IF;
  costkind:=recipe->>'CostType';costid:=recipe->>'CostID';kind:=recipe->>'RewardType';target:=recipe->>'RewardID';
  IF costkind NOT IN ('POWDER','GEM') OR kind NOT IN ('GEM','EQUIPMENT','CONSUMABLE') OR costkind IS NULL OR kind IS NULL THEN RAISE EXCEPTION 'EXCHANGE_RULES_INVALID'; END IF;
  IF costkind='POWDER' THEN
   IF costid IS DISTINCT FROM 'gemPowder' THEN RAISE EXCEPTION 'EXCHANGE_RULES_INVALID'; END IF;
   IF powder<cost THEN RAISE EXCEPTION 'INSUFFICIENT_POWDER'; END IF;
   powder:=powder-cost;
  END IF;
 END IF;
 IF costkind='GEM' THEN
  IF jsonb_typeof(ids) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'INVALID_GEM_SELECTION'; END IF;
  cnt:=jsonb_array_length(ids);
  IF cnt<1 OR cnt>100 OR (action='exchange' AND cnt<>cost)
   OR EXISTS(SELECT 1 FROM jsonb_array_elements(ids) x WHERE jsonb_typeof(x)<>'string')
   OR (SELECT count(DISTINCT x) FROM jsonb_array_elements_text(ids) x)<>cnt THEN RAISE EXCEPTION 'INVALID_GEM_SELECTION'; END IF;
  FOR id IN SELECT jsonb_array_elements_text(ids) LOOP
   SELECT count(*),min((ordinality-1)::integer) INTO cnt,idx FROM jsonb_array_elements(bag) WITH ORDINALITY e(value,ordinality) WHERE value->>'id'=id;
   IF cnt<>1 THEN RAISE EXCEPTION 'GEM_NOT_OWNED_OR_DUPLICATE'; END IF;
   it:=bag->idx;
   IF coalesce((it->>'locked')::boolean,false) OR coalesce((it->>'favorite')::boolean,false)
    OR coalesce(s->'favoriteGemIds','[]') ? id OR coalesce(s->'lockedGemIds','[]') ? id THEN RAISE EXCEPTION 'GEM_PROTECTED'; END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(s->'inventory') x,jsonb_array_elements(coalesce(x->'gems','[]')) g WHERE g->>'id'=id) THEN RAISE EXCEPTION 'GEM_SOCKETED'; END IF;
   IF action='exchange' AND it->>'template' IS DISTINCT FROM costid THEN RAISE EXCEPTION 'EXCHANGE_GEM_MISMATCH'; END IF;
   IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(rules->'Gems') r WHERE r->>'GemID'=it->>'template') THEN RAISE EXCEPTION 'GEM_TEMPLATE_INVALID'; END IF;
   bag:=bag-idx;
   IF action='dismantleGem' THEN
    -- Source classification comes from published reward rows, never a client flag.
    worldgem:=EXISTS(SELECT 1 FROM jsonb_array_elements(coalesce(rules->'WorldBossPool','[]')) r WHERE r->>'RewardGemID'=it->>'template');
    gained:=gained+CASE WHEN worldgem THEN bosslo+floor(random()*(bosshi-bosslo+1))::integer ELSE lo+floor(random()*(hi-lo+1))::integer END;
   END IF;
  END LOOP;
 END IF;
 powder:=powder+gained;
 IF powder>2147483647 THEN RAISE EXCEPTION 'POWDER_COUNT_INVALID'; END IF;
 s:=jsonb_set(jsonb_set(s,'{gems}',bag),'{consumables}',coalesce(s->'consumables','{}')||jsonb_build_object('gemPowder',powder));
 IF action='exchange' THEN
  SELECT count(*),min(r::text)::jsonb INTO cnt,t FROM jsonb_array_elements(coalesce(rules->CASE kind WHEN 'GEM' THEN 'Gems' WHEN 'EQUIPMENT' THEN 'Equipment' ELSE 'Consumables' END,'[]')) r
   WHERE r->>CASE kind WHEN 'GEM' THEN 'GemID' WHEN 'EQUIPMENT' THEN 'ItemID' ELSE 'ContentID' END=target;
  IF cnt<>1 OR lower(coalesce(t->>'Enabled','true')) NOT IN ('true','1') OR coalesce(target,'') IN ('','gmsword','gemPowder') THEN RAISE EXCEPTION 'EXCHANGE_REWARD_INVALID'; END IF;
  IF kind='CONSUMABLE' THEN
   -- Match the game's canonical stores. Powder is not a battle skill/item slot.
   k:=CASE WHEN target='legendaryHammer' THEN 'enhancementItems' ELSE 'consumables' END;
   n:=coalesce((s->k->>target)::integer,0);
   IF n<0 OR n>2147483647-reward THEN RAISE EXCEPTION 'CONSUMABLE_COUNT_INVALID'; END IF;
   s:=jsonb_set(s,ARRAY[k],coalesce(s->k,'{}')||jsonb_build_object(target,n+reward));
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(coalesce(rules->'Skills','[]')) r WHERE r->>'SkillID'=target AND r->>'Type' IN ('item','consumable')) AND NOT(coalesce(s->'skillsOwned','[]') ? target) THEN
    s:=jsonb_set(s,'{skillsOwned}',coalesce(s->'skillsOwned','[]')||to_jsonb(target));
   END IF;
  ELSE
   stats:='{}';
   FOREACH col IN ARRAY ARRAY['HP','DEF','PATK','MATK','Crit','CritDamage'] LOOP
    k:=CASE col WHEN 'HP' THEN 'hp' WHEN 'DEF' THEN 'def' WHEN 'PATK' THEN 'patk' WHEN 'MATK' THEN 'matk' WHEN 'Crit' THEN 'crit' ELSE 'critDamage' END;
    stats:=jsonb_set(stats,ARRAY[k],to_jsonb(coalesce(nullif(t->>col,'')::numeric,0)));
   END LOOP;
   FOR i IN 1..reward LOOP
    it:=jsonb_build_object('id',gen_random_uuid()::text,'template',target,'name',t->>'Name','stats',stats,'effect',coalesce(t->>'EffectKey',''),'acquiredAt',now(),'dropSource','exchange');
    IF kind='GEM' THEN
     it:=it||jsonb_build_object('price',coalesce((t->>'Price')::numeric,0),'boss',lower(coalesce(t->>'BossOnly','false'))='true','visualColor',coalesce(t->>'VisualColor',''));
     s:=jsonb_set(s,'{gems}',(s->'gems')||jsonb_build_array(it));
    ELSE
     n:=coalesce((t->>'BaseSockets')::integer,0);
     IF n<0 OR n>10 OR coalesce(t->>'Slot','') NOT IN ('head','armor','weapon','special','ring') THEN RAISE EXCEPTION 'EXCHANGE_REWARD_INVALID'; END IF;
     SELECT coalesce(jsonb_agg('null'::jsonb),'[]') INTO sockets FROM generate_series(1,n);
     it:=it||jsonb_build_object('price',coalesce((t->>'BasePrice')::numeric,0),'rarity',t->>'Rarity','slot',t->>'Slot','sockets',n,'gems',sockets,'enhance',0,'iconSymbol',coalesce(t->>'IconSymbol',''));
     s:=jsonb_set(s,'{inventory}',(s->'inventory')||jsonb_build_array(it));
    END IF;
   END LOOP;
  END IF;
 END IF;
 RETURN s;
END $$;
REVOKE ALL ON FUNCTION public.game_apply_inventory_before525(jsonb,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.game_apply_inventory_operation(jsonb,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.game_apply_inventory_operation(jsonb,jsonb,jsonb) TO service_role;

-- Old clients cannot start a retired dungeon. Existing battle finish/cancel and
-- historical records remain readable; no player possessions/history are deleted.
DO $$ BEGIN
 IF to_regprocedure('public.game_battle_start_before525(text,uuid,bigint,jsonb,jsonb)') IS NULL THEN
  ALTER FUNCTION public.game_battle_start78(text,uuid,bigint,jsonb,jsonb) RENAME TO game_battle_start_before525;
 END IF;
END $$;
CREATE OR REPLACE FUNCTION public.game_battle_start78(p_account text,p_request uuid,p_expected bigint,p_selection jsonb,p_snapshot jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF p_selection->>'mode'='dungeon' THEN RAISE EXCEPTION 'DUNGEON_RETIRED'; END IF;
 RETURN public.game_battle_start_before525(p_account,p_request,p_expected,p_selection,p_snapshot);
END $$;
REVOKE ALL ON FUNCTION public.game_battle_start_before525(text,uuid,bigint,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.game_battle_start78(text,uuid,bigint,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.game_battle_start78(text,uuid,bigint,jsonb,jsonb) TO service_role;
