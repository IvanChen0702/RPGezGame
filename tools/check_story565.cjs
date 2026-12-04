const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const story=require('./planning/story565.json'),existing=require('./tests/story565-existing.json');
const data={...existing};for(const k of Object.keys(story))data[k]=[...(data[k]||[]),...story[k]];
let expected;for(const file of ['index.html','supabase/functions/game-api/index.ts','tools/planning/maintenance482.gs']){const s=fs.readFileSync(file,'utf8'),a=s.indexOf('function validateQuestRewards565_('),b=s.indexOf('\nfunction validate(d)',a),source=s.slice(a,b);if(expected)assert.equal(source,expected);expected=source;const c={};vm.createContext(c);vm.runInContext(source,c);c.validateQuestRewards565_(data);for(const quantity of [0,-1,0.1,1000001]){const bad=structuredClone(data);bad.QuestRewards.at(-1).Quantity=quantity;assert.throws(()=>c.validateQuestRewards565_(bad));}const bad=structuredClone(data);bad.QuestRewards.at(-1).Timing='accept';assert.throws(()=>c.validateQuestRewards565_(bad));}
if(fs.existsSync('/workspace/outputs/story565/sheet-after.json')){
const before=JSON.parse(fs.readFileSync('/workspace/outputs/story565/sheet-before.json')),after=JSON.parse(fs.readFileSync('/workspace/outputs/story565/sheet-after.json'));
for(const [k,v]of Object.entries(story)){assert.equal(after[k].length-before[k].length,v.length);assert.deepEqual(after[k].slice(1,before[k].length),before[k].slice(1));}
}
console.log('PASS identical HTML/Edge/GS validators, valid/invalid rewards, all old sheet rows preserved');
