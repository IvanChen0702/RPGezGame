const fs=require('fs'),assert=require('assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=require('./exchange525-planning.json'),patch=require('../planning/chaos561.json');for(const patch of [require('../planning/chaos558.json'),require('../planning/chaos561.json')])for(const[k,v]of Object.entries(patch))data[k]=[...(data[k]||[]),...v];
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{const page=await browser.newPage();await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.goto('http://127.0.0.1:8443',{waitUntil:'networkidle'});await page.addScriptTag({content:fs.readFileSync('tools/tests/game-preview529.js','utf8')});
const result=await page.evaluate(async data=>{
 installGamePreview529({data},'desktop');applyBootstrapTables_(data);const checks=[];function ok(x,label){if(!x)throw Error(label);checks.push(label)}
 const originalRandom=Math.random;Math.random=()=>.99;
 const hitRows=[],events=[];const realIncoming=applyIncomingDamage;
 updateBattleNumbers=()=>{};save=()=>{};render=()=>{};playSfx=()=>{};battleEffectText55_=()=>{};battleAuraFx_=()=>{};bossAttackFx55_=()=>{};healFx=()=>{};triFx117_=()=>{};reflectAttackFx56_=()=>{};floatText=()=>{};setBattleVisual=()=>{};log=x=>events.push(x);wait=async()=>{};waitMs=async()=>{events.push('revive-animation')};
 battlePlayerStats=()=>({hp:1000000,patk:1000,matk:1000,def:0,crit:0,critDamage:100});
 applyIncomingDamage=async(n,source,direct,kind)=>{hitRows.push({n,source,kind});state.currentBattle.playerDodged241=false;state.currentBattle.playerHp-=n;return n;};
 function setup(f,hp){const id='boss'+(f+50),e=enemyTemplates[id];if(!e)throw Error('missing '+id);state.currentBattle={floor:f,enemyKey:id,enemyHp:hp??e.hp,playerHp:1000000,turn:1,poison:0,burning:0,enemyPoison:0,enemyBurning:0,statuses:{player:{},enemy:{}},cooldowns:{},enemyBonusPatk:0};state.battleVisual={busy:false};hitRows.length=0;events.length=0;return state.currentBattle}


 RPG411.validate(data);
 for(const floor of [66,67,68,69,70])for(const low of [false,true])for(const turn of [1,3]){
  const b=setup(floor),e=battleEnemy(b);b.turn=turn;if(low)b.enemyHp=e.hp*.2;
  if(turn===3&&floor===67){chaosState558_(b).stacks=2;applyBattleStatus_('enemy','weakness',{duration:3,enemyPatkDownRate49:.3});}
  if(turn===3&&floor===68)chaosState558_(b).stacks=2;
  await enemyTurnVisual();
  const count=floor===66?(turn===3?3:low?3:1):floor===67?(turn===3?0:1):floor===68?(turn===3?0:low?3:1):floor===69?(turn===3?1:2):(turn===3?1:2);
  ok(hitRows.length===count,`${floor} ${low?'low':'high'} HP round ${turn}: full turn dispatch ${count} hits`);
  ok(b.turn===turn+1,`${floor} turn advances exactly once`);
  if(floor===70)ok(chaosState561_(b).stacks===1,'70 one stack through real round completion');
  if(turn===3&&floor===67)ok(!chaosDebuffs558_(b).length,'67 actual supper cleanses');
  if(turn===3&&floor===68)ok(b.enemyMirrorShieldHp===Math.floor(e.hp*.2),'68 actual swallow grants shield');
 }
 let b=setup(70);b.turn=3;chaosState561_(b).third=true;await enemyTurnVisual();ok(hitRows.length===2&&hitRows.every(x=>x.kind==='physical'),'70 permanent third form dispatch uses only basic on special turn');
 b=setup(69);state.equippedSkills=['heal'];state.page='battle';state.battleVisual={busy:false};await useSkill(0);ok(b.cooldowns[skillTemplates.heal.name]===skillTemplates.heal.cd,'69 real cast gains +1 then natural tick removes 1');ok(b.turn===2,'69 cast and enemy action complete one round');
 Math.random=originalRandom;applyIncomingDamage=realIncoming;

 return checks;
},data);console.log(result.join('\n'));assert(result.length>=40);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
