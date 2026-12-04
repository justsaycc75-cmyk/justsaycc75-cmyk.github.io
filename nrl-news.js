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
  const imageBox = panel.querySelector('[data-nrl-image]');
  const image = data.image;
  if (imageBox && image && typeof image.src === 'string' && /^assets\/[a-zA-Z0-9/_-]+\.(webp|png|jpe?g)$/.test(image.src) && typeof image.alt === 'string' && typeof image.caption === 'string') {
   const img = panel.querySelector('[data-nrl-image-src]');
   img.src = image.src;
   img.alt = image.alt;
   img.style.objectPosition = typeof image.position === 'string' && /^\d{1,3}% \d{1,3}%$/.test(image.position) ? image.position : '50% 50%';
   const caption = panel.querySelector('[data-nrl-image-caption]');
   caption.textContent = image.caption;
   for (const [key,label] of [['sourceUrl','Photo source'],['licenseUrl',image.license || 'Licence']]) {
    try {
     const linkUrl = new URL(image[key]);
     if (linkUrl.protocol !== 'https:') continue;
     const link = document.createElement('a');
     link.href = linkUrl.href; link.textContent = label; link.target = '_blank'; link.rel = 'noopener noreferrer';
     caption.append(' · ',link);
    } catch { /* Optional credit link unavailable. */ }
   }
   imageBox.hidden = false;
  } else if (imageBox) {
   imageBox.hidden = true;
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
