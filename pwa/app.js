/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.PWA
TAG: LEEWAY.BROWSER.PWA.CLIENT.V1
WHAT = Browser-local discovery, installation and truthful connection status.
WHY = Avoid unauthorized browser enrollment and misleading runtime status.
WHO = Creator-authorized Device Bridge contributors.
WHERE = pwa/app.js
WHEN = 2026-12-19
HOW = Feature detection and user-initiated install prompt; no OAuth token or cross-browser access.
*/
'use strict';
const byId=id=>document.getElementById(id);
const health=globalThis.LeewayCapabilityHealth;
const browser=health.detectBrowser(globalThis);
let prompt=null;
const standalone=()=>globalThis.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function render(){
  byId('browser').textContent=browser.brand+' · '+(browser.mobile?'Mobile':'Current browser')+' · '+(browser.secure?'Secure context':'Insecure context');
  health.render(byId('capabilities'),health.inspect(globalThis),x=>{byId('available').textContent=x.available;byId('attention').textContent=x.attention;});
}
function installStatus(){
  const installed=standalone();
  byId('install').disabled=installed;
  byId('install').textContent=installed?'PWA installed':'Download PWA';
  byId('install-message').textContent=installed?'Running in installed app mode.':prompt?'Ready to install in this browser.':'Use your browser’s install or Add to Home screen option when available.';
}
addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;installStatus();});
addEventListener('appinstalled',()=>{prompt=null;byId('install').disabled=true;byId('install').textContent='PWA installed';byId('install-message').textContent='Browser confirmed installation.';});
byId('connect').addEventListener('click',()=>{
  render();
  byId('connection-message').textContent='Current browser assessed. Connection blocked: no approved remote OAuth/delegation transport or verified native host in this web app.';
  byId('help').open=true;
});
byId('install').addEventListener('click',async()=>{
  if(prompt){
    const current=prompt;prompt=null;
    try{const result=await current.prompt();const choice=result?.outcome?result:await current.userChoice;byId('install-message').textContent=choice?.outcome==='accepted'?'Installation accepted by browser; waiting for confirmation.':'Installation not accepted.';}
    catch{byId('install-message').textContent='Installation prompt unavailable; use your browser menu.';}
  }else{
    byId('help').open=true;
    byId('instructions').textContent=/iPhone|iPad/.test(navigator.userAgent)?'In Safari, use Share → Add to Home Screen.':'Open this page in your normal browser, then use the browser menu → Install app or Add to Home screen. The available option depends on the browser.';
  }
});
render();installStatus();
if('serviceWorker' in navigator&&isSecureContext){
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{byId('install-message').textContent='Offline worker could not be registered. Check browser settings or reload.';});
}
