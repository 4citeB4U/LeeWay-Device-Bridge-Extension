/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.PWA
TAG: LEEWAY.BROWSER.PWA.INTEGRITY.V1
WHAT = Verify every file in a built PWA candidate against its SHA-256 manifest.
WHY = Catch corruption or incomplete artifact transfer before upload or publication.
WHO = Creator-authorized Device Bridge contributors.
WHERE = scripts/verify-pwa-build.mjs
WHEN = 2026-12-20
HOW = Verify exact relative paths, the pinned file set and SHA-256 bytes.
*/
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {join,resolve,sep} from 'node:path';
const root=resolve(process.argv[2]||'build/pwa');
const manifest=JSON.parse(await readFile(join(root,'integrity.sha256.json'),'utf8'));
if(manifest.schema!=='leeway.browser-pwa-integrity.v1'||manifest.algorithm!=='sha256'||!/^[a-f0-9]{24}$/.test(manifest.cacheRevision))throw Error('PWA_INTEGRITY_MANIFEST_INVALID');
const expected=['index.html','styles.css','app.js','manifest.webmanifest','icons/icon192.png','icons/icon512.png','capability-health.js','sw.js'];
if(JSON.stringify(Object.keys(manifest.files))!==JSON.stringify(expected))throw Error('PWA_INTEGRITY_FILE_SET_INVALID');
for(const file of expected){
 const path=resolve(root,...file.split('/'));
 if(path!==root+sep+file.split('/').join(sep))throw Error('PWA_INTEGRITY_PATH_INVALID:'+file);
 const actual=createHash('sha256').update(await readFile(path)).digest('hex');
 if(actual!==manifest.files[file])throw Error('PWA_INTEGRITY_MISMATCH:'+file);
}
const worker=await readFile(join(root,'sw.js'),'utf8');
if(worker.includes('__BUILD_HASH__')||!worker.includes(manifest.cacheRevision))throw Error('PWA_CACHE_REVISION_MISMATCH');
console.log('PWA_INTEGRITY=PASS FILES='+expected.length+' CACHE_REVISION='+manifest.cacheRevision);
