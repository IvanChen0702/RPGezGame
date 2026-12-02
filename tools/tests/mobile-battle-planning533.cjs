const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=JSON.parse(fs.readFileSync('tools/tests/exchange525-planning.json'));
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 let requests=0,release,pack,fail=false;
 await p.route('**/*',async r=>{
  if(r.request().url().includes('/rest/v1/GameDataCurrent?')){
   if(!pack)return r.abort();requests++;await new Promise(resolve=>release=resolve);
   return fail?r.fulfill({status:503,body:'unavailable'}):r.fulfill({contentType:'application/json',body:JSON.stringify([{data_json:pack}])});
  }
  return new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort();
 });
 await p.goto('http://127.0.0.1:8443/',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
 await p.evaluate(data=>{installGamePreview529({data},'mobile');loginRequiredActive_=()=>false;questAuto368=()=>{};questRefresh368=async()=>{};presenceSync358_=()=>{};render=previewOriginalRender529;state.page='town';state.maxCleared=65;state.currentBattle=null;applyBootstrapTables_(data);bootstrapDataCache=data;bootstrapDataVersion_='mobile533-old';render();},data);
 const next=structuredClone(data);next.GameConfig=next.GameConfig.map(r=>r.Key==='ExtremeUnlockFloor'?{...r,Value:99}:r);pack={dataVersion:'mobile533-new',data:next};
 const nav=p.locator('.nav [data-page="combatHub"]');
 const start=async locator=>{const before=requests;await locator.click();await p.waitForFunction(()=>manualPlanningUpdateBusy_);assert.equal(requests,before+1);assert(await p.locator('#planningUpdateProgress').isVisible());};
 const finish=async()=>{release();await p.waitForFunction(()=>!manualPlanningUpdateBusy_&&!planningEntryBusy142_);};
 // The real bottom nav waits for published planning before entering the lobby.
 await start(nav);assert.equal(await p.evaluate(()=>state.page),'town');await nav.click();assert.equal(requests,1);await finish();assert.equal(await p.evaluate(()=>state.page),'combatHub');assert.equal(await p.evaluate(()=>bootstrapDataVersion_),'mobile533-new');assert.equal(await p.evaluate(()=>modeUnlocked258_('extreme')),false);assert.equal(await p.locator('#planningUpdateProgress').count(),0);
 // Every explicit click rechecks, including already being on the lobby and coming from preparation.
 await start(nav);await finish();assert.equal(requests,2);
 await p.evaluate(()=>setPage('prepare'));await start(nav);await finish();assert.equal(requests,3);assert.equal(await p.evaluate(()=>state.page),'combatHub');
 // The real mobile town portal uses the same gate without moving the player.
 await p.evaluate(()=>setPage('town'));const beforePos=await p.evaluate(()=>({...townRun311_.pos}));await start(p.locator('.town-place-combatHub311'));assert.equal(await p.evaluate(()=>state.page),'town');assert.equal(await p.evaluate(()=>townRun311_.path.length),0);assert.deepEqual(await p.evaluate(()=>({...townRun311_.pos})),beforePos);await finish();assert.equal(await p.evaluate(()=>state.page),'combatHub');assert.equal(requests,4);
 // Network failure keeps the current page/version, and a subsequent click retries.
 await p.evaluate(()=>setPage('town'));fail=true;await start(nav);await finish();assert.equal(await p.evaluate(()=>state.page),'town');assert.equal(await p.evaluate(()=>bootstrapDataVersion_),'mobile533-new');fail=false;await start(nav);await finish();assert.equal(await p.evaluate(()=>state.page),'combatHub');
 // Leaving while pending must neither install stale data nor reopen the entrance.
 await p.evaluate(()=>setPage('town'));pack={dataVersion:'mobile533-stale',data:next};await start(nav);await p.evaluate(()=>setPage('prepare'));await finish();assert.equal(await p.evaluate(()=>state.page),'prepare');assert.equal(await p.evaluate(()=>bootstrapDataVersion_),'mobile533-new');
 await p.evaluate(()=>setPage('town'));await start(nav);await p.evaluate(()=>characterSessionGeneration_++);await finish();assert.equal(await p.evaluate(()=>state.page),'town');assert.equal(await p.evaluate(()=>bootstrapDataVersion_),'mobile533-new');
 // Battle/settlement guards run before any planning download.
 const count=requests;await p.evaluate(()=>{state.currentBattle={won:true,lost:false};setPage('combatHub',true)});assert.equal(requests,count);assert.equal(await p.evaluate(()=>state.page),'town');await p.evaluate(()=>state.currentBattle=null);if(await p.locator('#uiAlertOverlay').isVisible())await p.locator('#uiAlertOverlay button').click();
 // Non-battle navigation stays local; the existing backpack entry still checks planning once.
 await p.evaluate(()=>setPage('prepare'));assert.equal(requests,count);pack={dataVersion:'mobile533-new',data:next};await start(p.locator('.prepare-bag-button293'));await finish();assert(await p.locator('#inventoryOverlay293').isVisible());assert.equal(requests,count+1);
 assert.deepEqual(errors,[]);console.log('PASS mobile nav and portal published-planning gate, repeat clicks, duplicate suppression, new unlock data, failed request/retry, navigation/session cancellation, battle guard and backpack parity');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
