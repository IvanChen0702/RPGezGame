const fs=require('fs'),assert=require('assert/strict'),{chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=process.env.PLANNING_SNAPSHOT?JSON.parse(fs.readFileSync(process.env.PLANNING_SNAPSHOT)).data:{...require('./exchange525-planning.json'),...require('./guides563-planning.json')};
const output='/workspace/outputs/guides563';fs.mkdirSync(output,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{for(const[view,width,height]of[['desktop',1280,900],['mobile',390,844],['mobile-small',320,740]]){
const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await page.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});await page.evaluate(({data,view})=>{installGamePreview529({data},view==='desktop'?'desktop':'mobile');applyBootstrapTables_(data);render=previewOriginalRender529;},{data,view});
const semantic=await page.evaluate(()=>{
 const results=[],check=(v,n)=>{if(!v)throw Error(n);results.push(n)};
 const r=enemyBehaviors.boss107.find(r=>r.action==='tri_status'&&r.value===1&&r.stacks===1),duration=r.duration;r.duration=3;
 check(JSON.stringify(enemyGuide563_({enemyKey:'boss107',enemyData:enemyTemplates.boss107})).includes('烙印3回合'),'guide reads live status duration');r.duration=duration;
 const heal=skillTemplates.healII,value=heal.value;heal.value=77;check(JSON.stringify(playerSkillGuide563_('healII')).includes('立即回77HP'),'player guide reads live healing');heal.value=value;
 check(JSON.stringify(enemyGuide563_({enemyKey:'boss108',enemyData:enemyTemplates.boss108})).includes('下次自身回合開始'),'enemy regeneration next-turn wording');
 check(JSON.stringify(playerSkillGuide563_('healII')).includes('下次自身回合開始'),'player regeneration next-turn wording');
 check(!JSON.stringify(enemyGuide563_({enemyKey:'boss111',enemyData:enemyTemplates.boss111})).includes('積木'),'chaos61 actual hit definitions');
 return results;
});assert.equal(semantic.length,5);
const cases=await page.evaluate(data=>[
 ...Object.entries(enemyTemplates).map(([key,e])=>({id:key,type:'enemy',name:e.name,entries:enemyGuide563_({enemyKey:key,enemyData:e})})),
 ...data.WorldBossPool.map(e=>({id:e.BossID,type:'world',name:e.Name,entries:worldGuide563_(e)})),
 ...data.RelicEnemies.map(e=>({id:e.EnemyID,type:'relic',name:e.Name,entries:relicGuide563_(e)})),
 {id:'extreme',type:'extreme',name:'極限挑戰',entries:extremeGuide563_()},
 ...Object.entries(skillTemplates).filter(([id,s])=>['active','passive'].includes(s.type)).map(([id,s])=>({id,type:'player',name:s.name,entries:playerSkillGuide563_(id)}))],data);
fs.writeFileSync(output+'/content.json',JSON.stringify(cases,null,2));const violations=[];assert.equal(cases.length,145);for(const c of cases){assert(c.entries.every(x=>x.lines.length<=2),c.id+' exceeds two authored lines');assert(!/積木|【無】|0回合|undefined|NaN/.test(JSON.stringify(c.entries)),c.id+' invalid guide');}
for(const c of cases){assert(c.entries.length,`${c.id} missing guide`);await page.evaluate(c=>{
 if(c.type==='enemy'){state.currentBattle=null;openEnemyInfo_(c.id,0);}
 else if(c.type==='world'){worldBossCache={boss:{bossId:c.id,name:c.name}};showWorldBossSkills27_();}
 else if(c.type==='player'){arenaBattle_={defender:{name:'測試對手',passive:null,skills:[c.id],status:{},buff:{},cooldowns:{},shields:[]}};arenaStatusInfo148_('defender');}
 else {state.currentBattle={enemyKey:c.id,enemyData:{id:c.id,name:c.name,skill:'',hp:1000,patk:100,matk:100,def:0},relic144:c.type==='relic',extreme130:c.type==='extreme'};mobileEnemyInfo34_();}
 },c);
const rows=await page.evaluate(()=>[...document.querySelectorAll('#modalBody .chaos-skill562')].map(el=>{const p=el.querySelector('p'),style=getComputedStyle(p);return {name:el.querySelector('b').textContent,height:p.getBoundingClientRect().height,lineHeight:parseFloat(style.lineHeight),overflow:p.scrollWidth>p.clientWidth+1,text:p.textContent,lines:[...p.children].map(x=>x.textContent),gap:parseFloat(getComputedStyle(el).marginTop),groupStart:!!el.parentElement.classList.contains('skill-phase-body564')&&el===el.parentElement.firstElementChild};}));
assert.equal(rows.length,c.entries.length,c.id+' real route coverage');
assert.equal(await page.locator('#modalBody .chaos-skill-head562 > .skill-kind564:first-child').count(),rows.length,c.id+' each skill starts with a type badge');
const groups=[...new Set(c.entries.filter(x=>x.group).map(x=>x.group.id))];assert.equal(await page.locator('#modalBody .skill-phase564').count(),groups.length,c.id+' phase grouping');assert.equal(await page.locator('#modalBody .skill-phase-head564 .skill-kind564.phase').count(),groups.length);
if(c.id==='boss100'){assert.equal(groups.length,5);assert.equal(await page.locator('[data-guide-phase="phase2"] .chaos-skill562').filter({hasText:'逆生鏡'}).count(),1);assert.equal(await page.locator('[data-guide-phase="phase2"] .chaos-skill562').filter({hasText:'守護鏡'}).count(),0);}
if(c.id==='boss120'){assert.equal(groups.length,3);assert(!await page.locator('[data-guide-phase="phase3"]').textContent().then(s=>s.includes('萬界歸零')));}
if(c.type==='player')assert.equal(await page.locator('#modalBody .skill-guide563 .skill-category179').count(),1,c.id+' skill category preserved');for(const r of rows)if(r.overflow||r.height>r.lineHeight*2+1)violations.push({id:c.id,type:c.type,...r});
assert(rows.slice(1).every(x=>x.groupStart||x.gap>=12));
if(['boss100','boss111','boss108','boss120','berserkGambler','dragon','extreme','mageAptitudeII'].includes(c.id))await page.screenshot({path:`${output}/${view}-${c.id}.png`});
}
fs.writeFileSync(output+`/${view}-violations.json`,JSON.stringify(violations,null,2));console.log(view,cases.length,'guides, violations',violations.length);assert.deepEqual(violations,[]);assert.deepEqual(errors,[]);await page.close();}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
