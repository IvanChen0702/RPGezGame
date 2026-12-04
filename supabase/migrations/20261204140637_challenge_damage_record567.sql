BEGIN;
SET LOCAL lock_timeout='3s';
-- Settlement writes progress and this ranking in one transaction. The old 65
-- ceiling rolled back every winning settlement for the released stages 66–70.
-- Keep the existing legacy >=90 records and all unrelated checks/permissions.
ALTER TABLE public.main_clear_damage_top50
 DROP CONSTRAINT main_clear_damage_top50_floor_check,
 ADD CONSTRAINT main_clear_damage_top50_floor_check
 CHECK ((floor IS NOT NULL AND floor BETWEEN 40 AND 70) OR floor >= 90);
COMMIT;
