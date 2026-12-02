import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';import assert from 'node:assert/strict';
const migration=fs.readFileSync(new URL('../migrations/20261202083412_remove_mist529.sql',import.meta.url),'utf8');
const tables=['mist_seasons465','mist_players465','mist_cells465','mist_flags465','mist_reports465','mist_requests465','mist_runtime468','mist_commands468','mist_rewards468'];
const db=new PGlite();await db.exec(`CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;CREATE TABLE "PlayerSaves"(id int,save jsonb);INSERT INTO "PlayerSaves" VALUES(1,'{"gold":50}');CREATE TABLE "GameDataCurrent"(channel text primary key,version text,published_at timestamptz,data_json jsonb);CREATE TABLE "GameDataVersions"(id bigserial primary key,version text,published_at timestamptz,published_by text,data_json jsonb);`);
for(const t of tables)await db.exec(`CREATE TABLE ${t}(id int primary key);INSERT INTO ${t} VALUES(1);`);
await db.exec(`CREATE FUNCTION game_mist_load468(text) RETURNS jsonb LANGUAGE sql AS 'SELECT ''{}''::jsonb';CREATE FUNCTION game_planning_cleanup482(jsonb) RETURNS jsonb LANGUAGE sql AS 'SELECT $1';`);
for(const [f,file] of [['resources487','20261118043535_mist_resources487.sql'],['road_chests492','20261118074324_mist_road_chests492.sql'],['mist498','20261119050415_mist_rule_settings498.sql']]){
 const old=fs.readFileSync(new URL('../migrations/'+file,import.meta.url),'utf8');const start=old.indexOf('CREATE FUNCTION public.game_planning_'+f);const end=old.indexOf('$$;',start)+3;
 await db.exec(old.slice(start,end));await db.exec(`CREATE TRIGGER planning_${f} BEFORE INSERT OR UPDATE ON "GameDataCurrent" FOR EACH ROW EXECUTE FUNCTION game_planning_${f}();CREATE TRIGGER planning_${f} BEFORE INSERT OR UPDATE ON "GameDataVersions" FOR EACH ROW EXECUTE FUNCTION game_planning_${f}();`);
}
await db.exec(`CREATE FUNCTION apply_cleanup() RETURNS trigger LANGUAGE plpgsql AS 'BEGIN NEW.data_json:=game_planning_cleanup482(NEW.data_json);RETURN NEW;END';CREATE TRIGGER cleanup BEFORE INSERT OR UPDATE ON "GameDataCurrent" FOR EACH ROW EXECUTE FUNCTION apply_cleanup();`);
const data={data:{MistConfig:[{Key:'Enabled',Value:true}],MistRankRewards:[{Gold:50}],BoxingSeasons_SCHEMA:[],GameConfig:[{Key:'MistUnlockFloor',Value:1},{Key:'MainStoryEndFloor',Value:50}],QuestObjectives:[{Type:'battle',TargetID:'boxing',Label:'拳擊機'}],Quests:[],QuestDialogues:[],ExchangeRecipes:[{RecipeID:'keep'}],WorldBossPool:[{BossID:'keep'}]}};
await db.query('INSERT INTO "GameDataCurrent" VALUES($1,$2,now(),$3)',['production','old',data]);await db.query('INSERT INTO "GameDataVersions"(version,data_json) VALUES($1,$2)',['old',data]);
// An unknown external FK must abort all cleanup and leave the game intact.
await db.exec('CREATE TABLE external_dependency(id int REFERENCES mist_players465);INSERT INTO external_dependency VALUES(1)');
await assert.rejects(db.exec(migration),/depend/i);await db.exec('ROLLBACK');assert.equal((await db.query('SELECT count(*) n FROM mist_players465')).rows[0].n,1);assert.equal((await db.query("SELECT count(*) n FROM pg_namespace WHERE nspname='retired529_backup'")).rows[0].n,0);await db.exec('DROP TABLE external_dependency');
await db.exec(migration);
assert.equal((await db.query("SELECT count(*) n FROM pg_tables WHERE schemaname='public' AND tablename LIKE 'mist_%'")).rows[0].n,0);
assert.equal((await db.query('SELECT count(*) n FROM retired529_backup.manifest')).rows[0].n,11);
assert.deepEqual((await db.query('SELECT save FROM "PlayerSaves"')).rows[0].save,{gold:50});
const clean=(await db.query('SELECT data_json FROM "GameDataCurrent"')).rows[0].data_json;
assert(!Object.keys(clean.data).some(x=>/^Mist|^Boxing/.test(x)));assert.deepEqual(clean.data.ExchangeRecipes,data.data.ExchangeRecipes);assert.deepEqual(clean.data.WorldBossPool,data.data.WorldBossPool);assert.equal(clean.data.QuestObjectives[0].TargetID,'arena');assert.equal(clean.data.GameConfig.length,1);
assert.deepEqual((await db.query('SELECT data_json FROM retired529_backup."GameDataCurrent"')).rows[0].data_json,data);
await db.query('UPDATE "GameDataCurrent" SET data_json=$1',[data]);assert(!(await db.query('SELECT data_json FROM "GameDataCurrent"')).rows[0].data_json.data.MistConfig,'old publishers cannot restore removed mode');
for(const role of ['anon','authenticated','service_role'])assert.equal((await db.query('SELECT has_schema_privilege($1,$2,$3) allowed',[role,'retired529_backup','USAGE'])).rows[0].allowed,false);
assert.equal((await db.query("SELECT count(*) n FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='retired529_backup' AND c.relkind='r' AND NOT c.relrowsecurity")).rows[0].n,0);
console.log('PASS retirement transaction, rollback on unknown dependency, all 11 backup counts, private RLS, preserved saves/recipes/bosses, stale publisher guard');await db.close();
