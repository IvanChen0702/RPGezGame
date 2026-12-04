const fs=require('fs'),assert=require('assert/strict'),{chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data={...require('./exchange525-planning.json'),...require('./guides563-planning.json')};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const p=await b.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});await p.evaluate(data=>{installGamePreview529({data},'desktop');applyBootstrapTables_(data);questAuto368=()=>{};presenceSync358_=()=>{};loginRequiredActive_=()=>false;withPlanningEntry142_=async open=>open();render=previewOriginalRender529;state.page='relic';state.maxCleared=70;state.currentBattle=null;hubUI413_={mode:'relic',facility:null,quick:false};relicAccount144_=cloudMeta.accountId;relicAvailable144_=true;render();},data);
 fs.mkdirSync('/workspace/outputs/profile564',{recursive:true});
 for(let n=0;n<2;n++){
 await p.waitForFunction(()=>!!document.querySelector('#page .entry-motion434 .entry-gear434'));
 assert(await p.evaluate(()=>{const gear=document.querySelector('#page .entry-gear434'),ref=gear.parentElement.getAttribute('clip-path').match(/#([^)]*)/)[1];return !!document.getElementById(ref)}),'live gear must keep its clip');
 await p.evaluate(()=>openInventoryWindow293_());await p.locator('#inventoryOverlay293').waitFor();assert.equal(await p.locator('#inventoryUnderlay293 .entry-motion434').count(),0);assert.equal(await p.locator('#inventoryUnderlay293 .hub-entry422').count(),1);
 const before=await p.locator('#inventoryUnderlay293 .hub-entry422').evaluate(e=>getComputedStyle(e).transform);await p.waitForTimeout(400);assert.equal(await p.locator('#inventoryUnderlay293 .hub-entry422').evaluate(e=>getComputedStyle(e).transform),before,'door stays stationary behind inventory');await p.screenshot({path:`/workspace/outputs/profile564/relic-inventory-${n}.png`});await p.evaluate(()=>closeInventoryWindow293_());
 }
 await p.waitForFunction(()=>!!document.querySelector('#page .entry-gear434'));
 await p.evaluate(()=>hubQuick413_('prepare'));assert.equal(await p.locator('#townUnderlay311 .entry-motion434').count(),0);assert.equal(await p.locator('#townUnderlay311 .hub-entry422').count(),1);await p.evaluate(()=>closeTownWindow311_());await p.waitForFunction(()=>!!document.querySelector('#page .entry-gear434'));
 assert.deepEqual(errors,[]);console.log('Relic backdrop keeps static doorway; opening/closing backpack twice and preparation restores clipped gear PASS');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
