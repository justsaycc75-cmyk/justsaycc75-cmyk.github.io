import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const base=new URL(process.env.SITE_URL||'https://justsaycc75-cmyk.github.io/');
const mode=process.env.AUDIT_MODE||'full';
const imageStatuses=new Map();
const findings=[],seen=new Set(),queue=[base.href],external=new Set(),assets=new Set();
const add=(level,page,detail)=>findings.push({level,page,detail});
const browser=await chromium.launch({headless:true});
await fs.mkdir('health-report',{recursive:true});
const context=await browser.newContext({viewport:{width:1440,height:900},ignoreHTTPSErrors:false});
const page=await context.newPage();
let current=base.href;
const transientImageStatuses=new Set([502,503,504]);
let transientImages=new Map();
page.on('pageerror',e=>add('error',current,'JavaScript: '+e.message));
page.on('requestfailed',r=>{if(!r.failure()?.errorText?.includes('ERR_ABORTED'))add(r.url().startsWith(base.origin)?'error':'warning',current,'Request failed: '+r.url()+' '+r.failure()?.errorText)});
// A destination without a published story is a normal empty state. Only the
// exact optional story requested by a journal page may return 404 harmlessly.
const emptyStory=(url,status)=>{
 if(status!==404)return false;
 const viewer=new URL(current),resource=new URL(url),day=Number(viewer.searchParams.get('day'));
 return /\/(world-cruise-journal|journal-story-editor)\.html$/.test(viewer.pathname)&&
  Number.isInteger(day)&&day>=1&&day<=130&&resource.origin===base.origin&&
  resource.pathname===new URL('journal-stories/day-'+String(day).padStart(3,'0')+'.json',base).pathname;
};
page.on('response',r=>{
 const url=r.url(),status=r.status(),local=new URL(url).origin===base.origin;
 imageStatuses.set(url,status);
 if(local&&transientImageStatuses.has(status)&&r.request().resourceType()==='image'){
  transientImages.set(url,status);
  return;
 }
 if(status>=400&&!emptyStory(url,status))add(local?'error':'warning',current,'HTTP '+status+': '+url);
});
// The retry runs outside the page's response listener. Only verified image
// bytes from the exact failing URL can downgrade a gateway error to a warning.
async function retryImage(url){
 for(const delay of [500,1000]){
  await page.waitForTimeout(delay);
  let response;
  try{
   response=await page.request.get(url,{timeout:6000,failOnStatusCode:false,headers:{'Cache-Control':'no-cache'}});
   if(!response.ok()||!(response.headers()['content-type']||'').toLowerCase().startsWith('image/'))continue;
   const bytes=(await response.body()).toString('base64');
   const decoded=await page.evaluate(async bytes=>{
    try{
     const data=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
     const image=await createImageBitmap(new Blob([data]));
     const valid=image.width>0&&image.height>0;
     image.close();
     return valid;
    }catch{return false}
   },bytes);
   if(decoded)return true;
  }catch{}finally{if(response)await response.dispose().catch(()=>{});}
 }
 return false;
}
async function confirmTransientImages(pageUrl,checked=new Set()){

 // Include image responses that arrive while the page settles or is inspected,
 // but never retry the same failed URL more than twice in a navigation.
 for(const [url,status] of transientImages){
  if(checked.has(url))continue;
  checked.add(url);
  if(await retryImage(url)){
   add('warning',pageUrl,'Transient image HTTP '+status+' recovered on retry: '+url);
  }else add('error',pageUrl,'Image HTTP '+status+' did not recover on retry: '+url);
 }
 return checked;
}
const clean=u=>{const x=new URL(u);x.hash='';return x.href};
const eligible=u=>{const x=new URL(u);return x.origin===base.origin&&(/\/$|\.html?$/i.test(x.pathname)||!x.pathname.split('/').pop().includes('.'))};
try{
while(queue.length&&seen.size<(mode==='full'?150:1)){
 const url=clean(queue.shift());if(seen.has(url))continue;seen.add(url);current=url;transientImages=new Map();
 try{
 const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000});if(!res||res.status()>=400){add('error',url,'Navigation failed');continue}
 await page.waitForTimeout(1500);
 await page.locator('img[loading="lazy"]').evaluateAll(imgs=>imgs.forEach(i=>i.loading='eager'));
 // Give visible and below-the-fold content images time to settle after eager loading.
 await page.waitForFunction(()=>[...document.images].filter(i=>i.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&i.getBoundingClientRect().width>1&&i.getBoundingClientRect().height>1).every(i=>i.complete),null,{timeout:10000}).catch(()=>{});
 const data=await page.evaluate(()=>({title:document.title,links:[...document.querySelectorAll('a[href]')].map(a=>({url:a.href,raw:a.getAttribute('href')})),images:[...document.images].filter(i=>i.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&i.getBoundingClientRect().width>1&&i.getBoundingClientRect().height>1).map(i=>({url:i.currentSrc||i.src,ok:i.complete&&i.naturalWidth>0,alt:i.alt})),tour:[...document.querySelectorAll('.tour-photo-strip')].map(s=>({count:s.querySelectorAll('img').length,loaded:[...s.querySelectorAll('img')].filter(i=>i.complete&&i.naturalWidth>0).length})),overflow:document.documentElement.scrollWidth>innerWidth+5,text:document.body.innerText.slice(0,200000),resources:[...document.querySelectorAll('script[src],link[rel=stylesheet][href]')].map(x=>x.src||x.href)}));
 const checked=await confirmTransientImages(url);
 if(!data.title)add('warning',url,'Missing page title');
 if(data.overflow)add('warning',url,'Desktop horizontal overflow');
 for(const i of data.images){
  if(!i.ok&&!checked.has(i.url)){
   // Remote hosts may reject a CI runner while serving ordinary visitors. Keep
   // these visible in the report without treating an access failure as a 404.
   const local=!i.url||new URL(i.url).origin===base.origin;
   const missing=[404,410].includes(imageStatuses.get(i.url));
   // Galleries can swap lazy sources while the snapshot is being collected.
   // Recheck the exact image in the browser before calling it broken; a real
   // missing file, decode failure or timeout must still fail the audit.
   if(local&&!missing&&i.url){
    const decoded=await page.evaluate(async url=>{
     let timer;
     try{const image=new Image();image.src=url;return await Promise.race([
      image.decode().then(()=>image.naturalWidth>0),
      new Promise(resolve=>{timer=setTimeout(()=>resolve(false),10000)})
     ]);}catch{return false;}finally{clearTimeout(timer);}
    },i.url);
    if(decoded)continue;
   }
   add(local||missing?'error':'warning',url,(local||missing?'Missing image: ':'External image could not be verified: ')+i.url);
  }
  if(!i.alt)add('warning',url,'Missing image alt: '+i.url);
 }
 if(url.includes('world-cruise-journal')){const framing=await page.evaluate(()=>[...document.querySelectorAll('.tour-photo-frame img,.real-pair figure>a>img')].filter(i=>i.complete&&i.naturalWidth>0&&i.getBoundingClientRect().width>0).map(i=>{const b=i.getBoundingClientRect(),style=getComputedStyle(i),r=i.naturalWidth/i.naturalHeight,t=b.width/b.height;return{alt:i.alt,url:i.currentSrc||i.src,ratio:t,fit:style.objectFit,visible:Math.min(r/t,t/r)}}));for(const i of framing){if(Math.abs(i.ratio-16/9)>.08)add('warning',url,'Thumbnail frame is not 16:9: '+i.alt);if(!['cover','contain'].includes(i.fit))add('error',url,'Thumbnail may be distorted: '+i.alt);if(i.fit==='cover'&&i.visible<.73)add('warning',url,'Excessive thumbnail crop: '+i.alt)}}
 if(url.includes('world-cruise-journal')){const clarity=await page.evaluate(()=>[...document.querySelectorAll('.tour-photo-frame img,.real-pair figure>a>img')].filter(i=>i.complete&&i.naturalWidth>0&&i.getBoundingClientRect().width>0).map(i=>{const b=i.getBoundingClientRect(),fit=getComputedStyle(i).objectFit;const scale=fit==='contain'?Math.min(b.width/i.naturalWidth,b.height/i.naturalHeight):Math.max(b.width/i.naturalWidth,b.height/i.naturalHeight);return{alt:i.alt,source:i.currentSrc||i.src,w:i.naturalWidth,h:i.naturalHeight,scale}}));for(const i of clarity){if(i.w<600||i.h<340)add('warning',url,'Low-resolution thumbnail source ('+i.w+'x'+i.h+'): '+i.alt);if(i.scale>1.05)add('warning',url,'Thumbnail enlarged beyond native resolution: '+i.alt)}}
 // Loaded-image failures are classified above; only missing strip items are structural errors.
 for(const t of data.tour)if(t.count!==3)add('error',url,'Tour strip: expected 3 images, found '+t.count);
 for(const a of data.links){if(!/^https?:/.test(a.url))continue;const x=new URL(a.url);if(x.origin!==base.origin){external.add(clean(a.url));continue}if(eligible(a.url)){queue.push(clean(a.url));if(x.hash&&clean(a.url)===url){const id=decodeURIComponent(x.hash.slice(1));if(!await page.evaluate(id=>!!(document.getElementById(id)||document.getElementsByName(id).length),id))add('warning',url,'Missing anchor: '+a.raw)}}else assets.add(clean(a.url))}
 for(const a of data.resources)if(a.startsWith(base.origin))assets.add(a);
 if(url===base.href||url.includes('world-cruise-journal')){await page.screenshot({path:'health-report/'+(url===base.href?'home':'journal')+'-desktop.png',fullPage:false});if(url===base.href){for(const s of data.text.match(/.{0,65}(?:data unavailable|unable to load|failed to load|feed unavailable|last updated|last verified|stale data).{0,90}/gi)||[])add('warning',url,'Feed status: '+s.trim())}}
 if(mode==='full'){await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+5))add('warning',url,'Mobile horizontal overflow');if(url===base.href||url.includes('world-cruise-journal'))await page.screenshot({path:'health-report/'+(url===base.href?'home':'journal')+'-mobile.png'});await page.setViewportSize({width:1440,height:900})}
 await confirmTransientImages(url,checked);
 }catch(e){add('error',url,String(e))}
}
if(queue.length&&mode==='full')add('warning',base.href,'Crawl limit reached; additional pages remain');
async function check(u,level){
 try{
  let res=await fetch(u,{method:'HEAD',redirect:'follow',signal:AbortSignal.timeout(12000)});
  if([403,405,429].includes(res.status)){
   await res.body?.cancel();
   res=await fetch(u,{method:'GET',redirect:'follow',signal:AbortSignal.timeout(12000)});
  }
  const {status,ok}=res;
  await res.body?.cancel();
  // Full-size photo links may never load into the DOM during the crawl.
  // Confirm their gateway errors with the same bounded GET + decode check.
  const url=new URL(u);
  if(!ok&&transientImageStatuses.has(status)&&url.origin===base.origin&&/\.(?:avif|gif|jpe?g|png|webp)$/i.test(url.pathname)){
   if(await retryImage(u))add('warning',u,'Transient photo link HTTP '+status+' recovered on retry');
   else add(level,u,'Photo link HTTP '+status+' did not recover on retry');
  }else if(!ok)add(level,u,'Link HTTP '+status);
 }catch(e){add(level,u,'Link check: '+e.message)}
}
if(mode==='full'){const jobs=[...Array.from(assets,u=>[u,'error']),...Array.from(external,u=>[u,'warning'])];for(let i=0;i<jobs.length;i+=8)await Promise.all(jobs.slice(i,i+8).map(([u,l])=>check(u,l)))}
}finally{await browser.close()}
const unique=[...new Map(findings.map(f=>[JSON.stringify(f),f])).values()];const errors=unique.filter(f=>f.level==='error').length,warnings=unique.length-errors;
const report={time:new Date().toISOString(),mode,pages:[...seen],internalAssets:assets.size,externalLinks:external.size,errors,warnings,findings:unique};
await fs.writeFile('health-report/report.json',JSON.stringify(report,null,2));
const safe=s=>String(s).replace(/[\r\n]+/g,' ').replace(/\|/g,'\\|').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const md=['# Website health report','Checked '+report.time,'Pages: '+seen.size+' · Internal assets: '+assets.size+' · External links: '+external.size,'Errors: '+errors+' · Warnings: '+warnings,'','| Severity | Page | Finding |','|---|---|---|',...unique.map(f=>'| '+safe(f.level)+' | '+safe(f.page)+' | '+safe(f.detail)+' |')].join('\n');
await fs.writeFile('health-report/report.md',md);if(process.env.GITHUB_STEP_SUMMARY)await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,md.slice(0,900000));console.log(md);if(errors)process.exitCode=1;

