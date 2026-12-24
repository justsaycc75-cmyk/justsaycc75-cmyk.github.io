
/* Public cruise calendar. Dates are Sydney calendar days, including the return day.
   The trip URL stays the same when a card changes sections. Keep new entries in date order. */
(() => {
  const trips = [
  {
    "id": "trip-eden-new-zealand",
    "file": "christmas-cruise-2026.html",
    "start": "2026-12-18",
    "end": "2027-01-04",
    "title": "Eden & Christmas in New Zealand",
    "date": "18 Dec 2026 – 4 Jan 2027",
    "meta": "17 nights · Royal Princess",
    "img": {
      "src": "Xmas%20cruise%20to%20NZ.png",
      "alt": "Map of the 2026 Christmas New Zealand cruise",
      "map": true
    }
  },
  {
    "id": "trip-tasmania-jan-2027",
    "file": "tasmania-new-zealand-2027.html",
    "start": "2027-01-30",
    "end": "2027-02-20",
    "title": "Tasmania & New Zealand",
    "date": "30 Jan – 20 Feb 2027",
    "meta": "21 nights · Royal Princess · Back-to-back",
    "img": {
      "src": "assets/img/tasmania-harbour-panorama.webp",
      "alt": "Tasmanian harbour and hills, from the travel photo archive",
      "map": false
    }
  },
  {
    "id": "trip-brisbane-to-sydney",
    "file": "brisbane-fiji-2027.html",
    "start": "2027-03-16",
    "end": "2027-04-02",
    "title": "Brisbane, Sydney & Fiji",
    "date": "16 Mar – 2 Apr 2027",
    "meta": "17 nights · Grand Princess · Back-to-back cruise",
    "img": {
      "src": "Fiji%20Cruise%20March%202027.png",
      "alt": "Map of the Fiji leg of the March 2027 back-to-back cruise",
      "map": true
    }
  },
  {
    "id": "trip-tahiti-hawaii-2027",
    "file": "tahiti-hawaii-2027.html",
    "start": "2027-09-04",
    "end": "2027-10-09",
    "title": "Tahiti, Hawaii & South Pacific",
    "date": "4 Sep – 9 Oct 2027",
    "meta": "35 nights · Grand Princess",
    "img": {
      "src": "Soth%20Pacific%20Cruise%20Sep%202027.png",
      "alt": "Map of the September 2027 Pacific and Hawaii cruise",
      "map": true
    }
  },
  {
    "id": "trip-tasmania-nov-2027",
    "file": "tasmania-november-2027.html",
    "start": "2027-11-28",
    "end": "2027-12-05",
    "title": "Tasmania",
    "date": "28 Nov – 5 Dec 2027",
    "meta": "7 nights · Royal Princess",
    "img": {
      "src": "assets/img/tasmania-harbour-panorama.webp",
      "alt": "Tasmanian harbour panorama from an earlier trip",
      "map": false
    }
  },
  {
    "id": "trip-fiji-christmas-2027",
    "file": "fiji-christmas-2027.html",
    "start": "2027-12-19",
    "end": "2028-01-02",
    "title": "Fiji & South Pacific",
    "date": "19 Dec 2027 – 2 Jan 2028",
    "meta": "14 nights · Royal Princess",
    "img": {
      "src": "assets/img/mystery_ship.webp",
      "alt": "Cruise ship at a South Pacific island on an earlier trip",
      "map": false
    }
  },
  {
    "id": "trip-round-australia-2028",
    "file": "round-australia-2028.html",
    "start": "2028-03-02",
    "end": "2028-03-30",
    "title": "Round Australia",
    "date": "2–30 Mar 2028",
    "meta": "28 nights · Grand Princess",
    "img": {
      "src": "Around%20Australia%20Cruise%202028.png",
      "alt": "Map of the 2028 Round Australia cruise",
      "map": true
    }
  },
  {
    "id": "trip-new-zealand-2028",
    "file": "new-zealand-2028.html",
    "start": "2028-12-14",
    "end": "2028-12-28",
    "title": "Christmas in New Zealand",
    "date": "14–28 Dec 2028",
    "meta": "14 nights · Royal Princess",
    "img": {
      "src": "assets/img/nz.webp",
      "alt": "New Zealand scenery from an earlier cruise",
      "map": false
    }
  },
  {
    "id": "trip-grand-world-odyssey",
    "file": "world-cruise-journal.html",
    "start": "2029-05-23",
    "end": "2029-09-29",
    "title": "Grand World Odyssey",
    "date": "23 May – 29 Sep 2029",
    "meta": "129 nights · Grand Princess",
    "img": {
      "src": "assets/img/world-cruise-globe-2029.webp",
      "alt": "Globe artwork for the 2029 world cruise",
      "map": false
    }
  }
];
  const clock = new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'});
  const todayInSydney = now => {
    const parts = Object.fromEntries(clock.formatToParts(now).map(({type,value}) => [type,value]));
    return parts.year+'-'+parts.month+'-'+parts.day;
  };
  const phase = (trip, day) => day < trip.start ? 'upcoming' : day > trip.end ? 'past' : 'current';
  const byId = id => document.getElementById(id);
  function make(tag, text, cls) {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function tripLink(trip, text, cls) {
    const n = make('a',text,cls);
    n.href = trip.file;
    return n;
  }
  function archiveCard(trip) {
    const card = make('article',null,'story past-trip');
    card.dataset.archivedCruise = trip.id;
    const cover = tripLink(trip,null,'past-trip-cover');
    cover.setAttribute('aria-label','Open '+trip.title);
    const img = make('img');
    img.loading = 'lazy'; img.decoding = 'async';
    img.src = trip.img.src; img.alt = trip.img.alt;
    cover.append(img);
    const copy = make('div'), header = make('h3');
    header.append(tripLink(trip,trip.title));
    copy.append(make('div',trip.date+' · '+trip.meta,'meta'),header);
    card.append(cover,copy);
    return card;
  }
  const christmas = trips[0];
  const legacy = byId('completed-cruises');
  function exposeLegacyAnchor() {
    if (!legacy) return;
    const hash = location.hash.slice(1);
    const target = byId(hash === 'trip-fiji-mar-2027' ? 'trip-brisbane-to-sydney' : hash);
    legacy.hidden = !target || !legacy.contains(target);
    if (!legacy.hidden) {
      const panel = target.closest('details');
      if (panel) panel.open = true;
      requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
    }
  }
  let lastDay;
  function sync() {
    const day = todayInSydney(new Date());
    if (day === lastDay) return;
    lastDay = day;
    const future = trips.filter(t => phase(t,day) === 'upcoming');
    const current = trips.filter(t => phase(t,day) === 'current');
    const done = trips.filter(t => phase(t,day) === 'past').reverse();
    const christmasFeature = byId('christmas-cruise-feature');
    if (christmasFeature) {
      // Compare Sydney calendar dates, not elapsed hours across daylight-saving changes.
      const daysUntil = trip => (Date.parse(trip.start) - Date.parse(day)) / 86400000;
      const featured = current[0] || future.find(trip => daysUntil(trip) <= 7);
      const onTrip = current.includes(featured);
      const latestCruise = byId('latest-current-cruise');
      if (latestCruise) {
        latestCruise.hidden = !onTrip;
        if (onTrip) {
          const ship = featured.meta.split(' · ')[1];
          latestCruise.querySelector('[data-current-cruise-copy]').textContent = featured === christmas ? 'We’re aboard Royal Princess on our Christmas voyage to New Zealand.' : 'We’re aboard '+ship+' on our '+featured.title+' voyage.';
          latestCruise.querySelector('[data-current-cruise-journal]').href = featured.file;
        }
      }
      const cruiseShortcut = byId('home-featured-cruise-link');
      if (cruiseShortcut) {
        cruiseShortcut.hidden = !featured;
        cruiseShortcut.href = featured === christmas ? '#christmas-cruise-feature' : '#current-cruise-feature';
        cruiseShortcut.textContent = onTrip ? 'Current Cruise →' : 'Featured Cruise →';
      }
      christmasFeature.hidden = featured !== christmas;
      byId('christmas-cruise-status').textContent = onTrip && featured === christmas ? 'We’re Cruising · Royal Princess' : 'Sails Friday 18 December';
      const worldPreview = document.querySelector('.world-cruise-teaser');
      const world = trips.find(t => t.id === 'trip-grand-world-odyssey');
      if (worldPreview && world) worldPreview.style.display = phase(world,day) === 'upcoming' && featured !== world ? '' : 'none';
      const feature = byId('current-cruise-feature');
      const entry = featured && featured !== christmas ? featured : null;
      feature.hidden = !entry;
      if (entry) {
        const localDate = new Intl.DateTimeFormat('en-AU',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'}).format(new Date(entry.start+'T12:00:00Z'));
        const badge = feature.querySelector('[data-featured-trip-status]');
        if (badge) badge.textContent = onTrip ? 'We’re Cruising' : 'Sails '+localDate;
        byId('current-cruise-title').textContent = entry.title;
        feature.querySelector('[data-current-trip-detail]').textContent = entry.date+' · '+entry.meta;
        const link = feature.querySelector('[data-current-trip-link]');
        link.href = entry.file;
        link.textContent = onTrip ? 'Open the cruise journal →' : 'See the cruise itinerary →';
        const img = feature.querySelector('[data-current-trip-image]');
        img.src = entry.img.src; img.alt = entry.img.alt; img.dataset.map = entry.img.map;
      }
      const list = byId('home-upcoming-cruises');
      const next = future.filter(t => t !== featured).slice(0,2);
      const ul = make('ul');
      next.forEach(t => {
        const item = make('li');
        item.append(tripLink(t,t.title+' →','holiday-journeys-link'),' · '+t.date);
        ul.append(item);
      });
      list.replaceChildren(ul.children.length ? ul : make('p','No further holidays listed yet.'));
    }
    const upcoming = byId('upcoming-cruises');
    if (upcoming) {
      const currentSection = byId('current-cruise-directory');
      const cardGrid = byId('past-holiday-cards');
      const panels = new Map(trips.map(t => [t.id,byId(t.id)]));
      const move = (collection, target) => collection.forEach(t => {
        const panel = panels.get(t.id);
        if (panel) target.append(panel);
      });
      move(future,upcoming);
      move(current,currentSection.querySelector('[data-current-cruises]'));
      move(done,legacy);
      currentSection.hidden = !current.length;
      cardGrid.querySelectorAll('[data-archived-cruise]').forEach(card => card.remove());
      cardGrid.prepend(...done.map(archiveCard));
      const index = byId('cruise-jump-list');
      index.querySelectorAll('li').forEach(li => {
        li.hidden = !future.some(t => '#'+t.id === li.querySelector('a').getAttribute('href'));
      });
      index.hidden = future.length===0;
      byId('empty-upcoming-cruises').hidden = future.length!==0;
      exposeLegacyAnchor();
      if (location.hash && !legacy.hidden) return;
      const target = location.hash && byId(location.hash.slice(1));
      if (target && (upcoming.contains(target)||currentSection.contains(target))) {
        requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
      }
    }
    const tripPage = document.querySelector('[data-trip-page]');
    const record = tripPage && trips.find(t => t.file === tripPage.dataset.tripPage);
    if (record) {
      const back = tripPage.querySelector('[data-trip-back]');
      const status = phase(record,day);
      back.href = 'journeys.html#' + (status === 'past' ? 'earlier-journeys' : status === 'current' ? 'current-cruise-directory' : 'coming-up');
      back.textContent = status === 'past' ? '← Past Holidays & Photos' : '← Back to Journeys';
    }
  }
  sync();
  window.addEventListener('pageshow',sync);
  window.addEventListener('hashchange',exposeLegacyAnchor);
  setInterval(sync,60000);
})();
