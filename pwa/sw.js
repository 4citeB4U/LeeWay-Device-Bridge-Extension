/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.PWA
TAG: LEEWAY.BROWSER.PWA.OFFLINE.V1
WHAT = Cache versioned installation shell only.
WHY = Offline recovery without intercepting or persisting identity or private browser data.
WHO = Creator-authorized Device Bridge contributors.
WHERE = pwa/sw.js
WHEN = 2026-12-19
HOW = Explicit same-scope assets only; no credentialed or external request caching.
*/
'use strict';
const PREFIX='leeway-browser-pwa:'+self.registration.scope+':', CACHE=PREFIX+'__BUILD_HASH__';
const assets=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./capability-health.js','./icons/icon192.png','./icons/icon512.png'].map(path=>new URL(path,self.registration.scope).href);
const permitted=new Set(assets);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(assets.map(url=>new Request(url,{credentials:'omit',cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!permitted.has(event.request.url)||event.request.headers.has('authorization'))return;
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(event.request))||fetch(event.request)));
});
