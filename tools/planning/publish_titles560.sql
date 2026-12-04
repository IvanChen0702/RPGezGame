-- Only replace styles for the three approved new titles; retain every other field.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $publish$
DECLARE oldrow public."GameDataCurrent"%ROWTYPE; planning jsonb; package jsonb; rows jsonb; stamp timestamptz:=clock_timestamp(); edition text;
BEGIN
 SELECT * INTO STRICT oldrow FROM public."GameDataCurrent" WHERE channel='production' FOR UPDATE;
 planning:=oldrow.data_json->'data';
 IF (SELECT count(*) FROM jsonb_array_elements(planning->'Titles') r WHERE r->>'TitleID' IN ('p_boss116','p_boss117','p_boss118'))<>3 THEN RAISE EXCEPTION 'EXPECTED_THREE_CHAOS_TITLES'; END IF;
 SELECT jsonb_agg(CASE WHEN theme IS NOT NULL THEN r||jsonb_build_object('BackgroundStyle',theme,'BorderStyle',theme) ELSE r END ORDER BY ord) INTO rows
 FROM jsonb_array_elements(planning->'Titles') WITH ORDINALITY t(r,ord)
 LEFT JOIN (VALUES ('p_boss116','fracture_armor'),('p_boss117','inverse_script'),('p_boss118','devouring_current')) m(id,theme) ON r->>'TitleID'=id;
 planning:=jsonb_set(planning,'{Titles}',rows);
 IF planning=oldrow.data_json->'data' THEN RETURN; END IF;
 edition:=to_char(stamp AT TIME ZONE 'UTC','YYYYMMDD-HH24MISS')||'-titles560';
 package:=jsonb_set(oldrow.data_json,'{data}',planning)||jsonb_build_object('dataVersion',edition,'generatedAt',stamp);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) SELECT oldrow.version,oldrow.published_at,'titles560-backup',oldrow.data_json WHERE NOT EXISTS(SELECT 1 FROM public."GameDataVersions" WHERE version=oldrow.version);
 INSERT INTO public."GameDataVersions"(version,published_at,published_by,data_json) VALUES(edition,stamp,'titles560-approved',package);
 UPDATE public."GameDataCurrent" SET version=edition,published_at=stamp,data_json=package WHERE channel='production';
END $publish$;
COMMIT;
