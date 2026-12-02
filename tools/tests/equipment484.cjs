const {chromium,webkit}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs'),assert=require('assert/strict');
(async()=>{const engine=process.env.BROWSER||'chromium',browser=await(engine==='webkit'?webkit.launch():chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']}));try{for(const view of ['desktop','mobile']){
 const p=await browser.newPage({viewport:view==='desktop'?{width:1440,height:900}:{width:390,height:844},timezoneId:'America/Los_Angeles'}),errors=[];
 p.on('pageerror',e=>{if(!/ResizeObserver/.test(e.message))errors.push(e.message)});await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto('http://127.0.0.1:8443/',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
 await p.evaluate(({data,view})=>{installGamePreview529({data},view);applyEquipmentRows_(data.Equipment);applyGemRows_(data.Gems);planningReady412_=()=>true;render=previewOriginalRender529;save=()=>{};
 const t=Object.entries(itemTemplates).find(([,x])=>x.slot==='head');window.gear484={...t[1],template:t[0],id:'gear484',rarity:'傳說',enhance:10,gems:[],sockets:1};state.inventory=[gear484];state.equipment.head=gear484.id;state.page='prepare';mobilePrepareManageTab_='equip';render();void requestReadyRoom24_('main','一般整備',()=>{});
 },{data:JSON.parse(fs.readFileSync('supabase/tests/fixtures/game-planning529.json')),view});
 const styles=selector=>p.locator(selector).evaluate(el=>{const s=getComputedStyle(el),a=getComputedStyle(el,'::after');return {border:s.borderWidth,color:s.getPropertyValue('--item-fx-color'),speed:s.getPropertyValue('--item-fx-speed'),animation:s.animationName,sheen:a.animationName,sheenSpeed:a.animationDuration,opacity:a.opacity,content:a.content,enhance:el.dataset.itemEnhance}});
 const prep='#readyRoom24 .paperdoll-slot204[data-item-enhance="10"]';await p.waitForSelector(prep);const expected=await styles(prep);
 await p.evaluate(()=>{document.getElementById('readyRoom24')?.remove();state.page='inventory';inventoryMainTab_='equipment';inventorySlotFilter='all';document.getElementById('page').innerHTML=bag402_();decorateItemBorders_();});
 const normal=await styles('.bag-equipment-fx484');assert.deepEqual(normal,expected,'normal bag uses the same prep frame and sheen');
 await p.evaluate(()=>{changeBagLayout402_();document.getElementById('page').innerHTML=bag402_();decorateItemBorders_();});assert.deepEqual(await styles('.bag-equipment-fx484'),expected,'list view keeps effects');
 await p.emulateMedia({reducedMotion:'reduce'});assert.equal((await styles('.bag-equipment-fx484')).animation,'none');assert.equal((await styles('.bag-equipment-fx484')).sheen,'none');
 assert.deepEqual(errors,[]);await p.close();console.log(view,'equipment effects PASS');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
