-- Golden armor: change only its Equipment / RelicPools entries; preserve all player data.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $publish$
DECLARE oldrow public."GameDataCurrent"%ROWTYPE; planning jsonb; package jsonb; rows jsonb; stamp timestamptz:=clock_timestamp(); edition text;
BEGIN
 SELECT * INTO STRICT oldrow FROM public."GameDataCurrent" WHERE channel='production' FOR UPDATE;
 planning:=oldrow.data_json->'data';
 IF jsonb_typeof(planning->'Equipment') IS DISTINCT FROM 'array' OR jsonb_typeof(planning->'RelicPools') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'PLANNING_INVALID'; END IF;
 SELECT coalesce(jsonb_agg(r ORDER BY ord),'[]') INTO rows FROM jsonb_array_elements(planning->'Equipment') WITH ORDINALITY t(r,ord) WHERE r->>'ItemID' IS DISTINCT FROM 'goldendragonArmor';
 planning:=jsonb_set(planning,'{Equipment}',rows||jsonb_build_array('{"ItemID": "goldendragonArmor", "Name": "黃金鎧甲", "Slot": "armor", "Rarity": "傳說", "等級": "85", "HP": 220, "DEF": 45, "PATK": 0, "MATK": 0, "Crit": 0, "CritDamage": 0, "BasePrice": 500, "BaseSockets": 0, "IconSymbol": "🛡️", "EffectKey": "fx_reduce_direct_percent_25_hple_50|fx_lifesteal_percent_25_hple_50"}'::jsonb));
 SELECT coalesce(jsonb_agg(r ORDER BY ord),'[]') INTO rows FROM jsonb_array_elements(planning->'RelicPools') WITH ORDINALITY t(r,ord) WHERE NOT (r->>'PoolType'='BOSS_EQUIPMENT' AND r->>'ContentID'='goldendragonArmor');
 planning:=jsonb_set(planning,'{RelicPools}',rows||jsonb_build_array('{"Enabled": true, "PoolType": "BOSS_EQUIPMENT", "ContentID": "goldendragonArmor"}'::jsonb));
 IF planning=oldrow.data_json->'data' THEN RETURN; END IF;
 edition:=to_char(stamp AT TIME ZONE 'UTC','YYYYMMDD-HH24MISS')||'-golden552';
 package:=jsonb_set(oldrow.data_json,'{data}',planning)||jsonb_build_object('dataVersion',edition,'generatedAt',stamp);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) SELECT oldrow.version,oldrow.published_at,'golden552-backup',oldrow.data_json WHERE NOT EXISTS(SELECT 1 FROM public."GameDataVersions" WHERE version=oldrow.version);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) VALUES(edition,stamp,'golden552-approved',package);
 UPDATE public."GameDataCurrent" SET version=edition,published_at=stamp,data_json=package WHERE channel='production';
END $publish$;
COMMIT;
