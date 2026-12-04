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

 RPG411.validate(data);ok(mainStageExists_(69)&&mainStageExists_(70)&&!mainStageExists_(71),'69/70 available; no phantom 71');
 let b=setup(69),e=battleEnemy(b);state.equippedSkills=['slash','heal'];const sk={name:'測試技能',cd:3};b.cooldowns[sk.name]=3;
 ok(chaosCastStart561_(b,sk),'69 high HP casts eligible');const eligible=chaosCastStart561_(b,sk);b.enemyHp=e.hp*.49;chaosCastEnd561_(b,sk,eligible);chaosCastEnd561_(b,sk,true);ok(b.cooldowns[sk.name]===4,'69 crossing hit gets exactly one extra CD');
 ok(!chaosCastStart561_(b,sk),'69 low HP no cast penalty');b.enemyHp=e.hp*.5;b.turn++;ok(chaosCastStart561_(b,sk)&&!chaosCastStart561_(b,{cd:0}),'69 50% inclusive; zero CD excluded');
 b=setup(69,e.hp*.4);b.cooldowns={};state.equippedSkills=['slash','heal'];const cdSkills=state.equippedSkills.map(id=>skillTemplates[id]).filter(s=>s.cd>0);ok(cdSkills.length>0,'cooldown fixture valid');
 chaosBegin561_(b);ok(!Object.keys(b.cooldowns).length,'69 no debuffs no CD reset');b.turn++;
 applyBattleStatus_('enemy','poison',{stacks:3});applyBattleStatus_('enemy','weakness',{duration:3,enemyPatkDownRate49:.3});applyBattleStatus_('enemy','stun',{duration:2});chaosBegin561_(b);
 ok(!chaosDebuffs558_(b).length&&!b.enemyPatkDownTurns,'69 round start removes all debuffs incl legacy weakness');ok(cdSkills.some(sk=>b.cooldowns[sk.name]===sk.cd),'69 random equipped skill reset to full cooldown');
 b=setup(69);Math.random=()=>.99;await performChaos561_(b,e);ok(hitRows.length===2&&hitRows[0].kind==='physical'&&hitRows[1].kind==='magic','69 mixed-type twin blades');ok(genericStatus_('player','dark_erosion')?.stacks===2,'69 dark erosion each hit');
 b=setup(69);b.turn=3;await performChaos561_(b,e);ok(hitRows.length===1&&hitRows[0].n===800000&&hitRows[0].kind==='physical','69 execution uses player max HP 80% not boss PATK');ok(genericStatus_('player','bleed')?.duration===1&&genericStatus_('player','curse')?.duration===1,'69 execution blood loss and curse 1 turn');
 b=setup(70);e=battleEnemy(b);ok(chaosState561_(b).stacks===0,'70 begins with zero stacks');chaosEnd561_(b);chaosEnd561_(b);ok(chaosState561_(b).stacks===1,'70 at most one layer per completed round');for(let i=0;i<15;i++){b.turn++;chaosEnd561_(b)}ok(chaosState561_(b).stacks===10,'70 maximum 10 layers');
 b.enemyHp=e.hp*.5;ok(chaosReduction558_(10000,b)===100,'70 exact 50% gets 99% damage reduction');let before=b.enemyHp;mainEnemyDamage68_(b,10000);ok(before-b.enemyHp===100,'70 indirect shared damage reduced once');ok(chaosForm561_(b)===2&&chaosState561_(b).stacks===10,'70 crosses to form2 preserving stacks');ok(chaosReduction558_(10000,b)===10000,'70 form2 loses all reduction');
 before=b.playerHp;mainEnemyDamage68_(b,1000);await flushEnemyReactions526_(b);ok(before-b.playerHp===500,'70 form2 reflects 50% real damage');
 b=setup(70);chaosState561_(b).stacks=10;before=b.enemyHp;await applyDirectDamageToEnemy_(10000,'physical','test');ok(before-b.enemyHp===100,'70 direct damage reduced exactly once');
 b=setup(70);Math.random=()=>.84;await performChaos561_(b,e);ok(hitRows.length===2&&hitRows.every(x=>x.kind==='physical'&&x.n===e.patk),'70 basic two 100% physical hits');ok(b.healBlockTurns===1,'70 per-hit 85% heal block');
 b=setup(70);Math.random=()=>.86;await performChaos561_(b,e);ok(!b.healBlockTurns,'70 heal-block chance can fail');
 b=setup(70);b.turn=3;applyBattleStatus_('player','poison',{stacks:1});applyBattleStatus_('player','blessing',{duration:2});b.invincibleTurns=2;b.equipmentPatkPct462=10;b.arcaneStacks=3;b.magicShield={hp:100,turns:3};const buffs=ensureBattleBuffs();buffs.regenTurns=3;buffs.regenRate241=.1;buffs.omniTurns=3;buffs.patkRate=.5;
 addTimedBattleBuff_({id:'protected',turns:3,patk:5,dispellable:false});addBattleShield_({id:'protected',hp:999,turns:3,dispellable:false});applyBattleStatus_('enemy','poison',{stacks:1});applyBattleStatus_('enemy','weakness',{duration:2,enemyPatkDownRate49:.3});await performChaos561_(b,e);
 ok(!hasBattleStatus('player','blessing')&&!b.invincibleTurns&&!activeBattleBuffEffects_().length&&!activeBattleShields_().length&&!buffs.regenTurns&&!buffs.regenRate241&&!buffs.patkRate&&!b.arcaneStacks&&!b.magicShield.hp,'70 zero clears generic, legacy, protected timed buffs and shields');
 ok(b.poison===1&&b.equipmentPatkPct462===10,'70 zero retains player debuffs and permanent gear growth');ok(!chaosDebuffs558_(b).length&&!b.enemyPatkDownTurns,'70 zero cleanses all enemy debuffs');ok(hitRows.length===1&&hitRows[0].kind==='magic'&&hitRows[0].n===e.matk,'70 zero attacks once after cleanse');ok(genericStatus_('enemy','blessing')?.duration===1,'70 zero gives 1 turn blessing');finishEnemyBuffPlayerTurn99_(b);ok(!hasBattleStatus('enemy','blessing'),'70 blessing expires after next player action');
 // The actual revival coordinator must not award a victory on the first death.
 b=setup(70,0);applyBattleStatus_('enemy','blessing',{duration:2});chaosState561_(b).stacks=10;const finish=finishEnemyAction134_;finishEnemyAction134_=async(b,e)=>{chaosEnd561_(b);b.turn++};await winBattle();finishEnemyAction134_=finish;
 ok(b.enemyHp===e.hp*.8&&b.revivedOnce&&!hasBattleStatus('enemy','blessing')&&chaosForm561_(b)===3&&chaosState561_(b).stacks===0,'70 once-only 80% revival permanently enters form3 with zero stacks');ok(events.includes('revive-animation')&&!b.won&&!hitRows.length,'70 existing animation; no immediate special attack or premature win');ok(reviveRule134(b)===null,'70 no second revival');
 b.turn=3;chaosState561_(b).stacks=10;Math.random=()=>.99;await performChaos561_(b,e);ok(hitRows.length===2&&hitRows.every(x=>x.kind==='physical'),'70 form3 third round still basic only');ok(chaosReduction558_(1000,b)===1000&&chaosReflectRate561_(b)===0,'70 form3 never restores DR or reflect even at 80% HP');
 Math.random=()=>.49;b.fxActiveSkillId='heal';before=b.enemyHp;const damage=await applyDirectDamageToEnemy_(1000,'magic','test');ok(damage===0&&b.enemyHp===before&&b.windDodged69,'70 form3 direct attack evasion 50%');ok(!applyBattleStatus_('enemy','burning',{stacks:1}),'70 evaded hit does not apply on-hit debuff');
 Math.random=()=>.50;ok(!chaosEvade561_(b,100),'70 evasion boundary is less than 50%');before=b.enemyHp;mainEnemyDamage68_(b,1000);ok(before-b.enemyHp===1000,'70 form3 does not evade DOT');
 b=setup(69,e.hp*.1);applyBattleStatus_('enemy','poison',{stacks:1});state.equippedSkills=['heal'];b.cooldowns={};await finishEnemyAction134_(b,battleEnemy(b));ok(b.turn===2&&!b.enemyPoison&&b.cooldowns[skillTemplates.heal.name]===skillTemplates.heal.cd,'69 round-start hook resets after natural CD tick');
 b=setup(70);await finishEnemyAction134_(b,e);ok(b.turn===2&&chaosState561_(b).stacks===1,'70 round-end hook increments once');
 cloudMeta.authProvider='';state.achievementMetrics={maxRoundDamage:0,perfectClears:{}};notifyAchievements94_=()=>{};
 for(const f of [69,70]){b=setup(f);recordLocalAchievementBattle94_(b,'won');ok(state.achievementMetrics.perfectClears[String(f)]===1&&achievementProgress_(achievementTemplates['perfect_clear'+(f+50)+'_1'])>=1,`${f} perfect clear title records correctly`);}
 b=setup(70);b.goatTriggers78=1;recordLocalAchievementBattle94_(b,'won');ok(state.achievementMetrics.perfectClears['70']===1,'70 scapegoat disqualifies perfect title');
 Math.random=originalRandom;applyIncomingDamage=realIncoming;

 return checks;
},data);console.log(result.join('\n'));assert(result.length>=25);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
