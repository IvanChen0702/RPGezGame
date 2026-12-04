import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const draft=JSON.parse(fs.readFileSync('tools/planning/golden_armor552.json'));
const db=new PGlite();
await db.exec('create table "GameDataCurrent"(channel text primary key,version text,published_at timestamptz,data_json jsonb);create table "GameDataVersions"(version text primary key,published_at timestamptz,published_by text,data_json jsonb);create table "PlayerSaves"(account_id text,save_json jsonb);insert into "PlayerSaves" values(\'untouched\',\'{"hp":77}\');');
const initial={Equipment:[{ItemID:'old',HP:987}],RelicPools:[{Enabled:true,PoolType:'BOSS_EQUIPMENT',ContentID:'old'},{Enabled:true,PoolType:'GEM',ContentID:'oldGem'}],GameConfig:[{Key:'unrelated',Value:123}]};
await db.query('insert into "GameDataCurrent" values($1,$2,now(),$3)',['production','before552',{dataVersion:'before552',data:initial}]);
const sql=fs.readFileSync('tools/planning/publish_golden_armor552.sql','utf8');await db.exec(sql);await db.exec(sql);
const out=(await db.query('select data_json from "GameDataCurrent"')).rows[0].data_json;
assert.deepEqual(out.data.Equipment,[...initial.Equipment,...draft.Equipment]);assert.deepEqual(out.data.RelicPools,[...initial.RelicPools,...draft.RelicPools]);assert.deepEqual(out.data.GameConfig,initial.GameConfig);
assert.equal((await db.query('select count(*)::int n from "GameDataVersions"')).rows[0].n,2);assert.deepEqual((await db.query('select save_json from "PlayerSaves"')).rows[0].save_json,{hp:77});await db.close();
let backups=0,flushes=0;const sheets={};for(const [name,rows]of Object.entries(draft)){const headers=Object.keys(rows[0]);sheets[name]={rows:[headers],getDataRange(){return{getValues:()=>this.rows.map(r=>r.slice())}},getLastRow(){return this.rows.length},getRange(row,col,h,w){return{setValues:values=>values.forEach((r,i)=>{this.rows[row-1+i]=r})}}};}
const book={getSheetByName:n=>sheets[n],getId:()=> 'fixture',getName:()=> 'fixture'};
const ctx={SpreadsheetApp:{getActiveSpreadsheet:()=>book,flush:()=>flushes++},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},DriveApp:{getFileById:()=>({makeCopy:()=>{backups++;return{getUrl:()=> 'fixture://backup'}}})},Utilities:{formatDate:()=> 'test'}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('tools/planning/golden_armor552.gs','utf8'),ctx);ctx.applyGoldenArmor552();ctx.applyGoldenArmor552();assert.equal(backups,1);assert.equal(flushes,1);
for(const [name,rows]of Object.entries(draft)){assert.equal(sheets[name].rows.length,2);assert.deepEqual(JSON.parse(JSON.stringify(sheets[name].rows[1])),Object.values(rows[0]));}
sheets.Equipment.rows[0][0]='bad';assert.throws(()=>ctx.applyGoldenArmor552(),/缺少欄位/);assert.equal(backups,1);
console.log('PASS scoped publication, version backup, idempotence, untouched player/unrelated planning, GS preflight/backup/import');
