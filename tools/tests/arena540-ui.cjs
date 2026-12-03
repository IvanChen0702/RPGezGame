// Synthetic, local-only entrance and session lifecycle checks. No real API mutations.
const fs=require('fs'),assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=JSON.parse(fs.readFileSync('tools/tests/exchange525-planning.json'));
const out='/workspace/outputs/arena540/implemented';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
 await p.evaluate(data=>{
  installGamePreview529({data},'mobile');applyBootstrapTables_(data);state.page='prepare';state.maxCleared=65;cloudMeta.authProvider='supabase';
  loginRequiredActive_=()=>false;questAuto368=()=>{};presenceSync358_=()=>{};
  render=()=>{document.getElementById('page').innerHTML=state.page==='arena'?renderArena_():renderEntrance349_()};
  window.setup540=()=>{
   state.page='prepare';state.maxCleared=65;mobilePrepareModeTab_='arena';battleView349_.story=false;arenaCache_=null;arenaEntrance540_=null;arenaBusy_=false;window.calls540=[];window.fail540='';window.hold540='';window.resolvers540=[];
   window.rows540=[{reportId:'latest',opponentNickname:'夜嵐',opponentAvatarId:3,result:'LOSS',pointsDelta:-2,createdAt:'2026-12-03T07:42:00Z'},{reportId:'older',opponentNickname:'風間',opponentAvatarId:7,result:'WIN',pointsDelta:2,createdAt:'2026-12-03T06:18:00Z'}];
   apiPost=async(action,body)=>{
    calls540.push({action,body});if(action===hold540)await new Promise(resolve=>resolvers540.push(resolve));if(action===fail540)throw Error('fixture offline');
    const season={seasonId:'fixture540'};
    if(action==='arena/status')return {ok:true,season,player:{points:132,wins:37,losses:12},needsDefense:true,pendingReward:{seasonId:'prior'}};
    if(action==='arena/ranking')return {ok:true,season,rows:[{rank:8,nickname:'自己',points:132,isSelf:true}],myRank:{rank:8,points:132}};
    if(action==='arena/reports')return {ok:true,season,rows:rows540.slice(0,body.limit)};
    if(action==='arena/revenge/list')return {ok:true,season,rows:[]};
    throw Error('Unexpected API '+action);
   };
  };setup540();render();
 },data);
 const ready=()=>p.waitForFunction(()=>arenaEntrance540_&&!arenaEntrance540_.busy&&arenaEntrance540_.loadedAt>0);
 await ready();assert.equal(await p.locator('.arena-entry-score540 b').innerText(),'132');assert.equal(await p.locator('.arena-entry-rank540 b').innerText(),'第 8 名');assert.equal(await p.locator('.arena-entry-report540 button').count(),0);assert.equal(await p.locator('.arena-entry-report540').count(),1);assert(!(await p.locator('.arena-entry540').innerText()).includes('風間'));assert.equal(await p.locator('.arena-entry-portrait540 .avatar-art314').count(),1);assert.match(await p.locator('.arena-entry-time540').getAttribute('title'),/15:42.*台灣時間/);
 const initial=await p.evaluate(()=>calls540);assert.equal(initial.filter(x=>x.action==='arena/status').length,1);assert.equal(initial.find(x=>x.action==='arena/reports').body.limit,1);
 await p.evaluate(()=>Promise.all([loadArenaEntrance540_(),loadArenaEntrance540_()]));assert.equal((await p.evaluate(()=>calls540)).length,3);
 for(const [width,height]of [[390,844],[320,568],[844,390]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(150);const g=await p.locator('.arena-entry540').evaluate(e=>({left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,overflow:e.scrollWidth-e.clientWidth}));assert(g.left>=0&&g.right<=width&&g.overflow<=1);await p.locator('.arena-entry-cta540').scrollIntoViewIfNeeded();const box=await p.locator('.arena-entry-cta540').boundingBox();assert(box.y>=0&&box.y+box.height<=height);await p.evaluate(()=>document.querySelector('.mode-content349').scrollTop=0);await p.screenshot({path:`${out}/mobile-${width}.png`,fullPage:true});
 }
 await p.setViewportSize({width:390,height:844});await p.click('.arena-entry-report540');await p.waitForSelector('#arenaReports540 article');assert.equal(await p.locator('#arenaReports540 article').count(),2);await p.locator('#arenaReports540 header button').click();await p.waitForSelector('#arenaReports540',{state:'detached'});assert.equal(await p.locator('#arenaReports540').count(),0);
 // Actual open reuses the fresh status rather than issuing a second status read.
 await p.evaluate(()=>openArena_Local284_());assert.equal(await p.evaluate(()=>state.page),'arena');assert.equal((await p.evaluate(()=>calls540)).filter(x=>x.action==='arena/status').length,1);
 // Empty state, partial failures and explicit retry.
 await p.evaluate(()=>{setup540();rows540=[];render()});await ready();assert.match(await p.locator('.arena-entry-report540').innerText(),/沒有被攻擊紀錄/);
 await p.evaluate(()=>{setup540();fail540='arena/ranking';render()});await p.waitForFunction(()=>arenaEntrance540_.error&&!arenaEntrance540_.busy);assert.equal(await p.locator('.arena-entry-rank540 b').innerText(),'—');assert.match(await p.locator('.arena-entry-status540').innerText(),/讀取失敗/);await p.evaluate(()=>{fail540=''});await p.click('.arena-entry-refresh540');await ready();
 // Keep geometry stable and don't repaint a different tab after a late response.
 const heightBefore=await p.locator('.arena-entry540').evaluate(e=>e.offsetHeight);
 await p.evaluate(()=>{hold540='arena/status';void loadArenaEntrance540_(true)});assert.equal(await p.locator('.arena-entry540').evaluate(e=>e.offsetHeight),heightBefore);await p.evaluate(()=>selectBattleTab349_('main'));await p.evaluate(()=>resolvers540.splice(0).forEach(r=>r()));await ready();assert.equal(await p.locator('.arena-entry540').count(),0);assert.equal(await p.locator('.mode-card349').count(),2);
 // Entering while preload is pending proceeds once, after the read finishes.
 await p.evaluate(()=>{setup540();hold540='arena/status';render()});await p.waitForFunction(()=>resolvers540.length===1);await p.evaluate(()=>{window.open540=openArena_Local284_()});assert.equal(await p.evaluate(()=>state.page),'prepare');await p.evaluate(()=>resolvers540.splice(0).forEach(r=>r()));await p.evaluate(()=>open540);assert.equal(await p.evaluate(()=>state.page),'arena');assert.equal((await p.evaluate(()=>calls540)).filter(x=>x.action==='arena/status').length,1);
 // Account changes invalidate the pending response and next render gets placeholders.
 await p.evaluate(()=>{setup540();hold540='arena/status';render()});await p.waitForFunction(()=>resolvers540.length===1);await p.evaluate(()=>{window.old540=arenaEntrance540_;cloudMeta.accountId='second-preview';characterSessionGeneration_++;resolvers540.splice(0).forEach(r=>r())});await p.waitForFunction(()=>!old540.busy);assert.equal(await p.evaluate(()=>old540.status),null);await p.evaluate(()=>{hold540='';render()});await ready();assert.equal(await p.evaluate(()=>arenaEntrance540_.session.accountId),'second-preview');
 // Stale-day cache refreshes; report names stay text and draw/win use defender semantics.
 await p.evaluate(()=>{arenaEntrance540_.day='2000-01-01';calls540=[];});await p.evaluate(()=>loadArenaEntrance540_());await ready();assert.equal((await p.evaluate(()=>calls540)).length,3);
 const reportChecks=await p.evaluate(()=>{const box=document.createElement('div');box.innerHTML=arenaReportHtml540_({opponentNickname:'<img src=x onerror=alert(1)>',opponentAvatarId:3,result:'WIN',pointsDelta:2,createdAt:'2026-12-02T16:10:00Z'});return {name:box.querySelector('.arena-entry-reportcopy540>b').textContent,imgs:box.querySelectorAll('img').length,result:box.querySelector('.arena-entry-result540').textContent,date:arenaReportTime540_('2026-12-02T16:10:00Z',true),draw:arenaReportHtml540_({result:'DRAW',pointsDelta:0})}});
 assert.equal(reportChecks.name,'<img src=x onerror=alert(1)>');assert.equal(reportChecks.imgs,0);assert.match(reportChecks.result,/防守成功.*\+2/);assert.match(reportChecks.date,/12\/03.*00:10/);assert.match(reportChecks.draw,/平手/);
 // Locked mode never fetches and retains disabled action.
 await p.evaluate(()=>{setup540();state.maxCleared=0;render()});await p.waitForTimeout(100);assert.equal((await p.evaluate(()=>calls540)).length,0);assert(await p.locator('.arena-entry-cta540').isDisabled());
 // Desktop still renders the existing entrance, with no preload.
 await p.setViewportSize({width:1280,height:900});await p.evaluate(()=>{setup540();viewModePreference_='desktop';applyViewMode_();render()});await p.waitForTimeout(100);assert.equal(await p.locator('.arena-entry540').count(),0);assert.equal((await p.evaluate(()=>calls540)).length,0);
 assert.deepEqual(errors,[]);console.log('PASS responsive layout, latest-only/avatar/Taipei time, report dialog, dedupe, cached entry, pending entry, failures/retry, account/navigation guards, locked mode, desktop unchanged');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
