(() => {
'use strict';
const panel = document.getElementById('nrl-daily-news');
if (!panel) return;
const dateFormat = new Intl.DateTimeFormat('en-AU', {timeZone:'Australia/Sydney',day:'numeric',month:'short',year:'numeric'});
async function refresh() {
 try {
  const response = await fetch('nrl-news.json', {cache:'no-store'});
  if (!response.ok) return;
  const data = await response.json();
  const url = new URL(data.source);
  if (data.version !== 1 || url.protocol !== 'https:' || !['www.nrl.com','nrl.com'].includes(url.hostname) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(data.date) || !Number.isFinite(Date.parse(data.date)) ||
      typeof data.headline !== 'string' || data.headline.length > 200 ||
      typeof data.summary !== 'string' || data.summary.length > 800) return;
  const graphic = data.graphic;
  const graphicBox = panel.querySelector('[data-nrl-graphic]');
  if (graphicBox && graphic && ['kicker','title','detail'].every(key => typeof graphic[key] === 'string' && graphic[key].length <= 180)) {
   for (const key of ['kicker','title','detail']) panel.querySelector('[data-nrl-graphic-'+key+']').textContent = graphic[key];
   graphicBox.setAttribute('aria-label', graphic.kicker + ': ' + graphic.title + '. ' + graphic.detail);
   graphicBox.hidden = false;
  } else if (graphicBox) {
   panel.querySelector('[data-nrl-graphic-kicker]').textContent = 'NRL DAILY NEWS';
   panel.querySelector('[data-nrl-graphic-title]').textContent = data.headline;
   panel.querySelector('[data-nrl-graphic-detail]').textContent = '';
   graphicBox.setAttribute('aria-label', data.headline);
  }
  panel.querySelector('[data-nrl-headline]').textContent = data.headline;
  panel.querySelector('[data-nrl-summary]').textContent = data.summary;
  const time = panel.querySelector('time');
  time.dateTime = data.date;
  time.textContent = dateFormat.format(new Date(data.date+'T12:00:00+11:00'));
  panel.querySelector('[data-nrl-source]').href = url.href;
 } catch { /* Retain the last verified report. */ }
}
refresh();
setInterval(() => {if (!document.hidden) refresh();}, 300000);
document.addEventListener('visibilitychange', () => {if (!document.hidden) refresh();});
})();
