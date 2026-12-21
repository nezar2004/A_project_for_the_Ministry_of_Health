const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require(process.env.AMAL_JSDOM||'jsdom');
const root=path.resolve(__dirname,'..');
const pages=['index.html','login_Patient.html','Patient_booking_page.html','doctor_login.html','doctor_dashboard.html'];
test('canonical pages and original URLs resolve every local script, style and link',()=>{
 for(const name of [...pages,...pages.map(p=>'html/'+p)]){
  const dom=new JSDOM(fs.readFileSync(path.join(root,name),'utf8'));
  for(const el of dom.window.document.querySelectorAll('[src], [href]')){
   const url=el.getAttribute('src')||el.getAttribute('href');
   if(!url||url.startsWith('#')||/^(https?:|data:|tel:|mailto:)/.test(url))continue;
   const target=path.resolve(root,path.dirname(name),url.split(/[?#]/)[0]);
   assert.ok(target.startsWith(root+path.sep),name+' -> '+url);
   assert.ok(fs.existsSync(target),name+' -> '+url);
  }
  dom.window.close();
 }
});
test('legacy page redirects preserve query and fragment; manifest and worker retain site scope',()=>{
 for(const name of pages){
  const html=fs.readFileSync(path.join(root,name),'utf8');
  assert.ok(html.includes('./html/'+name));
  assert.ok(html.includes('window.location.search + window.location.hash'));
 }
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
 assert.equal(manifest.scope,'./');
 for(const icon of manifest.icons)assert.ok(fs.existsSync(path.resolve(root,icon.src)));
 const pwa=fs.readFileSync(path.join(root,'js/pwa.js'),'utf8');
 assert.ok(pwa.includes('../service-worker.js'));
 assert.ok(fs.existsSync(path.join(root,'service-worker.js')));
});
test('moved browser modules resolve their relative imports',()=>{
 for(const file of fs.readdirSync(path.join(root,'js')).filter(f=>f.endsWith('.js'))){
  const source=fs.readFileSync(path.join(root,'js',file),'utf8');
  for(const m of source.matchAll(/\bimport\s+(?:[^"']*?from\s+)?["'](\.[^"']+)["']/g)){
   assert.ok(fs.existsSync(path.resolve(root,'js',m[1])),file+' -> '+m[1]);
  }
 }
});
