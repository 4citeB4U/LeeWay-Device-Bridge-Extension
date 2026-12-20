/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.DEVICE_BRIDGE.BROWSER_EXTENSION.PWA
TAG: LEEWAY.BROWSER.PWA.BUILD.V1
WHAT = Generate a deterministic self-contained PWA distribution.
WHY = Keep shared capability definitions and cache revisions in sync.
WHO = Creator-authorized Device Bridge contributors.
WHERE = scripts/build-pwa.mjs
WHEN = 2026-12-19
HOW = Copy fixed source files to a caller-selected directory; hash content for cache revision.
*/
import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,join,resolve,relative,sep,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const target=resolve(process.argv[2]||join(root,'build','pwa'));
const check=relative(root,target);
const caseInsensitive=process.platform==='win32'||process.platform==='darwin';
const normalizedCheck=caseInsensitive?check.toLowerCase():check;
const inside=(parent)=>{const value=caseInsensitive?parent.toLowerCase():parent;return normalizedCheck===value||normalizedCheck.startsWith(value+sep);};
if(!check||!isAbsolute(check)&&(inside('pwa')||inside('source')))throw Error('Refusing to overwrite source');
await mkdir(target,{recursive:true});
const files=['index.html','styles.css','app.js','manifest.webmanifest','icons/icon192.png','icons/icon512.png'];
const hash=createHash('sha256');
const normalizeText=buffer=>Buffer.from(buffer.toString('utf8').replace(/\r\n?/g,'\n'),'utf8');
for(const file of files){
 const from=join(root,'pwa',file);const to=join(target,file);await mkdir(dirname(to),{recursive:true});
 const source=await readFile(from);const bytes=file.endsWith('.png')?source:normalizeText(source);
 await writeFile(to,bytes);hash.update(file).update(bytes);
}
const capability=normalizeText(await readFile(join(root,'source','capability-health.js')));
await writeFile(join(target,'capability-health.js'),capability);hash.update(capability);
const worker=normalizeText(await readFile(join(root,'pwa','sw.js'))).toString('utf8');hash.update(worker);
const revision=hash.digest('hex').slice(0,24);
await writeFile(join(target,'sw.js'),worker.replace('__BUILD_HASH__',revision));
const outputFiles=[...files,'capability-health.js','sw.js'];
const integrity={schema:'leeway.browser-pwa-integrity.v1',algorithm:'sha256',cacheRevision:revision,files:{}};
for(const file of outputFiles)integrity.files[file]=createHash('sha256').update(await readFile(join(target,file))).digest('hex');
await writeFile(join(target,'integrity.sha256.json'),JSON.stringify(integrity,null,2)+'\n');
console.log('PWA_BUILD='+target+' CACHE_REVISION='+revision);
