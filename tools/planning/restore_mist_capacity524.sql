-- Repair the capacity regression in the Nov 24 planning publication.
-- Only rule values change. Inventories, pending loot and player saves are untouched.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $capacity$
DECLARE
 oldrow public."GameDataCurrent"%ROWTYPE;
 season_row public.mist_seasons465%ROWTYPE;
 cfg jsonb; pkg jsonb; stamp timestamptz:=clock_timestamp(); next_version text;
 keys text[]:=ARRAY['EquipmentCapacity','GemCapacity','ChestCapacity'];
 before_seasons jsonb;
BEGIN
 PERFORM 1 FROM public.mist_runtime468 WHERE id=true FOR UPDATE;
 SELECT * INTO STRICT oldrow FROM public."GameDataCurrent" WHERE channel='production' FOR UPDATE;
 IF oldrow.version <> '20261124-020313-cdbd5484' THEN RAISE EXCEPTION 'PLANNING_VERSION_CHANGED'; END IF;
 IF (SELECT count(*) FROM jsonb_array_elements(oldrow.data_json->'data'->'MistConfig') r WHERE r->>'Key'=ANY(keys) AND r->>'Value'='10') <> 3
 THEN RAISE EXCEPTION 'CAPACITY_CONFIG_CHANGED'; END IF;
 SELECT jsonb_agg(jsonb_build_object('id',id,'config',rules->'planning'->'MistConfig')) INTO before_seasons FROM public.mist_seasons465 WHERE status='ACTIVE';
 FOR season_row IN SELECT * FROM public.mist_seasons465 WHERE status='ACTIVE' FOR UPDATE LOOP
  IF (SELECT count(*) FROM jsonb_array_elements(season_row.rules->'planning'->'MistConfig') r WHERE r->>'Key'=ANY(keys) AND r->>'Value' IN ('10','20')) <> 3
  THEN RAISE EXCEPTION 'SEASON_CAPACITY_CONFIG_CHANGED'; END IF;
  SELECT jsonb_agg(CASE WHEN r.value->>'Key'=ANY(keys) THEN r.value||jsonb_build_object('Value',20) ELSE r.value END ORDER BY r.ord)
  INTO cfg FROM jsonb_array_elements(season_row.rules->'planning'->'MistConfig') WITH ORDINALITY r(value,ord);
  UPDATE public.mist_seasons465 SET rules=jsonb_set(rules,'{planning,MistConfig}',cfg) WHERE id=season_row.id;
 END LOOP;
 SELECT jsonb_agg(CASE WHEN r.value->>'Key'=ANY(keys) THEN r.value||jsonb_build_object('Value',20) ELSE r.value END ORDER BY r.ord)
 INTO cfg FROM jsonb_array_elements(oldrow.data_json->'data'->'MistConfig') WITH ORDINALITY r(value,ord);
 next_version:=to_char(stamp AT TIME ZONE 'UTC','YYYYMMDD-HH24MISS')||'-mistcapacity524';
 pkg:=jsonb_set(oldrow.data_json,'{data,MistConfig}',cfg)||jsonb_build_object('dataVersion',next_version,'generatedAt',stamp);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json)
 SELECT oldrow.version,oldrow.published_at,'mistcapacity524-backup',oldrow.data_json WHERE NOT EXISTS(SELECT 1 FROM public."GameDataVersions" WHERE version=oldrow.version);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) VALUES(next_version,stamp,'mistcapacity524-repair',pkg);
 UPDATE public."GameDataCurrent" SET version=next_version,published_at=stamp,data_json=pkg WHERE channel='production';
 UPDATE public.mist_runtime468 SET revision=revision+1,meta=meta||jsonb_build_object('mistcapacity524',jsonb_build_object('appliedAt',stamp,'previousPlanningVersion',oldrow.version,'seasonsBefore',before_seasons)) WHERE id=true;
END $capacity$;
COMMIT;
