const fs=require('fs'),assert=require('assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=require('./exchange525-planning.json'),out='/workspace/outputs/challenge555';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
for(const [view,width,height]of [['mobile',390,664],['mobile',320,568],['desktop',1280,900]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:view==='mobile',reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
 await p.evaluate(({data,view})=>{installGamePreview529({data},view);applyBootstrapTables_(data);withPlanningEntry142_=async fn=>fn();cloudMeta.ready=true;state.maxCleared=65;render=previewOriginalRender529;state.page=view==='desktop'?'town':'combatHub';render();if(view==='desktop')openFacility402_('combatHub');},{data,view});
 await p.evaluate(()=>openStory349_(true));await p.locator('.challenge-tabs555').waitFor();assert.match(await p.locator('.chapter-title349').innerText(),/渾沌魔界/);assert.equal(await p.locator('.stage-node349').count(),10);for(let f=66;f<=70;f++)assert(await p.locator('#stage349-'+f).isDisabled());assert(!await p.locator('#stage349-65').isDisabled());
 for(const [chapter,title,first,last]of [[0,'眾神殿堂',51,60],[1,'渾沌魔界',61,70]]){
  await p.locator('.challenge-tabs555 button').nth(chapter).click();assert.match(await p.locator('.chapter-title349').innerText(),new RegExp(title));assert.equal(await p.locator('.stage-node349').first().getAttribute('id'),'stage349-'+first);assert.equal(await p.locator('.stage-node349').last().getAttribute('id'),'stage349-'+last);await p.waitForTimeout(100);
  if(view==='mobile'){const box=await p.evaluate(()=>{const body=document.querySelector('.battle-body349'),story=document.querySelector('.story349'),cta=document.querySelector('.stage-start349').getBoundingClientRect(),nav=document.querySelector('#mainNav').getBoundingClientRect();return {scroll:body.scrollHeight-body.clientHeight,story:story.scrollHeight-story.clientHeight,bottom:cta.bottom,limit:nav.top,overflow:story.scrollWidth-story.clientWidth};});assert(box.scroll<=1&&box.story<=1&&box.bottom<=box.limit&&box.overflow<=1,JSON.stringify(box));}
  await p.screenshot({path:`${out}/${view}-${width}-chapter${chapter+1}.png`});
 }
 await p.evaluate(()=>{state.maxCleared=50;return openStory349_(true)});assert(await p.locator('.challenge-tabs555 button').nth(1).isDisabled());assert(!await p.locator('#stage349-51').isDisabled());assert(await p.locator('#stage349-52').isDisabled());
 await p.evaluate(()=>{state.maxCleared=60;return openStory349_(true)});assert.match(await p.locator('.chapter-title349').innerText(),/渾沌魔界/);assert(!await p.locator('#stage349-61').isDisabled());assert(await p.locator('#stage349-62').isDisabled());
 // Catalogue deep links and post-victory stage selection must resolve the challenge chapter too.
 await p.evaluate(()=>{state.maxCleared=65;catalogGoFloor_(61)});assert.equal(await p.evaluate(()=>battleView349_.chapter),1);
 await p.evaluate(async()=>{state.currentBattle={won:true,floor:60};afterWin=async()=>{state.currentBattle=null};await selectAfterWin92_()});assert.equal(await p.evaluate(()=>battleView349_.chapter),0);assert.equal(await p.evaluate(()=>battleView349_.challenge),true);
 await p.evaluate(()=>openStory349_(false));assert.equal(await p.locator('.chapter-tabs349 button').count(),10);assert.equal(await p.locator('.stage-node349').count(),5);assert.deepEqual(errors,[]);console.log(view,width,height,'PASS');await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
