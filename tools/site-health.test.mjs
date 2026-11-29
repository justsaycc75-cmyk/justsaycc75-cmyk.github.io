import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=(await fs.readFile(new URL('./site-health.mjs',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
const image=(url,{visible=true,width=300,height=170,loaded=false}={})=>({src:url,currentSrc:url,complete:true,naturalWidth:loaded?1200:0,alt:'Photo',checkVisibility:()=>visible,getBoundingClientRect:()=>({width,height})});
async function audit(images,statuses=[],{url='https://justsaycc75-cmyk.github.io/',decoded=false}={}){
 let report;
 const handlers={};
 const document={title:'Test site',images,querySelectorAll:()=>[],documentElement:{scrollWidth:1440},body:{innerText:''}};
 const page={on:(name,fn)=>handlers[name]=fn,goto:async()=>{for(const [url,status] of statuses)handlers.response({url:()=>url,status:()=>status});return{status:()=>200}},waitForTimeout:async()=>{},waitForFunction:async fn=>{if(!fn())throw Error('not settled')},locator:()=>({evaluateAll:async()=>{}}),evaluate:async(fn,arg)=>arg!==undefined?decoded:fn(),screenshot:async()=>{}};
 const context={document,innerWidth:1440,URL,Map,Set,process:{env:{AUDIT_MODE:'hourly',SITE_URL:url}},console:{log:()=>{}},chromium:{launch:async()=>({newContext:async()=>({newPage:async()=>page}),close:async()=>{}})},fs:{mkdir:async()=>{},writeFile:async(name,data)=>{if(name.endsWith('report.json'))report=JSON.parse(data)}}};
 await vm.runInNewContext('(async()=>{'+source+'})()',context);
 return report;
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
