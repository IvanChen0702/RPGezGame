// Add this file to the existing planning spreadsheet Apps Script project.
// Run applyGoldenArmor552(), then use the existing validate/publish workflow.
const GOLDEN_ARMOR552_ = {"Equipment":[{"ItemID":"goldendragonArmor","Name":"黃金鎧甲","Slot":"armor","Rarity":"傳說","等級":"85","HP":220,"DEF":45,"PATK":0,"MATK":0,"Crit":0,"CritDamage":0,"BasePrice":500,"BaseSockets":0,"IconSymbol":"🛡️","EffectKey":"fx_reduce_direct_percent_25_hple_50|fx_lifesteal_percent_25_hple_50"}],"RelicPools":[{"Enabled":true,"PoolType":"BOSS_EQUIPMENT","ContentID":"goldendragonArmor"}]};
function previewGoldenArmor552(){
 const book=SpreadsheetApp.getActiveSpreadsheet(),changes=[];
 for(const name of Object.keys(GOLDEN_ARMOR552_)){
  const sh=book.getSheetByName(name);if(!sh)throw Error('缺少工作表：'+name);
  const values=sh.getDataRange().getValues(),headers=values[0]||[],keys=name==='Equipment'?['ItemID']:['PoolType','ContentID'];
  for(const key of Object.keys(GOLDEN_ARMOR552_[name][0]))if(!headers.includes(key))throw Error(name+' 缺少欄位：'+key+'，尚未修改');
  const matches=values.slice(1).filter(v=>keys.every(k=>String(v[headers.indexOf(k)])===String(GOLDEN_ARMOR552_[name][0][k])));
  if(matches.length>1)throw Error(name+' 有重複黃金鎧甲資料，尚未修改');
  changes.push({sheet:name,add:!matches.length});
 }
 return {changes,published:false};
}
function applyGoldenArmor552(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(1000))throw Error('另一個企劃操作尚未完成');
 try{
  const preview=previewGoldenArmor552(),book=SpreadsheetApp.getActiveSpreadsheet();
  if(!preview.changes.some(x=>x.add))return {...preview,applied:false};
  const backup=DriveApp.getFileById(book.getId()).makeCopy(book.getName()+'_before_golden552_'+Utilities.formatDate(new Date(),'Asia/Taipei','yyyyMMdd_HHmmss'));
  for(const change of preview.changes){
   if(!change.add)continue;
   const sh=book.getSheetByName(change.sheet),headers=sh.getDataRange().getValues()[0],row=GOLDEN_ARMOR552_[change.sheet][0];
   sh.getRange(sh.getLastRow()+1,1,1,headers.length).setValues([headers.map(k=>row[k]??'')]);
  }
  SpreadsheetApp.flush();return {...preview,applied:true,backupUrl:backup.getUrl()};
 }finally{lock.releaseLock();}
}
