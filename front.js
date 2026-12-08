
(()=>{
  const clocks=[...document.querySelectorAll('[data-world-zone]')];
  if(!clocks.length)return;
  clocks.forEach(clock=>{
    const face=document.createElement('div');
    face.className='clock-face';
    face.setAttribute('aria-hidden','true');
    face.innerHTML='<i class="clock-hand clock-hour"></i><i class="clock-hand clock-minute"></i>';
    const period=document.createElement('span');
    period.className='clock-period';
    clock.querySelector('strong').before(face,period);
    clock.classList.add('clock-ready');
  });
  const formats=new Map();
  const format=zone=>{
    if(!formats.has(zone))formats.set(zone,{
      time:new Intl.DateTimeFormat('en-AU',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),
      date:new Intl.DateTimeFormat('en-AU',{timeZone:zone,weekday:'short',day:'numeric',month:'short'})
    });
    return formats.get(zone);
  };
  const update=()=>{
    const now=new Date();
    clocks.forEach(clock=>{
      const zone=clock.dataset.worldZone,display=format(zone);
      const parts=display.time.formatToParts(now);
      const hour=Number(parts.find(part=>part.type==='hour').value);
      const minute=Number(parts.find(part=>part.type==='minute').value);
      clock.querySelector('.clock-hour').style.setProperty('--angle',`${(hour%12)*30+minute/2}deg`);
      clock.querySelector('.clock-minute').style.setProperty('--angle',`${minute*6}deg`);
      clock.dataset.period=hour<12?'am':'pm';
      clock.querySelector('.clock-period').textContent=hour<12?'AM':'PM';
      clock.querySelector('strong').textContent=display.time.format(now);
      clock.querySelector('small').textContent=display.date.format(now);
    });
  };
  update();
  window.setInterval(update,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
})();
(()=>{
  const css=document.createElement('link');
  css.rel='stylesheet';
  css.href='hero-polish.css?v=20260924-audit';
  document.head.appendChild(css);
})();

(()=>{
  document.querySelectorAll('[data-scroll-to]').forEach(link=>{
    link.addEventListener('click',event=>{
      const id=link.getAttribute('data-scroll-to');
      const target=document.getElementById(id);
      if(!target)return;
      event.preventDefault();
      target.scrollIntoView({behavior:'smooth',block:'start'});
      if(history.replaceState)history.replaceState(null,'',`#${id}`);
    });
  });
})();

(()=>{
  // The shared rotation script owns the current song and its image fallback.
  const visual=document.querySelector('.artist-visual');
  if(visual)visual.style.display='none';
})();

(()=>{
  const montage=document.querySelector('.stream-montage');
  if(!montage)return;
  const brands=[
    {name:'Netflix',logo:'https://commons.wikimedia.org/wiki/Special:FilePath/Netflix_2015_logo.svg'},
    {name:'Stan',logo:'https://commons.wikimedia.org/wiki/Special:FilePath/Stan_logo.svg'},
    {name:'HBO Max',logo:'https://commons.wikimedia.org/wiki/Special:FilePath/Max_logo.svg'},
    {name:'Prime Video',logo:'https://commons.wikimedia.org/wiki/Special:FilePath/Amazon_Prime_Video_logo.svg'},
    {name:'Apple TV+',logo:'https://commons.wikimedia.org/wiki/Special:FilePath/Apple_TV_Plus_Logo.svg'},
    {name:'Foxtel',logo:'https://commons.wikimedia.org/wiki/Special:FilePath/Foxtel_logo_2020.svg'}
  ];
  [...montage.querySelectorAll('span')].forEach((tile,i)=>{
    const brand=brands[i];
    if(!brand)return;
    tile.textContent='';
    tile.classList.add('stream-logo-cell');
    const logo=document.createElement('img');
    logo.src=brand.logo;
    logo.alt=brand.name;
    logo.loading='lazy';
    logo.className='stream-logo-img';
    const fallback=document.createElement('strong');
    fallback.textContent=brand.name;
    fallback.className='stream-logo-fallback';
    logo.addEventListener('error',()=>{logo.style.display='none';fallback.style.display='block';});
    tile.append(logo,fallback);
  });
})();

(()=>{
  const rail=document.querySelector('.front-photo-rail');
  if(!rail)return;
  const liveTodayPanel=rail.querySelector('.front-live-today');
  rail.setAttribute('aria-label','Main section shortcuts');
  rail.innerHTML=`
    <a href="music.html" class="front-photo-card"><img src="assets/img/cassette.webp" alt="Music"><span>Music</span><em>Daily clip + archive</em></a>

    <a href="https://news.google.com/home?hl=en-AU&gl=AU&ceid=AU:en" class="front-photo-card image-only-card news-rail-card" aria-label="Open latest world news" target="_blank" rel="noopener">
      <img src="News.png?v=20260921" alt="World news and latest headlines">
    </a>

    <a href="markets.html" class="front-photo-card rail-markets-pro" aria-label="Open Global Markets dashboard">
      <div class="market-mini-head"><small>MARKETS</small><b>Global pulse</b></div>
      <div class="market-mini-gauges">
        <i><u></u><span>ASX</span></i>
        <i><u></u><span>S&amp;P</span></i>
        <i><u></u><span>FX</span></i>
        <i><u></u><span>GOLD</span></i>
      </div>
      <em>Open live dashboard →</em>
    </a>

    <a href="radio.html" class="front-photo-card image-only-card"><img src="Icom.png" alt="Icom IC-705 shortwave radio"></a>

    <a href="https://osirisai.live/" class="front-photo-card osiris-rail-card" aria-label="Open OSIRIS Global Intelligence Platform" target="_blank" rel="noopener">
      <div class="osiris-grid" aria-hidden="true"></div>
      <div class="osiris-scan" aria-hidden="true"></div>
      <div class="osiris-card-copy">
        <small>LIVE OSINT</small>
        <b>OSIRIS</b>
        <strong>GLOBAL INTELLIGENCE</strong>
        <span>Flights · ships · satellites · CCTV · hazards</span>
        <em>Open live platform →</em>
      </div>
    </a>

    <a href="sport-current.html" class="front-photo-card image-only-card sport-image-card" aria-label="Sport Central — NRL, NFL, EPL and Golf">
      <svg class="sport-central-art" viewBox="0 0 1374 1145" width="1374" height="1145" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="sport-golf-tile" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7faf9"/><stop offset=".66" stop-color="#f2f7f6"/><stop offset="1" stop-color="#e1e9e6"/></linearGradient>
          <linearGradient id="sport-golf-footer" x1="0" y1="0" x2=".22" y2="1"><stop stop-color="#071c0f"/><stop offset="1" stop-color="#072112"/></linearGradient>
          <filter id="sport-golf-soft-edge" x="-12%" y="-25%" width="124%" height="150%"><feGaussianBlur stdDeviation="6"/></filter>
        </defs>
        <image href="Sport.png" width="1374" height="1145"/>
        <rect x="1037" y="596" width="200" height="224" fill="url(#sport-golf-tile)" filter="url(#sport-golf-soft-edge)"/>
        <g fill="#0b291b" stroke="#0b291b">
          <ellipse cx="1136" cy="724" rx="57" ry="15" stroke="none"/>
          <path d="M1135 724V613" stroke-width="10" stroke-linecap="round"/>
          <path d="M1140 613L1200 632L1140 655Z" stroke="none"/>
          <circle cx="1056" cy="710" r="13" stroke="none"/>
        </g>
        <text x="1137" y="802" text-anchor="middle" fill="#0b2519" font-family="Arial, sans-serif" font-size="52" font-weight="700">Golf</text>
        <rect x="675" y="920" width="235" height="84" fill="url(#sport-golf-footer)" filter="url(#sport-golf-soft-edge)"/>
        <text x="686" y="981" fill="#e2e9e7" font-family="Arial, sans-serif" font-size="62" font-weight="500">Golf</text>
      </svg>
    </a>

`;
  // Keep the live score panel beneath the main shortcuts when the rail is rebuilt.
  if(liveTodayPanel) rail.appendChild(liveTodayPanel);

  // Race-day panel: visible only on 11 October 2026 in Sydney.
  const bathurstDateParts=()=>Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(part=>[part.type,part.value]));
  const isBathurstDay=()=>{const day=bathurstDateParts();return day.year==='2026'&&day.month==='10'&&day.day==='11';};
  if(isBathurstDay()){
    rail.insertAdjacentHTML('beforeend',`
      <section class="bathurst-rail-live" id="bathurst-rail-live" aria-labelledby="bathurst-rail-title">
        <div class="bathurst-rail-head"><small><span aria-hidden="true">●</span> LIVE TODAY · 11 OCT</small><h2 id="bathurst-rail-title">Bathurst 1000</h2><p>Cars in race order. Scroll inside for every position.</p></div>
        <div class="bathurst-rail-frame"><iframe title="Natsoft live Bathurst 1000 timing: position, car number and driver" src="https://server.natsoft.com.au:8080/LiveMeeting/V8SUPER?FontScale=1" loading="eager" referrerpolicy="no-referrer"></iframe></div>
        <div class="bathurst-rail-foot"><a href="https://server.natsoft.com.au:8080/LiveMeeting/V8SUPER?FontScale=1" target="_blank" rel="noopener noreferrer">Open full live timing ↗</a><small>Live timing supplied by Natsoft. If the panel cannot load, use the link above.</small></div>
      </section>
    `);
    const expiryCheck=setInterval(()=>{if(!isBathurstDay()){rail.querySelector('#bathurst-rail-live')?.remove();clearInterval(expiryCheck);}},60000);
  }

  if(!document.getElementById('rail-team-logo-styles')){
    const style=document.createElement('style');
    style.id='rail-team-logo-styles';
    style.textContent=`
      .rail-sport-teams{
        min-height:178px;
        padding:16px!important;
        background:
          radial-gradient(circle at 85% 15%,rgba(255,255,255,.08),transparent 28%),
          linear-gradient(145deg,#0d3920 0%,#102919 52%,#08150e 100%)!important;
        border-color:#31513a!important;
      }
      .rail-sport-teams:after{display:none!important}
      .sport-card-copy{position:relative;z-index:2}
      .sport-card-copy small{display:block;color:#9ee65b;font-size:.58rem;font-weight:900;letter-spacing:.2em;margin-bottom:5px}
      .rail-sport-teams b{display:block!important;font-size:1.12rem!important;line-height:.98!important;letter-spacing:.025em!important;max-width:none!important;color:#fff}
      .rail-team-logos{position:absolute;z-index:2;left:14px;right:14px;bottom:38px;display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
      .team-logo-tile{position:static!important;display:flex!important;align-items:center;justify-content:center;height:46px;background:rgba(255,255,255,.95)!important;border:1px solid rgba(255,255,255,.35);border-radius:12px!important;box-shadow:0 5px 14px rgba(0,0,0,.32);overflow:hidden}
      .team-logo-tile img{width:38px!important;height:38px!important;object-fit:contain!important;padding:3px!important;background:transparent!important;border:0!important;border-radius:0!important;filter:none!important;transform:none!important;box-shadow:none!important}
      .rail-sport-teams em{left:16px!important;bottom:12px!important;color:#d7e2da!important;font-size:.69rem!important}
      .rail-sport-teams:hover{transform:translateY(-2px);border-color:var(--lime)!important;box-shadow:0 14px 28px rgba(0,0,0,.28)}
      .rail-sport-teams:hover .team-logo-tile{box-shadow:0 7px 18px rgba(0,0,0,.38)}

      .front-photo-card.image-only-card{height:170px;padding:0!important;background:#07100b}.front-photo-card.sport-image-card{height:195px!important;background:#07100b!important;border-color:#31513a!important}.front-photo-card.sport-image-card img{object-fit:contain!important;background:#07100b!important;padding:0!important}
      .front-photo-card.image-only-card:after{display:none!important}
      .sport-image-card .sport-central-art{display:block;width:100%;height:100%;transition:transform .22s ease,filter .22s ease}
      .sport-image-card:hover .sport-central-art{transform:scale(1.025);filter:brightness(1.04)}
      @media(prefers-reduced-motion:reduce){.sport-image-card .sport-central-art{transition:none}.sport-image-card:hover .sport-central-art{transform:none}}
      .front-photo-card.image-only-card img{width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;display:block}
      .front-photo-card.image-only-card[href="radio.html"] img{object-fit:contain!important;background:#07100b;padding:4px!important}
      .front-photo-card.news-rail-card{height:170px!important;padding:0!important;overflow:hidden;background:#07101c!important;border-color:#234666!important}
      .front-photo-card.news-rail-card:after{display:none!important}
      .front-photo-card.news-rail-card img{width:100%!important;height:100%!important;object-fit:contain!important;object-position:center!important;display:block;background:#07101c}
      .front-photo-card.news-rail-card:hover{border-color:#6cbfff!important;transform:translateY(-2px);box-shadow:0 14px 28px rgba(0,0,0,.28)}
      .front-photo-card.osiris-rail-card{
        height:170px!important;
        padding:0!important;
        overflow:hidden;
        position:relative;
        display:block;
        text-decoration:none;
        background:
          radial-gradient(circle at 72% 40%,rgba(44,255,174,.18),transparent 34%),
          radial-gradient(circle at 28% 64%,rgba(0,159,255,.15),transparent 30%),
          linear-gradient(145deg,#020909 0%,#061313 52%,#020707 100%)!important;
        border-color:#244a43!important;
      }
      .front-photo-card.osiris-rail-card:after{display:none!important}
      .osiris-grid{
        position:absolute;inset:0;
        background-image:
          linear-gradient(rgba(84,255,203,.055) 1px,transparent 1px),
          linear-gradient(90deg,rgba(84,255,203,.055) 1px,transparent 1px);
        background-size:18px 18px;
        mask-image:linear-gradient(to bottom,rgba(0,0,0,.95),transparent);
      }
      .osiris-grid:before,.osiris-grid:after{
        content:"";position:absolute;left:73%;top:43%;border:1px solid rgba(72,255,188,.38);border-radius:50%;transform:translate(-50%,-50%)
      }
      .osiris-grid:before{width:88px;height:88px}
      .osiris-grid:after{width:48px;height:48px}
      .osiris-scan{
        position:absolute;left:73%;top:43%;width:76px;height:1px;
        transform-origin:left center;transform:rotate(-18deg);
        background:linear-gradient(90deg,#72ffd0,transparent);
        box-shadow:0 0 9px rgba(114,255,208,.75)
      }
      .osiris-card-copy{position:absolute;inset:0;padding:15px;z-index:2;display:flex;flex-direction:column;align-items:flex-start}
      .osiris-card-copy small{color:#72ffd0;font-size:.55rem;font-weight:900;letter-spacing:.2em}
      .osiris-card-copy b{display:block;margin-top:7px;color:#fff;font-size:1.48rem;line-height:.95;letter-spacing:.18em;text-shadow:0 0 16px rgba(114,255,208,.25)}
      .osiris-card-copy strong{display:block;margin-top:5px;color:#b8c9c5;font-size:.60rem;letter-spacing:.11em}
      .osiris-card-copy span{position:static!important;margin-top:14px!important;background:none!important;border:0!important;padding:0!important;color:#d6e5e1!important;font-size:.62rem!important;font-weight:700!important;max-width:145px}
      .osiris-card-copy em{position:absolute!important;left:15px!important;bottom:12px!important;color:#72ffd0!important;font-size:.67rem!important;font-weight:900!important}
      .front-photo-card.osiris-rail-card:hover{border-color:#72ffd0!important;transform:translateY(-2px);box-shadow:0 14px 28px rgba(0,0,0,.32),0 0 22px rgba(65,255,191,.08)}
      .front-photo-card.osiris-rail-card:hover .osiris-scan{box-shadow:0 0 15px rgba(114,255,208,.95)}

      .front-photo-card.image-only-card:hover img{transform:scale(1.025);filter:brightness(1.04)}
      .rail-markets-pro{
        height:178px!important;
        padding:14px!important;
        display:block;
        position:relative;
        overflow:hidden;
        text-decoration:none;
        background:
          radial-gradient(circle at 82% 22%,rgba(170,255,34,.16),transparent 28%),
          linear-gradient(145deg,#07150d,#0b2414 62%,#06100a)!important;
        border-color:#294334!important;
      }
      .rail-markets-pro:before{
        content:"";
        position:absolute;inset:0;
        background:linear-gradient(90deg,transparent 0 46%,rgba(170,255,34,.035) 46% 47%,transparent 47% 100%);
        pointer-events:none
      }
      .market-mini-head{position:relative;z-index:2}
      .market-mini-head small{display:block;color:#aaff22;font-size:.56rem;font-weight:900;letter-spacing:.18em}
      .market-mini-head b{display:block;margin-top:2px;color:#fff;font-size:1rem;letter-spacing:.02em}
      .market-mini-gauges{position:relative;z-index:2;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:13px}
      .market-mini-gauges i{display:flex;flex-direction:column;align-items:center;gap:4px;font-style:normal}
      .market-mini-gauges u{
        width:38px;height:20px;
        display:block;
        border:4px solid #23352a;
        border-bottom:0;
        border-radius:38px 38px 0 0;
        position:relative;
        text-decoration:none;
        box-shadow:inset 0 0 0 1px rgba(255,255,255,.02)
      }
      .market-mini-gauges u:before{
        content:"";
        position:absolute;
        left:-4px;top:-4px;
        width:24px;height:20px;
        border:4px solid #aaff22;
        border-right-color:transparent;
        border-bottom:0;
        border-radius:38px 38px 0 0;
        transform:rotate(-3deg);
        filter:drop-shadow(0 0 5px rgba(170,255,34,.28))
      }
      .market-mini-gauges i:nth-child(3) u:before{width:15px;border-color:#ff8a24 transparent transparent #ff8a24}
      .market-mini-gauges span{position:static!important;background:none!important;border:0!important;padding:0!important;color:#dbe5dd!important;font-size:.55rem!important;font-weight:900!important}
      .rail-markets-pro em{position:absolute!important;z-index:2;left:14px!important;bottom:11px!important;color:#b9c6bd!important;font-size:.66rem!important}
      .rail-markets-pro:hover{transform:translateY(-2px);border-color:#aaff22!important;box-shadow:0 14px 28px rgba(0,0,0,.28)}
      @media(max-width:700px){
        .rail-team-logos{left:12px;right:12px;bottom:36px;grid-template-columns:repeat(4,1fr);gap:6px}
        .team-logo-tile{height:44px}
        .team-logo-tile img{width:36px!important;height:36px!important}
        .front-photo-card.image-only-card{height:150px}
      }
    `;
    document.head.appendChild(style);
  }
})();


