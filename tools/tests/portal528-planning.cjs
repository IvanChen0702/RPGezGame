const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=JSON.parse(fs.readFileSync('tools/tests/exchange525-planning.json'));
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  let requests=0,release,pack,fail=false;
  await p.route('**/*',async r=>{
   if(r.request().url().includes('/rest/v1/GameDataCurrent?')){
    if(!pack)return r.abort();
    requests++;await new Promise(resolve=>release=resolve);
    return fail?r.fulfill({status:503,body:'unavailable'}):r.fulfill({contentType:'application/json',body:JSON.stringify([{data_json:pack}])});
   }
   return new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort();
  });
  await p.goto('http://127.0.0.1:8443/',{waitUntil:'networkidle'});
  await p.addScriptTag({content:fs.readFileSync('tools/tests/mist465-preview-fixture.js','utf8')});
  await p.evaluate(data=>{
   installMistPreview465({data},'desktop');loginRequiredActive_=()=>false;questAuto368=()=>{};presenceSync358_=()=>{};
   render=previewOriginalRender465;state.page='town';state.maxCleared=65;state.currentBattle=null;applyBootstrapTables_(data);
   bootstrapDataCache=data;bootstrapDataVersion_='portal528-old';render();
  },data);
  const next=JSON.parse(JSON.stringify(data));next.GameConfig=next.GameConfig.map(r=>r.Key==='ExtremeUnlockFloor'?{...r,Value:99}:r);
  pack={dataVersion:'portal528-new',data:next};
  const start=async()=>{await p.evaluate(()=>{window.portal528Result=openFacility402_('combatHub');});await p.waitForFunction(()=>manualPlanningUpdateBusy_);};
  await start();await p.evaluate(()=>openFacility402_('combatHub'));assert.equal(requests,1);assert.equal(await p.locator('#townWindow311').count(),0);
  release();await p.evaluate(()=>window.portal528Result);await p.waitForSelector('#townWindow311[data-route="combatHub"]');
  assert.equal(await p.evaluate(()=>bootstrapDataVersion_),'portal528-new');assert(await p.locator('[data-mode508="extreme"]').isDisabled());
  assert.equal(requests,1);assert.equal(await p.locator('#planningUpdateProgress').count(),0);
  await p.evaluate(()=>closeTownWindow311_());await start();assert.equal(requests,2);release();await p.evaluate(()=>window.portal528Result);assert(await p.locator('#townWindow311').isVisible());
  // Failed fetch keeps old planning and allows a fresh retry without a stuck busy flag.
  await p.evaluate(()=>closeTownWindow311_());fail=true;await start();release();await p.evaluate(()=>window.portal528Result);
  assert.equal(await p.locator('#townWindow311').count(),0);assert.equal(await p.evaluate(()=>bootstrapDataVersion_),'portal528-new');assert.equal(await p.evaluate(()=>planningEntryBusy142_||manualPlanningUpdateBusy_),false);
  fail=false;await start();release();await p.evaluate(()=>window.portal528Result);assert(await p.locator('#townWindow311').isVisible());
  // Navigation during the request must not reopen a stale portal or install its response.
  await p.evaluate(()=>closeTownWindow311_());pack={dataVersion:'portal528-stale',data:next};await start();await p.evaluate(()=>{state.page='prepare';render();});release();await p.evaluate(()=>window.portal528Result);
  assert.equal(await p.locator('#townWindow311').count(),0);assert.equal(await p.evaluate(()=>state.page),'prepare');assert.equal(await p.evaluate(()=>bootstrapDataVersion_),'portal528-new');
  // The desktop-only hook does not fetch for other town windows or mobile.
  await p.evaluate(()=>{state.page='town';render();openTownPage396_('catalog');});assert(await p.locator('#townWindow311').isVisible());assert.equal(requests,5);
  await p.evaluate(()=>{closeTownWindow311_();viewModePreference_='mobile';applyViewMode_();openTownPage396_('combatHub');});assert.equal(requests,5);
  assert.deepEqual(errors,[]);console.log('PASS fresh planning before portal, applied unlock change, reopen fetch, duplicate suppression, failed request/retry, stale navigation guard, desktop-only scope');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
