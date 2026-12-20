/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.PWA
TAG: LEEWAY.BROWSER.PWA.REGRESSION.V1
WHAT = Regression-test browser capability and PWA packaging boundaries.
WHY = Fail closed on unqualified APIs, absent permissions and unsafe shell contents.
WHO = Creator-authorized Device Bridge contributors.
WHERE = tests/browser-pwa.test.mjs
WHEN = 2026-12-19
HOW = Node built-in tests and isolated deterministic build execution.
*/
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const health=require('../source/capability-health.js');
const mock={navigator:{gpu:{},clipboard:{},mediaDevices:{getUserMedia(){throw Error('MUST_NOT_CALL')}}},crypto:{subtle:{}}};
const row=(rows,id)=>rows.find(r=>r.id===id);
test('exactly twelve independent domains with no false green',()=>{
 const rows=health.inspect(mock,{now:2000});
 assert.equal(rows.length,12);assert.equal(new Set(rows.map(r=>r.id)).size,12);
 assert.equal(row(rows,'compute').state,'available');assert.equal(row(rows,'skills').state,'not_configured');
 assert.equal(row(rows,'compute').status,'Available, not verified');
 assert.ok(rows.every(r=>r.state!=='operational'));
});
test('authorized, exercised local action is required for green',()=>{
 const evidence={operations:{configured:true,available:true,authorized:true,tested:true,testedAt:1500,maxAgeMs:1000,source:'test-fixture'}};
 for(const session of [null,{connected:true,verified:false,approvalActive:true},{connected:true,verified:true,approvalActive:false}])assert.equal(row(health.inspect(mock,{extension:true,session,evidence,now:1800}),'operations').state,'available');
 const session={connected:true,verified:true,approvalActive:true};
 const verified=row(health.inspect(mock,{extension:true,session,evidence,now:1800}),'operations');
 assert.equal(verified.state,'operational');assert.equal(verified.status,'Available and verified');assert.match(verified.detail,/Source: test-fixture/);
 assert.equal(row(health.inspect(mock,{extension:true,session,evidence:{operations:{available:true,authorized:true,tested:false}},now:1800}),'operations').state,'not_tested');
});
test('health indicators distinguish configuration, denial, availability, degradation, freshness and test state',()=>{
 const env={};const now=100000;
 const rows=health.inspect(env,{now,evidence:{
  intelligence:{configured:false},operations:{available:false},compute:{authorized:false},vision:{degraded:true},voice:{available:true,tested:true,testedAt:now-2000,maxAgeMs:1000},rtc:{available:true,tested:false}
 }});
 assert.equal(row(rows,'intelligence').state,'not_configured');
 assert.equal(row(rows,'operations').state,'unavailable');
 assert.equal(row(rows,'compute').state,'unauthorized');
 assert.equal(row(rows,'vision').state,'degraded');
 assert.equal(row(rows,'voice').state,'stale');
 assert.equal(row(rows,'rtc').state,'not_tested');
 assert.equal(row(rows,'skills').state,'not_configured');
});
test('feature getter denied is not an exception or permission request',()=>{
 const env={navigator:{get usb(){throw Error('denied')}}};
 assert.equal(row(health.inspect(env),'hardware').state,'unavailable');
});
test('browser detection identifies current hints only',()=>{
 assert.deepEqual(health.detectBrowser({navigator:{userAgent:'Mozilla Android SamsungBrowser/27 Chrome/120'},isSecureContext:true}),{brand:'Samsung Internet',mobile:true,secure:true});
 assert.equal(health.detectBrowser({navigator:{userAgent:'Firefox/122'}}).brand,'Firefox');
});
test('extension manifests preserve legacy ID, permission boundary and name',async()=>{
 const manifests=await Promise.all(['manifest.json','manifest.firefox.json'].map(async p=>JSON.parse(await readFile(new URL('../source/'+p,import.meta.url)))));
 for(const m of manifests){assert.equal(m.version,'0.2.0');assert.equal(m.action.default_title,'Open LeeWay Universal Browser Extension');assert.deepEqual(m.permissions,['activeTab','scripting','nativeMessaging','tabs','bookmarks','clipboardWrite','storage']);assert.equal(m.host_permissions,undefined);assert.equal(m.externally_connectable,undefined);}
 assert.equal(manifests[1].browser_specific_settings.gecko.id,'device-bridge@leeway.industries');
});
test('all legacy browser actions still wired in the panel',async()=>{
 const panel=await readFile(new URL('../source/floating-tablet.js',import.meta.url),'utf8');
 for(const action of ['navigate','bookmark','capture_visible','read_selection','read_page','click_visible','read_element','scroll_viewport','open_tab'])assert.ok(panel.includes("'"+action+"'"),action);
 for(const op of ['CONNECT','DISCONNECT','SHARE_SELECTION','APPROVE_BROWSER_SESSION','REVOKE_BROWSER_SESSION','STATUS'])assert.ok(panel.includes('LEEWAY_V2_'+op),op);
 assert.ok(!panel.includes('LeeWay Agent Tablet'));
});
test('PWA build includes scope, manifest, valid PNG dimensions and revisioned cache',async()=>{
 const target=await mkdtemp(join(tmpdir(),'leeway-pwa-'));
 const repeat=await mkdtemp(join(tmpdir(),'leeway-pwa-repeat-'));
 try{
  const build=fileURLToPath(new URL('../scripts/build-pwa.mjs',import.meta.url));
  const verify=fileURLToPath(new URL('../scripts/verify-pwa-build.mjs',import.meta.url));
  execFileSync(process.execPath,[build,target]);
  execFileSync(process.execPath,[verify,target]);
  execFileSync(process.execPath,[build,repeat]);
  execFileSync(process.execPath,[verify,repeat]);
  assert.deepEqual(await readFile(join(target,'integrity.sha256.json')),await readFile(join(repeat,'integrity.sha256.json')));
  const manifest=JSON.parse(await readFile(join(target,'manifest.webmanifest')));
  for(const key of ['id','start_url','scope'])assert.equal(manifest[key],'./');
  assert.equal(manifest.display,'standalone');
  for(const n of [192,512]){const bytes=await readFile(join(target,'icons','icon'+n+'.png'));assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10]);assert.equal(bytes.readUInt32BE(16),n);assert.equal(bytes.readUInt32BE(20),n);}
  const sw=await readFile(join(target,'sw.js'),'utf8');
  assert.ok(!sw.includes('__BUILD_HASH__'));assert.match(sw,/credentials:'omit'/);assert.match(sw,/permitted\.has\(event\.request\.url\)/);
  assert.equal(await readFile(join(target,'capability-health.js'),'utf8'),(await readFile(new URL('../source/capability-health.js',import.meta.url),'utf8')).replace(/\r\n?/g,'\n'));
  for(const file of ['index.html','styles.css','app.js','manifest.webmanifest','capability-health.js','sw.js'])assert.ok(!(await readFile(join(target,file))).includes(Buffer.from('\r\n')),file+' uses normalized LF');
 }finally{await rm(target,{recursive:true,force:true});await rm(repeat,{recursive:true,force:true});}
});
test('PWA artifact integrity rejects a changed built asset',async()=>{
 const target=await mkdtemp(join(tmpdir(),'leeway-pwa-tamper-'));
 try{
  const build=fileURLToPath(new URL('../scripts/build-pwa.mjs',import.meta.url));
  const verify=fileURLToPath(new URL('../scripts/verify-pwa-build.mjs',import.meta.url));
  execFileSync(process.execPath,[build,target]);
  await writeFile(join(target,'app.js'),'tampered');
  assert.throws(()=>execFileSync(process.execPath,[verify,target],{stdio:'pipe'}));
 }finally{await rm(target,{recursive:true,force:true});}
});
test('PWA build refuses source-tree output on every path separator',async()=>{
 const script=fileURLToPath(new URL('../scripts/build-pwa.mjs',import.meta.url));
 const root=join(dirname(script),'..');
 const segments=['source','pwa'];
 if(process.platform==='win32'||process.platform==='darwin')segments.push('SOURCE','PWA');
 for(const segment of segments){
  const target=join(root,segment,'.build-guard-'+process.pid);
  try{assert.throws(()=>execFileSync(process.execPath,[script,target],{stdio:'pipe'}));}
  finally{await rm(target,{recursive:true,force:true});}
 }
});
test('PWA does not synthesize authentication or collect tokens',async()=>{
 const app=await readFile(new URL('../pwa/app.js',import.meta.url),'utf8');
 assert.match(app,/no approved remote OAuth\/delegation transport/);
 assert.doesNotMatch(app,/localStorage|sessionStorage|postMessage\(|getUserMedia\(|getDisplayMedia\(|fetch\(/);
});