(()=> {
  const picks={syd:null,nz:null};
  document.querySelectorAll('[data-nrl-pick]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const group=btn.dataset.nrlPick;
      picks[group]=btn.dataset.team;
      document.querySelectorAll(`[data-nrl-pick="${group}"]`).forEach(b=>b.classList.toggle('active',b===btn));
      const out=document.querySelector(`[data-nrl-output="${group}"]`);
      if(out)out.textContent=btn.dataset.team;
    });
  });
})();

/* Front-page travel photo, webcam, and random site picker */
(()=>{
  const frame=document.querySelector('.hero-photo-feature');
  if(frame){
    const slides=[
      {src:"assets/img/crown_sunset.webp",alt:"Sunset from the ship",title:"Sunset at sea",href:"journeys.html",link:"Explore our journeys →",position:"center 48%"},
      {src:"assets/img/sea-days-03.webp",alt:"A live band performing on board",title:"An evening show at sea",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/milford-sound-01.webp",alt:"Waterfall on a Fiordland cliff",title:"Waterfalls in Fiordland",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/hunter1.webp",alt:"Hunter Valley scenery",title:"Hunter Valley afternoons",href:"hunter.html",link:"Explore the Hunter →",position:"center 48%"},
      {src:"assets/img/sea-days-05.webp",alt:"Sunset seen from a cruise balcony",title:"Sunset from the balcony",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/milford-sound-02.webp",alt:"Cloudy mountains across Milford Sound",title:"Into the sound",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/milford-sound-03.webp",alt:"Mountain peak from the cruise ship",title:"Mountains from the deck",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/moreton.webp",alt:"Moreton Island cruise memory",title:"Moreton Island memories",href:"journeys.html#moreton",link:"Explore our journeys →",position:"center 50%"},
      {src:"assets/img/sea-days-01.webp",alt:"Chocolate dessert served at dinner",title:"Dessert after dinner",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/milford-sound-04.webp",alt:"Clouds low over the water",title:"Weather over the fjord",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/milford-sound-05.webp",alt:"Cruise ship pool deck with mountains beyond",title:"A view from the pool deck",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/dunedin.webp",alt:"Dunedin harbour landscape",title:"A day in Dunedin",href:"journeys.html",link:"Explore our journeys →",position:"center 48%"},
      {src:"assets/img/sea-days-06.webp",alt:"Orange sun setting over the water",title:"Sun on the horizon",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/milford-sound-06.webp",alt:"Green islands in Milford Sound",title:"Islands in the sound",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/milford-sound-07.webp",alt:"Waterfalls beyond the ship",title:"Waterfalls from the ship",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/hunter2.webp",alt:"Hunter Valley travel photo",title:"Another Hunter Valley stop",href:"hunter.html",link:"Explore the Hunter →",position:"center 50%"},
      {src:"assets/img/sea-days-08.webp",alt:"Cruise ship seen from the coast",title:"A ship off the coast",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/milford-sound-08.webp",alt:"Misty Fiordland mountains and snow",title:"Clouds and snow",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/milford-sound-09.webp",alt:"Walking along the cruise ship side deck",title:"Walking the side deck",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/mystery_ship.webp",alt:"Cruise ship near Mystery Island",title:"A ship on the horizon",href:"journeys.html#mystery",link:"Explore our journeys →",position:"center 50%"},
      {src:"assets/img/sea-days-02.webp",alt:"Plated dinner at sea",title:"Dinner on board",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/milford-sound-10.webp",alt:"Steep hillside and landslide scar",title:"The steep hillsides",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/milford-sound-11.webp",alt:"Watching the fjord from the ship railing",title:"Watching from the rail",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/darling.webp",alt:"Darling Harbour travel memory",title:"A Sydney long weekend",href:"journeys.html#darling",link:"Explore our journeys →",position:"center 50%"},
      {src:"assets/img/sea-days-07.webp",alt:"Last light across open water",title:"Last light on the water",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/milford-sound-12.webp",alt:"Cruise ship upper deck in Milford Sound",title:"The upper deck view",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/nz.webp",alt:"Cliffs viewed from a New Zealand cruise ship",title:"Across the Tasman",href:"journeys.html#nz2023",link:"Explore our journeys →",position:"center 50%"},
      {src:"assets/img/sea-days-10.webp",alt:"Seafood buffet on board",title:"The seafood spread",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/milford-sound-13.webp",alt:"Distant waterfall in a green valley",title:"A waterfall in the distance",href:"journeys.html#milford-sound",link:"See the Milford Sound gallery →",position:"center 50%"},
      {src:"assets/img/sea-days-12.webp",alt:"Dessert buffet with fruit and cakes",title:"Desserts and fruit",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/sea-days-04.webp",alt:"A menu on board",title:"Dinner at sea",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/sea-days-09.webp?v=20261008-fix",alt:"Shellfish served on board",title:"A seafood dinner",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/sea-days-11.webp",alt:"Buffet spread on board",title:"The buffet on board",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"},
      {src:"assets/img/sea-days-13.webp",alt:"Cheese and dessert display",title:"A treat after dinner",href:"journeys.html#shipboard-moments",link:"See more sea-day photos →",position:"center 50%"}
,
      {"src":"assets/milford-sound-2024/upper-deck.webp","alt":"Passengers at the rail of Crown Princess look into a narrow stretch of Milford Sound between cloud-covered cliffs.","title":"Into the sound from the upper deck","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/falls-across-the-water.webp","alt":"A white waterfall drops from the forest into the dark water below a sheer rock wall.","title":"Falls across the water","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/blue-peaks.webp","alt":"A pointed peak stands against layers of blue mountains, with snow on the ridge behind.","title":"Peaks beyond the water","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/watching-from-the-rail.webp","alt":"Passengers gather on the blue deck as sunlight breaks through the clouds over the water.","title":"Watching from the rail","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/break-in-the-clouds.webp","alt":"A patch of blue sky and bright clouds opens above the sunlit channel.","title":"A break in the clouds","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/ripples-alongside.webp","alt":"Parallel ripples cross the water beside the blue deck, with steep green cliffs ahead.","title":"Ripples alongside the ship","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/waterfall-and-valley.webp","alt":"A waterfall fans out at the foot of a dark cliff on the left, with a cloud-filled valley beyond.","title":"A waterfall at the mouth of the valley","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/layers-of-rock.webp","alt":"Sunlight picks out a craggy grey ridge behind a darker foreground slope.","title":"Layers of rock","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/cliff-to-waterline.webp","alt":"A tall view of green cliffs and a thin cascade running down to the sunlit water.","title":"From the clouds to the waterline","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/sunlight-on-the-sound.webp","alt":"People line the deck rail at the lower left as shafts of light fall on the water.","title":"Sunlight on the sound","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/channel-and-peak.webp","alt":"Dark headlands frame a distant peak and the broad expanse of water in front of it.","title":"The channel opens up","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/falls-by-the-headland.webp","alt":"A white plume of water descends the mountainside near the end of a wooded headland.","title":"Falls beside the headland","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/milford-sound-2024/wooded-slopes.webp","alt":"Two wooded slopes flank a quiet inlet beneath a bright sky.","title":"Between wooded slopes","href":"journeys.html#milford-sound-2024","link":"See the 2024 Milford Sound album →","position":"center 50%"},
      {"src":"assets/img/otago-peninsula-01.jpg","alt":"Road beside Otago Harbour","title":"The harbour road","href":"journeys.html#otago-peninsula","link":"See the Otago Peninsula album →","position":"center 50%"},
      {"src":"assets/img/otago-peninsula-02.jpg","alt":"Sandy cove on the Otago Peninsula","title":"A quiet cove","href":"journeys.html#otago-peninsula","link":"See the Otago Peninsula album →","position":"center 50%"},
      {"src":"assets/img/otago-peninsula-03.jpg","alt":"Rocky cliffs on the Otago Peninsula coast","title":"Cliffs above the water","href":"journeys.html#otago-peninsula","link":"See the Otago Peninsula album →","position":"center 50%"},
      {"src":"assets/img/otago-peninsula-04.jpg","alt":"Otago Harbour seen from a grassy lookout","title":"Harbour from the hills","href":"journeys.html#otago-peninsula","link":"See the Otago Peninsula album →","position":"center 50%"},
      {"src":"assets/img/otago-peninsula-05.jpg","alt":"A walking track along the Otago Peninsula shoreline","title":"The path by the water","href":"journeys.html#otago-peninsula","link":"See the Otago Peninsula album →","position":"center 50%"},
      {"src":"assets/img/otago-peninsula-06.jpg","alt":"A broad view across Otago Harbour","title":"A wider harbour view","href":"journeys.html#otago-peninsula","link":"See the Otago Peninsula album →","position":"center 50%"},
      {"src":"assets/img/otago-peninsula-07.jpg","alt":"Entrance to the Royal Albatross Centre at Taiaroa Head","title":"The Royal Albatross Centre","href":"journeys.html#otago-peninsula","link":"See the Otago Peninsula album →","position":"center 50%"},
      {"src":"assets/img/otago-peninsula-08.jpg","alt":"Otago Harbour and hills under a cloudy sky","title":"Clouds over the harbour","href":"journeys.html#otago-peninsula","link":"See the Otago Peninsula album →","position":"center 50%"},
      {"src":"assets/img/otago-peninsula-10.jpg","alt":"Dunedin pioneers' memorial plaque dated 1940","title":"A Dunedin pioneers’ memorial","href":"journeys.html#otago-peninsula","link":"See the Otago Peninsula album →","position":"center 50%"},
      {"src":"assets/phillip-island-2026/pool-and-waterslides.webp","alt":"Pool and waterslides on Carnival Adventure","title":"Pool and waterslides on Carnival Adventure","href":"phillip-island-2026.html","link":"See the Phillip Island album →","position":"center 50%"},
      {"src":"assets/phillip-island-2026/sydney-from-the-deck.webp","alt":"Sydney skyline from the open deck","title":"Sydney skyline from the open deck","href":"phillip-island-2026.html","link":"See the Phillip Island album →","position":"center 50%"},
      {"src":"assets/phillip-island-2026/deck-loungers.webp","alt":"Loungers and stairways on deck","title":"Loungers and stairways on deck","href":"phillip-island-2026.html","link":"See the Phillip Island album →","position":"center 50%"},
      {"src":"assets/phillip-island-2026/sunlight-on-the-sea.webp","alt":"Sunlight across the sea","title":"Sunlight across the sea","href":"phillip-island-2026.html","link":"See the Phillip Island album →","position":"center 50%"},
      {"src":"assets/phillip-island-2026/sunset-from-the-balcony.webp","alt":"Sunset from the balcony","title":"Sunset from the balcony","href":"phillip-island-2026.html","link":"See the Phillip Island album →","position":"center 50%"},
      {"src":"assets/phillip-island-2026/towel-animal-display.webp","alt":"The housekeeping team’s towel-animal display","title":"The housekeeping team’s towel-animal display","href":"phillip-island-2026.html","link":"See the Phillip Island album →","position":"center 50%"},
      {"src":"assets/phillip-island-2026/cabin-towel-elephant.webp","alt":"A towel elephant waiting in the cabin","title":"A towel elephant waiting in the cabin","href":"phillip-island-2026.html","link":"See the Phillip Island album →","position":"center 50%"}
    ];
    // The homepage gallery grows the deck automatically as new photos are added.
    const photoName=src=>decodeURIComponent(new URL(src,location.href).pathname.split('/').pop()).toLowerCase();
    const seen=new Set(slides.map(slide=>photoName(slide.src)));
    document.querySelectorAll('.holiday-snap-grid img[src]').forEach(photo=>{
      const src=photo.getAttribute('src'),name=photoName(src);
      if(seen.has(name))return;
      seen.add(name);
      const alt=photo.alt&&!/^holiday (photo|snap)$/i.test(photo.alt)?photo.alt:'A photo from our travels';
      slides.push({src,alt,title:alt==='A photo from our travels'?'From our travels':alt,href:photo.dataset.journeyHref||'#holiday-snaps',link:photo.dataset.journeyHref?(photo.dataset.journeyLink||'See the Journeys gallery →'):'See our holiday snaps →',position:'center 50%',fit:photo.dataset.heroFit||'cover'});
    });
    const img=frame.querySelector('[data-hero-photo]');
    const title=frame.querySelector('[data-hero-title]');
    const link=frame.querySelector('[data-hero-link]');
    const count=frame.querySelector('.hero-photo-caption small');
    if(count)count.textContent=`From our camera roll · ${slides.length} photos`;
    const storageKey='retirement-hero-photo-deck-v2';
    const fingerprint=slides.map(slide=>slide.src).join('|');
    let order=slides.map((_,index)=>index),current=0,timer;
    const shuffle=previous=>{
      for(let i=order.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [order[i],order[j]]=[order[j],order[i]];
      }
      if(order.length>1&&order[0]===previous)[order[0],order[1]]=[order[1],order[0]];
    };
    let saved;
    try{saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');}catch(_){/* Storage may be unavailable. */}
    if(saved?.fingerprint===fingerprint&&Array.isArray(saved.order)&&saved.order.length===slides.length&&new Set(saved.order).size===slides.length&&saved.order.every(i=>Number.isInteger(i)&&i>=0&&i<slides.length)){
      order=saved.order;
      current=Number.isInteger(saved.position)&&saved.position>=0&&saved.position<order.length?saved.position+1:0;
      if(current===order.length){shuffle(order[order.length-1]);current=0;}
    }else shuffle();
    const remember=()=>{try{sessionStorage.setItem(storageKey,JSON.stringify({fingerprint,order,position:current}));}catch(_){/* Storage may be unavailable. */}};
    const preservePortrait=()=>{
      if(img.naturalWidth&&img.naturalHeight&&img.naturalWidth/img.naturalHeight<1.1&&img.style.objectFit==='cover')img.style.objectFit='contain';
    };
    img.addEventListener('load',preservePortrait);
    const show=()=>{
      const slide=slides[order[current]];
      img.src=slide.src;img.alt=slide.alt;img.style.objectPosition=slide.position;img.style.objectFit=slide.fit||'cover';
      preservePortrait();
      title.textContent=slide.title;link.href=slide.href;link.textContent=slide.link;
      remember();
      const upcoming=new Image();upcoming.src=slides[order[(current+1)%order.length]].src;
    };
    const next=()=>{
      if(current===order.length-1){shuffle(order[current]);current=0;}
      else current++;
      show();
    };
    const previous=()=>{current=(current-1+order.length)%order.length;show();};
    const start=()=>{
      if(timer||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      timer=window.setInterval(next,8000);
    };
    const stop=()=>{if(timer){window.clearInterval(timer);timer=undefined;}};
    frame.querySelector('[data-hero-prev]')?.addEventListener('click',previous);
    frame.querySelector('[data-hero-next]')?.addEventListener('click',next);
    frame.addEventListener('focusin',stop);
    frame.addEventListener('focusout',event=>{if(!frame.contains(event.relatedTarget))start();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
    show();
    start();
  }
  const webcam=document.querySelector('[data-webcam]');
  const launch=webcam?.querySelector('.webcam-launch');
  launch?.addEventListener('click',()=>{
    const iframe=document.createElement('iframe');
    iframe.src='https://www.youtube.com/embed/5uZa3-RMFos?autoplay=1&mute=1&playsinline=1&rel=0';
    iframe.title='Live Sydney Harbour Web Cam';
    iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen=true;
    webcam.replaceChildren(iframe);
  });
  const surprise=document.querySelector('[data-surprise]');
  if(surprise){
    const links=[...document.querySelectorAll('.explore-section .explore-card[href]')]
      .filter(a=>/^https?:/.test(a.href));
    let previous='';
    surprise.addEventListener('click',()=>{
      if(!links.length)return;
      let candidates=links.filter(a=>a.href!==previous);
      if(!candidates.length)candidates=links;
      const pick=candidates[Math.floor(Math.random()*candidates.length)];
      previous=pick.href;
      surprise.href=pick.href;
      surprise.setAttribute('aria-label',`Surprise me: open ${pick.querySelector('strong')?.textContent||'a website'} in a new tab`);
    });
  }
})();
