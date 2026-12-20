/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.PWA
TAG: LEEWAY.BROWSER.PWA.CROSS_PLATFORM_INTEGRITY.V1
WHAT = Compare PWA build integrity manifests produced on each supported CI OS.
WHY = Fail when the same Git source creates different bytes across runner platforms.
WHO = Creator-authorized Device Bridge contributors.
WHERE = scripts/compare-pwa-integrity.mjs
WHEN = 2026-12-20
HOW = Require all three platform manifests and compare their deterministic JSON values.
*/
import {readdir,readFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
const root=resolve(process.argv[2]||'build/platform-integrity');
const expectedPlatforms=['macos-latest','ubuntu-latest','windows-latest'];
const found=[];
for(const dir of await readdir(root,{withFileTypes:true})){
 if(!dir.isDirectory())continue;
 const platform=expectedPlatforms.find(name=>dir.name===`leeway-pwa-integrity-${name}`);
 if(!platform)continue;
 const file=join(root,dir.name,'integrity.sha256.json');
 try{found.push({platform,manifest:JSON.parse(await readFile(file,'utf8'))});}catch{}
}
found.sort((a,b)=>a.platform.localeCompare(b.platform));
if(JSON.stringify(found.map(x=>x.platform))!==JSON.stringify(expectedPlatforms))throw Error('PWA_PLATFORM_MANIFESTS_INCOMPLETE:'+found.map(x=>x.platform).join(','));
const baseline=JSON.stringify(found[0].manifest);
for(const item of found.slice(1))if(JSON.stringify(item.manifest)!==baseline)throw Error('PWA_CROSS_PLATFORM_INTEGRITY_MISMATCH:'+item.platform);
console.log('PWA_CROSS_PLATFORM_INTEGRITY=PASS PLATFORMS='+expectedPlatforms.join(',')+' FILES='+Object.keys(found[0].manifest.files).length+' CACHE_REVISION='+found[0].manifest.cacheRevision);
