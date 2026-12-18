// Kjør med: npm test. Sjekker den automatiske takkemailen lørdag kl. 08 (takkAutomatisk_ i backend/Code.gs).
const vm=require('vm'),fs=require('fs'),assert=require('assert');
let naa=new Date('2026-12-19T07:55:00+01:00').getTime(); const D=class extends Date{constructor(...a){super(...(a.length?a:[naa]))} static now(){return naa}};
const props={}, sendt=[], rapport=[];
const ctx={console,Date:D,JSON,Math,String,Number,Object,Array,encodeURIComponent,
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v}})},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  MailApp:{sendEmail:(til,emne)=>rapport.push(emne)}}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../backend/Code.gs'),'utf8'),ctx);
const rader=[{id:'A',status:'BETALT',_rad:2},{id:'B',status:'BETALT',takket:'x',_rad:3},{id:'C',status:'UBETALT',_rad:4},{id:'D',status:'BETALT',test:'ja',_rad:5},{id:'E',status:'TRUKKET',_rad:6},{id:'F',status:'BETALT',mott:'x',_rad:7}];
ctx.alle_=()=>rader; ctx.oppdater_=(rad,o)=>Object.assign(rader.find(r=>r._rad===rad),o);
ctx.sendTakkEpost_=r=>sendt.push(r.id); ctx.rapportMottaker_=()=>'admin@x.no';
ctx.takkAutomatisk_(); assert.deepStrictEqual(sendt,[],'ikke før kl. 08');
naa=new Date('2026-12-19T08:02:00+01:00').getTime();
ctx.takkAutomatisk_(); assert.deepStrictEqual(sendt,['A','F'],'alle betalte som ikke har fått den, uansett innsjekk');
ctx.takkAutomatisk_(); assert.deepStrictEqual(sendt,['A','F'],'bare én gang');
assert.deepStrictEqual(rapport,['Takkemailen er sendt']);
console.log('takk ok');
