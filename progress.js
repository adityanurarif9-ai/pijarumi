(function (root) {
  'use strict';
  const VERSION=2, PREFIX='pijarumi-ledger-v2:';
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const day=/^\d{4}-\d{2}-\d{2}$/;
  const empty=()=>({version:VERSION,events:[]});
  function validSummary(value){
    const result={completed:[],xp:0,days:{}};
    if(!value||typeof value!=='object')return result;
    result.completed=[...new Set((Array.isArray(value.completed)?value.completed:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<5))];
    result.xp=Number.isSafeInteger(value.xp)?Math.max(0,Math.min(value.xp,100000000)):0;
    for(const [key,xp] of Object.entries(value.days||{})){if(day.test(key)&&Number.isSafeInteger(xp)&&xp>0&&xp<=100000000)result.days[key]=xp;}
    return result;
  }
  function cleanEvent(event){
    if(!event||typeof event!=='object'||!uuid.test(event.id))return null;
    if(event.kind==='attempt'&&Number.isInteger(event.lesson)&&event.lesson>=0&&event.lesson<5&&Number.isInteger(event.score)&&event.score>=0&&event.score<=5&&day.test(event.day)){
      return {id:event.id,kind:'attempt',lesson:event.lesson,score:event.score,day:event.day};
    }
    if(event.kind==='import'&&event.snapshot&&typeof event.snapshot==='object')return {id:event.id,kind:'import',snapshot:validSummary(event.snapshot)};
    return null;
  }
  function merge(...ledgers){
    const events=new Map();
    for(const ledger of ledgers)for(const candidate of Array.isArray(ledger?.events)?ledger.events:[]){const event=cleanEvent(candidate);if(event&&!events.has(event.id))events.set(event.id,event);}
    return {version:VERSION,events:[...events.values()]};
  }
  function summary(ledger){
    const result=validSummary(null),completed=new Set();
    const events=merge(ledger).events;
    for(const event of events.filter(e=>e.kind==='import')){
      const base=event.snapshot;result.xp=Math.max(result.xp,base.xp);
      base.completed.forEach(n=>completed.add(n));
      for(const [key,xp] of Object.entries(base.days))result.days[key]=Math.max(result.days[key]||0,xp);
    }
    for(const event of events.filter(e=>e.kind==='attempt')){
      const xp=event.score*5+(event.score>=3?5:0);result.xp+=xp;
      if(xp>0)result.days[event.day]=(result.days[event.day]||0)+xp;
      if(event.score>=3)completed.add(event.lesson);
    }
    result.completed=[...completed].sort();return result;
  }
  function load(account='guest',storage=root.localStorage){
    try{
      const saved=storage.getItem(PREFIX+account);if(saved)return merge(JSON.parse(saved));
      if(account==='guest'){
        const old=validSummary(JSON.parse(storage.getItem('pijarumi-progress-v1')));
        if(old.xp||old.completed.length){const ledger={version:VERSION,events:[{id:root.crypto.randomUUID(),kind:'import',snapshot:old}]};save(account,ledger,storage);return ledger;}
      }
    }catch{}
    return empty();
  }
  function save(account,ledger,storage=root.localStorage){storage.setItem(PREFIX+account,JSON.stringify(merge(ledger)));}
  function record(ledger,{lesson,score,day}){
    const event=cleanEvent({id:root.crypto.randomUUID(),kind:'attempt',lesson,score,day});
    if(!event)throw new Error('Hasil pelajaran tidak valid.');return merge(ledger,{events:[event]});
  }
  const api={empty,merge,summary,load,save,record,cleanEvent,validSummary};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.PijarumiProgress=api;
})(typeof window!=='undefined'?window:globalThis);
