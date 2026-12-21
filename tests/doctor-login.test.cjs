const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM}=require(process.env.AMAL_JSDOM||'jsdom');
const root=path.join(__dirname,'..');
const read = name => {
  const clean=name.startsWith("../") ? name.slice(3) : name;
  const file=clean.includes("/") || clean === "service-worker.js" ? clean : clean.endsWith(".html") ? "html/"+clean : clean.endsWith(".js") ? "js/"+clean : clean;
  return fs.readFileSync(path.join(root,file),"utf8");
};
const strip=source=>source.replace(/^\s*import\s+\{[\s\S]*?\}\s+from\s+["'][^"']+["'];/gm,'');
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function setup(signIn){
 const dom=new JSDOM(read('doctor_login.html'),{url:'https://example.test/'});
 const auth={},redirects=[],requests=[],timers=new Map();
 let observer,calls=0;
 const window={document:dom.window.document,sessionStorage:dom.window.sessionStorage,location:{replace:url=>redirects.push(url)}};
 window.setTimeout=callback=>{const id=Symbol();timers.set(id,callback);return id;};
 window.clearTimeout=id=>timers.delete(id);
 const context=vm.createContext({window,document:window.document,AbortSignal,
  initializeApp:()=>({}),getAuth:()=>auth,
  onAuthStateChanged:(_auth,callback)=>{observer=callback;},
  signInWithEmailAndPassword:async(...args)=>{calls++;return signIn(...args);},
  fetch:(url)=>{requests.push(url);return Promise.reject(Error('offline warmup'));}
 });
 vm.runInContext(read('amal-core.js'),context);context.Amal=window.Amal;
 vm.runInContext(read('doctor-login-feedback.js'),context);
 vm.runInContext(strip(read('doctor-auth.js')),context);
 const form=window.document.getElementById('doctorLoginForm');
 const button=form.querySelector('[type="submit"]');
 window.document.getElementById('doctorEmail').value='Doctor@example.test';
 window.document.getElementById('doctorPassword').value='test-password';
 return {dom,window,button,redirects,requests,timers,get calls(){return calls;},notify:user=>observer(user),submit:()=>form.dispatchEvent(new dom.window.Event('submit',{cancelable:true}))};
}
test('doctor login does not scan catalog and navigates once when Auth observer also fires',async()=>{
 let complete;
 const h=setup(()=>new Promise(resolve=>complete=resolve));
 h.submit();h.notify({uid:'doctor'});h.submit();
 assert.equal(h.calls,1);assert.equal(h.button.disabled,true);
 assert.equal(h.button.getAttribute('aria-busy'),'true');
 assert.equal(h.window.document.getElementById('doctorLoginStatus').hidden,false);
 assert.match(h.window.document.getElementById('doctorLoginStatus').textContent,/التحقق/);
 assert.equal(h.redirects.length,0);
 complete({user:{uid:'doctor'}});await settle();h.notify({uid:'doctor'});
 assert.deepEqual(h.redirects,['doctor_dashboard.html']);
 assert.match(h.window.document.getElementById('doctorLoginStatus').textContent,/نجح تسجيل الدخول/);
 assert.deepEqual(h.requests,['https://amal-medical-assistant.onrender.com/health']);
 h.dom.window.close();
});
test('invalid doctor credentials keep the user on login and restore the submit button',async()=>{
 const h=setup(async()=>{throw Object.assign(Error('denied'),{code:'auth/invalid-credential'});});
 const label=h.button.textContent;h.submit();await settle();
 assert.equal(h.redirects.length,0);assert.equal(h.button.disabled,false);
 assert.equal(h.button.textContent,label);assert.equal(h.button.hasAttribute('aria-busy'),false);
 assert.equal(h.window.document.getElementById('doctorLoginStatus').hidden,true);
 assert.equal(h.timers.size,0);
 assert.match(h.window.document.getElementById('loginError').textContent,/غير صحيحة/);
 h.dom.window.close();
});

test('login preparation is visible before Firebase loads and Enter cannot reload the form',()=>{
 const dom=new JSDOM(read('doctor_login.html'),{url:'https://example.test/'});
 const timers=new Map();
 const window={setTimeout:callback=>{timers.set(1,callback);return 1;},clearTimeout:id=>timers.delete(id)};
 const context=vm.createContext({window,document:dom.window.document});
 vm.runInContext(read('doctor-login-feedback.js'),context);
 const button=dom.window.document.querySelector('[type="submit"]');
 const status=dom.window.document.getElementById('doctorLoginStatus');
 assert.equal(button.disabled,true);assert.equal(status.hidden,false);
 assert.match(status.textContent,/تجهيز تسجيل الدخول/);
 const event=new dom.window.Event('submit',{cancelable:true});
 dom.window.document.getElementById('doctorLoginForm').dispatchEvent(event);
 assert.equal(event.defaultPrevented,true);
 timers.get(1)();assert.match(status.textContent,/يتأخر/);
 window.AmalDoctorLoginFeedback.setState('ready');
 assert.equal(button.disabled,false);assert.equal(status.hidden,true);
 assert.equal(timers.size,0);dom.window.close();
});
test('existing Firebase session opens dashboard without a second sign-in or metadata lookup',async()=>{
 const h=setup(async()=>{throw Error('must not sign in twice');});
 h.window.sessionStorage.setItem('doctorAuth','obsolete metadata');
 h.notify({uid:'doctor'});h.notify({uid:'doctor'});await settle();
 assert.deepEqual(h.redirects,['doctor_dashboard.html']);assert.equal(h.calls,0);
 assert.equal(h.window.sessionStorage.getItem('doctorAuth'),null);
 h.dom.window.close();
});
