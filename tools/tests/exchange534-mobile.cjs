// Mobile C product grid: actual markup, local planning fixture, no live inventory calls.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=JSON.parse(fs.readFileSync('tools/tests/exchange525-planning.json')),draft=JSON.parse(fs.readFileSync('tools/planning/exchange526-draft.json'));
for(const[k,rows]of Object.entries(draft)){const key=({Gems:'GemID',WorldBossPool:'BossID',Consumables:'ContentID',ExchangeConfig:'Key',ExchangeRecipes:'RecipeID'})[k];data[k]=[...(data[k]||[]).filter(r=>!rows.some(x=>x[key]===r[key])),...rows]}
const out='/workspace/outputs/exchange-mobile534';fs.mkdirSync(out,{recursive:true});
async function setup(b,width,height){
 const p=await b.newPage({viewport:{width,height},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await p.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
 await p.evaluate(data=>{installGamePreview529({data},'mobile');loginRequiredActive_=()=>false;initialEntryShown45_=true;questAuto368=()=>{};presenceSync358_=()=>{};render=previewOriginalRender529;state.page='town';state.currentBattle=null;cloudMeta.authProvider='supabase';applyBootstrapTables_(data);state.consumables={gemPowder:180};state.gems=data.Gems.slice(-5).flatMap((r,i)=>Array.from({length:3},(_,j)=>({id:'g-'+i+'-'+j,template:r.GemID,...gemTemplates[r.GemID]})));render();openExchange525_();},data);
 await p.evaluate(()=>Promise.all([...document.querySelectorAll('#modal img')].map(i=>i.decode().catch(()=>{}))));await p.waitForTimeout(150);return {p,errors};
}
async function geometry(p){
 const result=await p.evaluate(()=>{
  const root=document.getElementById('exchange525'),grid=document.getElementById('exchangeRows525'),gr=grid.getBoundingClientRect(),modal=document.querySelector('#modal .modal-box').getBoundingClientRect(),footer=document.getElementById('exchangeFooter525').getBoundingClientRect();
  const tiles=[...root.querySelectorAll('.exchange-tile534:not([hidden])')];
  return {within:modal.x>=0&&modal.y>=0&&modal.right<=innerWidth&&modal.bottom<=innerHeight,overflow:root.scrollWidth>root.clientWidth+1,visible:tiles.filter(t=>{const r=t.getBoundingClientRect();return r.top>=gr.top&&r.bottom<=gr.bottom}).length,footer:footer.toJSON(),costs:tiles.map(t=>{
   const bar=t.querySelector('.exchange-price-bar534'),line=t.querySelector('.exchange-price-line534'),br=bar.getBoundingClientRect(),lr=line.getBoundingClientRect();
   return {inside:lr.left>=br.left-1&&lr.right<=br.right+1&&lr.top>=br.top&&lr.bottom<=br.bottom,nowrap:getComputedStyle(line).whiteSpace==='nowrap',distinct:getComputedStyle(bar).backgroundColor!==getComputedStyle(t).backgroundColor};
  })};
 });
 assert(result.within&&!result.overflow,JSON.stringify(result));assert(result.visible>=3,'at least one full row visible');assert(result.costs.every(c=>c.inside&&c.nowrap&&c.distinct),JSON.stringify(result.costs));return result;
}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 for(const [width,height]of [[390,844],[320,568],[320,480],[844,390]]){
  const {p,errors}=await setup(b,width,height);assert.equal(await p.locator('.exchange-tile534').count(),15);
  const before=await geometry(p);if(width===390)assert.equal(before.visible,15);
  await p.screenshot({path:`${out}/mobile-${width}-${height}.png`});
  await p.locator('#exchangeRows525').evaluate(e=>e.scrollTop=e.scrollHeight);const after=await geometry(p);assert.deepEqual(after.footer,before.footer,'checkout stays fixed when products scroll');
  await p.getByRole('button',{name:'寶石',exact:true}).click();assert.equal(await p.locator('.exchange-tile534:visible').count(),7);
  await p.locator('#exchange525 input[type=search]').fill('不存在534');assert.equal(await p.locator('.exchange-tile534:visible').count(),0);assert(await p.locator('.exchange-empty530').isVisible());assert.equal(await p.locator('.exchange-buy534').count(),0);
  await p.locator('#exchange525 input[type=search]').fill('審判');assert.equal(await p.locator('.exchange-tile534:visible').count(),1);
  await p.getByRole('button',{name:'裝備',exact:true}).click();assert.equal(await p.locator('.exchange-tile534:visible').count(),1,'alternative recipes are one product');assert.equal(await p.locator('.exchange-payment534 button').count(),2);
  await p.getByRole('button',{name:'全部',exact:true}).click();await p.locator('#exchange525 input[type=search]').fill('');
  await p.locator('.exchange-tile534').filter({has:p.locator('.exchange-product-name534',{hasText:'傳說英雄披風'})}).click();
  assert.deepEqual(await p.locator('.exchange-material-name535').allTextContents(),['寶石粉末','幻影英魂']);
  assert(await p.locator('.exchange-payment534 button').evaluateAll(buttons=>buttons.every(b=>{const br=b.getBoundingClientRect();return [...b.querySelectorAll('.exchange-material-name535,.exchange-price534')].every(n=>{const r=n.getBoundingClientRect();return getComputedStyle(n).whiteSpace==='nowrap'&&r.left>=br.left&&r.right<=br.right&&r.top>=br.top&&r.bottom<=br.bottom})})), 'material names and quantities fit within each option');
  await p.screenshot({path:`${out}/material-names-${width}-${height}.png`});
  const modal=await p.locator('#modal .modal-box').boundingBox();await p.getByRole('tab',{name:'分解寶石'}).click();assert.deepEqual(await p.locator('#modal .modal-box').boundingBox(),modal);
  await p.locator('#exchange525 input[type=checkbox]').first().check();assert.match(await p.locator('#exchangeFooter525').innerText(),/20～50/);await p.getByRole('button',{name:'分解已選'}).click();assert(await p.locator('#uiConfirmOverlay').isVisible());await p.locator('#uiConfirmCancel').click();assert.equal(await p.evaluate(()=>state.gems.length),15);
  await p.getByRole('tab',{name:'交換物品'}).click();assert.equal(await p.locator('.exchange-tile534').count(),15);assert.deepEqual(errors,[]);console.log('PASS mobile',width,height,'visible',before.visible,'grid, costs, fixed footer, filters, empty state and dismantle regression');await p.close();
 }
 const {p,errors}=await setup(b,390,844);
 // Explicit material selection: insufficient powder must not silently charge the gem recipe.
 const ring=p.locator('.exchange-tile534').filter({has:p.locator('.exchange-product-name534',{hasText:'審判者之戒'})});await ring.click();
 const options=p.locator('.exchange-payment534 button');await options.first().click();assert(await p.locator('.exchange-buy534').isDisabled());assert.match(await p.locator('.exchange-selected534').innerText(),/尚差 20 份/);
 await options.last().click();assert(await p.locator('.exchange-buy534').isEnabled());const recipe=await p.evaluate(()=>exchangeRecipe534_);
 await p.locator('.exchange-buy534').click();assert.match(await p.locator('.ui-confirm-message').innerText(),/消耗：審判稜晶 ×1/);await p.locator('#uiConfirmCancel').click();assert.equal(await p.evaluate(()=>state.consumables.gemPowder),180);assert.equal(await p.evaluate(()=>state.gems.length),15);
 // Protected/equipped gems are excluded from the payment's availability.
 await p.evaluate(()=>{state.gems.forEach(g=>g.locked=true);drawExchange525_()});assert(await p.locator('.exchange-buy534').isDisabled());await p.evaluate(()=>{state.gems.forEach(g=>g.locked=false);drawExchange525_()});
 // Keep server transaction payload canonical; this stub only records local fixture requests.
 await p.evaluate(()=>{window.sent534=[];runInventoryAction_=async payload=>{sent534.push(payload);return false}});
 await p.locator('.exchange-buy534').click();await p.locator('#uiConfirmOk').click();await p.waitForFunction(()=>!exchangeBusy525_);
 const sent=await p.evaluate(()=>sent534);assert.equal(sent.length,1);assert.equal(sent[0].recipeId,recipe);assert.equal(sent[0].action,'exchange');assert.equal(sent[0].quantity,1);assert.equal(sent[0].ids.length,1);assert(await p.evaluate(id=>state.gems.some(g=>g.id===id&&g.template==='judgmentPrism'),sent[0].ids[0]));
 // Details reuse the bag tooltip, reachable by an explicit button or a touch hold.
 await p.locator('.exchange-info534').click();assert(await p.locator('#prepareHoverTip.show').isVisible());assert.match(await p.locator('#prepareHoverTip').innerText(),/審判者之戒/);
 assert(await p.locator('#prepareHoverTip').evaluate(t=>{const r=t.getBoundingClientRect();return t.contains(document.elementFromPoint(r.x+r.width/2,r.y+20))}),'tooltip paints above exchange');
 await p.evaluate(()=>prepareTooltipHide_());const first=p.locator('.exchange-tile534').first();const rect=await first.boundingBox(),cdp=await p.context().newCDPSession(p),point={x:rect.x+rect.width/2,y:rect.y+30};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await p.waitForTimeout(550);assert(await p.locator('#prepareHoverTip.touch-info260.show').isVisible());assert.match(await p.locator('#prepareHoverTip').innerText(),/審判稜晶/);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal(await p.evaluate(()=>exchangeRecipe534_),recipe,'long press does not select/exchange');
 await p.screenshot({path:`${out}/tooltip.png`});await p.evaluate(()=>prepareTooltipHide_());
 // Largest valid planning price remains wholly inside one rectangular cost strip.
 await p.evaluate(()=>{bootstrapDataCache.ExchangeRecipes.find(r=>r.RewardID==='judgment'&&r.CostType==='POWDER').CostQuantity=1000000;drawExchange525_()});await p.waitForTimeout(150);await geometry(p);
 // Re-evaluate mobile/desktop layout when window width crosses the breakpoint.
 await p.evaluate(()=>{viewModePreference_='desktop';applyViewMode_()});await p.setViewportSize({width:1280,height:900});await p.waitForTimeout(250);assert.equal(await p.locator('.exchange-recipe525').count(),20);assert.equal(await p.locator('.exchange-tile534').count(),0);
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250);assert.equal(await p.locator('.exchange-tile534').count(),15);await geometry(p);
 assert.deepEqual(errors,[]);console.log('PASS material choices, canonical recipe/ID payload, cancellation, protected gems, tooltip button and long press, large price and responsive redraw');await p.close();
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
