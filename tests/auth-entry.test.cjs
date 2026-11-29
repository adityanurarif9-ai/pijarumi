const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
function app(options={}){
  const elements=new Map(),classes=new Set(['auth-gated']),requests=[];let account='guest',onAuth;
  const element=selector=>{
    if(elements.has(selector))return elements.get(selector);
    const el={open:false,value:'',innerHTML:'',textContent:'',disabled:false,events:{},classList:{toggle(){}},addEventListener(name,fn){this.events[name]=fn;},setAttribute(){},querySelectorAll:()=>[],showModal(){this.open=true;},close(){this.open=false;this.events.close?.();}};
    elements.set(selector,el);return el;
  };
  const query={select(){return this;},eq(){return this;},order(){return this;},range:async()=>({data:[],error:null})};
  const auth={
    onAuthStateChange:fn=>{onAuth=fn;},
    signUp:async()=>{if(options.signupSession)onAuth('SIGNED_IN',options.signupSession);return {data:{user:options.signupSession?.user,session:options.signupSession||null},error:null};},
    signOut:async()=>{onAuth('SIGNED_OUT',null);return {error:null};},
    signInWithPassword:async()=>({data:{session:null},error:{code:'email_not_confirmed'}}),
    resetPasswordForEmail:async(email,opts)=>{requests.push({email,...opts});return {error:null};}
  };
  const context={console,URL,navigator:{onLine:true},location:{href:'https://example.com/pijarumi/?source=installed'},setTimeout,clearTimeout,queueMicrotask,document:{body:{classList:{contains:c=>classes.has(c),toggle:(c,on)=>on?classes.add(c):classes.delete(c)}},querySelector:element,querySelectorAll:()=>[]},window:{PIJARUMI_CONFIG:{supabaseUrl:'https://test.supabase.co',supabasePublishableKey:'public-test-key'},PijarumiSupabase:{createClient:()=>({auth,from:()=>query})},pijarumi:{getAccount:()=>account,switchAccount:id=>{account=id;},getLedger:()=>({events:[]}),mergeCloud(){},notify(){}},addEventListener(){}}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../auth.js'),'utf8'),context);
  return {element,requests,gated:()=>classes.has('auth-gated'),emit:async(event,session)=>{onAuth(event,session);await new Promise(resolve=>setTimeout(resolve,10));}};
}
test('logged-out visitors see login first and cannot dismiss it with Escape',()=>{
  const a=app();assert.equal(a.gated(),true);assert.equal(a.element('#auth-dialog').open,true);
  assert.match(a.element('#auth-content').innerHTML,/Masuk ke Pijarumi/);
  let prevented=false;a.element('#auth-dialog').events.cancel({preventDefault:()=>{prevented=true;}});assert.equal(prevented,true);
});
test('welcome appears on verified sign-in, can be skipped, and does not replay on refresh',async()=>{
  const a=app();const session={user:{id:'learner',email:'learner@example.com',email_confirmed_at:'2026-11-28T00:00:00Z'}};
  await a.emit('SIGNED_IN',session);assert.equal(a.element('#welcome-dialog').open,true);
  a.element('#welcome-continue').events.click();assert.equal(a.element('#welcome-dialog').open,false);
  await a.emit('TOKEN_REFRESHED',session);assert.equal(a.element('#welcome-dialog').open,false);
  await a.emit('SIGNED_OUT',null);assert.equal(a.gated(),true);assert.equal(a.element('#welcome-dialog').open,false);
});
test('a restored session opens learning; signing out returns to login',async()=>{
  const a=app();await a.emit('INITIAL_SESSION',{user:{id:'learner',email:'learner@example.com',email_confirmed_at:'2026-11-28T00:00:00Z'}});
  assert.equal(a.gated(),false);assert.equal(a.element('#auth-dialog').open,false);
  await a.emit('SIGNED_OUT',null);assert.equal(a.gated(),true);assert.equal(a.element('#auth-dialog').open,true);
  assert.match(a.element('#auth-content').innerHTML,/Masuk ke Pijarumi/);
});
test('password recovery shows the password form instead of the learning dashboard',async()=>{
  const a=app();await a.emit('PASSWORD_RECOVERY',{user:{id:'learner',email:'learner@example.com',email_confirmed_at:'2026-11-28T00:00:00Z'}});
  assert.equal(a.gated(),true);assert.equal(a.element('#auth-dialog').open,true);
  assert.match(a.element('#auth-content').innerHTML,/Buat kata sandi baru/);
});
test('unverified sessions remain on verification instead of opening lessons',async()=>{
  const a=app();await a.emit('SIGNED_IN',{user:{id:'unverified',email:'learner@gmail.com',email_confirmed_at:null}});
  assert.equal(a.gated(),true);assert.match(a.element('#auth-content').innerHTML,/Verifikasi emailmu dulu/);
  assert.match(a.element('#auth-content').innerHTML,/learner@gmail.com/);
});
test('signup shows email verification even if an auth session is unexpectedly returned',async()=>{
  for(const signupSession of [null,{user:{id:'new-user',email:'new@gmail.com',email_confirmed_at:'2026-11-28T00:00:00Z'}}]){
    const a=app({signupSession});a.element('#switch-auth').events.click();
    a.element('#auth-email').value='new@gmail.com';a.element('#auth-password').value='test-password';
    await a.element('#auth-form').events.submit({preventDefault(){}});
    await new Promise(resolve=>setTimeout(resolve,10));
    assert.equal(a.gated(),true);assert.match(a.element('#auth-content').innerHTML,/Verifikasi emailmu dulu/);
    assert.match(a.element('#auth-content').innerHTML,/Kirim ulang email verifikasi/);
  }
});
test('unconfirmed login explains verification and forgot-password sends the correct redirect',async()=>{
  const a=app();a.element('#auth-email').value='new@gmail.com';a.element('#auth-password').value='test-password';
  await a.element('#auth-form').events.submit({preventDefault(){}});
  assert.equal(a.gated(),true);assert.match(a.element('#auth-content').innerHTML,/Verifikasi emailmu dulu/);
  a.element('#verification-login').events.click();a.element('#forgot-password').events.click();
  assert.match(a.element('#auth-content').innerHTML,/Kirim tautan pemulihan/);
  assert.doesNotMatch(a.element('#auth-content').innerHTML,/id="auth-password"/);
  a.element('#auth-email').value='new@gmail.com';await a.element('#auth-form').events.submit({preventDefault(){}});
  assert.equal(a.requests[0].email,'new@gmail.com');assert.equal(a.requests[0].redirectTo,'https://example.com/pijarumi/');
  assert.match(a.element('#auth-message').textContent,/tautan pemulihan/);assert.equal(a.gated(),true);
});
