const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
function app(){
  const events={},elements=new Map();let installed=false;
  function element(key){if(!elements.has(key))elements.set(key,{textContent:'',disabled:false,innerHTML:'',open:false,events:{},addEventListener(name,fn){this.events[name]=fn;},showModal(){this.open=true;},insertAdjacentHTML(_,html){this.innerHTML+=html;}});return elements.get(key);}
  const buttons=[element('#install-button'),element('#login-install-button')];
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../pwa.js'),'utf8'),{
    navigator:{onLine:true},location:{hostname:'example.com',protocol:'https:'},
    document:{querySelector:element,querySelectorAll:selector=>selector==='[data-install]'?buttons:[]},
    window:{navigator:{standalone:false},matchMedia:()=>({matches:installed}),addEventListener:(name,fn)=>{events[name]=fn;}}
  });
  return {element,buttons,events,installed(){installed=true;events.appinstalled();}};
}
test('login screen can open installation help before authentication',async()=>{
  const a=app();await a.element('#login-install-button').events.click();
  assert.equal(a.element('#install-dialog').open,true);
  assert.match(a.element('#install-instructions').innerHTML,/Android/);
  assert.match(a.element('#install-instructions').innerHTML,/iPhone/);
});
test('both install buttons share the native prompt and installed state',async()=>{
  const a=app();let prompts=0,prevented=false;
  a.events.beforeinstallprompt({preventDefault(){prevented=true;},prompt:async()=>{prompts++;},userChoice:Promise.resolve({outcome:'accepted'})});
  await a.element('#login-install-button').events.click();assert.equal(prompts,1);assert.equal(prevented,true);
  a.installed();for(const button of a.buttons){assert.equal(button.disabled,true);assert.equal(button.textContent,'Sudah terpasang');}
});
