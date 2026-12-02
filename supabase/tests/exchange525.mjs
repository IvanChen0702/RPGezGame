process.on('uncaughtException',e=>{console.error(e.message,e.where||'',e.detail||'');process.exit(1)});
import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';import assert from 'node:assert/strict';
const db=new PGlite();
const draft=JSON.parse(fs.readFileSync('tools/planning/exchange526-draft.json','utf8'));
const fixture=JSON.parse(fs.readFileSync('supabase/tests/fixtures/game-planning529.json','utf8'));
const rules={...fixture,...draft,Gems:[...(fixture.Gems||[]),...draft.Gems],Equipment:fixture.Equipment,Skills:[{SkillID:'redPotion',Type:'item'}],Consumables:[...(fixture.Consumables||[]),...draft.Consumables]};
for(const id of ['redPotion','petExpPotion','legendaryHammer'])if(!rules.Consumables.some(x=>x.ContentID===id))rules.Consumables.push({ContentID:id,Enabled:true});
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
create table "Accounts"(account_id text primary key,disabled boolean default false);
create table game_identity_links(auth_user_id uuid,legacy_account_id text);
create table "PlayerSaves"(id integer primary key,account_id text,save_json jsonb,revision bigint,updated_at timestamptz);
create table game_inventory_receipts(auth_user_id uuid,request_id uuid,account_id text,operation jsonb,revision bigint,primary key(auth_user_id,request_id));
create table game_battles78(battle_id uuid,account_id text,finished_at timestamptz,goat_count integer,selection jsonb);
create table "GameDataCurrent"(channel text,data_json jsonb);
create function game_apply_inventory_before391(s jsonb,op jsonb,rules jsonb) returns jsonb language sql as $$select s||'{"legacyCalled":true}'::jsonb$$;
create function game_battle_start78(text,uuid,bigint,jsonb,jsonb) returns jsonb language sql as $$select '{"ok":true}'::jsonb$$;`);
// The production transaction wrappers (captured read-only) are fixtures. They test
// receipt/revision/identity behavior, not a test-only implementation of it.
await db.exec(fs.readFileSync('supabase/tests/fixtures/inventory525-transaction.sql','utf8'));
await db.exec(fs.readFileSync('supabase/migrations/20261202040007_gem_exchange525.sql','utf8'));
await db.exec(fs.readFileSync('supabase/migrations/20261202072625_cleanup_exchange526.sql','utf8'));
await db.query('insert into "GameDataCurrent" values($1,$2)',['production',{data:rules}]);
await db.exec(`insert into "Accounts" values('alice',false),('bob',false);insert into game_identity_links values('00000000-0000-4000-8000-000000000001','alice'),('00000000-0000-4000-8000-000000000002','bob');grant usage on schema public,auth to authenticated,anon;grant execute on function game_inventory_action(uuid,bigint,jsonb) to authenticated;`);
let request=0;
const uuid=()=>`00000000-0000-4000-9000-${String(++request).padStart(12,'0')}`;
const fresh=()=>({inventory:[],gems:[{id:'a',template:draft.Gems[0].GemID},{id:'b',template:draft.Gems[0].GemID},{id:'c',template:draft.Gems[0].GemID}],equipment:{rings:[null,null,null,null]},consumables:{gemPowder:1000},skillsOwned:[],gold:0,equipmentLoadouts:[],equipmentLoadoutNames:[]});
async function reset(s=fresh()){await db.exec('reset role;delete from game_inventory_receipts;delete from game_battles78;delete from "PlayerSaves";');await db.query('insert into "PlayerSaves" values(1,$1,$2,1,now())',['alice',s]);await db.query('insert into "PlayerSaves" values(2,$1,$2,1,now())',['bob',fresh()]);await db.exec("set test.uid='00000000-0000-4000-8000-000000000001';set role authenticated;");}
const call=async(op,id=uuid(),revision=1)=>(await db.query('select game_inventory_action($1,$2,$3) r',[id,revision,op])).rows[0].r;
await reset();const id=uuid(),op={action:'dismantleGem',ids:['a','b']};let r=await call(op,id);assert.equal(r.save.gems.length,1);assert(r.save.consumables.gemPowder>=1040&&r.save.consumables.gemPowder<=1100);assert.equal(r.revision,2);const replay=await call(op,id);assert.deepEqual(replay.save,r.save);assert.equal(replay.duplicate,true);assert.equal(replay.revision,2);await assert.rejects(call({action:'dismantleGem',ids:['c']},id),/REQUEST_ID_REUSED/);await assert.rejects(call({action:'dismantleGem',ids:['c']}),/SAVE_REVISION_CONFLICT/);
console.log('PASS random yield, atomic inventory changes, idempotent retry and revision conflict');
const normal=rules.Gems.find(g=>!rules.WorldBossPool.some(b=>b.RewardGemID===g.GemID));assert(normal);
for(const mode of ['normal','mixed']){const s=fresh();s.gems[0].template=normal.GemID;s.gems[0].boss=true;s.gems[0].dropSource='worldBoss';await reset(s);const ids=mode==='mixed'?['a','b']:['a'];const result=await call({action:'dismantleGem',ids});const gain=result.save.consumables.gemPowder-1000;assert(gain>=(mode==='mixed'?22:2)&&gain<=(mode==='mixed'?55:5));}
console.log('PASS mixed powder ranges and spoofed world-boss source ignored');

for(const bad of [[],['a','a'],['other'],[1]]){await reset();await assert.rejects(call({action:'dismantleGem',ids:bad}),/INVALID_GEM_SELECTION|GEM_NOT_OWNED/);}
for(const mutation of [s=>s.gems[0].locked=true,s=>s.gems[0].favorite=true,s=>s.favoriteGemIds=['a'],s=>s.lockedGemIds=['a'],s=>s.inventory=[{id:'gear',gems:[s.gems[0]]}]]){const s=fresh();mutation(s);await reset(s);await assert.rejects(call({action:'dismantleGem',ids:['a']}),/GEM_PROTECTED|GEM_SOCKETED/);}
await reset();await db.exec("set test.uid=''");await assert.rejects(call(op),/AUTH_REQUIRED/);
await reset();await db.exec("set test.uid='00000000-0000-4000-8000-000000000002'");r=await call(op);assert.equal(r.accountId,'bob');await db.exec('reset role');assert.equal((await db.query('select revision from "PlayerSaves" where account_id=$1',['alice'])).rows[0].revision,1);
await reset();await db.exec('reset role');await db.exec("insert into game_battles78 values(gen_random_uuid(),'alice',null,0,'{}');set role authenticated;");await assert.rejects(call(op),/BATTLE_IN_PROGRESS/);
console.log('PASS missing/duplicate/protected/socketed gems, actor isolation, active battle guard');
for(const recipe of draft.ExchangeRecipes){const save=fresh();if(recipe.CostType==='GEM')save.gems=Array.from({length:recipe.CostQuantity},(_,i)=>({id:'cost-'+i,template:recipe.CostID}));await reset(save);r=await call({action:'exchange',recipeId:recipe.RecipeID,quantity:1,...(recipe.CostType==='GEM'?{ids:save.gems.map(g=>g.id)}:{})});
if(recipe.CostType==='GEM')assert.equal(r.save.gems.length,0);
if(recipe.RewardType==='GEM')assert.equal(r.save.gems.at(-1).template,recipe.RewardID);
else if(recipe.RewardType==='EQUIPMENT'){assert.equal(r.save.inventory.at(-1).template,recipe.RewardID);assert.equal(r.save.inventory.at(-1).enhance,0);}
else assert.equal(r.save[recipe.RewardID==='legendaryHammer'?'enhancementItems':'consumables'][recipe.RewardID],recipe.RewardQuantity);
}
await reset();r=await call({action:'exchange',recipeId:'powder_judgmentPrism',quantity:1,CostQuantity:0,RewardID:'gmsword',powder:999999});assert.equal(r.save.consumables.gemPowder,920);assert.equal(r.save.gems.at(-1).template,'judgmentPrism');
await reset({...fresh(),consumables:{gemPowder:79}});await assert.rejects(call({action:'exchange',recipeId:'powder_judgmentPrism'}),/INSUFFICIENT_POWDER/);
for(const quantity of [0,-1,1.5,100,1e9,'garbage']){await reset();await assert.rejects(call({action:'exchange',recipeId:'powder_judgmentPrism',quantity}),/EXCHANGE_QUANTITY_INVALID/);}
await reset();await assert.rejects(call({action:'exchange',recipeId:'missing'}),/EXCHANGE_RECIPE_DISABLED/);
await db.exec('reset role');const broken=structuredClone(rules);broken.ExchangeRecipes[0].RewardID='missing';await db.query('update "GameDataCurrent" set data_json=$1',[{data:broken}]);await db.exec('set role authenticated');await assert.rejects(call({action:'exchange',recipeId:'powder_judgmentPrism'}),/EXCHANGE_REWARD_INVALID/);await db.exec('reset role');const after=(await db.query('select save_json from "PlayerSaves" where account_id=$1',['alice'])).rows[0].save_json;assert.deepEqual(after,fresh());assert.equal((await db.query('select count(*)::int n from game_inventory_receipts')).rows[0].n,0);
console.log('PASS all reward kinds, forged cost/reward ignored, insufficient materials, invalid recipes and rollback');
for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(db.query('select game_apply_inventory_operation($1,$2,$3)',[fresh(),op,rules]),/permission denied/);await assert.rejects(db.query('select game_battle_start78($1,$2,1,$3,$4)',['alice',uuid(),{mode:'dungeon'},{}]),/permission denied/);await db.exec('reset role');}
await db.exec('set role service_role');await assert.rejects(db.query('select game_battle_start78($1,$2,1,$3,$4)',['alice',uuid(),{mode:'dungeon'},{}]),/OPERATION_REJECTED/);await db.exec('reset role');
console.log('PASS helper permissions, retired dungeon server guard');await db.close();
