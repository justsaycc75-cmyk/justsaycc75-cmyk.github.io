/* One timestamped, verified JSON snapshot feeds both pages. */
(()=>{'use strict';
const panels=[...document.querySelectorAll('[data-yacht-race]')];if(!panels.length)return;
let last=0,busy=false;
const fmt=(ms,tz)=>new Intl.DateTimeFormat('en-AU',{timeZone:tz,day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true}).format(ms);
const sets=['line','irc','division0'];
const allowedStatus=['racing','final'];
const validRows=rows=>Array.isArray(rows)&&rows.length>0&&rows.length<=10&&rows.every(row=>Array.isArray(row)&&row.length===3&&row.every(v=>typeof v==='string'&&v.length>0&&v.length<100));
function render(panel,d,ms){
  panel.dataset.yachtStatus=d.status;panel.dataset.yachtSnapshot=d.snapshotAt;
  panel.querySelector('[data-yacht-status-label]').textContent=d.status==='final'?'Official results':'Race underway';
  panel.querySelector('[data-yacht-summary]').textContent=d.summary;
  panel.querySelector('[data-yacht-stamp]').textContent='Official snapshot: '+fmt(ms,'Australia/Sydney')+' Sydney · '+fmt(ms,'Pacific/Auckland')+' NZ';
  panel.querySelector('[data-yacht-note]').textContent=d.status==='final'?'Line honours and IRC handicap are separate awards. See the official results for all boats and any outstanding protests.':'Line honours is the race to finish first; IRC standings are projections until yachts finish and results are confirmed. DH = two-handed. This snapshot refreshes when verified standings are published.';
  for(const key of sets){const tbody=panel.querySelector('[data-yacht-table="'+key+'"]');const rows=d[key].map(row=>{const tr=document.createElement('tr');row.forEach((val,i)=>{const cell=document.createElement(i===1?'th':'td');if(i===1)cell.scope='row';cell.textContent=val;tr.append(cell)});return tr});tbody.replaceChildren(...rows)}
}
function age(){for(const panel of panels){if(panel.dataset.yachtStatus==='racing'&&Date.now()-Date.parse(panel.dataset.yachtSnapshot)>12*3600000)panel.querySelector('[data-yacht-status-label]').textContent='Last verified snapshot';}}
async function refresh(){if(busy||document.hidden)return;busy=true;try{const r=await fetch('sydney-hobart-2026.json?ts='+Date.now(),{cache:'no-store'});if(!r.ok)return;const d=await r.json(),ms=Date.parse(d.snapshotAt);if(d.raceYear!==2026||!Number.isFinite(ms)||ms<last||ms>Date.now()+300000||!allowedStatus.includes(d.status)||typeof d.summary!=='string'||!d.summary.trim()||d.summary.length>900||!sets.every(k=>validRows(d[k])))return;last=ms;for(const p of panels)render(p,d,ms);}catch(e){/* Existing timestamped snapshot remains visible. */}finally{busy=false;age();}}
refresh();setInterval(refresh,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();