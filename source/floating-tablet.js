/* LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION
TAG: LEEWAY.EXTENSION.V2.FLOATING.TABLET
5WH:
WHAT = Show the compact browser extension control surface for an enrolled Device Bridge native host.
WHY = Require visible human interaction before any content leaves the tab.
WHO = Creator-authorized Device Bridge contributors.
WHERE = source/floating-tablet.js.
WHEN = 2026-11-16; UI revision 2026-12-19.
HOW = Closed-shadow dashboard with evidence-based capability status and expandable existing operations.
LICENSE = Existing repository terms; no new license asserted.
*/
(function (scope) {
  'use strict';
  if (scope.__LEEWAY_TABLET_V2__) { scope.__LEEWAY_TABLET_V2__.remove(); scope.__LEEWAY_TABLET_V2__ = null; return; }
  if (!scope.LeewayExtensionV2 || !scope.__LEEWAY_COURIER_V2__) return;
  const document = scope.document;
  const host = document.createElement('div');
  host.setAttribute('data-leeway-extension-v2', '');
  Object.assign(host.style, { position:'fixed', right:'16px', bottom:'16px', zIndex:'2147483647' });
  const root = host.attachShadow({ mode:'closed' });
  const styles = document.createElement('style');
  styles.textContent = `:host{all:initial}section{width:384px;max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;padding:18px;background:#10151e;color:#f4f6fa;font:13px/1.45 system-ui,sans-serif;border:1px solid #364154;border-radius:18px;box-shadow:0 10px 35px #0008;color-scheme:dark}h2{font:650 17px/1.3 system-ui;margin:0 42px 4px 0}p{margin:6px 0 12px}button,input{border:1px solid #526078;background:#182230;color:#fff;border-radius:8px;padding:8px 10px;cursor:pointer;margin:3px;font:inherit}input{width:calc(100% - 12px);box-sizing:border-box;cursor:text}button:hover,button:focus-visible{background:#35445a}button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #d9b86c;outline-offset:2px}small{display:block;color:#b3bed0}#status{min-height:24px;overflow-wrap:anywhere}#close{float:right;margin:0}#preview{display:none;max-width:100%;margin-top:8px;border:1px solid #5d6c85;border-radius:6px}#connection{border:1px solid #364154;border-radius:12px;padding:12px;margin:14px 0;background:#182230}#toggle{margin:4px 0 0;width:100%;background:#d9b86c;color:#10151e;font-weight:700}#toggle:disabled{opacity:.65;cursor:wait}#summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}.metric{background:#182230;border-radius:9px;padding:9px;overflow-wrap:anywhere}.metric strong{display:block;font-size:14px}.metric small{font-size:11px}h3{font-size:12px;color:#d9b86c;margin:16px 0 8px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.capability{background:#182230;border:1px solid #364154;border-radius:8px;min-width:0}.capability summary{list-style:none;cursor:pointer;text-align:center;padding:8px 3px;position:relative}.capability summary::-webkit-details-marker{display:none}.cap-icon{display:block;color:#d9b86c;font-size:19px}.cap-label{display:block;font-size:10px;overflow-wrap:anywhere;min-height:27px}.dot{position:absolute;top:7px;right:7px;width:7px;height:7px;background:#78879a;border-radius:50%}.dot.operational{background:#65d6a0}.dot.available{background:#75baff}.dot.unauthorized,.dot.unavailable{background:#ef7b85}.dot.degraded,.dot.stale{background:#e2ad57}.capability[open]{grid-column:span 2}.capability p{font-size:11px;padding:0 8px;color:#c2cede;overflow-wrap:anywhere}.legend{font-size:10px;margin-top:8px}#diagnostics{margin:14px 0;color:#d9b86c}#diagnostics summary{cursor:pointer;padding:8px 0}#diagnostics small{margin:6px 0;color:#bbc6d7}footer{margin-top:12px;text-align:center;color:#8e9bad;font-size:11px}@media(max-width:360px){section{padding:12px}.grid{gap:4px}.cap-label{font-size:9px}}`;
  const panel = document.createElement('section'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'LeeWay Universal Browser Extension');
  const close = document.createElement('button'); close.textContent = '×'; close.id = 'close'; close.setAttribute('aria-label','Close LeeWay panel');
  const title = document.createElement('h2'); title.textContent = 'LeeWay Universal Browser Extension';
  const context = document.createElement('small'); context.textContent = 'Browser projection · Device Bridge';
  const status = document.createElement('p'); status.id = 'status'; status.setAttribute('role','status'); status.textContent = 'Checking connection…';
  const connect = document.createElement('button'); connect.id='toggle'; connect.textContent = 'Connect'; connect.disabled=true;
  const connection = document.createElement('div'); connection.id='connection';
  const connectionLabel=document.createElement('strong');connectionLabel.textContent='Not connected';
  connection.append(connectionLabel,status,connect);
  const metrics=document.createElement('div');metrics.id='summary';
  function metric(label,value) { const item=document.createElement('div');item.className='metric';const name=document.createElement('small');name.textContent=label;const val=document.createElement('strong');val.textContent=value;item.append(name,val);metrics.append(item);return val; }
  const available=metric('Available domains','—'),attention=metric('Need attention','—'),identity=metric('Identity authority','Zitadel · unverified'),transport=metric('Transport','Native host · offline');
  const healthTitle=document.createElement('h3');healthTitle.textContent='Capability health';
  const grid=document.createElement('div');grid.className='grid';
  const legend=document.createElement('small');legend.className='legend';legend.textContent='Green: available and verified · Blue: available, unverified · Amber: degraded or stale · Red: unauthorized or unavailable · Gray: not configured or not tested';
  const diagnostics=document.createElement('details');diagnostics.id='diagnostics';
  const diagnosisTitle=document.createElement('summary');diagnosisTitle.textContent='Browser operations & diagnostics';diagnostics.append(diagnosisTitle);
  const footer=document.createElement('footer');footer.textContent='Powered by LeeWay Device Bridge';
  const share = document.createElement('button'); share.textContent = 'Share selected text';
  const browser = document.createElement('small'); browser.textContent = 'Browser actions are explicit and local to this tab.';
  const url = document.createElement('input'); url.type = 'url'; url.placeholder = 'https://example.com'; url.setAttribute('aria-label','Navigation URL');
  const navigate = document.createElement('button'); navigate.textContent = 'Navigate';
  const copySelection = document.createElement('button'); copySelection.textContent = 'Copy selection';
  const copyPage = document.createElement('button'); copyPage.textContent = 'Copy page text';
  const screenshot = document.createElement('button'); screenshot.textContent = 'Capture visible page';
  const bookmark = document.createElement('button'); bookmark.textContent = 'Bookmark page';
  const selector = document.createElement('input'); selector.placeholder = 'CSS selector (approval required)'; selector.setAttribute('aria-label','CSS selector');
  const arm = document.createElement('button'); arm.textContent = 'Approve browser session';
  const revoke = document.createElement('button'); revoke.textContent = 'Revoke browser approval';
  const clickVisible = document.createElement('button'); clickVisible.textContent = 'Click visible element';
  const readElement = document.createElement('button'); readElement.textContent = 'Read selected element';
  const scrollDown = document.createElement('button'); scrollDown.textContent = 'Scroll down';
  const scrollUp = document.createElement('button'); scrollUp.textContent = 'Scroll up';
  const openTab = document.createElement('button'); openTab.textContent = 'Open URL in new tab';
  const preview = document.createElement('img'); preview.id = 'preview'; preview.alt = 'Captured visible page';
  const hint = document.createElement('small'); hint.textContent = 'Nothing is monitored or transmitted without an explicit button press.';
  diagnostics.append(share,browser,arm,revoke,url,navigate,openTab,copySelection,copyPage,screenshot,bookmark,selector,clickVisible,readElement,scrollUp,scrollDown,preview,hint);
  panel.append(close,title,context,connection,metrics,healthTitle,grid,legend,diagnostics,footer); root.append(styles,panel);
  document.documentElement.appendChild(host);
  scope.__LEEWAY_TABLET_V2__ = host;
  function send(type,payload) {
    return scope.LeewayExtensionV2.call('runtime.sendMessage',{type,payload});
  }
  let current=null, operationEvidence={}, busy=false, closed=false;
  const health=scope.LeewayCapabilityHealth;
  function renderStatus(result) {
    current=result?.connected===true&&result?.verified===true?result:null;
    if(!current?.approvalActive)operationEvidence={};
    connectionLabel.textContent=current?'Native host authenticated':'Not connected';
    connect.textContent=current?'Disconnect':'Connect';
    transport.textContent=current?'Native host · connected':'Native host · offline';
    identity.textContent='Zitadel · issuer unverified';
    if(health)health.render(grid,health.inspect(scope,{extension:true,session:current,evidence:operationEvidence}),s=>{available.textContent=s.available;attention.textContent=s.attention;});
  }
  function show(text) { status.textContent = text; }
  async function refresh() {
    try { const response=await send('LEEWAY_V2_STATUS');if(closed)return;if(!response?.ok)throw new Error(response?.error||'Status unavailable');renderStatus(response.result); }
    catch(e){if(!closed){renderStatus(null);show(String(e.message||e));}}
    finally {if(!closed&&!busy)connect.disabled=false;}
  }
  function outcome(response,success) {
    if (response?.ok) show(success);
    else show(response?.error || 'Request denied');
  }
  async function browserAction(action, extra = {}) {
    const response = await send('LEEWAY_V2_BROWSER_ACTION',{action,operationId:crypto.randomUUID(),...extra});
    if (!response?.ok) throw new Error(response?.error || 'Browser action denied');
    operationEvidence.operations={configured:true,available:true,authorized:true,tested:true,testedAt:Date.now(),maxAgeMs:300000,source:'local browser action result'};
    await refresh();
    return response.result;
  }
  async function approveSession() { const response = await send('LEEWAY_V2_APPROVE_BROWSER_SESSION',{}); if (!response?.ok) throw new Error(response?.error || 'Approval unavailable'); show('Browser session approved for 12 hours.'); await refresh(); }
  async function copyResult(action, extra = {}) {
    show(action === 'read_page' ? 'Reading page text…' : 'Reading selection…');
    const result = await browserAction(action, extra);
    await navigator.clipboard.writeText(result.text);
    show(result.truncated ? 'Copied bounded page text (truncated at 256 KiB).' : 'Copied to clipboard.');
  }
  close.addEventListener('click',()=>{closed=true;host.remove();scope.__LEEWAY_TABLET_V2__=null;});
  connect.addEventListener('click',async()=>{
    if(busy)return;busy=true;connect.disabled=true;
    const disconnecting=Boolean(current);operationEvidence={};show(disconnecting?'Disconnecting…':'Connecting to enrolled native host…');
    try{const response=await send(disconnecting?'LEEWAY_V2_DISCONNECT':'LEEWAY_V2_CONNECT');outcome(response,disconnecting?'Disconnected':'Native handshake accepted; not Veritas clearance');}
    catch(e){show(String(e.message||e));}
    finally{busy=false;await refresh();}
  });
  share.addEventListener('click',async()=>{
    let payload;
    try{payload=scope.__LEEWAY_COURIER_V2__.selectedExcerpt();}
    catch(e){show('Select text on this page before sharing.');return;}
    show('Submitting selected text…');
    try{outcome(await send('LEEWAY_V2_SHARE_SELECTION',payload),'Native host acknowledged receipt (not a Veritas verdict)');}
    catch(e){show(String(e.message||e));}
  });
  navigate.addEventListener('click',async()=>{try{show('Navigating…');const result=await browserAction('navigate',{url:url.value.trim()});show(`Navigated to ${result.url}`);}catch(e){show(String(e.message||e));}});
  copySelection.addEventListener('click',()=>copyResult('read_selection').catch(e=>show(String(e.message||e))));
  copyPage.addEventListener('click',()=>copyResult('read_page').catch(e=>show(String(e.message||e))));
  screenshot.addEventListener('click',async()=>{try{show('Capturing visible page…');const result=await browserAction('capture_visible');preview.src=result.dataUrl;preview.style.display='block';show('Visible page captured locally.');}catch(e){show(String(e.message||e));}});
  bookmark.addEventListener('click',async()=>{try{show('Creating bookmark…');await browserAction('bookmark');show('Bookmark created.');}catch(e){show(String(e.message||e));}});
  arm.addEventListener('click',()=>approveSession().catch(e=>show(String(e.message||e))));
  revoke.addEventListener('click',async()=>{const response=await send('LEEWAY_V2_REVOKE_BROWSER_SESSION',{});show(response?.ok?'Browser approval revoked.':(response?.error||'Revoke failed'));await refresh();});
  clickVisible.addEventListener('click',async()=>{try{show('Clicking approved visible element…');const result=await browserAction('click_visible',{selector:selector.value});show(`Clicked ${result.result?.tag || 'element'}.`);}catch(e){show(String(e.message||e));}});
  readElement.addEventListener('click',()=>copyResult('read_element',{selector:selector.value}).catch(e=>show(String(e.message||e))));
  scrollUp.addEventListener('click',()=>browserAction('scroll_viewport',{direction:'up',amount:600}).then(()=>show('Scrolled up.')).catch(e=>show(String(e.message||e))));
  scrollDown.addEventListener('click',()=>browserAction('scroll_viewport',{direction:'down',amount:600}).then(()=>show('Scrolled down.')).catch(e=>show(String(e.message||e))));
  openTab.addEventListener('click',async()=>{try{show('Opening approved URL…');const result=await browserAction('open_tab',{url:url.value.trim()});show(`Opened ${result.url}`);}catch(e){show(String(e.message||e));}});
  const clock=scope.setInterval(()=>{if(!host.isConnected){closed=true;scope.clearInterval(clock);return;}if(!busy)refresh();},4000);
  refresh().then(()=>{if(!closed)show(current?'Connected to native host':'Connect to an enrolled browser host.');});
})(typeof window !== 'undefined' ? window : globalThis);
