const fs=require('fs'),assert=require('assert/strict');const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data={...JSON.parse(fs.readFileSync('tools/tests/exchange525-planning.json')),...JSON.parse(fs.readFileSync('tools/tests/extreme537-planning.json')),ExtremeStageRewards:JSON.parse(fs.readFileSync('tools/planning/extreme537-rewards.json')),ExtremeConfig:[{Key:'Enabled',Value:true},{Key:'Name',Value:'黑暗史萊姆王'},{Key:'HP',Value:100},{Key:'DEF',Value:3},{Key:'PATK',Value:3},{Key:'MATK',Value:1},{Key:'Growth',Value:1.5},{Key:'ShieldRate',Value:.1}]};
const out='/workspace/outputs/extreme537';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{for(const [view,width,height]of [['mobile',390,844],['mobile',320,568],['desktop',1280,900]]){
const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
await p.evaluate(({data,view})=>{installGamePreview529({data},view);applyBootstrapTables_(data);cloudMeta.authProvider='supabase';extremeRewardCatalog132=data;extremeCache130={bestStage:38,claims:['stage:extreme_5','stage:extreme537_stage_10'],pendingRanks:[{seasonId:'legacy',rank:1}],myRank:{rank:105,score:23456,stage:38},rankings:[{account_id:'sample',nickname:'排行測試玩家',rank:1,score:1234567,stage:40}]};state.page='extreme';}, {data,view});
for(const tab of ['battle','ranking','rewards']){
await p.evaluate(tab=>{extremeTab131=tab;document.getElementById('page').innerHTML=renderExtreme130()},tab);const text=await p.locator('#page').innerText();assert(!/本季|當季|排名獎勵預覽|legacy/.test(text));assert(text.includes('永久最高紀錄排名'));
if(tab==='ranking'||view==='desktop'){assert(text.includes('第 105 名'));assert(text.includes('23,456'))}
if(tab==='rewards'||view==='desktop'){
assert.equal(await p.locator('.extreme-reward-slot133').count(),12);assert(text.includes('寶石粉末'));assert(!text.includes('gemPowder'));const buttons=await p.locator('.extreme-reward-slot133 button').evaluateAll(es=>es.map(e=>({text:e.textContent,disabled:e.disabled})));
assert.equal(buttons[0].disabled,false);assert.equal(buttons[1].text,'已領取');assert.equal(buttons.at(-1).text,'未達成');
const cards=await p.locator('.extreme-reward-slot133').evaluateAll(es=>es.map(e=>({text:e.textContent,overflow:e.scrollWidth>e.clientWidth+1,rect:e.getBoundingClientRect().toJSON()})));
assert(cards.every(x=>!x.overflow&&x.rect.left>=0&&x.rect.right<=width), '');
}
await p.evaluate(()=>Promise.all([...document.querySelectorAll('#page img')].map(i=>i.decode().catch(()=>{}))));
if(width!==320)await p.screenshot({path:`${out}/${view}-${tab}.png`,fullPage:true});
}
const flags=await p.evaluate(()=>{extremeCache130.bestStage=1;extremeCache130.claims=[];return modeRewardFlags276_()});assert.equal(flags.extreme,false,'legacy rank payouts cannot create a reward dot');assert.deepEqual(errors,[]);console.log('PASS',view,width,'permanent labels, 12 milestones, historical eligibility, claimed/locked states, no rank awards or stale dots');await p.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
