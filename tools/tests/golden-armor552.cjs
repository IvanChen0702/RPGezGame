const fs=require('fs'),assert=require('assert/strict'),vm=require('vm');
const{chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const draft=require('../planning/golden_armor552.json'),base=require('./exchange525-planning.json'),extra=require('./mode544-planning.json');
const data={...base,...extra,Equipment:[...base.Equipment.filter(x=>!extra.Equipment.some(y=>y.ItemID===x.ItemID)),...extra.Equipment,...draft.Equipment],RelicPools:[...extra.RelicPools,...draft.RelicPools]};
// Exercise real server reward creation and parser without touching player accounts.
const source=fs.readFileSync('supabase/functions/game-api/index.ts','utf8');
function fn(name){const start=source.indexOf('function '+name+'(');assert(start>=0,name);const end=source.indexOf('\n}',start)+2;return source.slice(start,end);}
const backend={Utilities:{getUuid:()=> 'test-id'},Math:Object.create(Math)};vm.createContext(backend);
for(const name of ['equipmentParse462_','fxParse_','fxCondition_','makeEquipmentInstanceFromRow_','relicReward144_','relicBox144_'])vm.runInContext(fn(name),backend);
backend.relicPick144_=a=>a.at(-1);backend.relicMoney144_=x=>x;
for(const [roll,sockets]of [[.1,0],[.75,1],[.82,2]]){backend.Math.random=()=>roll;const reward=backend.relicBox144_({floor:10,pools:{BOSS_EQUIPMENT:['old','goldendragonArmor']},catalog:{Equipment:draft.Equipment}});assert.equal(reward.item.template,'goldendragonArmor');assert.equal(reward.item.sockets,sockets);assert.equal(reward.item.effect,draft.Equipment[0].EffectKey);}
for(const key of draft.Equipment[0].EffectKey.split('|')){const f=backend.fxParse_(key);assert(f);assert(backend.fxCondition_(f.condition,{hp:5000,maxHp:10000,directDamage:true}));assert(!backend.fxCondition_(f.condition,{hp:5001,maxHp:10000,directDamage:true}));}
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{const p=await browser.newPage();await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto('http://127.0.0.1:8443/',{waitUntil:'networkidle'});
const result=await p.evaluate(async({data,draft})=>{
 const check=(v,msg)=>{if(!v)throw Error(msg)},checks=[];
 save=()=>{};render=()=>{};wait=async()=>{};playSfx=()=>{};updateBattleNumbers=()=>{};setBattleVisual=()=>{};battleEffectText55_=()=>{};healFx=()=>{};floatText=()=>{};drawRay=()=>{};hitFx=()=>{};battleAuraFx_=()=>{};arenaVisual_=async()=>{};arenaEffectText_=()=>{};
 state=defaultState();bootstrapDataCache=data;applyBootstrapTables_(data);state.base={hp:9780,patk:100,matk:100,def:0,crit:0,critDamage:100};state.passive=[];state.equippedPet297=null;const armor=createItem('goldendragonArmor');state.inventory=[armor];state.equipment={armor:armor.id,rings:[null,null,null,null]};
 const keys=fxMainKeys_();check(keys.length===2,'both effects loaded from planning');check(totalStats().hp===10000,'HP includes armor');
 function start(hp){state.currentBattle={turn:1,playerHp:hp,enemyHp:10000,enemyKey:'slime',enemyData:{id:'slime',name:'測試敵人',hp:10000,patk:100,matk:100,def:0},cooldowns:{},playerBuffEffects:[],playerShields:[]};state.battleLog=[];return state.currentBattle;}
 for(const hp of [4999,5000,5001,7500]){for(const kind of ['physical','magic']){const b=start(hp),got=await applyIncomingDamage(1000,'測試攻擊',false,kind);check(got===(hp<=5000?750:1000),'PVE '+hp+' '+kind+' got '+got);}const b=start(hp);check(combatantStatusHtml_('player').includes('攻擊吸血')===(hp<=5000),'PVE live buff '+hp);const got=await applyDirectDamageToEnemy_(400,'physical','測試攻擊');check(got===400,'direct damage');check(b.playerHp===hp+(hp<=5000?100:0),'PVE leech '+hp+' got '+b.playerHp);checks.push('PVE '+hp);}
 for(const [source,kind]of [['中毒','damage'],['燃燒','damage'],['測試反傷','magic']]){start(4000);check(await applyIncomingDamage(1000,source,false,kind)===1000,'no mitigation '+source);}
 let b=start(5001);await applyIncomingDamage(100,'測試攻擊',false,'physical');check(b.playerHp===4901,'cross threshold first full hit');await applyIncomingDamage(100,'測試攻擊',false,'physical');check(b.playerHp===4826,'next hit reduced');
 b=start(5000);await applyDirectDamageToEnemy_(400);check(b.playerHp===5100&&!combatantStatusHtml_('player').includes('攻擊吸血'),'buff disappears on heal');await applyDirectDamageToEnemy_(400);check(b.playerHp===5100,'next hit no leech');
 b=start(4000);b.enemyHp=20;await applyDirectDamageToEnemy_(400);check(b.playerHp===4005,'overkill not leeched');
 b=start(4000);b.enemyMirrorShieldHp=500;await applyDirectDamageToEnemy_(400);check(b.playerHp===4000,'shield absorbs no leech');
 b=start(4000);b.healBlockTurns=2;await applyDirectDamageToEnemy_(400);check(b.playerHp===4000,'heal block');
 b=start(4000);b.playerShields=[{hp:500,max:500,turns:2,name:'測試盾'}];await applyIncomingDamage(1000,'測試攻擊',false,'physical');check(b.playerHp===3750,'reduce before shield');
 check(fxReduce_(1000,[...keys,'fx_reduce_all_percent_80'],{hp:4000,maxHp:10000,directDamage:true})===100,'90 percent cap');check(!fxCondition_('lowhp',{hp:4000,maxHp:10000}),'old lowhp still 30 percent');
 function actor(hp,eq=[]){return {hp,maxHp:10000,name:'測試角色',stats:{hp:10000,patk:100,matk:100,def:0,crit:0,critDamage:100},equipmentList:arenaEquipmentEffects191_(eq),status:{},buff:{},shields:[],cooldowns:{}};}
 for(const hp of [4999,5000,5001]){for(const side of ['attacker','defender']){const a=actor(hp,[armor]),t=actor(10000);arenaBattle_={attacker:side==='attacker'?a:t,defender:side==='defender'?a:t,log:[],turn:1};check(arenaCombatantStatusHtml_(a).includes('攻擊吸血')===(hp<=5000),'arena buff');await arenaHit_(a,t,400,'physical');check(a.hp===hp+(hp<=5000?100:0),'arena lifesteal '+hp+' '+a.hp);a.hp=hp;check(arenaTakeDamage_(a,1000,'damage',t,'magic')===(hp<=5000?750:1000),'arena reduction');a.hp=hp;check(arenaTakeDamage_(a,1000,'poison')===1000,'arena DOT');}checks.push('arena '+hp);}
 const a=actor(5000,[armor]),t=actor(10000);arenaBattle_={attacker:a,defender:t,log:[],turn:1};await arenaHit_(a,t,400);await arenaHit_(a,t,400);check(a.hp===5100&&!fxLowHpLeech552_(a).length,'arena multi-hit threshold');a.hp=4000;a.status.heal_block={turns:2};await arenaHit_(a,t,400);check(a.hp===4000,'arena heal block');a.status={curse:{turns:2}};await arenaHit_(a,t,400);check(a.hp===3900,'arena curse');
 check(objectArt202_(armor).includes('equipment_goldendragonArmor552.webp'),'icon mapping');check(effectDescription_(draft.Equipment[0].EffectKey).includes('攻擊吸血'),'description');
 return checks;
},{data,draft});console.log('PASS golden armor: server sockets/parser, threshold, direct/DOT/reflect, leech, buffs, shield, overkill, healing block/curse, PVE/arena',result);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
