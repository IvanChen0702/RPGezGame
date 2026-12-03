const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('tools/planning/maintenance482.gs','utf8'),expected=JSON.parse(fs.readFileSync('tools/planning/extreme537-rewards.json'));
const sheets=new Map();let backups=0,releases=0;
function sheet(name,rows){const sh={getName:()=>name,rows:structuredClone(rows),getDataRange(){return {getValues:()=>structuredClone(this.rows)}},clearContents(){this.rows=[]},getRange(r,c,n,m){return {setValues:v=>{for(let i=0;i<n;i++){sh.rows[r-1+i]??=[];for(let j=0;j<m;j++)sh.rows[r-1+i][c-1+j]=v[i][j]}}}}};sheets.set(name,sh);return sh;}
sheet('ExtremeStageRewards',[['RewardKey','Stage'],['extreme_5',5]]);sheet('ExtremeRankRewards',[['RewardKey'],['old']]);sheet('ArenaRewards',[['Gold'],[123]]);
const book={getSheetByName:n=>sheets.get(n),getId:()=>1,getName:()=> 'Planning',insertSheet:n=>sheet(n,[]),deleteSheet:s=>sheets.delete(s.getName())};
const ctx=vm.createContext({ss_:()=>book,LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>releases++})},DriveApp:{getFileById:()=>({makeCopy:()=>{backups++;return{getUrl:()=> 'backup'}}})},Utilities:{formatDate:()=> 'test'},SpreadsheetApp:{flush(){}}});
vm.runInContext(source.slice(source.indexOf('function extremeStageRows537_')),ctx);
assert.equal(ctx.previewExtreme537().replaceRewards,true);assert.equal(backups,0);assert.equal(sheets.size,3);
ctx.applyExtreme537();assert.equal(backups,1);assert.equal(releases,1);assert(!sheets.has('ExtremeRankRewards'));assert.deepEqual(sheets.get('ArenaRewards').rows,[['Gold'],[123]]);
const [h,...rows]=sheets.get('ExtremeStageRewards').rows;const parsed=rows.map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]])));assert.deepEqual(parsed,expected);
sheets.get('ExtremeStageRewards').rows[1][5]=6;assert.equal(ctx.applyExtreme537().applied,false);assert.equal(backups,1);assert.equal(sheets.get('ExtremeStageRewards').rows[1][5],6);
const data={ExtremeStageRewards:expected,Consumables:[...new Set(expected.map(r=>r.RewardID))].map(ContentID=>({ContentID}))};assert.equal(ctx.planningExtremeErrors537_(data).length,0);assert(ctx.planningExtremeErrors537_({...data,ExtremeStageRewards:[{RewardKey:'extreme_5'}]}).length>0);assert(ctx.planningExtremeErrors537_({...data,ExtremeRankRewards:[{}]}).length>0);
console.log('PASS GS preview, source backup, exact 12 rewards, old rank sheet removal, Arena preservation, no repeat reset, publish validation');
