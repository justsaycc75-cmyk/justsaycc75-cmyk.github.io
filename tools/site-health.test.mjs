import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=(await fs.readFile(new URL('./site-health.mjs',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
const image=(url,{visible=true,width=300,height=170,loaded=false}={})=>({src:url,currentSrc:url,complete:true,naturalWidth:loaded?1200:0,alt:'Photo',checkVisibility:()=>visible,getBoundingClientRect:()=>({width,height})});
async function audit(images,statuses=[],{url='https://justsaycc75-cmyk.github.io/',decoded=false,retries=[],links=[],linkStatuses=[]}={}){
 let report;
 const requests=[];
 const handlers={};
 const document={title:'Test site',images,querySelectorAll:selector=>selector==='a[href]'?links.map(href=>({href,getAttribute:()=>href})):[],documentElement:{scrollWidth:1440},body:{innerText:''}};
 const page={request:{get:async url=>{requests.push(url);const [code,mime='image/webp']=retries.shift()??[503];return{ok:()=>code>=200&&code<300,headers:()=>({'content-type':mime}),body:async()=>Buffer.from('test'),dispose:async()=>{}}}},on:(name,fn)=>handlers[name]=fn,goto:async()=>{for(const [url,status,type='image'] of statuses)handlers.response({url:()=>url,status:()=>status,request:()=>({resourceType:()=>type})});return{status:()=>200}},waitForTimeout:async()=>{},waitForFunction:async fn=>{if(!fn())throw Error('not settled')},locator:()=>({evaluateAll:async()=>{}}),evaluate:async(fn,arg)=>arg!==undefined?decoded:fn(),setViewportSize:async()=>{},screenshot:async()=>{}};
 const context={document,innerWidth:1440,URL,Map,Set,AbortSignal,fetch:async()=>{const status=linkStatuses.shift()??200;return{status,ok:status>=200&&status<300,body:null}},process:{env:{AUDIT_MODE:links.length?'full':'hourly',SITE_URL:url}},console:{log:()=>{}},chromium:{launch:async()=>({newContext:async()=>({newPage:async()=>page}),close:async()=>{}})},fs:{mkdir:async()=>{},writeFile:async(name,data)=>{if(name.endsWith('report.json'))report=JSON.parse(data)}}};
 await vm.runInNewContext('(async()=>{'+source+'})()',context);
 return {...report,requests};
}
let r=await audit([image('',{visible:false}),image('https://counter.example/pixel',{visible:false,width:1,height:1}),image('https://example.com/photo',{loaded:true})]);
assert.equal(r.errors,0);assert.equal(r.warnings,0);
r=await audit([image('https://photo.example/golf')],[['https://photo.example/golf',403]]);
assert.equal(r.errors,0);assert(r.findings.some(f=>f.detail.startsWith('External image could not be verified:')));
for(const url of ['https://justsaycc75-cmyk.github.io/missing.jpg','https://photo.example/missing.jpg']){
 r=await audit([image(url)],[[url,404]]);assert(r.errors>0,url+' must still fail');
}
r=await audit([image('')]);assert.equal(r.errors,1,'visible empty image must still fail');
console.log('Passed: hidden placeholders, tracking pixels, healthy photos, remote access failures, local/remote 404s, visible empty images');
r=await audit([image('https://justsaycc75-cmyk.github.io/loading.jpg')],[],{decoded:true});
assert.equal(r.errors,0,'a gallery photo that decodes on recheck is healthy');
r=await audit([image('https://justsaycc75-cmyk.github.io/corrupt.jpg')]);
assert.equal(r.errors,1,'a photo that fails to decode still fails');
const story='https://justsaycc75-cmyk.github.io/journal-stories/day-003.json';
for(const path of ['journal-story-editor.html','world-cruise-journal.html']){
 const url='https://justsaycc75-cmyk.github.io/'+path+'?day=3';
 assert.equal((await audit([],[[story,404]],{url})).errors,0,'unwritten story is expected');
 assert.equal((await audit([],[[story,500]],{url})).errors,1,'story server failure still fails');
 assert.equal((await audit([],[[story.replace('003','006'),404]],{url})).errors,1,'unrelated missing file still fails');
}
assert.equal((await audit([],[[story,404]])).errors,1,'404 outside the journal still fails');
console.log('Passed: gallery load race, decode failure, expected empty stories, unexpected 404 and 500');

const local='https://justsaycc75-cmyk.github.io/photo.webp';
r=await audit([image(local)],[[local,503]],{retries:[[503],[200]],decoded:true});
assert.equal(r.errors,0);assert.equal(r.warnings,1);assert.deepEqual(r.requests,[local,local]);
assert(r.findings.some(f=>f.detail.includes('recovered on retry')));
r=await audit([image(local)],[[local,503]],{retries:[[503],[503]]});
assert.equal(r.errors,1);assert.deepEqual(r.requests,[local,local]);
r=await audit([image(local)],[[local,502]],{retries:[[200],[200]],decoded:false});
assert.equal(r.errors,1,'a 200 with corrupt image bytes still fails');
r=await audit([image(local)],[[local,504]],{retries:[[200,'text/html'],[200,'text/html']],decoded:true});
assert.equal(r.errors,1,'a 200 HTML error page is not an image');
r=await audit([image(local)],[[local,404]],{retries:[[200]],decoded:true});
assert(r.errors>0);assert.equal(r.requests.length,0);
for(const type of ['document','script','fetch']){
 r=await audit([],[[local,503,type]],{retries:[[200]],decoded:true});
 assert.equal(r.errors,1);assert.equal(r.requests.length,0);
}
r=await audit([], [['https://photo.example/photo.webp',503]], {retries:[[200]],decoded:true});
assert.equal(r.errors,0);assert.equal(r.warnings,1);assert.equal(r.requests.length,0);
console.log('Passed: exact URL retries, persistent 503, corrupt and wrong-type 200s, strict local 404 and non-image 503s, remote warnings');

r=await audit([],[],{links:[local],linkStatuses:[503],retries:[[200]],decoded:true});
assert.equal(r.errors,0);assert.equal(r.warnings,1);assert.deepEqual(r.requests,[local]);
assert(r.findings.some(f=>f.detail==='Transient photo link HTTP 503 recovered on retry'));
r=await audit([],[],{links:[local],linkStatuses:[503],retries:[[503],[503]]});
assert.equal(r.errors,1);assert.deepEqual(r.requests,[local,local]);
r=await audit([],[],{links:[local],linkStatuses:[503],retries:[[200],[200]],decoded:false});
assert.equal(r.errors,1,'corrupt full-size photo still fails');
r=await audit([],[],{links:[local],linkStatuses:[404],retries:[[200]],decoded:true});
assert.equal(r.errors,1);assert.equal(r.requests.length,0);
r=await audit([],[],{links:[local.replace('.webp','.js')],linkStatuses:[503],retries:[[200]],decoded:true});
assert.equal(r.errors,1);assert.equal(r.requests.length,0);
r=await audit([],[],{links:[local.replace('justsaycc75-cmyk.github.io','photo.example')],linkStatuses:[503],retries:[[200]],decoded:true});
assert.equal(r.errors,0);assert.equal(r.warnings,1);assert.equal(r.requests.length,0);
console.log('Passed: linked photo 503 recovery, persistent and corrupt errors, strict 404 and scripts, external warnings');
