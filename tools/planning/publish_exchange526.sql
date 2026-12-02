-- Approved cleanup and two new 100-powder recipes. Does not reset player saves or active World Boss state.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $publish$
DECLARE oldrow public."GameDataCurrent"%ROWTYPE; planning jsonb; package jsonb; rows jsonb;name text;id text;entry jsonb;stamp timestamptz:=clock_timestamp();version526 text;
BEGIN
 SELECT * INTO STRICT oldrow FROM public."GameDataCurrent" WHERE channel='production' FOR UPDATE;
 planning:=oldrow.data_json->'data';
 IF jsonb_typeof(planning) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'PLANNING_INVALID';END IF;
 planning:=planning-'DungeonBosses'-'DungeonDifficulties';
 FOREACH name IN ARRAY ARRAY['GameConfig','EnemyBehaviors','BossPhases','EnemyModules'] LOOP
  SELECT coalesce(jsonb_agg(r ORDER BY ord),'[]') INTO rows FROM jsonb_array_elements(coalesce(planning->name,'[]')) WITH ORDINALITY t(r,ord)
  WHERE NOT (coalesce(r->>'Key','')='DungeonUnlockFloor' OR coalesce(r->>'EnemyID','') LIKE 'dungeon\_%' ESCAPE '\' OR coalesce(r->>'ModuleID','') LIKE 'ph\_%' ESCAPE '\');
  planning:=jsonb_set(planning,ARRAY[name],rows);
 END LOOP;
 rows:=coalesce(planning->'ExchangeRecipes','[]');
 FOREACH id IN ARRAY ARRAY['cfiredragon','starterGem'] LOOP
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(planning->'Gems') g WHERE g->>'GemID'=id) THEN RAISE EXCEPTION 'GEM_MISSING: %',id;END IF;
  entry:=jsonb_build_object('RecipeID','powder_'||id,'Enabled',true,'DisplayOrder',CASE id WHEN 'cfiredragon' THEN 19 ELSE 20 END,'CostType','POWDER','CostID','gemPowder','CostQuantity',100,'RewardType','GEM','RewardID',id,'RewardQuantity',1);
  SELECT coalesce(jsonb_agg(r ORDER BY ord),'[]') INTO rows FROM jsonb_array_elements(rows) WITH ORDINALITY t(r,ord) WHERE r->>'RecipeID'<>entry->>'RecipeID';
  rows:=rows||jsonb_build_array(entry);
 END LOOP;
 planning:=jsonb_set(planning,'{ExchangeRecipes}',rows);
 IF planning=oldrow.data_json->'data' THEN RETURN;END IF;
 version526:=to_char(stamp AT TIME ZONE 'UTC','YYYYMMDD-HH24MISS')||'-exchange526';
 package:=jsonb_set(oldrow.data_json,'{data}',planning)||jsonb_build_object('dataVersion',version526,'generatedAt',stamp);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) SELECT oldrow.version,oldrow.published_at,'exchange526-backup',oldrow.data_json WHERE NOT EXISTS(SELECT 1 FROM public."GameDataVersions" WHERE version=oldrow.version);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) VALUES(version526,stamp,'exchange526-approved',package);
 UPDATE public."GameDataCurrent" SET version=version526,published_at=stamp,data_json=package WHERE channel='production';
END $publish$;
COMMIT;
