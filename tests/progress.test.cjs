const {test}=require('node:test');
const assert=require('node:assert/strict');
const P=require('../progress.js');
const attempt=(score=4)=>P.record(P.empty(),{lesson:0,score,day:'2026-11-28'});
test('offline attempts merge without double-counting retries',()=>{
  const a=attempt(),b=attempt(5);const merged=P.merge(a,b,a);
  assert.equal(P.summary(merged).xp,55);assert.deepEqual(P.summary(merged).completed,[0]);
  assert.equal(P.summary(merged).days['2026-11-28'],55);
});
test('incorrect answers earn practice XP but never unlock lessons',()=>{
  assert.deepEqual(P.summary(attempt(2)),{completed:[],xp:10,days:{'2026-11-28':10}});
  assert.deepEqual(P.summary(attempt(0)).days,{});
});
test('legacy progress migrates once and stays isolated from accounts',()=>{
  const values=new Map([['pijarumi-progress-v1',JSON.stringify({xp:25,completed:[0],days:{'2026-11-27':25}})]]);
  const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
  const first=P.load('guest',storage),second=P.load('guest',storage);
  assert.deepEqual(first,second);assert.equal(P.summary(first).xp,25);
  assert.equal(P.summary(P.load('alice',storage)).xp,0);
  P.save('alice',P.merge(first,attempt()),storage);
  assert.equal(P.summary(P.load('alice',storage)).xp,50);
  assert.equal(P.summary(P.load('bob',storage)).xp,0);
  assert.equal(P.summary(P.load('guest',storage)).xp,25);
});
test('untrusted events and malformed local storage cannot inject invalid progress',()=>{
  const values=new Map([['pijarumi-ledger-v2:guest','{']]);
  assert.deepEqual(P.load('guest',{getItem:k=>values.get(k)}),P.empty());
  const a=attempt();const invalid={...a.events[0],score:99};
  assert.equal(P.merge({events:[invalid,{id:'bad',kind:'attempt'}]}).events.length,0);
  assert.equal(P.summary({events:[{...a.events[0],kind:'import',snapshot:{xp:Infinity,completed:[0,999,'2'],days:{bad:99}}}]}).xp,0);
});
