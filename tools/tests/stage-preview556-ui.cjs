const fs=require('fs'),assert=require('assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=require('./exchange525-planning.json'),out='/workspace/outputs/stage556';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
for(const [view,width,height]of [['desktop',1207,720],['desktop',1280,900],['desktop',1024,768],['desktop',900,720],['desktop',760,740],['mobile',390,664],['mobile',320,568]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:view==='mobile',reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='127.0.0.1')return r.abort();if(process.env.BASELINE_HTML&&u.pathname==='/')return r.fulfill({contentType:'text/html',body:fs.readFileSync(process.env.BASELINE_HTML,'utf8')});return r.continue()});await p.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
 await p.evaluate(({data,view})=>{installGamePreview529({data},view);applyBootstrapTables_(data);withPlanningEntry142_=async fn=>fn();cloudMeta.ready=true;state.maxCleared=65;render=previewOriginalRender529;state.page=view==='desktop'?'town':'combatHub';render();if(view==='desktop')openFacility402_('combatHub');},{data,view});
 for(const floor of [50,51,60,61]){
  await p.evaluate(async floor=>{await openStory349_(floor>50);selectChapter349_(stageChapter555_(floor));selectFloor349_(floor)},floor);await p.locator('.stage-info349').waitFor();await p.waitForTimeout(80);
  if(floor===50)assert.equal(await p.locator('.drop349').count(),7);
  const geometry=await p.evaluate(()=>{const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,cy:r.y+r.height/2}};return {info:box(document.querySelector('.stage-info349')),emblem:box(document.querySelector('.stage-emblem349')),text:box(document.querySelector('.stage-summary349>div:last-child')),drops:box(document.querySelector('.drop-row349')),items:[...document.querySelectorAll('.drop349')].map(box),cta:box(document.querySelector('.stage-start349')),body:box(document.querySelector('.battle-body349')),nav:box(document.querySelector('#mainNav'))};});
  const within=(a,b)=>a.x>=b.x-1&&a.right<=b.right+1&&a.y>=b.y-1&&a.bottom<=b.bottom+1;
  if(view==='desktop'){
   assert(Math.abs(geometry.emblem.cy-geometry.text.cy)<1,'portrait and enemy text must share vertical center '+JSON.stringify(geometry));
   for(const item of geometry.items){assert(within(item,geometry.drops),'drop clipped by drop row '+JSON.stringify(geometry));assert(within(item,geometry.info),'drop escapes info panel '+JSON.stringify(geometry));assert(item.right<=geometry.cta.x||item.bottom<=geometry.cta.y,'drop overlaps challenge button');}
   assert(within(geometry.emblem,geometry.info));assert(within(geometry.cta,geometry.info));
   const clipped=await p.locator('.stage-emblem349,.stage-start349,.drop349').evaluateAll(els=>els.some(el=>{const r=el.getBoundingClientRect();for(let a=el.parentElement;a;a=a.parentElement){const c=getComputedStyle(a),b=a.getBoundingClientRect();if(/hidden|clip|auto|scroll/.test(c.overflowY)&&(r.top<b.top-1||r.bottom>b.bottom+1))return true;if(/hidden|clip|auto|scroll/.test(c.overflowX)&&(r.left<b.left-1||r.right>b.right+1))return true;}return false;}));assert(!clipped,'preview clipped by ancestor');
   await p.locator('.drop349').last().hover();await p.locator('#prepareHoverTip.show').waitFor();await p.evaluate(()=>prepareTooltipHide_());
  }else{
   assert(geometry.cta.bottom<=geometry.nav.y&&geometry.cta.bottom<=geometry.body.bottom+1,'mobile button outside view');
   await p.locator('.drop349').last().evaluate(el=>el.scrollIntoView({block:'nearest',inline:'nearest'}));
   const visible=await p.locator('.drop349').last().evaluate(e=>{const r=e.getBoundingClientRect(),p=e.closest('.drop-row349').getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1});assert(visible,'mobile last drop unreachable');
  }
  await p.screenshot({path:`${out}/${view}-${width}-floor${floor}.png`});
 }
 assert.deepEqual(errors,[]);console.log(view,width,height,'PASS');await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
