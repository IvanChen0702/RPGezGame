const {chromium,webkit}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs'),assert=require('assert/strict');
(async()=>{const browser=await(process.env.BROWSER==='webkit'?webkit.launch():chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']}));try{
for(const [view,width,height] of [['desktop',1280,900],['mobile',390,844]]){
 const p=await browser.newPage({viewport:{width,height}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await p.goto('http://127.0.0.1:8443/',{waitUntil:'networkidle'});await p.addScriptTag({content:fs.readFileSync('tools/tests/mist465-preview-fixture.js','utf8')});
 await p.evaluate(({view,data})=>{installMistPreview465({data},view);loginRequiredActive_=()=>false;applyEquipmentRows_(data.Equipment);applySkillRows_(data.Skills);planningReady412_=()=>true;render=previewOriginalRender465;mist465_.tab='map';render();mistOpenPrep474_('equip')},{view,data:JSON.parse(fs.readFileSync('supabase/tests/fixtures/mist468-planning.json'))});
 const slot=p.locator('.paperdoll-slot204').first();
 const open=async()=>{await slot.scrollIntoViewIfNeeded();await p.waitForTimeout(150);await slot.click();await p.getByRole('menuitem',{name:'更換',exact:true}).waitFor()};
 await open();await p.mouse.move(5,5);await p.evaluate(()=>{finishUi206_();mistDecorate470_()});
 assert.equal(await p.locator('#equipMenu206').count(),1,'cosmetic refresh must preserve the menu');
 await p.getByRole('menuitem',{name:'更換',exact:true}).click();
 assert.equal(await p.locator('#quickPicker[data-mist470]').count(),1,'the real menu action opens the equipment picker');
 await p.evaluate(()=>closeQuickPicker());await open();await p.keyboard.press('Escape');
 assert.equal(await p.locator('#equipMenu206').count(),0);
 await p.evaluate(()=>{if(!document.getElementById('mistPrep474'))mistOpenPrep474_('equip')});
 await open();await p.locator('#mistPrep474 h2').click();assert.equal(await p.locator('#equipMenu206').count(),0,'outside click closes');
 await open();await p.evaluate(()=>mistClosePrep474_());await p.evaluate(()=>finishUi206_());
 assert.equal(await p.locator('#equipMenu206').count(),0,'removed equipment anchor invalidates menu');
 assert.deepEqual(errors,[]);console.log('PASS',view,'equipment menu survives decoration; change, outside click, Escape and close work');await p.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
