BEGIN;
SET LOCAL lock_timeout='5s';
-- Read-only production inspection confirmed these three triggers only validate
-- data.MistConfig (stamina packs, airdrops, roadside chests). They do not mutate
-- other modes. Abort if any audited function body changed before removal.
DO $scope$
DECLARE r record; actual text;
BEGIN
 FOR r IN SELECT * FROM (VALUES
  ('game_planning_resources487','c3b82cd25d1e8e9ef8f28504bde9966b'),
  ('game_planning_road_chests492','31a777ccffc0124a343d66a755d45008'),
  ('game_planning_mist498','ea763f169cc5ebb9a487f056ba57639f')
 ) AS expected(name,hash) LOOP
  SELECT md5(p.prosrc) INTO actual FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname=r.name;
  IF actual IS DISTINCT FROM r.hash THEN RAISE EXCEPTION 'RETIREMENT_SCOPE_CHANGED: %',r.name; END IF;
 END LOOP;
END $scope$;

-- User-authorized full mode removal. Snapshot dedicated data in a non-exposed,
-- owner-only recovery schema before deleting it from the active game schema.
CREATE SCHEMA retired529_backup;
REVOKE ALL ON SCHEMA retired529_backup FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE retired529_backup.function_definitions(name text PRIMARY KEY,definition text NOT NULL);
INSERT INTO retired529_backup.function_definitions
SELECT p.oid::regprocedure::text,pg_get_functiondef(p.oid) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.prokind='f' AND (p.proname LIKE 'game_mist_%' OR p.proname IN('game_planning_cleanup482','game_planning_resources487','game_planning_road_chests492','game_planning_mist498'));
CREATE TABLE retired529_backup.manifest(table_name text PRIMARY KEY,row_count bigint NOT NULL);
DO $backup$
DECLARE name text; count_before bigint; count_after bigint;
BEGIN
 FOREACH name IN ARRAY ARRAY['mist_seasons465','mist_players465','mist_cells465','mist_flags465','mist_reports465','mist_requests465','mist_runtime468','mist_commands468','mist_rewards468','GameDataCurrent','GameDataVersions'] LOOP
  EXECUTE format('LOCK TABLE public.%I IN ACCESS EXCLUSIVE MODE',name);
 END LOOP;
 FOREACH name IN ARRAY ARRAY['mist_seasons465','mist_players465','mist_cells465','mist_flags465','mist_reports465','mist_requests465','mist_runtime468','mist_commands468','mist_rewards468','GameDataCurrent','GameDataVersions'] LOOP
  EXECUTE format('CREATE TABLE retired529_backup.%I AS TABLE public.%I',name,name);
  EXECUTE format('SELECT count(*) FROM public.%I',name) INTO count_before;
  EXECUTE format('SELECT count(*) FROM retired529_backup.%I',name) INTO count_after;
  IF count_before<>count_after THEN RAISE EXCEPTION 'BACKUP_COUNT_MISMATCH: %',name;END IF;
  INSERT INTO retired529_backup.manifest VALUES(name,count_before);
  EXECUTE format('ALTER TABLE retired529_backup.%I ENABLE ROW LEVEL SECURITY',name);
 END LOOP;
END $backup$;
ALTER TABLE retired529_backup.function_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE retired529_backup.manifest ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA retired529_backup FROM PUBLIC,anon,authenticated,service_role;
-- Stop obsolete planning triggers before changing published packages.
DROP TRIGGER planning_resources487 ON public."GameDataCurrent";
DROP TRIGGER planning_resources487 ON public."GameDataVersions";
DROP TRIGGER planning_road_chests492 ON public."GameDataCurrent";
DROP TRIGGER planning_road_chests492 ON public."GameDataVersions";
DROP TRIGGER planning_mist498 ON public."GameDataCurrent";
DROP TRIGGER planning_mist498 ON public."GameDataVersions";
DROP FUNCTION public.game_planning_resources487();
DROP FUNCTION public.game_planning_road_chests492();
DROP FUNCTION public.game_planning_mist498();
DO $functions$
DECLARE r record;
BEGIN
 FOR r IN SELECT p.oid::regprocedure::text signature FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname LIKE 'game_mist_%' LOOP
  EXECUTE 'DROP FUNCTION '||r.signature;
 END LOOP;
END $functions$;
-- RESTRICT is intentional: unknown cross-mode dependencies abort the transaction.
DROP TABLE public.mist_commands468,public.mist_runtime468,public.mist_rewards468,public.mist_requests465,public.mist_reports465,public.mist_flags465,public.mist_cells465,public.mist_players465,public.mist_seasons465;
-- Keep the shared legacy quest correction and reject retired planning on every publish.
CREATE OR REPLACE FUNCTION public.game_planning_cleanup482(p jsonb)
RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $function$
DECLARE d jsonb:=coalesce(p->'data',p); k text; rows jsonb;
BEGIN
 FOR k IN SELECT key FROM jsonb_each(d) WHERE key ~* '^(Mist|Boxing)' LOOP d:=d-k; END LOOP;
 IF d ? 'GameConfig' THEN
  SELECT coalesce(jsonb_agg(value),'[]') INTO rows FROM jsonb_array_elements(d->'GameConfig') WHERE coalesce(value->>'Key','') !~* '^(Mist|Boxing)';
  d:=jsonb_set(d,'{GameConfig}',rows);
 END IF;
 IF d ? 'QuestObjectives' THEN
  SELECT coalesce(jsonb_agg(CASE WHEN value->>'Type'='battle' AND value->>'TargetID'='boxing' THEN value||'{"TargetID":"arena","Label":"完成競技場對戰結算"}' ELSE value END),'[]') INTO rows FROM jsonb_array_elements(d->'QuestObjectives');
  d:=jsonb_set(d,'{QuestObjectives}',rows);
 END IF;
 FOREACH k IN ARRAY ARRAY['Quests','QuestDialogues','QuestObjectives'] LOOP
  IF d ? k THEN
   SELECT coalesce(jsonb_agg(replace(value::text,'拳擊機','競技場')::jsonb),'[]') INTO rows FROM jsonb_array_elements(d->k);
   d:=jsonb_set(d,ARRAY[k],rows);
  END IF;
 END LOOP;
 RETURN CASE WHEN p ? 'data' THEN jsonb_set(p,'{data}',d) ELSE d END;
END $function$;
UPDATE public."GameDataVersions" SET data_json=public.game_planning_cleanup482(data_json);
UPDATE public."GameDataCurrent" SET data_json=public.game_planning_cleanup482(data_json);
DO $publish$
DECLARE v text:=to_char(clock_timestamp() AT TIME ZONE 'UTC','YYYYMMDDHH24MISS')||'-remove529'; r record;
BEGIN
 FOR r IN SELECT channel FROM public."GameDataCurrent" LOOP
  UPDATE public."GameDataCurrent" SET version=v||'-'||r.channel,published_at=clock_timestamp(),data_json=jsonb_set(data_json,'{dataVersion}',to_jsonb(v||'-'||r.channel)) WHERE channel=r.channel;
  INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) SELECT version,published_at,'maintenance529',data_json FROM public."GameDataCurrent" WHERE channel=r.channel;
 END LOOP;
END $publish$;
COMMIT;
