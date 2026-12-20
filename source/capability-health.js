/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION
TAG: LEEWAY.EXTENSION.CAPABILITY.HEALTH.V1
5WH:
WHAT = Describe browser capability availability and evidence-qualified health.
WHY = Separate exposed APIs from permission, exercise and independent verification.
WHO = Creator-authorized Device Bridge contributors.
WHERE = source/capability-health.js
WHEN = 2026-12-19
HOW = Read-only feature detection; no camera, microphone, storage writes or network calls.
LICENSE = Existing repository terms unchanged.
*/
(function (scope) {
  'use strict';
  const domains = [
    ['intelligence','Intelligence','✦','Web inference and language APIs',['ai','LanguageModel','Summarizer']],
    ['operations','Operations','⌘','Authorized tab, page and clipboard operations',['navigator.clipboard']],
    ['compute','Compute & GPU','▧','WebGPU, WebGL and WebAssembly compute',['navigator.gpu','WebGLRenderingContext','WebAssembly']],
    ['vision','Vision & Media','◉','Media capture, decoding and image processing',['navigator.mediaDevices.getUserMedia','VideoDecoder','createImageBitmap']],
    ['voice','Voice & Audio','◖','Speech synthesis, recognition and Web Audio',['speechSynthesis','SpeechRecognition','webkitSpeechRecognition','AudioContext']],
    ['rtc','RTC & Live','⇄','Real-time peer media and data channels',['RTCPeerConnection','WebSocket']],
    ['network','Networking','↗','Fetch, WebTransport and connections',['fetch','WebTransport','WebSocket']],
    ['storage','Storage & Files','▤','Origin storage, file selection and access',['indexedDB','navigator.storage','showOpenFilePicker']],
    ['hardware','Hardware APIs','◈','Permission-gated Bluetooth, USB, serial and HID',['navigator.bluetooth','navigator.usb','navigator.serial','navigator.hid']],
    ['skills','AI & Skills','✳','Hosted Agent Skills require authorized Runtime integration',[]],
    ['security','Security','◇','Secure context, cryptography and credentials',['crypto.subtle','PublicKeyCredential']],
    ['lifecycle','Lifecycle','⟳','Service worker and installation lifecycle',['navigator.serviceWorker','BeforeInstallPromptEvent']]
  ];
  const read = (env, path) => { try { return path.split('.').reduce((v, k) => v?.[k], env) != null; } catch { return false; } };
  const statusLabels=Object.freeze({operational:'Available and verified',available:'Available, not verified',unauthorized:'Unauthorized',unavailable:'Unavailable',degraded:'Degraded',not_configured:'Not configured',not_tested:'Not tested',stale:'Stale evidence'});
  function inspect(env, {extension = false, session = null, evidence = {}, now = Date.now()} = {}) {
    return domains.map(([id,label,icon,purpose,paths]) => {
      const exposed = paths.filter(path => read(env,path));
      if (id === 'operations' && extension) exposed.push('Extension action adapter');
      const proof = evidence[id];
      let state;
      if(proof?.configured===false||id==='skills'&&!proof)state='not_configured';
      else if(proof?.authorized===false)state='unauthorized';
      else if(proof?.available===false)state='unavailable';
      else if(proof?.degraded===true)state='degraded';
      else if(proof?.testedAt!=null&&proof?.maxAgeMs!=null&&Number.isFinite(Number(proof.maxAgeMs))){
        const at=typeof proof.testedAt==='number'?proof.testedAt:Date.parse(proof.testedAt);
        if(!Number.isFinite(at)||now-at>Number(proof.maxAgeMs)||at>now+60000)state='stale';
      }
      if(!state&&proof?.available===true&&proof?.authorized===true&&proof?.tested===true&&
        session?.connected===true&&session?.verified===true&&session?.approvalActive===true)state='operational';
      if(!state&&proof?.tested===false)state='not_tested';
      if(!state&&proof?.available===true)state='available';
      if(!state)state=exposed.length?'available':'unavailable';
      let detail={
        operational:'Authorized capability tested successfully; this is not a Veritas verdict',
        available:exposed.length?'API exposed; authorized operation is not verified':'Service reports available; operation is not verified',
        unauthorized:'Capability evidence reports authorization denied',
        unavailable:proof?.available===false?'Capability evidence reports unavailable':'No supported API detected in this browser context',
        degraded:'Capability evidence reports degraded service',
        not_configured:'Authorized integration is not configured',
        not_tested:exposed.length?'API exposed; operation has not been tested':'Capability has not been tested',
        stale:'Capability evidence has expired or has an invalid timestamp'
      }[state];
      if(proof?.source)detail+=' · Source: '+String(proof.source).slice(0,128);
      if(proof?.testedAt!=null){const at=typeof proof.testedAt==='number'?proof.testedAt:Date.parse(proof.testedAt);if(Number.isFinite(at))detail+=' · Evidence time: '+new Date(at).toISOString();}
      return {id,label,icon,purpose,exposed,state,status:statusLabels[state],detail};
    });
  }
  function detectBrowser(env) {
    const ua = env.navigator?.userAgent || '';
    // Product hints are local-only and can be reduced or spoofed by the browser.
    const brand = /Edg(?:A|iOS)?\//.test(ua) ? 'Edge' : /SamsungBrowser\//.test(ua) ? 'Samsung Internet' :
      /Firefox|FxiOS/.test(ua) ? 'Firefox' : /OPR\/|Opera/.test(ua) ? 'Opera' :
      /Chrome|CriOS/.test(ua) ? 'Chromium-compatible' : /Safari/.test(ua) ? 'Safari-compatible' : 'Browser';
    return {brand, mobile:/Android|iPhone|iPad|Mobile/.test(ua),secure: env.isSecureContext === true};
  }
  function render(container, rows, onSummary) {
    const d = container.ownerDocument;
    // Preserve open capability disclosure and focus on refresh.
    const open = new Set([...container.querySelectorAll('details[open]')].map(el => el.dataset.domain));
    const focused = container.querySelector('summary:focus')?.parentElement?.dataset.domain;
    container.replaceChildren();
    for (const row of rows) {
      const tile=d.createElement('details');tile.className='capability';tile.dataset.domain=row.id;tile.open=open.has(row.id);
      const summary=d.createElement('summary');summary.setAttribute('aria-label',row.label+': '+row.status+'. '+row.detail);
      const icon=d.createElement('span');icon.className='cap-icon';icon.textContent=row.icon;icon.setAttribute('aria-hidden','true');
      const label=d.createElement('span');label.className='cap-label';label.textContent=row.label;
      const dot=d.createElement('span');dot.className='dot '+row.state;dot.setAttribute('aria-hidden','true');
      const detail=d.createElement('p');detail.textContent=row.purpose+'. '+row.detail+'.'+(row.exposed.length?' '+row.exposed.join(', '):'');
      summary.append(icon,dot,label);tile.append(summary,detail);container.append(tile);
      if (focused===row.id) summary.focus();
    }
    onSummary?.({available:rows.filter(r=>r.state==='available'||r.state==='operational').length,attention:rows.filter(r=>r.state!=='available'&&r.state!=='operational').length});
  }
  const contract=Object.freeze({inspect,detectBrowser,render});
  scope.LeewayCapabilityHealth=contract;
  if(typeof module!=='undefined'&&module.exports)module.exports=contract;
})(globalThis);
