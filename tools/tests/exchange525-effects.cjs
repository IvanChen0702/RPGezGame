const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=JSON.parse(fs.readFileSync('tools/tests/exchange525-planning.json')),draft=JSON.parse(fs.readFileSync('tools/planning/exchange525-draft.json'));data.Gems.push(...draft.Gems);
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{const page=await browser.newPage();await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.goto('http://127.0.0.1:8443/',{waitUntil:'networkidle'});
const result=await page.evaluate(async(data)=>{
 const check=(v,m)=>{if(!v)throw Error(m)};applyBootstrapTables_(data);
 save=()=>{};render=()=>{};wait=async()=>{};playSfx=()=>{};updateBattleNumbers=()=>{};setBattleVisual=()=>{};floatText=()=>{};healFx=()=>{};hitFx=()=>{};battleEffectText55_=()=>{};arenaVisual_=async()=>{};arenaFx_=()=>{};effectNotice44_=()=>{};
 const equipment=Object.values(itemTemplates).find(x=>x.slot==='weapon'),weaponId=Object.keys(itemTemplates).find(k=>itemTemplates[k]===equipment);
 const gem=id=>({id:'g-'+id,template:id,...gemTemplates[id]});
 const gear=id=>({id:'gear',template:weaponId,slot:'weapon',gems:[gem(id)],enhance:0,sockets:1,effect:'',effects:[]});
 function reset(id,mode='main'){
  state=defaultState();state.page='battle';state.base={hp:10000,patk:100,matk:100,def:450,crit:0,critDamage:100};state.passive=[];state.equipment={weapon:'gear',rings:[null,null,null,null]};state.inventory=[gear(id)];state.battleLog=[];
  state.currentBattle={floor:1,enemyKey:'fx525',enemyData:{name:'Target',hp:100000,patk:100,matk:100,def:0},playerHp:1000,enemyHp:100000,turn:1,statuses:{player:{},enemy:{}},cooldowns:{},phasePatkMult:1,phaseMatkMult:1,phaseDefMult:1,behaviorTriggered:{},...({worldBoss:{worldBoss:true,worldBossMaxTurns:5},extreme:{extreme130:true},relic:{relic144:true}}[mode]||{})};return state.currentBattle;
 }
 const rows=[];
 for(const mode of ['main','worldBoss','extreme','relic']){
  let b=reset('witchHexGem',mode),hp=b.playerHp;await fxEvent_('cast');check(b.playerHp===hp,mode+' no debuff no heal');
  b.enemyPoison=1;const heal=Math.trunc(battlePlayerStats().hp*.05);await fxEvent_('cast');check(b.playerHp===hp+heal,mode+' conditional cast heal');
  b.healBlockTurns=1;await fxEvent_('cast');check(b.playerHp===hp+heal,mode+' heal block');b.healBlockTurns=0;
  applyBattleStatus_('player','curse',{duration:2});await fxEvent_('cast');check(b.playerHp===hp,mode+' curse reverses heal');
  b=reset('twilightDragonHeart',mode);const base=battlePlayerStats();b.enemyBurning=2;const boosted=battlePlayerStats();check(boosted.patk===Math.trunc(base.patk*1.16)&&boosted.matk===Math.trunc(base.matk*1.16),mode+' burning stats');check(battlePlayerStats().patk===boosted.patk,mode+' no compound growth');b.enemyBurning=0;check(battlePlayerStats().patk===base.patk,mode+' cleanse removes stats');
  b=reset('cyberCoreGem',mode);const def=battlePlayerStats().def,reduction=Math.min(90,Math.floor(def/100)*5),expected=100-reduction;
  let before=b.playerHp;await applyIncomingDamage(100,'typed magic',true,'magic');check(before-b.playerHp===expected,mode+' magic reduction '+(before-b.playerHp)+' vs '+expected);
  before=b.playerHp;await applyIncomingDamage(100,'physical',true,'physical');check(before-b.playerHp===100,mode+' physical unchanged');
  before=b.playerHp;await applyIncomingDamage(100,'中毒',false);check(before-b.playerHp===100,mode+' untyped DoT unchanged');rows.push(mode);
 }
 const core=['fx_magic_reduce_per_def_100_percent_5_cap_90'];for(const [def,damage]of [[99,100],[100,95],[199,95],[200,90],[1800,10],[5000,10]])check(magicDefenseDamage525_(100,core,def)===damage,'def boundary '+def);
 check(incomingCritChance525_(100,['fx_incoming_crit_minus_10'])===.9,'crit 100 to 90');check(incomingCritChance525_(5,['fx_incoming_crit_minus_10'])===0,'crit floor');
 function actor(name,id){return {name,hp:5000,maxHp:10000,stats:{hp:10000,patk:100,matk:100,def:500,crit:100,critDamage:100},status:{},buff:{},equipmentList:id?[gear(id)]:[],equipment:{},skills:['slash'],cooldowns:{}}}
 function pair(id,otherId){arenaBattle_={attacker:actor('A',id),defender:actor('D',otherId),turn:1,log:[],finished:false};return [arenaBattle_.attacker,arenaBattle_.defender]}
 let [a,d]=pair('twilightDragonHeart');d.status.burning={turns:3,stacks:3};arenaRefreshPair46_(a,d);check(a.stats.patk===124&&a.stats.matk===124,'arena burn 3 layers');arenaRefreshPair46_(a,d);check(a.stats.patk===124,'arena repeated refresh');delete d.status.burning;arenaRefreshPair46_(a,d);check(a.stats.patk===100,'arena burn removal');
 [a,d]=pair('witchHexGem');await fxEvent_('cast',a,d);check(a.hp===5000,'arena no debuff');d.status.poison={turns:3,stacks:1};await fxEvent_('cast',a,d);check(a.hp===5500,'arena cast heal');a.status.heal_block={turns:1};await fxEvent_('cast',a,d);check(a.hp===5500,'arena heal block');
 [a,d]=pair(null,'cyberCoreGem');check(arenaTakeDamage_(d,100,'damage',a,'magic')===75,'arena magic');check(arenaTakeDamage_(d,100,'damage',a,'physical')===100,'arena physical');d.status.armor_break={turns:2};check(arenaTakeDamage_(d,100,'damage',a,'magic')===95,'arena armor break current defense');
 const mirrorKey='no_buff_damage_reduction_30';check(noBuffDamageMultiplier_([mirrorKey,mirrorKey])===.4,'mirror additive 60 percent');check(noBuffDamageMultiplier_(Array(10).fill(mirrorKey))===.1,'mirror 90 cap');
 gemTemplates.mirrorTest525={name:'空鏡測試',stats:{},effect:mirrorKey};let mb=reset('mirrorTest525');state.inventory[0].gems=[gem('mirrorTest525'),gem('mirrorTest525')];check(equippedNoBuffDamageMultiplier_()===.4,'main duplicate gems counted');let mh=mb.playerHp;await applyIncomingDamage(100,'test',true,'physical');check(mh-mb.playerHp===40,'main stacked reduction');
 [a,d]=pair(null,'mirrorTest525');d.equipmentList[0].gems=[gem('mirrorTest525'),gem('mirrorTest525')];check(arenaTakeDamage_(d,100,'damage',a,'physical')===40,'arena stacked reduction');d.equipmentList[0].gems=Array.from({length:10},()=>gem('mirrorTest525'));check(arenaTakeDamage_(d,100,'damage',a,'physical')===10,'arena cap');d.status.blessing={turns:2};check(arenaTakeDamage_(d,100,'damage',a,'physical')===100,'mirror disabled while buff active');
 const random=Math.random;try{
  Math.random=()=>.95;[a,d]=pair(null,'judgmentPrism');d.stats.def=0;await arenaUse_(a,d,'slash');check(a.lastPhysicalCrit462===false,'arena defender resists crit');
  [a,d]=pair();d.stats.def=0;await arenaUse_(a,d,'slash');check(a.lastPhysicalCrit462===true,'arena baseline crit');
  Math.random=()=>0;[a,d]=pair('phantomHeroGem');await fxEvent_('oncrit',a,d);check(d.status.stun?.turns===1,'arena crit stun one turn');
  Math.random=()=>.08;[a,d]=pair('phantomHeroGem');await fxEvent_('oncrit',a,d);check(!d.status.stun,'8 percent excludes .08 boundary');
  Math.random=()=>0;const b=reset('phantomHeroGem');await fxEvent_('oncrit');check(hasBattleStatus('enemy','stun'),'main crit stun');
 }finally{Math.random=random}
 return rows;
},data);assert.equal(result.length,4);console.log('PASS gem effects: PvE modes, arena both sides, healing rules, dynamic stats, defense cap/type, critical reduction and stun probability');}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
