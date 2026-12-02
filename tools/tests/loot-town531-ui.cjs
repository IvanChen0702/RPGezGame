const fs=require('fs'),assert=require('assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fixture=JSON.parse(fs.readFileSync('tools/tests/exchange525-planning.json'));
fs.mkdirSync('/workspace/outputs/loot531',{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
for(const [view,width,height]of [['desktop',1280,900],['mobile',390,844],['mobile',320,568],['mobile',320,480],['mobile',844,390]]){
 const p=await browser.newPage({viewport:{width,height}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await p.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
 await p.evaluate(({data,view})=>{installGamePreview529({data},view);loginRequiredActive_=()=>false;questAuto368=()=>{};presenceSync358_=()=>{};questRefresh368=async()=>{};applyBootstrapTables_(data);render=previewOriginalRender529;render();window.chest531={rewardId:'fixture531',rewardGemId:'goldenDragon',rewardGemJson:{name:'黃金巨龍寶石',rarity:'傳說',stats:{patk:20,matk:20},effect:'boss_damage_10'},chestType:'黃金巨龍討伐寶箱',rank:1};showWorldBossLoot531_({award:{gold:12500,stones:20,gemAwarded:true,gemName:'黃金巨龍寶石'}},chest531);},{data:fixture,view});
 await p.waitForTimeout(500);
 const modal=p.locator('#worldBossLoot531'),box=await modal.locator('.gift-window101').boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,JSON.stringify(box));
 assert.equal(await modal.locator('.g431-tile').count(),3);assert.match(await modal.innerText(),/12,500/);assert.equal(await modal.locator('.wb-loot-gem531').count(),0);
 const images=await modal.locator('img').evaluateAll(ns=>ns.map(n=>({src:n.getAttribute('src'),ok:n.complete&&n.naturalWidth>0})));assert(images.some(x=>x.src.includes('gem_goldenDragon.svg')),JSON.stringify(images));assert(images.every(x=>x.ok),JSON.stringify(images));
 assert(await modal.locator('.gift-window101').evaluate(n=>n.scrollWidth<=n.clientWidth+2));
 for(const tile of await modal.locator('.g431-tile').all()){assert(await tile.evaluate(n=>{const r=n.getBoundingClientRect();return [...n.querySelectorAll('.g431-icon,.g431-name')].every(c=>{const b=c.getBoundingClientRect();return b.left>=r.left&&b.right<=r.right+1&&b.bottom<=r.bottom+1})}));}
 const fit=await modal.locator('.gift-scroll101').evaluate(n=>({scroll:n.scrollHeight,height:n.clientHeight,overflow:getComputedStyle(n).overflowY}));assert(fit.scroll<=fit.height+1,JSON.stringify({width,height,fit}));assert.equal(fit.overflow,'hidden');
 const footer=await modal.locator('.wb-loot-foot531').boundingBox(),last=await modal.locator('.g431-tile').last().boundingBox();assert(last.y+last.height<=footer.y+1,'all rewards visible above footer');
 const gemTile=modal.locator('.g431-tile').first();
 if(view==='desktop'){await gemTile.hover()}else{
  await gemTile.dispatchEvent('pointerdown',{pointerType:'touch',isPrimary:true,pointerId:531,clientX:80,clientY:240});await p.waitForTimeout(550);
  await gemTile.dispatchEvent('pointerup',{pointerType:'touch',isPrimary:true,pointerId:531,clientX:80,clientY:240});
 }
 const tip=p.locator('#prepareHoverTip');assert(await tip.isVisible());assert(await tip.locator('.card404').count());assert.match(await tip.innerText(),/黃金巨龍寶石/);assert.match(await tip.innerText(),/特殊能力/);
 const tipBox=await tip.boundingBox();assert(tipBox.x>=0&&tipBox.y>=0&&tipBox.x+tipBox.width<=width+1&&tipBox.y+tipBox.height<=height+1,JSON.stringify(tipBox));
 await p.screenshot({path:`/workspace/outputs/loot531/tooltip-${width}-${height}.png`});
 await p.evaluate(()=>prepareTooltipHide_());await p.mouse.move(1,1);
 await p.screenshot({path:`/workspace/outputs/loot531/result-${width}-${height}.png`});
 await p.keyboard.press('Escape');assert.equal(await modal.count(),0);assert.equal(await p.locator('#app').evaluate(e=>e.inert),false);
 await p.evaluate(()=>showWorldBossLoot531_({award:{gold:999,stones:5,gemAwarded:false}},chest531));assert.equal(await modal.locator('.g431-tile').count(),2);assert.equal(await modal.locator('.wb-loot-gem531').count(),0);await modal.getByRole('button',{name:'確認收下'}).click();
 await p.evaluate(()=>showWorldBossLoot531_({alreadyOpened:true,award:{gold:999,stones:5,gemAwarded:false}},chest531));assert.match(await modal.innerText(),/不會重複發獎/);await modal.getByRole('button',{name:'關閉紀錄'}).click();
 // Both drop tables resolve designated art; generic cursed container still retains its own art.
 const icons=await p.evaluate(()=>({normal:relicChestInfo157_('normal',true),boss:relicChestInfo157_('boss',true),actual:relicIcon149_({type:'BOX',id:'luckyBox'}),container:relicIcon149_({type:'BOX'})}));assert(icons.normal.includes('item_luckyBox'));assert(icons.boss.includes('gem_goldenDragon.svg'));assert(icons.actual.includes('item_luckyBox'));assert(icons.container.includes('cursed-chest'));
 // Actual mounted town pointer handler and shared facility/NPC entry points.
 const town=await p.evaluate(()=>{stopTown311_();state.page='town';document.getElementById('page').innerHTML=renderTown311_();mountTown311_();return {mobile:townRun311_.mobile}});
 assert.equal(town.mobile,view==='mobile');
 const interactions=await p.evaluate(()=>{
  const r=townRun311_,before={...r.pos},calls=[];const originalPage=setPage,originalNpc=questOpenNpc368;setPage=id=>calls.push(id);questOpenNpc368=id=>calls.push('npc_'+id);
  const dest=r.destinations[0];r.world.querySelector('[data-town-destination="'+dest.id+'"]').click();const facility={calls:[...calls],path:r.path.length,destination:r.destination};r.path=[];r.destination=null;calls.length=0;
  const npc=Object.keys(questPositions368[r.mobile?'mobile':'desktop'])[0];r.world.querySelector('[data-npc368="'+npc+'"]').click();const direct={calls:[...calls],path:r.path.length};r.path=[];r.destination=null;calls.length=0;
  questJournalVisit369(npc);const journal={calls:[...calls],path:r.path.length};r.path=[];r.destination=null;
  r.world.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.world.getBoundingClientRect().left+12,clientY:r.world.getBoundingClientRect().top+12,button:0}));const groundPath=r.path.length;r.path=[];
  const unmoved=r.pos.x===before.x&&r.pos.y===before.y;setPage=originalPage;questOpenNpc368=originalNpc;return {facility,direct,journal,groundPath,unmoved};
 });
 if(view==='mobile'){assert.equal(interactions.facility.calls.length,1);assert.equal(interactions.facility.path,0);assert.equal(interactions.direct.calls.length,1);assert.equal(interactions.journal.calls.length,1);assert.equal(interactions.groundPath,0);assert(interactions.unmoved)}else{assert.equal(interactions.facility.calls.length,0);assert(interactions.facility.path>0);assert.equal(interactions.direct.calls.length,0);assert(interactions.direct.path>0);assert(interactions.groundPath>0)}
 await p.evaluate(()=>showWorldBossLoot531_({award:{gold:1}},chest531));await p.evaluate(()=>characterSessionGeneration_++);await p.waitForTimeout(300);assert.equal(await modal.count(),0);
 assert.deepEqual(errors,[]);console.log('PASS',view,width,'reward art, receipt variants, bounded layout, owner cleanup, town facility/NPC/journal/ground behavior');await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
