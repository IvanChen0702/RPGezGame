import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const db=new PGlite(),read=p=>fs.readFileSync(p,'utf8');
await db.exec(`
CREATE TABLE "PlayerSaves"(id integer PRIMARY KEY,account_id text UNIQUE,save_json jsonb,revision bigint,level integer,max_cleared integer,nickname text,updated_at timestamptz);
CREATE TABLE game_battles78(battle_id uuid PRIMARY KEY,account_id text,started_at timestamptz DEFAULT now(),finished_at timestamptz,finish_request uuid,finish_payload jsonb,result jsonb,selection jsonb,goat_count integer DEFAULT 0,snapshot jsonb);
CREATE TABLE game_identity_links(legacy_account_id text,auth_user_id uuid);
CREATE TABLE main_clear_damage_top50(auth_user_id uuid NOT NULL,battle_id uuid NOT NULL,account_id text NOT NULL,nickname text NOT NULL,floor integer NOT NULL,enemy_key text NOT NULL,peak_damage bigint NOT NULL,peak_turn integer NOT NULL,battle_turns integer NOT NULL,save_revision bigint NOT NULL,completed_at timestamptz NOT NULL,received_at timestamptz NOT NULL DEFAULT clock_timestamp(),equipment_snapshot jsonb,skill_snapshot jsonb,stats_snapshot jsonb,sacrifice_goat_triggers integer,UNIQUE(auth_user_id,floor),CONSTRAINT main_clear_damage_top50_floor_check CHECK((floor IS NOT NULL AND floor BETWEEN 40 AND 65) OR floor>=90));
`);
await db.exec(read('supabase/tests/fixtures/battle-core567.sql'));
const save={level:222,maxCleared:65,nickname:'regression',gold:0,achievementMetrics:{}};
await db.query('INSERT INTO "PlayerSaves" VALUES(1,$1,$2,1,222,65,$3,now())',['test',save,'regression']);
await db.query('INSERT INTO game_identity_links VALUES($1,$2)',['test',randomUUID()]);
const battle=async floor=>{const id=randomUUID();await db.query('INSERT INTO game_battles78(battle_id,account_id,selection,snapshot) VALUES($1,$2,$3,$4)',[id,'test',{mode:'main',floor},{enemy:{id:'boss'+(floor+50)},equipment:[],skills:{},stats:{}}]);return {id,request:randomUUID(),floor};};
const current=async()=> (await db.query('SELECT * FROM "PlayerSaves" WHERE id=1')).rows[0];
const finish=async(b,rec)=>db.query('SELECT game_battle_commit78_core297($1,$2,$3,$4,$5,$6,$7,$8) AS result',['test',b.id,b.request,rec.revision,{result:'won',peakDamage:1000},{...rec.save_json,maxCleared:Math.max(rec.save_json.maxCleared,b.floor),gold:rec.save_json.gold+100},{peakDamage:1000,peakTurn:1,turns:3},{gold:100}]);
const pending=await battle(66),before=await current();
await assert.rejects(finish(pending,before),/main_clear_damage_top50_floor_check/);
assert.deepEqual(await current(),before);
assert.equal((await db.query('SELECT finished_at FROM game_battles78 WHERE battle_id=$1',[pending.id])).rows[0].finished_at,null);
await db.exec(read('supabase/migrations/20261204140637_challenge_damage_record567.sql'));
await finish(pending,before);
const after=await current();assert.equal(after.save_json.gold,100);assert.equal(Number(after.revision),2);assert.equal(after.save_json.achievementMetrics.perfectClears['66'],1);
const duplicate=(await finish(pending,before)).rows[0].result;assert.equal(duplicate.duplicate,true);assert.deepEqual(await current(),after);
for(const floor of [40,65,67,68,69,70,90]){const b=await battle(floor),rec=await current();await finish(b,rec);assert.equal((await db.query('SELECT count(*)::int AS n FROM main_clear_damage_top50 WHERE floor=$1',[floor])).rows[0].n,1);}
for(const floor of [39,71,89]){const b=await battle(floor),rec=await current();await assert.rejects(finish(b,rec),/main_clear_damage_top50_floor_check/);assert.deepEqual(await current(),rec);}
assert.equal((await db.query('SELECT count(*)::int AS n FROM main_clear_damage_top50')).rows[0].n,8);
console.log('PASS reproduce 66 failure and atomic rollback; retry same battle after migration; 66–70 records/rewards/perfect clears; replay once; old/legacy ranges; reject invalid stages');
await db.close();
