process.on('uncaughtException',e=>{console.error(e.message,e.where||'',e.detail||'');process.exit(1)});
import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const db=new PGlite(),read=p=>fs.readFileSync(p,'utf8');
const rewards=JSON.parse(read('tools/planning/extreme537-rewards.json'));
const planning={ExtremeStageRewards:[{RewardKey:'extreme_5',Enabled:true,Stage:5,RewardType:'CONSUMABLE',RewardID:'luckyBox',Quantity:30}],ExtremeRankRewards:[{RewardKey:'rank_1',Quantity:100}],Consumables:['legendaryHammer','gemPowder','wargodBox','luckyBox'].map(ContentID=>({ContentID})),ArenaRewards:[{Gold:123}],Other:[{preserve:true}]};
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
create table "PlayerSaves"(account_id text primary key,nickname text,save_json jsonb default '{}',revision bigint default 1,updated_at timestamptz default now());
create table "ExtremeSeasons130"(season_id text primary key,config jsonb);
create table "ExtremeRuns130"(run_id uuid primary key default gen_random_uuid(),account_id text,request_id uuid default gen_random_uuid(),season_id text references "ExtremeSeasons130",snapshot jsonb default '{"config":{"hp":100,"growth":1.5}}',score bigint default 0,stage integer default 1,seq integer default 0,combat jsonb,created_at timestamptz default now(),finished_at timestamptz,unique(account_id,request_id));
create table "ExtremeClaims130"(account_id text,claim_key text,reward jsonb,claimed_at timestamptz default now(),primary key(account_id,claim_key));
create table "ExtremeRewardPlanning132"(id boolean primary key,version text,catalog jsonb);
create table "GameDataCurrent"(channel text primary key,version text,published_at timestamptz,data_json jsonb);
create table "GameDataVersions"(id bigint generated always as identity,version text,published_at timestamptz,published_by text,data_json jsonb);
grant all on all tables in schema public to service_role;grant usage,select on all sequences in schema public to service_role;
insert into "PlayerSaves"(account_id,nickname) values('alice','Alice'),('bob','Bob'),('carol','Carol'),('new','New');
insert into "ExtremeSeasons130" values('old','{"endAt":"2025-01-07T00:00:00Z"}'),('new','{"endAt":"2027-01-07T00:00:00Z"}');
insert into "ExtremeRuns130"(account_id,season_id,score,stage,finished_at) values
('alice','old',900,38,'2025-01-10'),('alice','new',300,20,'2026-12-03'),('bob','new',900,35,'2026-12-03'),('carol','old',1200,30,'2025-01-03'),('new','new',99999,4,null);
insert into "ExtremeClaims130" values('alice','stage:extreme_5','[]',now()),('alice','rank:old','[]',now());`);
await db.query('insert into "GameDataCurrent" values($1,$2,now(),$3)',['production','before537',{data:planning}]);
await db.exec(read('supabase/tests/fixtures/extreme537-legacy.sql'));
// Existing private RPCs are not publicly callable, matching production permissions.
await db.exec(`revoke all on all functions in schema public from public,anon,authenticated;grant execute on all functions in schema public to service_role;`);
await db.exec(read('supabase/migrations/20261203013903_extreme_permanent537.sql'));
await db.exec(read('supabase/migrations/20261203014638_extreme_runtime537.sql'));
await db.exec(read('supabase/migrations/20261203014640_extreme_retire_weekly537.sql'));
const query=async(s,p=[])=>(await db.query(s,p)).rows;
const rpc=async(name,args=[])=> (await query(`select public.${name}(${args.map((_,i)=>'$'+(i+1)).join(',')}) as r`,args))[0].r;
let current=(await query('select data_json from "GameDataCurrent"'))[0].data_json;
assert.deepEqual(current.data.ExtremeStageRewards,rewards);assert(!('ExtremeRankRewards' in current.data));assert.deepEqual(current.data.ArenaRewards,planning.ArenaRewards);assert.deepEqual(current.data.Other,planning.Other);
assert.equal((await query('select count(*)::int n from "ExtremeRuns130"'))[0].n,5);assert.equal((await query('select count(*)::int n from "ExtremeClaims130"'))[0].n,0);assert.equal((await query('select count(*)::int n from extreme537_archive.claims'))[0].n,2);
assert.equal((await query('select count(*)::int n from "GameDataVersions"'))[0].n,2);
await db.exec('set role service_role');
let status=await rpc('game_extreme_status537',['alice']);
assert.deepEqual(status.rankings.map(x=>x.account_id),['carol','alice','bob']);assert.equal(status.myRank.rank,2);assert.equal(status.bestStage,38);assert(!('pendingRanks' in status));assert(!('season' in status));assert.equal(status.rankingMode,'allTime');
assert.deepEqual((await rpc('game_extreme_status537',['alice'])).rankings,status.rankings);
assert.equal((await rpc('game_extreme_claim_info130',['alice','stage','extreme537_stage_5'])).claimed,false);
await assert.rejects(rpc('game_extreme_claim_info130',['alice','rank','old']),/EXTREME_RANK_REWARDS_REMOVED/);
await assert.rejects(rpc('game_extreme_claim_info130',['alice','stage','extreme_5']),/EXTREME_REWARD_NOT_READY/);
await assert.rejects(rpc('game_extreme_claim_info130',['alice','stage','extreme537_stage_40']),/EXTREME_REWARD_NOT_READY/);
await assert.rejects(rpc('game_extreme_claim_info130',['new','stage','extreme537_stage_5']),/EXTREME_REWARD_NOT_READY/);
await assert.rejects(rpc('game_extreme_catalog132',['999999-future',{stageRows:planning.ExtremeStageRewards,rankRows:planning.ExtremeRankRewards}]),/does not exist/);
assert.equal((await rpc('game_extreme_claim_info130',['alice','stage','extreme537_stage_5'])).rewards[0].RewardID,'legendaryHammer');
console.log('PASS all-time best across seasons (including runs completed across old deadlines), ties, active run exclusion, historical eligibility, blocked old/rank claims and stale catalog writes');
const request='00000000-0000-4000-8000-000000000001';
let run=await rpc('game_extreme_start537',['alice',request,{config:{hp:100,growth:1.5}}]);
assert.equal((await query("select count(*)::int n from information_schema.columns where table_name='ExtremeRuns130' and column_name='season_id'"))[0].n,0);
assert.equal((await rpc('game_extreme_start537',['alice',request,{}])).runId,run.runId);
assert.equal((await rpc('game_extreme_start537',['new','00000000-0000-4000-8000-000000000002',{}])).runId,(await rpc('game_extreme_status537',['new'])).active.runId);
assert.equal((await query("select to_regclass('public.\"ExtremeSeasons130\"') as t"))[0].t,null);
const combat={extremeId130:run.runId,extremeStage130:1,extremeScore130:50};
await rpc('game_extreme_progress130',['alice',run.runId,1,50,1,combat,true]);
assert.equal((await rpc('game_extreme_status537',['alice'])).myRank.score,900);
console.log('PASS season-free schema, retry/resume old active runs, lower scores do not replace record');
// Real server reward application, using an isolated in-memory database adapter.
const source=read('supabase/functions/game-api/index.ts');
function extract(name){const start=source.indexOf('async function '+name+'(');let end=source.indexOf('\nfunction ',start+1),asyncEnd=source.indexOf('\nasync function ',start+1);if(end<0||asyncEnd>=0&&asyncEnd<end)end=asyncEnd;return source.slice(start,end);}
const ctx=vm.createContext({requireAuth_:()=>({accountId:'alice'}),secureRpc78:async(name,p)=>rpc(name,Object.values(p)),findRowByValue_:async()=>{const r=(await query('select * from "PlayerSaves" where account_id=$1',['alice']))[0];return {Revision:r.revision,save:r.save_json}},parseSaveRecord_:r=>structuredClone(r.save),DB:{SAVES:'PlayerSaves'},clampInt_:(v,min,max)=>Math.min(max,Math.max(min,Math.floor(Number(v)))),readObjects_:async()=>planning.Consumables,redeemDisplayRarity_:()=> '一般'});
vm.runInContext(extract('applyRedeemReward_')+'\n'+extract('applyAchievementReward_')+'\n'+extract('extreme130Api'),ctx);
for(const row of rewards.filter(r=>r.Stage<=38)){
 const revision=(await query('select revision from "PlayerSaves" where account_id=$1',['alice']))[0].revision;
 const ack=await ctx.extreme130Api({action:'extreme/claim',kind:'stage',key:row.RewardKey,expectedRevision:revision});assert.equal(ack.ok,true);
 const retry=await ctx.extreme130Api({action:'extreme/claim',kind:'stage',key:row.RewardKey,expectedRevision:revision});assert.equal(retry.duplicate,true);
}
const saved=(await query('select * from "PlayerSaves" where account_id=$1',['alice']))[0];
assert.equal(saved.revision,12);assert.equal(saved.save_json.enhancementItems.legendaryHammer,15);assert.equal(saved.save_json.consumables.gemPowder,350);assert.equal(saved.save_json.consumables.wargodBox,650);assert.equal(saved.save_json.consumables.luckyBox,350);
await assert.rejects(ctx.extreme130Api({action:'extreme/claim',kind:'rank',key:'old'}),/EXTREME_RANK_REWARDS_REMOVED/);
await assert.rejects(rpc('game_extreme_claim130',['bob','stage','extreme537_stage_5',99,{}]),/SAVE_REVISION_CONFLICT/);
assert.equal((await rpc('game_extreme_claim_info130',['bob','stage','extreme537_stage_5'])).claimed,false);
console.log('PASS real reward application: correct enhancement/consumable bags, totals, exactly-once retry, revision conflict');
// The newly added highest milestone grants once after a new record reaches it.
await db.query('insert into "ExtremeRuns130"(account_id,score,stage,finished_at) values($1,$2,$3,now())',['alice',1500,40]);
const forty=await ctx.extreme130Api({action:'extreme/claim',kind:'stage',key:'extreme537_stage_40',expectedRevision:12});assert.equal(forty.save.consumables.luckyBox,650);
assert.equal((await rpc('game_extreme_claim130',['alice','stage','extreme537_stage_40',12,{}])).duplicate,true);
assert.equal((await rpc('game_extreme_status537',['alice'])).myRank.rank,1);
// A receipt-write failure must roll back the inventory update as well.
await db.exec(`reset role;create function fail_extreme537() returns trigger language plpgsql as $$begin raise exception 'SIMULATED_RECEIPT_FAILURE';end$$;create trigger fail_extreme537 before insert on "ExtremeClaims130" for each row execute function fail_extreme537();set role service_role;`);
await assert.rejects(rpc('game_extreme_claim130',['bob','stage','extreme537_stage_5',1,{consumables:{forbidden:123}}]),/SIMULATED_RECEIPT_FAILURE/);
assert.equal((await query('select revision from "PlayerSaves" where account_id=$1',['bob']))[0].revision,1);
assert.equal((await rpc('game_extreme_claim_info130',['bob','stage','extreme537_stage_5'])).claimed,false);
await db.exec('reset role;drop trigger fail_extreme537 on "ExtremeClaims130";set role service_role;');
console.log('PASS stage 40 reward, new high score, RPC duplicate protection, atomic grant/receipt rollback');
// Publishing prevents stale source sheets from resurrecting old rewards, and syncs new planner values atomically.
await assert.rejects(db.query('update "GameDataCurrent" set data_json=$1 where channel=$2',[{data:planning},'production']),/EXTREME_PLANNING537_REQUIRED|EXTREME_REWARD_INVALID/);
current.data.ExtremeStageRewards[0].Quantity=6;
await db.query('update "GameDataCurrent" set data_json=$1 where channel=$2',[current,'production']);
assert.equal((await rpc('game_extreme_claim_info130',['bob','stage','extreme537_stage_5'])).rewards[0].Quantity,6);
await db.exec('reset role');
for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(rpc('game_extreme_status537',['alice']),/permission denied/);await assert.rejects(rpc('game_extreme_claim_info130',['alice','stage','extreme537_stage_5']),/permission denied/);await db.exec('reset role')}
await db.exec('set role service_role');await assert.rejects(db.query('select * from extreme537_archive.claims'),/permission denied/);await db.exec('reset role');
console.log('PASS publication guard, planner edits sync catalog, private RPC permissions, archive inaccessible to API');
await db.close();
