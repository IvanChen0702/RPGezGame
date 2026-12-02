const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data={...JSON.parse(fs.readFileSync('tools/tests/exchange525-planning.json')),...JSON.parse(fs.readFileSync('tools/tests/chest536-planning.json'))};
const out='/workspace/outputs/chest-rarity536/applied';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
for(const [view,width,height]of [['mobile',390,844],['desktop',1280,900],['mobile',320,568]]){
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:width===320?1:2,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
 await p.evaluate(data=>{
  installGamePreview529({data},'mobile');applyBootstrapTables_(data);state.currentBattle=null;cloudMeta.authProvider='supabase';ensureSupabaseAccess_=async()=>'';
  supabaseJson_=apiPost=async()=>({tiers:[],version:'visual-fixture'});playSfx=()=>{};
  window.sample536=id=>{
   const pool=data.GiftBoxRewards.filter(r=>r.BoxID===id),qualities=data.PetQualities.map(q=>q.QualityID);
   return Array.from({length:10},(_,i)=>{
    let r;
    if(['luckyBox','wargodBox'].includes(id)){const tier=['common','common','third','common','second','common','third','jackpot','common','second'][i],choices=pool.filter(r=>r.TierID===tier);r=choices[i%choices.length]}
    else if(id==='chaosBox')r=pool[[0,7,12,10,4,8,11,2,9,5][i]];
    else r=pool[id==='petEgg'?[0,1,0,2,0,0,1,0,2,0][i]:0];
    const choices=String(r.ContentIDs).split(','),key=choices[i%choices.length],type=r.ContentType,quantity=Number(r.Quantity)||1;
    const item=type==='PET'?{id:'mock-pet-'+i,species:key,level:1,traits:[{quality:qualities[i%qualities.length],stat:'hp',mode:'flat',value:1}]}:type==='GEM'?{...gemTemplates[key],template:key}:type==='EQUIPMENT'?{...itemTemplates[key],template:key,enhance:0,sockets:Number(r.Sockets)||0,gems:[]}:null;
    const name=type==='PET'?petName297(item):type==='GOLD'?'金幣':type==='STONE'?'強化石':item?.name||(data.Consumables||[]).find(c=>c.ContentID===key)?.Name||key;
    return {type,id:key,name,quantity,item,tierId:r.TierID,tierName:data.GiftBoxTiers.find(t=>t.BoxID===id&&t.TierID===r.TierID)?.Name};
   });
  };
 },data);
 await p.evaluate(view=>{viewModePreference_=view;applyViewMode_()},view);
 for(const id of ['luckyBox','wargodBox','chaosBox','petEgg','chaosPetEgg','chickEgg368','spiritDeerEgg368','ragdollEgg368']){
  const sample=await p.evaluate(async id=>{
   document.querySelectorAll('.gift-overlay101').forEach(n=>n.remove());giftboxView101_=null;state.consumables={[id]:100};
   if(['petEgg','chaosPetEgg'].includes(id))openPetEgg297(id);else await openGiftbox101_(id);
   const el=document.querySelector('.gift-overlay101'),rows=sample536(id);el.querySelector('.gift-results101').innerHTML=giftRewards431_(rows);giftComplete431_(el,rows);
   const fixed=!!QUEST_EGGS368[id];el.querySelector('.gift-message101').textContent='版面模擬 · 不代表實際抽獎機率';
   if(fixed)el.querySelector('.g431-result-panel h3').textContent='十次孵化結果排列示意';
   document.activeElement?.blur();return rows.map(r=>({type:r.type,name:r.name,quality:r.item?.traits?.[0]?.quality}));
  },id);
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('.gift-overlay101 img')].map(i=>i.decode().catch(()=>{}))));await p.waitForTimeout(180);
  assert.equal(await p.locator('.g431-tile').count(),10);
  const geometry=await p.locator('.g431-tile').evaluateAll(tiles=>tiles.map(t=>{
   const r=t.getBoundingClientRect(),badge=t.querySelector('.g536-rarity'),b=badge.getBoundingClientRect(),icon=t.querySelector('.g431-icon').getBoundingClientRect(),name=t.querySelector('.g431-name').getBoundingClientRect();
   return {rarity:badge.textContent,topLeft:b.top>=r.top&&b.top-r.top<14&&b.left-r.left<14,center:Math.abs((icon.top+name.bottom)/2-(r.top+r.bottom)/2)<1.5,within:name.bottom<=r.bottom&&name.left>=r.left&&name.right<=r.right,duplicates:!!t.querySelector(':scope>small'),hasArt:!!t.querySelector('.g431-icon img,.g431-icon svg,.g431-icon canvas')};
  }));
  assert(geometry.every(g=>g.topLeft&&g.center&&g.within&&!g.duplicates&&g.hasArt),JSON.stringify({id,width,geometry}));
  if(id.includes('Egg')||id==='petEgg')assert(geometry.filter((_,i)=>sample[i].type==='PET').every(g=>data.PetQualities.some(q=>q.Name===g.rarity)),'pet labels use quality, not prize category');
  sample.forEach((r,i)=>{if(r.type==='PET')assert.equal(geometry[i].rarity,data.PetQualities.find(q=>q.QualityID===r.quality).Name)});
  assert(await p.locator('.gift-window101').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  if(width!==320)await p.screenshot({path:`${out}/${id}-${view}.png`});
  // Single-result size and rarity anchoring use the same markup.
  await p.evaluate(id=>{const el=document.querySelector('.gift-overlay101');el.querySelector('.gift-results101').innerHTML=giftRewards431_(sample536(id).slice(0,1));},id);
  assert.equal(await p.locator('.g431-tile .g536-rarity').count(),1);
  if(id==='luckyBox'&&width===390)await p.screenshot({path:`${out}/single-mobile.png`});
  console.log('PASS',view,width,id,'10 results: rarity corner, centered art/name, no duplicate labels, existing assets');
 }
 assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
