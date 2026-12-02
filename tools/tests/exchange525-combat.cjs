const fs=require('fs'),assert=require('assert/strict');const{chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const data=JSON.parse(fs.readFileSync('tools/tests/exchange525-planning.json')),draft=JSON.parse(fs.readFileSync('tools/planning/exchange525-draft.json'));
for(const[k,rows]of Object.entries(draft)){const key=({Gems:'GemID',WorldBossPool:'BossID',Consumables:'ContentID',ExchangeConfig:'Key',ExchangeRecipes:'RecipeID'})[k];data[k]=[...(data[k]||[]).filter(r=>!rows.some(x=>x[key]===r[key])),...rows];}
fs.mkdirSync('/workspace/outputs/exchange525',{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{const p=await browser.newPage();await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto('http://127.0.0.1:8443/',{waitUntil:'networkidle'});const result=await p.evaluate(async({data,bosses,gems})=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)},rows=[];
 save=()=>{};render=()=>{};wait=async()=>{};playSfx=()=>{};updateBattleNumbers=()=>{};setBattleVisual=()=>{};battleEffectText55_=()=>{};healFx=()=>{};floatText=()=>{};drawRay=()=>{};hitFx=()=>{};showCyberSkillFx_=()=>{};orionNotice111_=()=>{};battleAuraFx_=()=>{};pixelCast192_=()=>{};showEnemyNotice458_=()=>{};let ended=0;settleWorldBossChallenge_=async()=>{ended++};
 state=defaultState();bootstrapDataCache=data;applyBootstrapTables_(data);state.base={hp:1000000,patk:100,matk:100,def:0,crit:0,critDamage:100};state.inventory=[];state.equipment={rings:[null,null,null,null]};state.passive=[];state.equippedPet297=null;
 const incoming=applyIncomingDamage,hitRecords=[];applyIncomingDamage=async(...args)=>{hitRecords.push({turn:state.currentBattle.turn,damage:args[0],source:args[1],kind:args[3]});return incoming(...args)};
 function start(row){worldBossCache={boss:{instanceId:'test-'+row.BossID,id:row.BossID,bossId:row.BossID,name:row.Name,currentHp:1000000,maxHp:2000000,status:'ALIVE'},attemptsLeft:3};startWorldBossConfirmed24_();const b=state.currentBattle;b.enemyData.patk=100;b.enemyData.matk=100;b.playerHp=1000000;b.enemyHp=b.enemyData.hp*.4;return b;}
 for(const row of bosses){
  let b=start(row);check(b?.worldBossBossId===row.BossID,'correct boss selection '+row.BossID);check(!b.dungeonBattle&&!b.dungeonBossId&&!phantomBoss122_(b),'no old dungeon behaviors '+row.BossID);check(ENEMY_ART_MAP202_['world_'+row.BossID].art===ENEMY_ART_MAP202_['dungeon_'+row.BossID].art,'art reuse');
  const hp=b.enemyHp,startEnded=ended;hitRecords.length=0;
  for(let turn=1;turn<=5;turn++){check(b.turn===turn,'one round per action '+row.BossID);await enemyTurnVisualLegacy130();if(row.BossID==='cyberSentinel')check(ensureBattleStatuses_().player.armor_break?.duration===2,'full 2 turn armor break '+JSON.stringify({turn,store:ensureBattleStatuses_().player,log:state.battleLog}));}
  const hits=hitRecords.filter(h=>!['中毒','燃燒'].includes(h.source));
  check(hits.length===(row.BossID==='darkWitch'?15:5),'attack count '+row.BossID+JSON.stringify(hits));check(ended===startEnded+1,'5 turn settlement '+row.BossID);check(b.enemyHp===hp,'no boss regeneration '+row.BossID);
  if(row.BossID==='lightJudge')check(hits.every(h=>h.damage===([3,5].includes(h.turn)?200:100)&&h.kind===([3,5].includes(h.turn)?'magic':'physical')),'judgment schedule');
  if(row.BossID==='darkWitch'){check(hits.every(h=>h.kind==='magic'&&h.damage===100),'witch magic multiplier');check(b.poison===6,'witch poison per hit on rounds 2 and 4');}
  if(row.BossID==='cyberSentinel')check(hits.every(h=>h.kind==='physical'&&h.damage===100),'cyber physical');
  if(row.BossID==='twilightDragon'){check(hits.every(h=>h.kind==='magic'&&h.damage===(h.turn===5?200:100)),'dragon replaces attack on turn 5');check(b.burning===5,'dragon burns once per hit');}
  if(row.BossID==='phantomLegend'){check(hits.every(h=>h.kind==='physical'&&h.damage===160),'phantom 60 percent lost HP');for(const ratio of [1,.75,.1]){b.enemyHp=b.enemyData.hp*ratio;check(Math.abs(worldRaidPlan525_(b,b.enemyData).damageBonus-(2-ratio))<1e-8,'dynamic missing HP bonus');}}
  check(!b.twilightEnraged&&!b.phGrowth122&&!(b.cyberAttackMult>1),'no legacy growth/cleanse');rows.push(row.BossID);
 }
 const cyber=bosses.find(r=>r.BossID==='cyberSentinel');let b=start(cyber);b.invincibleTurns=2;await enemyTurnVisualLegacy130();check(!hasBattleStatus('player','armor_break'),'invincibility blocks on hit status');
 b=start(cyber);const saved=applyIncomingDamage;applyIncomingDamage=async()=>{b.playerDodged241=true;return 0};await enemyTurnVisualLegacy130();check(!hasBattleStatus('player','armor_break'),'dodge blocks on hit status');applyIncomingDamage=saved;
 for(const g of gems){check(objectArt202_({template:g.GemID},'gem').length>0,'gem icon '+g.GemID);const text=effectDescription_(g.EffectKey);check(text&&!text.includes(g.EffectKey),'gem effect supported '+g.GemID);}
 return {bosses:rows,ended};},{data,bosses:draft.WorldBossPool,gems:draft.Gems});console.log('PASS redesigned World Boss 25 rounds: attack schedules, status timing, no legacy behavior, dodge/invincibility and settlement',result);}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
