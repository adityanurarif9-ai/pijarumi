const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
function app(){
  const elements=new Map(),classes=new Set(['auth-gated']);let account='guest',onAuth;
  const element=selector=>{
    if(elements.has(selector))return elements.get(selector);
    const el={open:false,value:'',innerHTML:'',textContent:'',disabled:false,events:{},classList:{toggle(){}},addEventListener(name,fn){this.events[name]=fn;},setAttribute(){},querySelectorAll:()=>[],showModal(){this.open=true;},close(){this.open=false;this.events.close?.();}};
    elements.set(selector,el);return el;
  };
  const query={select(){return this;},eq(){return this;},order(){return this;},range:async()=>({data:[],error:null})};
  const context={console,navigator:{onLine:true},location:{href:'https://example.com/'},setTimeout,queueMicrotask,document:{body:{classList:{contains:c=>classes.has(c),toggle:(c,on)=>on?classes.add(c):classes.delete(c)}},querySelector:element,querySelectorAll:()=>[]},window:{PIJARUMI_CONFIG:{supabaseUrl:'https://test.supabase.co',supabasePublishableKey:'public-test-key'},PijarumiSupabase:{createClient:()=>({auth:{onAuthStateChange:fn=>{onAuth=fn;}},from:()=>query})},pijarumi:{getAccount:()=>account,switchAccount:id=>{account=id;},getLedger:()=>({events:[]}),mergeCloud(){},notify(){}},addEventListener(){}}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../auth.js'),'utf8'),context);
  return {element,gated:()=>classes.has('auth-gated'),emit:async(event,session)=>{onAuth(event,session);await new Promise(resolve=>setTimeout(resolve,10));}};
}
test('logged-out visitors see login first and cannot dismiss it with Escape',()=>{
  const a=app();assert.equal(a.gated(),true);assert.equal(a.element('#auth-dialog').open,true);
  assert.match(a.element('#auth-content').innerHTML,/Welcome back, you/);
  let prevented=false;a.element('#auth-dialog').events.cancel({preventDefault:()=>{prevented=true;}});assert.equal(prevented,true);
});
test('a restored session opens learning; signing out returns to login',async()=>{
  const a=app();await a.emit('INITIAL_SESSION',{user:{id:'learner',email:'learner@example.com'}});
  assert.equal(a.gated(),false);assert.equal(a.element('#auth-dialog').open,false);
  await a.emit('SIGNED_OUT',null);assert.equal(a.gated(),true);assert.equal(a.element('#auth-dialog').open,true);
  assert.match(a.element('#auth-content').innerHTML,/Welcome back, you/);
});
test('password recovery shows the password form instead of the learning dashboard',async()=>{
  const a=app();await a.emit('PASSWORD_RECOVERY',{user:{id:'learner',email:'learner@example.com'}});
  assert.equal(a.gated(),true);assert.equal(a.element('#auth-dialog').open,true);
  assert.match(a.element('#auth-content').innerHTML,/Buat kata sandi baru/);
});
