// Local synthetic UI checks; all external traffic is blocked and no player saves are written.
const fs=require('fs'),assert=require('assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base=require('./exchange525-planning.json'),extra=require('./mode544-planning.json');
const data={...base,...extra,Equipment:[...base.Equipment.filter(x=>!extra.Equipment.some(y=>y.ItemID===x.ItemID)),...extra.Equipment],Gems:[...base.Gems.filter(x=>!extra.Gems.some(y=>y.GemID===x.GemID)),...extra.Gems]};
const out='/workspace/outputs/worldboss545';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 for(const [view,width,height]of [['mobile',390,844],['mobile',320,568],['mobile',844,390],['desktop',1280,900]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:view==='mobile',reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
  await p.evaluate(({view,data})=>{installGamePreview529({data},view);applyBootstrapTables_(data);state.page='worldboss';state.maxCleared=65;worldBossCache={boss:{bossId:'berserkGiant',name:'狂暴巨人',currentHp:850000,status:'ALIVE'},attemptsLeft:3,attemptsMax:3,ranking:{top10:[],mine:null},pendingChests:[]};hubUI413_={mode:'worldboss',facility:'challenge',quick:false};entryPhase228_('worldboss','ready');worldTab26_='battle';render=previewOriginalRender529;render();window.before545=JSON.stringify(state);},{view,data});
  const tabs=p.locator(view==='mobile'?'.mode-tabs26 button':'.wb-tabs449 button');assert.equal(await tabs.nth(2).innerText(),'Boss一覽');assert.equal(await p.locator('.wb-catalog-button545').count(),0);
  await tabs.nth(2).click();await p.locator('.wb-catalog-content545').waitFor();
  if(view==='desktop')assert.equal(await tabs.evaluateAll(es=>new Set(es.map(e=>Math.round(e.getBoundingClientRect().top))).size),1,'desktop tabs must stay in one row');
  const expected=await p.evaluate(()=>worldBossCatalogueRows545_().length);assert.equal(await p.locator('[data-world-boss545]').count(),expected);assert(expected>10);assert.equal(await p.locator('[data-world-gem545]').count(),expected);
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('.wb-catalog-content545 img')].map(i=>{i.loading='eager';return i.decode().catch(()=>{});})));assert.deepEqual(await p.locator('.wb-catalog-content545').evaluate(d=>[d.scrollWidth>d.clientWidth+1,[...d.querySelectorAll('img')].some(i=>!i.naturalWidth)]),[false,false]);
  assert.equal(await p.locator('.wb-catalog-content545 h3').evaluateAll(es=>new Set(es.map(e=>getComputedStyle(e).fontSize)).size),1);
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('[data-world-boss545]')].flatMap(el=>{
   const key=ENEMY_ART_MAP202_['world_'+el.dataset.worldBoss545]?.art,img=el.querySelector('.wb-catalog-art545 img');
   const flipped=new DOMMatrix(getComputedStyle(img).transform).a<0;
   return flipped===(ENEMY_FACING203_[key]==='right')?[]:[el.dataset.worldBoss545];
  })),[],'all catalogue BOSS face left, without mirroring left-facing art twice');
  assert(await p.locator('[data-world-boss545]').first().evaluate(e=>e.getBoundingClientRect().height<=110),'compact BOSS row');
  if(view==='desktop'){
   assert.equal(await p.locator('.wb-catalog-grid545').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),3);
   assert.equal(await p.locator('.wb-footer449').isVisible(),false,'catalogue hides unrelated challenge footer');
  }
  await p.screenshot({path:`${out}/boss-tab-${view}-${width}.png`});
  // Real pointer/touch input creates the shared ripple; reduced motion skips it.
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{
   const button=document.querySelector('[data-world-gem545]');
   const measure=()=>{const r=button.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
   window.gemFrames546=new Promise(resolve=>{
    const before=measure(),frames=[],start=performance.now();
    function sample(){const ripple=button.querySelector('.ui-ripple');frames.push({rect:measure(),ripple:ripple?getComputedStyle(ripple).position:null});if(performance.now()-start<800)requestAnimationFrame(sample);else resolve({before,frames});}sample();
   });
  });
  const gemButton=p.locator('[data-world-gem545]').first();
  if(view==='mobile')await gemButton.tap();else await gemButton.click();
  await p.locator('#worldBossGem545').waitFor();assert.match(await p.locator('#worldBossGem545').innerText(),/寶石/);
  const geometry=await p.evaluate(()=>gemFrames546);
  assert(geometry.frames.some(f=>f.ripple==='absolute'),'click feedback stays out of grid flow');
  for(const frame of geometry.frames)assert.deepEqual(frame.rect,geometry.before,'gem button must not expand during click feedback');
  await p.keyboard.press('Escape');await p.locator('#worldBossGem545').waitFor({state:'detached'});assert(await p.locator('.wb-catalog-content545').isVisible());
  await p.locator('[data-world-boss545]').last().scrollIntoViewIfNeeded();const last=await p.locator('[data-world-boss545]').last().boundingBox();assert(last.y+last.height<=height);
  await tabs.first().click();await p.locator(view==='mobile'?'#worldBossChallengeBtn':'.wb-scene449').waitFor();assert.equal(await p.evaluate(()=>JSON.stringify(state)===before545),true);
  if(view==='desktop')assert.deepEqual(await p.evaluate(()=>{
   const old=worldBossCache.boss,failures=[];
   for(const row of worldBossCatalogueRows545_()){
    worldBossCache.boss={...old,bossId:row.BossID,name:row.Name};hubOpen413_('challenge');
    const img=document.querySelector('.wb-boss-art449 img'),key=ENEMY_ART_MAP202_['world_'+row.BossID]?.art;
    if(!img||(new DOMMatrix(getComputedStyle(img).transform).a<0)!==(ENEMY_FACING203_[key]==='right'))failures.push(row.BossID);
   }
   worldBossCache.boss=old;hubOpen413_('challenge');return failures;
  }),[],'desktop entrance follows the same facing metadata as battle');
  await p.evaluate(()=>{const old=bootstrapDataCache.WorldBossPool;bootstrapDataCache.WorldBossPool=[{BossID:'on',Enabled:true},{BossID:'on',Enabled:true},{BossID:'off',Enabled:false},{BossID:'',Enabled:true}];if(worldBossCatalogueRows545_().length!==1)throw Error('disabled/duplicate boss');bootstrapDataCache.WorldBossPool=[];if(!renderWorldBossCatalogue545_().includes('目前沒有已啟用'))throw Error('missing empty pool');bootstrapDataCache.WorldBossPool=old;});
  assert.deepEqual(errors,[]);console.log(view,width,'PASS',expected,'BOSS');await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
