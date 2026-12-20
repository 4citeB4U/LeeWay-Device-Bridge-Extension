/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.PWA
TAG: LEEWAY.BROWSER.PWA.COMPATIBILITY.V1
WHAT = Exercise the PWA shell in Chromium, Firefox and WebKit browser engines.
WHY = Detect cross-engine layout, interaction and offline-shell regressions.
WHO = Creator-authorized Device Bridge contributors.
WHERE = tests/browser-pwa.compatibility.cjs
WHEN = 2026-12-20
HOW = Local HTTP secure-context server, installed Playwright browser engines, no remote identity or device calls.
*/
'use strict';
const {chromium,firefox,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const http=require('node:http');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const build=fs.mkdtempSync(path.join(os.tmpdir(),'leeway-pwa-compat-'));
execFileSync(process.execPath,[path.join(root,'scripts/build-pwa.mjs'),build]);
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(build,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(build+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 for(const [name,engine] of [['CHROMIUM',chromium],['FIREFOX',firefox],['WEBKIT',webkit]]){
  const browser=await engine.launch({headless:true});
  try{
   const mobileEmulation=name==='CHROMIUM'||name==='WEBKIT';
   const context=await browser.newContext({viewport:{width:390,height:844},isMobile:mobileEmulation,hasTouch:mobileEmulation});
   const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(String(error)));
   await page.goto(origin+'/');
   await page.waitForFunction(()=>navigator.serviceWorker?.controller!==null,{timeout:10000});
   assert.equal(await page.locator('.capability').count(),12,name+' indicator count');
   assert.equal(await page.locator('.operational').count(),0,name+' false green');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name+' mobile overflow');
   const manifest=await page.evaluate(()=>fetch('./manifest.webmanifest').then(response=>{if(!response.ok)throw Error('manifest unavailable');return response.json();}));
   assert.equal(manifest.display,'standalone',name+' manifest');
   await page.locator('.capability').nth(2).locator('summary').click();
   assert.equal(await page.locator('.capability').nth(2).getAttribute('open'),'',name+' disclosure');
   await page.locator('#connect').click();
   assert.match(await page.locator('#connection-message').innerText(),/Connection blocked/,name+' fail-closed status');
   await page.setViewportSize({width:1280,height:800});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name+' desktop overflow');
   await page.setViewportSize({width:390,height:844});
   const state=await page.evaluate(async()=>({controller:navigator.serviceWorker.controller?.state,cached:Boolean(await caches.match(location.href))}));
   assert.equal(state.controller,'activated',name+' service worker activation');
   assert.equal(state.cached,true,name+' shell cache entry');
   let webkitOriginStopped=false;
   if(name==='WEBKIT'){
    const port=server.address().port;
    server.closeAllConnections();
    await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
    webkitOriginStopped=true;
    console.log('WEBKIT ORIGIN=STOPPED_FOR_OFFLINE_TEST');
   }else await context.setOffline(true);
   const offlineShell=await page.evaluate(async()=>{const response=await fetch('./');return {ok:response.ok,text:await response.text()};});
   assert.equal(offlineShell.ok,true,name+' offline cached fetch');
   assert.match(offlineShell.text,/LeeWay Universal/,name+' offline shell content');
   await page.reload();
   assert.equal(await page.locator('.capability').count(),12,name+' offline reload');
   if(webkitOriginStopped){
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(new URL(origin).port,'127.0.0.1',resolve);});
    console.log('WEBKIT OFFLINE_FETCH_AND_RELOAD=PASS (origin stopped; service worker served cached shell)');
   }else console.log(name+' OFFLINE_FETCH_AND_RELOAD=PASS');
   assert.deepEqual(errors,[],name+' page errors');
   console.log(name+' PWA MOBILE/DESKTOP/MANIFEST/DISCLOSURES/FAIL-CLOSED=PASS');
   await context.close();
  }finally{await browser.close();}
 }
})().then(()=>server.close()).catch(error=>{console.error(error);server.close();process.exitCode=1;}).finally(()=>fs.rmSync(build,{recursive:true,force:true}));
