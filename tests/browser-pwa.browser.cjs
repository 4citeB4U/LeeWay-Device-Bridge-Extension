/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.PWA
TAG: LEEWAY.BROWSER.PWA.CHROMIUM.SMOKE.V1
WHAT = Exercise mobile PWA, offline recovery and extension worker in Chromium.
WHY = Validate actual browser behavior separately from native host fixtures.
WHO = Creator-authorized Device Bridge contributors.
WHERE = tests/browser-pwa.browser.cjs
WHEN = 2026-12-19
HOW = Temporary isolated browser and local HTTP test server; no live device execution.
*/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const http=require('node:http');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const evidence=process.env.LEEWAY_BROWSER_EVIDENCE_DIR?path.resolve(process.env.LEEWAY_BROWSER_EVIDENCE_DIR):null;
if(evidence)fs.mkdirSync(evidence,{recursive:true});
const build=fs.mkdtempSync(path.join(os.tmpdir(),'leeway-browser-test-'));
execFileSync(process.execPath,[path.join(root,'scripts/build-pwa.mjs'),build]);
fs.writeFileSync(path.join(build,'fixture.html'),'<!doctype html><html><body><p>Browser operation fixture</p></body></html>');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(build,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(build+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
 const mobileDir=fs.mkdtempSync(path.join(os.tmpdir(),'leeway-pwa-mobile-'));
 const ctx=await chromium.launchPersistentContext(mobileDir,{channel:'chromium',headless:true,args:['--no-sandbox'],viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=ctx.pages()[0]||await ctx.newPage();let errs=[];page.on('pageerror',e=>errs.push(String(e)));
 await page.goto(origin+'/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 assert.equal(await page.locator('.capability').count(),12);
 assert.equal(await page.locator('.operational').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.locator('.capability').nth(2).locator('summary').click();
 assert.equal(await page.locator('.capability').nth(2).getAttribute('open'),'');
 await page.locator('#connect').click();
 assert.match(await page.locator('#connection-message').innerText(),/Connection blocked/);
 await page.screenshot({path:path.join(evidence||build,'mobile.png'),fullPage:true});
 const manifest=await page.evaluate(()=>fetch('./manifest.webmanifest').then(r=>r.json()));assert.equal(manifest.display,'standalone');
 const session=await ctx.newCDPSession(page);
 const errors=await session.send('Page.getInstallabilityErrors');
 console.log('CHROMIUM_INSTALLABILITY_ERRORS='+JSON.stringify(errors.installabilityErrors));
 assert.equal(errors.installabilityErrors.length,0);
 await ctx.setOffline(true);await page.reload();assert.equal(await page.locator('.capability').count(),12);assert.match(await page.locator('h1').innerText(),/LeeWay Universal/);
 assert.deepEqual(errs,[]);console.log('PWA MOBILE UI + MANIFEST + DISCLOSURE + NEGATIVE CONNECTION + OFFLINE=PASS');
 await ctx.close();fs.rmSync(mobileDir,{recursive:true,force:true});
 const browser=await chromium.launch({channel:'chromium',headless:true,args:['--no-sandbox']});
 const desktop=await browser.newContext({viewport:{width:1280,height:800}});
 const dp=await desktop.newPage();await dp.goto(origin+'/');assert.equal(await dp.locator('.capability').count(),12);assert.equal(await dp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 // Real Chromium page context; native protocol fixture, not a live host.
 await dp.goto(origin+'/fixture.html');
 await dp.evaluate(()=>{window.LeewayExtensionV2={call:async(path,req)=>{window.requests.push(req.type);if(req.type==='LEEWAY_V2_CONNECT'){window.connected=true;return {ok:true,result:{connected:true,verified:true,approvalActive:false}}} if(req.type==='LEEWAY_V2_DISCONNECT'){window.connected=false;return {ok:true,result:{connected:false,verified:false}}} if(req.type==='LEEWAY_V2_STATUS')return {ok:true,result:{connected:window.connected,verified:window.connected,approvalActive:false}};return {ok:false,error:'FIXTURE_DENIAL'};}};window.__LEEWAY_COURIER_V2__={};window.requests=[];window.connected=false;const nativeAttach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(init){return nativeAttach.call(this,{...init,mode:'open'});};});
 await dp.addScriptTag({path:path.join(root,'source/capability-health.js')});await dp.addScriptTag({path:path.join(root,'source/floating-tablet.js')});
 const panel=dp.locator('[data-leeway-extension-v2]');
 assert.equal(await panel.locator('.capability').count(),12);
 await panel.getByRole('button',{name:'Connect',exact:true}).click();
 await panel.getByRole('button',{name:'Disconnect',exact:true}).waitFor();
 await panel.getByRole('button',{name:'Disconnect',exact:true}).click();await panel.getByRole('button',{name:'Connect',exact:true}).waitFor();
 await panel.locator('#diagnostics > summary').click();
 for(const label of ['Share selected text','Approve browser session','Revoke browser approval','Navigate','Copy selection','Copy page text','Capture visible page','Bookmark page','Click visible element','Read selected element','Scroll down','Scroll up','Open URL in new tab'])assert.ok(await panel.getByRole('button',{name:label,exact:true}).isVisible(),label);
 await panel.getByRole('button',{name:'Approve browser session'}).click();
 await panel.getByText('FIXTURE_DENIAL',{exact:true}).waitFor();
 await panel.locator('#diagnostics > summary').click();
 await dp.screenshot({path:path.join(evidence||build,'panel.png'),fullPage:true});
 await panel.getByRole('button',{name:'Close LeeWay panel'}).click();assert.equal(await panel.count(),0);
 console.log('CHROMIUM EXTENSION PANEL CONNECT/DISCONNECT + ALL LEGACY OPERATIONS + DENIAL + CLOSE=PASS (fixture transport)');
 await desktop.close();await browser.close();
 // Load actual unpacked MV3, verify service worker registration.
 const ext=path.join(root,'source');const dir=fs.mkdtempSync(path.join(os.tmpdir(),'leeway-extension-'));
 const real=await chromium.launchPersistentContext(dir,{channel:'chromium',headless:true,args:['--no-sandbox','--disable-extensions-except='+ext,'--load-extension='+ext]});
 const worker=real.serviceWorkers()[0]||await real.waitForEvent('serviceworker',{timeout:12000});
 const status=await worker.evaluate(()=>globalThis.LeewayExtensionBackground?.status());
 assert.equal(status.connected,false);assert.equal(status.verified,false);assert.equal(status.approvalActive,false);
 console.log('UNPACKED MV3 WORKER LOAD + DEFAULT FAIL-CLOSED=PASS '+worker.url());await real.close();fs.rmSync(dir,{recursive:true,force:true});
})().then(()=>{server.close();fs.rmSync(build,{recursive:true,force:true});}).catch(e=>{console.error(e);server.close();fs.rmSync(build,{recursive:true,force:true});process.exit(1)});
