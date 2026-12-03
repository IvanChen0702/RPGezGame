// Local fixtures only. Requests to live services are blocked.
const fs=require('fs'),assert=require('assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base=require('./exchange525-planning.json'),extra=require('./mode544-planning.json');
const data={...base,...extra,Equipment:[...base.Equipment.filter(x=>!extra.Equipment.some(y=>y.ItemID===x.ItemID)),...extra.Equipment],Gems:[...base.Gems.filter(x=>!extra.Gems.some(y=>y.GemID===x.GemID)),...extra.Gems]};
const out='/workspace/outputs/entry551';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
for(const [view,width,height]of [['mobile',390,664],['mobile',320,568],['mobile',375,600],['mobile',844,390],['desktop',1280,900]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:view==='mobile',reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await page.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
 await page.evaluate(({data,view})=>{installGamePreview529({data},view);applyBootstrapTables_(data);state.maxCleared=65;state.base={hp:5371,patk:100,matk:100,def:30,crit:0,critDamage:100};withPlanningEntry142_=async fn=>fn();cloudMeta.ready=true;render=previewOriginalRender529;worldBossCache={boss:{bossId:'frostDragon',name:'冰霜巨龍',currentHp:850000,status:'ALIVE'},attemptsLeft:3,attemptsMax:3,ranking:{top10:[],mine:null},pendingChests:[]};relicAccount144_=cloudMeta.accountId;relicAvailable144_=true;entryPhase228_('relic','ready');entryPhase228_('worldboss','ready');entryPhase228_('extreme','ready');},{data,view});
 let reference;
 if(view==='mobile'){
  await page.evaluate(()=>{state.page='worldboss';worldTab26_='battle';render();});
  reference=await page.evaluate(()=>{
   const h=document.querySelector('.mode-entry-head547'),t=document.querySelector('.mode-tabs26 button');
   const css=getComputedStyle(t),rect=h.getBoundingClientRect();
   return {head:[rect.width,rect.height],tab:[t.getBoundingClientRect().height,css.backgroundImage,css.backgroundColor,css.borderColor,css.boxShadow,css.fontSize,css.borderRadius]};
  });
 }
 for(const active of [false,true]){
  await page.evaluate(active=>{state.page='relic';hubUI413_={mode:'relic',facility:'challenge',quick:false};relicEntryTab544_='challenge';relicRun144_=active?{id:'fixture547',floor:4,hp:2680,phase:'ready',curses:['crit'],skills:[],passive:[],cooldowns:{},loot:[{type:'GOLD',quantity:100},{type:'ENHANCEMENT',id:'legendaryHammer',quantity:5}],closed:false}:null;render();},active);
  await page.locator('.r544ecta').waitFor();await page.waitForTimeout(100);
  assert.equal(await page.getByText('準備出發',{exact:true}).count(),0);
  if(view==='mobile'){
   const fit=await page.evaluate(()=>{
    const root=document.querySelector('.relic-entry544'),r=root.getBoundingClientRect(),nav=document.querySelector('#mainNav').getBoundingClientRect(),head=root.querySelector('.mode-entry-head547'),h=head.getBoundingClientRect(),t=root.querySelector('.mode-tabs26 button'),css=getComputedStyle(t),cta=root.querySelector('.r544ecta').getBoundingClientRect();
    return {bottom:Math.max(cta.bottom,root.querySelector('.r544eextra').getBoundingClientRect().bottom),limit:Math.min(nav.top,root.querySelector('.mode-scroll26').getBoundingClientRect().bottom),overflow:root.scrollWidth-root.clientWidth,head:[h.width,h.height],tab:[t.getBoundingClientRect().height,css.backgroundImage,css.backgroundColor,css.borderColor,css.boxShadow,css.fontSize,css.borderRadius],headerAbove:h.bottom<=t.getBoundingClientRect().top};
   });
   assert(fit.bottom<=fit.limit+1,`${width}×${height}: preparation blocked by nav ${JSON.stringify(fit)}`);assert(fit.overflow<=1);
   assert(fit.headerAbove,'title and return must be above tabs');
   assert.deepEqual(fit.head,reference.head,'banner dimensions match World BOSS');
   assert.deepEqual(fit.tab,reference.tab,'tab dimensions and effects match World BOSS');
   assert.equal(await page.locator('.relic-entry544>.mode-tabs26 button').count(),2);
   await page.screenshot({path:`${out}/relic-${width}-${height}-${active?'active':'new'}.png`});
  }
 }
 await page.evaluate(()=>selectRelicEntry544_('loot'));await page.locator('.relic-loot544').waitFor();
 if(view==='mobile'){
  await page.locator('.r544-bottomnote').scrollIntoViewIfNeeded();assert(await page.locator('.r544-other').isVisible());
  await page.locator('.relic-entry544>.mode-tabs26').scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/relic-chests-${width}-${height}.png`});
 }
 // Every mode's return is right aligned and returns through the same portal route.
 const scenarios=[['worldboss','battle'],['worldboss','chest'],['worldboss','catalogue'],['extreme','battle'],['extreme','ranking'],['extreme','rewards'],['relic','challenge'],['relic','loot'],['main',''],['challenge','']];
 for(const [mode,tab] of scenarios){
  await page.evaluate(({mode,tab})=>{
   state.currentBattle=null;if(townWindow311_)closeTownWindow311_(false);
   if(mode==='main'||mode==='challenge'){
    state.page=viewMode_==='desktop'?'town':'combatHub';if(viewMode_==='desktop'){render();openFacility402_('combatHub');}battleView349_={story:true,challenge:mode==='challenge',chapter:0,floor:mode==='challenge'?51:1};
    if(viewMode_==='desktop'){replaceBattleBody349_();}else render();
   }else{state.page=mode;worldTab26_=tab;extremeTab131=tab;relicEntryTab544_=tab;hubUI413_={mode,facility:tab==='battle'?'challenge':tab==='chest'?'rewards':tab,quick:false};render();}
  },{mode,tab});
  const button=page.locator('.mode-entry-back547:visible').first();await button.waitFor();assert.equal(await button.innerText(),'返回');
  const aligned=await button.evaluate(el=>{const head=el.closest('header,.story-top349'),r=el.getBoundingClientRect(),h=head.getBoundingClientRect();return h.right-r.right<35&&r.x>h.x+h.width/2;});assert(aligned,`${view} ${mode}/${tab} return must be on right`);
  if(view==='mobile'&&mode==='main'&&width<height){
   for(const [chapter,floor]of [[0,1],[1,10],[9,50]]){
    await page.evaluate(({chapter,floor})=>{selectChapter349_(chapter);selectFloor349_(floor);},{chapter,floor});
    const geometry=await page.evaluate(()=>{const body=document.querySelector('.battle-body349'),story=document.querySelector('.story349'),cta=document.querySelector('.stage-start349').getBoundingClientRect(),nav=document.querySelector('#mainNav').getBoundingClientRect(),r=body.getBoundingClientRect(),h=document.querySelector('.entry-heading549').getBoundingClientRect(),b=document.querySelector('.entry-heading549 button').getBoundingClientRect();return {scroll:body.scrollHeight-body.clientHeight,storyScroll:story.scrollHeight-story.clientHeight,bottom:cta.bottom,limit:Math.min(nav.top,r.bottom),height:cta.height,header:h.height,inside:b.top>=h.top+4&&b.bottom<=h.bottom-4&&b.right<=h.right-10};});
    assert(geometry.scroll<=1&&geometry.storyScroll<=1&&geometry.bottom<=geometry.limit&&geometry.height>=36&&geometry.inside,JSON.stringify(geometry));assert.equal(geometry.header,40);
   }
  }
  if(tab==='battle'||tab==='challenge'||mode==='main'||mode==='challenge')await page.screenshot({path:`${out}/${mode}-${view}-${width}.png`});
  await button.click();await page.waitForTimeout(100);
  const destination=await page.evaluate(()=>({page:state.page,story:battleView349_.story,portal:!!document.querySelector('.battle349,#townWindow311[data-route="combatHub"]')}));
  assert.equal(destination.story,false,`${mode}/${tab} must exit stage selection`);
  if(view==='mobile')assert.equal(destination.page,'combatHub');else assert(destination.portal,`${mode}/${tab}: desktop portal missing ${JSON.stringify(destination)}`);
 }
 assert.deepEqual(errors,[]);console.log(view,width,height,'PASS');await page.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
