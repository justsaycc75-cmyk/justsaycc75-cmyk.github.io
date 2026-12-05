/* NFL and EPL: live matches first, final scores for 12 hours, then upcoming fixtures. */
(function(root){
'use strict';
const TZ='Australia/Sydney',DAY=86400000,FINAL_WINDOW=12*3600000;
const status=e=>e.competitions?.[0]?.status||e.status||{};
const state=e=>status(e).type?.state||'pre';
const stamp=e=>Date.parse(e.date);
const localKey=t=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));
const dayNumber=t=>Date.parse(localKey(t)+'T00:00:00Z');
function windowStart(now){const d=dayNumber(now);return d-((new Date(d).getUTCDay()+4)%7)*DAY;}
function recentFinal(at,now){return Number.isFinite(at)&&at<=now&&now-at<FINAL_WINDOW;}
function finishTime(values,start,now){
 for(const value of values){const t=typeof value==='string'&&/T/.test(value)?Date.parse(value):NaN;if(Number.isFinite(t)&&t>=start&&t<=now)return t;}
 return NaN;
}
function finalTime(sport,id,values,start,now,seenLive=false){
 const official=finishTime(values,start,now);
 if(Number.isFinite(official))return official;
 const key='sports-final-v1:'+sport+':'+id;
 let saved;
 try{saved=Number(root.localStorage?.getItem(key));}catch{}
 if(Number.isFinite(saved)&&saved>=start&&saved<=now)return saved;
 // Older finals without a known time should not return to the board on first load.
 if(!seenLive&&(!Number.isFinite(start)||now-start>=FINAL_WINDOW))return NaN;
 try{root.localStorage?.setItem(key,String(now));}catch{}
 return now;
}
const eligibleFinal=e=>state(e)==='post'&&status(e).type?.completed!==false&&!/cancel|postpon|suspend|abandon/i.test([status(e).type?.name,status(e).type?.description,status(e).type?.detail].join(' '));
function selectRound(events,now,league){
 const unique=[...new Map(events.filter(e=>e.competitions?.[0]?.competitors?.length===2&&Number.isFinite(stamp(e))).map(e=>[e.id,e])).values()];
 const group=e=>league==='NFL'&&e.week?.number?`${e.season?.year}-${e.season?.type}-${e.week.number}`:String(windowStart(stamp(e)));
 const order=(a,b)=>stamp(a)-stamp(b);
 const live=unique.filter(e=>state(e)==='in').sort(order);
 const finals=unique.filter(e=>eligibleFinal(e)&&recentFinal(e.finishObservedAt,now)).sort(order);
 const pre=unique.filter(e=>state(e)==='pre'&&stamp(e)>now).sort(order);
 const next=pre[0];
 const upcoming=next?pre.filter(e=>group(e)===group(next)):[];
 return [...live,...finals,...upcoming];
}
// Only a publisher's match-end record can supply a play-by-play finish time.
function summaryFinish(d,e,league,now){
 const comp=d.header?.competitions?.[0],type=comp?.status?.type;
 if(String(comp?.id??d.header?.id??'')!==String(e.id)||type?.state!=='post'||!type.completed)return NaN;
 const start=stamp(e),st=comp.status;
 const explicit=finishTime([st.completedAt,st.endDate,st.endTime,comp.actualEndDate,comp.endDate],start,now);
 if(Number.isFinite(explicit))return explicit;
 const plays=league==='EPL'?(d.keyEvents||[]):(d.drives?.previous||[]).flatMap(g=>g.plays||[]);
 const marker=p=>league==='EPL'?(String(p.type?.id)==='83'&&/^end regular time$/i.test(p.type?.text||'')):(String(p.type?.id)==='66'&&/^end of game$/i.test(p.type?.text||''));
 const times=plays.filter(marker).map(p=>finishTime([p.wallclock],start,now)).filter(Number.isFinite);
 return times.length?Math.max(...times):NaN;
}
const api={selectRound,windowStart,state,localKey,recentFinal,finishTime,finalTime,eligibleFinal,summaryFinish};
if(typeof module==='object'&&module.exports)module.exports=api;
if(!root.document)return;
root.sportsRollover=Object.freeze({recentFinal,finishTime,finalTime});
function rollFeatures(){
 const now=Date.now();
 for(const main of document.querySelectorAll('[data-sports-feature]')){
  const current=main.querySelector('[data-feature-current]'),next=main.querySelector('[data-feature-next]'),archived=main.querySelector('[data-feature-archived]');
  if(!current||!next)continue;
  const finish=Date.parse(current.dataset.featureFinalAt||'');
  const closed=Number.isFinite(finish)&&now>=finish+FINAL_WINDOW;
  current.hidden=closed;
  next.hidden=!closed;
  if(archived)archived.hidden=!closed;
 }
}
rollFeatures();
setInterval(rollFeatures,15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollFeatures();});
const panel=document.querySelector('.front-live-today');if(!panel)return;
const configs=[{league:'NFL',path:'football/nfl',target:panel.querySelector('#live-sports-games'),url:'https://www.espn.com/nfl/scoreboard'}, {league:'EPL',path:'soccer/eng.1',target:panel.querySelector('#live-epl-game'),url:'https://www.premierleague.com/en/matches'}];
const venuePhotos={"Reliant Stadium":{"name":"NRG Stadium","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/2024-0108-CFPtitlegame_Pre-Game_view_Press_Box.jpg/960px-2024-0108-CFPtitlegame_Pre-Game_view_Press_Box.jpg","source":"https://commons.wikimedia.org/wiki/File:2024-0108-CFPtitlegame_Pre-Game_view_Press_Box.jpg","credit":"Bobak Ha'Eri","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","description":"Upper-level press-box view toward the field"},"Highmark Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Bills_Stadium_May26.jpg/960px-Bills_Stadium_May26.jpg","name":"Highmark Stadium","source":"https://commons.wikimedia.org/wiki/File:Bills_Stadium_May26.jpg","credit":"Dekema","license":"CC0","licenseUrl":"http://creativecommons.org/publicdomain/zero/1.0/deed.en","description":"Highmark Stadium viewed from the west"},"Soldier Field":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Soldier_Field_S.jpg/960px-Soldier_Field_S.jpg","name":"Soldier Field","source":"https://commons.wikimedia.org/wiki/File:Soldier_Field_S.jpg","credit":"Sea Cow","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","description":"Soldier Field looking south."},"AT&T Stadium":{"name":"AT&T Stadium","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/ATT_Stadium_Interior.jpg/960px-ATT_Stadium_Interior.jpg","source":"https://commons.wikimedia.org/wiki/File:ATT_Stadium_Interior.jpg","credit":"Drew Tarvin","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","description":"Upper-stand view across the field"},"Ford Field":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Detroit_December_2015_06_%28Ford_Field%29.jpg/960px-Detroit_December_2015_06_%28Ford_Field%29.jpg","name":"Ford Field","source":"https://commons.wikimedia.org/wiki/File:Detroit_December_2015_06_(Ford_Field).jpg","credit":"Michael Barera","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","description":"View from the stands toward the field"},"Arrowhead Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Aerial_view_of_Arrowhead_Stadium_08-31-2013.jpg/960px-Aerial_view_of_Arrowhead_Stadium_08-31-2013.jpg","name":"Arrowhead Stadium","source":"https://commons.wikimedia.org/wiki/File:Aerial_view_of_Arrowhead_Stadium_08-31-2013.jpg","credit":"Ichabod","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","description":"Aerial view of Arrowhead Stadium 08-31-2013"},"Lincoln Financial Field":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Lincoln_Financial_Field%2C_Philadelphia%2C_Pennsylvania%2C_United_States.jpg/960px-Lincoln_Financial_Field%2C_Philadelphia%2C_Pennsylvania%2C_United_States.jpg","name":"Lincoln Financial Field","source":"https://commons.wikimedia.org/wiki/File:Lincoln_Financial_Field%2C_Philadelphia%2C_Pennsylvania%2C_United_States.jpg","credit":"Dough4872","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","description":"Lincoln Financial Field, Philadelphia, Pennsylvania, United States"},"Bank of America Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Aerial_view_of_Bank_of_America_Stadium_in_Charlotte.jpg/960px-Aerial_view_of_Bank_of_America_Stadium_in_Charlotte.jpg","name":"Bank of America Stadium","source":"https://commons.wikimedia.org/wiki/File:Aerial_view_of_Bank_of_America_Stadium_in_Charlotte.jpg","credit":"Quintin Soloviev","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","description":"Aerial view of Bank of America Stadium in Charlotte, North Carolina. Home to the Carolina Panthers and Charlotte FC."},"SoFi Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/SoFi_Stadium_interior_2021.jpg/960px-SoFi_Stadium_interior_2021.jpg","name":"SoFi Stadium","source":"https://commons.wikimedia.org/wiki/File:SoFi_Stadium_interior_2021.jpg","credit":"Troutfarm27","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","description":"View from the stands toward the field"},"Empower Field at Mile High":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Empower_Field_at_Mile_High_20241001.jpg/960px-Empower_Field_at_Mile_High_20241001.jpg","name":"Empower Field at Mile High","source":"https://commons.wikimedia.org/wiki/File:Empower_Field_at_Mile_High_20241001.jpg","credit":"Pdubs.94","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","description":"Empower Field at Mile High"},"MetLife Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Metlife_stadium_%28Aerial_view%29.jpg/960px-Metlife_stadium_%28Aerial_view%29.jpg","name":"MetLife Stadium","source":"https://commons.wikimedia.org/wiki/File:Metlife_stadium_%28Aerial_view%29.jpg","credit":"Anthony Quintano from Hillsborough, NJ, United States","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","description":"Aerial view of Metlife Stadium in East Rutherford, New Jersey, on 20 January 2014"},"Estadio Banorte":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Vista_a%C3%A9rea_del_Estadio_Azteca_-_2026_-_02.jpg/960px-Vista_a%C3%A9rea_del_Estadio_Azteca_-_2026_-_02.jpg","name":"Estadio Azteca","source":"https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Estadio_Azteca_-_2026_-_02.jpg","credit":"ProtoplasmaKid","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","description":"Drone aerial view of the Azteca Stadium in Mexico City after its 2026 renovation as Banorte Stadium."},"Northwest Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Commanders_vs_Giants_%2853345178211%29.jpg/960px-Commanders_vs_Giants_%2853345178211%29.jpg","name":"Northwest Stadium","source":"https://commons.wikimedia.org/wiki/File:Commanders_vs_Giants_%2853345178211%29.jpg","credit":"Maryland GovPics","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","description":"Governor Moore and Lt Governor Miller Attend the Commanders vs Giants Football Game by Pat Siebert at 1600 Fedex Way, Hyattsville, MD 20785"},"Etihad Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Manchester_City_-_Burnley_31_Jan_2024.jpg/960px-Manchester_City_-_Burnley_31_Jan_2024.jpg","name":"Etihad Stadium","source":"https://commons.wikimedia.org/wiki/File:Manchester_City_-_Burnley_31_Jan_2024.jpg","credit":"Fra Casa","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/","description":"View from the stands toward the pitch"},"Vitality Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Deancourt_14092013_vblackpool.jpg/960px-Deancourt_14092013_vblackpool.jpg","name":"Dean Court","source":"https://commons.wikimedia.org/wiki/File:Deancourt_14092013_vblackpool.jpg","credit":"Matthew Jackson","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","description":"Panorama of Goldsands Stadium (Dean Court) from East Stand. Prior to Football League Championship fixture 14/9/2013 AFC Bournemouth v Blackpool FC."},"Villa Park":{"name":"Villa Park","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/-2007-05-05_Aston_Villa_v_Sheffield_United%2C_Villa_Park_from_the_Holt_End_%286%29.JPG/960px--2007-05-05_Aston_Villa_v_Sheffield_United%2C_Villa_Park_from_the_Holt_End_%286%29.JPG","source":"https://commons.wikimedia.org/wiki/File:-2007-05-05_Aston_Villa_v_Sheffield_United,_Villa_Park_from_the_Holt_End_(6).JPG","credit":"Kolforn (Wikimedia)","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","description":"Stands view toward the pitch"},"Stamford Bridge":{"name":"Stamford Bridge","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Preparing_the_pitch_at_Stamford_Bridge.JPG/960px-Preparing_the_pitch_at_Stamford_Bridge.JPG","source":"https://commons.wikimedia.org/wiki/File:Preparing_the_pitch_at_Stamford_Bridge.JPG","credit":"TheBlues","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","description":"Stands view toward the pitch"},"Coventry Building Society Arena":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Coventry_Derby_October_2021_-_2.jpg/960px-Coventry_Derby_October_2021_-_2.jpg","name":"Coventry Building Society Arena","source":"https://commons.wikimedia.org/wiki/File:Coventry_Derby_October_2021_-_2.jpg","credit":"Amakuru","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","description":"The Coventry Building Society Arena in Coventry, England, prior to a match between Coventry City and Derby County"},"Tottenham Hotspur Stadium":{"name":"Tottenham Hotspur Stadium","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Tottenham_Hotspur_Stadium_-_South_Stand_and_pitch_with_grow_lights.jpg/960px-Tottenham_Hotspur_Stadium_-_South_Stand_and_pitch_with_grow_lights.jpg","source":"https://commons.wikimedia.org/wiki/File:Tottenham_Hotspur_Stadium_-_South_Stand_and_pitch_with_grow_lights.jpg","credit":"Daniel","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","description":"Stands view toward the pitch"},"St. James' Park":{"name":"St. James' Park","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/St_James%27_Park%2C_Newcastle_-_geograph.org.uk_-_3869392.jpg/960px-St_James%27_Park%2C_Newcastle_-_geograph.org.uk_-_3869392.jpg","source":"https://commons.wikimedia.org/wiki/File:St_James'_Park%2C_Newcastle_-_geograph.org.uk_-_3869392.jpg","credit":"Richard Humphrey","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0/","description":"Stands view toward the pitch"},"The MKM Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Match_day_at_the_KC_Stadium_-_geograph.org.uk_-_1497910.jpg/960px-Match_day_at_the_KC_Stadium_-_geograph.org.uk_-_1497910.jpg","name":"MKM Stadium","source":"https://commons.wikimedia.org/wiki/File:Match_day_at_the_KC_Stadium_-_geograph.org.uk_-_1497910.jpg","credit":"David Brown","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","description":"Match day at the KC Stadium, near to Kingston Upon Hull, Great Britain."},"Anfield":{"name":"Anfield","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Anfield_stadium_(Liverpool)_panorama_view_from_main_stand.jpg/960px-Anfield_stadium_(Liverpool)_panorama_view_from_main_stand.jpg","source":"https://commons.wikimedia.org/wiki/File:Anfield_stadium_(Liverpool)_panorama_view_from_main_stand.jpg","credit":"Yurificacion","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","description":"Pitch-facing panorama from the main stand"},"Gtech Community Stadium":{"name":"Gtech Community Stadium","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Line-up_at_the_Brentford_v_Nottingham_Forest_football_match_on_21_December_2024_at_Brentford_Community_Stadium.jpg/960px-Line-up_at_the_Brentford_v_Nottingham_Forest_football_match_on_21_December_2024_at_Brentford_Community_Stadium.jpg","source":"https://commons.wikimedia.org/wiki/File:Line-up_at_the_Brentford_v_Nottingham_Forest_football_match_on_21_December_2024_at_Brentford_Community_Stadium.jpg","credit":"Jim Linwood","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","description":"Crowd-level view toward the pitch from the stands"},"The City Ground":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/NFFC_City_Ground_Trent_End_2025.jpg/960px-NFFC_City_Ground_Trent_End_2025.jpg","name":"The City Ground","source":"https://commons.wikimedia.org/wiki/File:NFFC_City_Ground_Trent_End_2025.jpg","credit":"NottinghamNinja","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","description":"View from the stands toward the pitch"},"Elland Road":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Leeds_United_-_31559864360.jpg/960px-Leeds_United_-_31559864360.jpg","name":"Elland Road","source":"https://commons.wikimedia.org/wiki/File:Leeds_United_-_31559864360.jpg","credit":"chillilogic.com","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","description":"Elland Road"},"Old Trafford":{"name":"Old Trafford","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Manchester-United-Rugby-at-Old-Trafford.jpg/960px-Manchester-United-Rugby-at-Old-Trafford.jpg","source":"https://commons.wikimedia.org/wiki/File:Manchester-United-Rugby-at-Old-Trafford.jpg","credit":"KGGucwa","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","description":"Stands view toward the pitch"},"Portman Road":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Portman_Road%2C_football_ground_of_Ipswich_Town_FC_-_geograph.org.uk_-_7404085.jpg/960px-Portman_Road%2C_football_ground_of_Ipswich_Town_FC_-_geograph.org.uk_-_7404085.jpg","name":"Portman Road","source":"https://commons.wikimedia.org/wiki/File:Portman_Road%2C_football_ground_of_Ipswich_Town_FC_-_geograph.org.uk_-_7404085.jpg","credit":"Christopher Hilton","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0/","description":"View from the stands toward the pitch"},"Hill Dickinson Stadium":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Hill_Dickinson_Stadium_interior_2026_1.jpg/960px-Hill_Dickinson_Stadium_interior_2026_1.jpg","name":"Hill Dickinson Stadium","source":"https://commons.wikimedia.org/wiki/File:Hill_Dickinson_Stadium_interior_2026_1.jpg","credit":"Tomsk Toffee","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","description":"View from the stands toward the pitch"},"American Express Stadium":{"url":"https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Falmer_Stadium_-_east_stand.jpg/960px-Falmer_Stadium_-_east_stand.jpg","name":"American Express Stadium","source":"https://commons.wikimedia.org/wiki/File:Falmer_Stadium_-_east_stand.jpg","credit":"James Boyes","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","description":"View from the stands toward the pitch"},"Selhurst Park":{"name":"Selhurst Park","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Selhurst_Park_-_geograph.org.uk_-_7559168.jpg/960px-Selhurst_Park_-_geograph.org.uk_-_7559168.jpg","source":"https://commons.wikimedia.org/wiki/File:Selhurst_Park_-_geograph.org.uk_-_7559168.jpg","credit":"Elliot Smith","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0/","description":"Stands view toward the pitch"},"Craven Cottage":{"url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Craven_Cottage_%28Fulham%29.jpg/960px-Craven_Cottage_%28Fulham%29.jpg","name":"Craven Cottage","source":"https://commons.wikimedia.org/wiki/File:Craven_Cottage_%28Fulham%29.jpg","credit":"Quintin Soloviev","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","description":"Craven Cottage in Fulham, London, viewed from the Riverside Stand, with the Johnny Haynes Stand opposite; the ground has been home to Fulham FC since 1896."},"Stadium of Light":{"name":"Stadium of Light","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Stadium_of_Light%2C_Sunderland_-_geograph.org.uk_-_5813935.jpg/960px-Stadium_of_Light%2C_Sunderland_-_geograph.org.uk_-_5813935.jpg","source":"https://commons.wikimedia.org/wiki/File:Stadium_of_Light%2C_Sunderland_-_geograph.org.uk_-_5813935.jpg","credit":"G Laird","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0/","description":"Stands view toward the pitch"},"Emirates Stadium":{"name":"Emirates Stadium","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Emirates_Stadium_Arsenal.jpg/960px-Emirates_Stadium_Arsenal.jpg","source":"https://commons.wikimedia.org/wiki/File:Emirates_Stadium_Arsenal.jpg","credit":"Arsenal mjh","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/File:Emirates_Stadium_Arsenal.jpg#Licensing","description":"Pitch-facing view from the stands"}};
// Credited, locally hosted Sport Central venue photos.
Object.assign(venuePhotos,{
 "Caesars Superdome": {
  "name": "Caesars Superdome",
  "url": "assets/img/sport-venues/caesars-superdome.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Superdome_BLACK_and_GOLD.jpg",
  "credit": "Coastie Wife 2008",
  "license": "CC BY 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
 },
 "Gillette Stadium": {
  "name": "Gillette Stadium",
  "url": "assets/img/sport-venues/gillette-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Gillette_Stadium_(Top_View).jpg",
  "credit": "Art N.",
  "license": "CC BY 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
 },
 "Mercedes-Benz Stadium": {
  "name": "Mercedes-Benz Stadium",
  "url": "assets/img/sport-venues/mercedes-benz-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Mercedes_Benz_Stadium_time_lapse_capture_2017-08-13.jpg",
  "credit": "Atlanta Falcons",
  "license": "CC BY 3.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/3.0"
 },
 "Raymond James Stadium": {
  "name": "Raymond James Stadium",
  "url": "assets/img/sport-venues/raymond-james-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Raymond_James_Stadium_Aerial_(2).jpg",
  "credit": "Devin Morris",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
 },
 "U.S. Bank Stadium": {
  "name": "U.S. Bank Stadium",
  "url": "assets/img/sport-venues/u-s-bank-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Panorama-US_Bank_Stadium_Interior.jpg",
  "credit": "Myotus",
  "license": "CC0",
  "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
 },
 "Huntington Bank Field": {
  "name": "Huntington Bank Field",
  "url": "assets/img/sport-venues/huntington-bank-field.webp",
  "source": "https://commons.wikimedia.org/wiki/File:FirstEnergy_Stadium_50_yardline_panorama.png",
  "credit": "Cards84664",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
 },
 "State Farm Stadium": {
  "name": "State Farm Stadium",
  "url": "assets/img/sport-venues/state-farm-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:State_Farm_Stadium_2022.jpg",
  "credit": "Troutfarm27",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
 },
 "Nissan Stadium": {
  "name": "Nissan Stadium",
  "url": "assets/img/sport-venues/nissan-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Nissan_Stadium_2022.jpg",
  "credit": "Antony-22",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
 },
 "Acrisure Stadium": {
  "name": "Acrisure Stadium",
  "url": "assets/img/sport-venues/acrisure-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Acrisure_Stadium_2024.jpg",
  "credit": "Cramerwiki",
  "license": "CC0",
  "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
 },
 "Lumen Field": {
  "name": "Lumen Field",
  "url": "assets/img/sport-venues/lumen-field.webp",
  "source": "https://commons.wikimedia.org/wiki/File:2026_FIFA_World_Cup_-_Belgium_v._Egypt_in_Seattle_-_04.jpg",
  "credit": "SounderBruce",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
 }
});
// NFL Week 14 venue archive photographs.
Object.assign(venuePhotos,{
 "Lambeau Field": {
  "name": "Lambeau Field",
  "url": "assets/img/sport-venues/lambeau-field.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Lambeau_Field_in_December_2016_during_a_game_versus_the_Seattle_Seahawks.jpg",
  "credit": "Mtyson84 · Packers–Seahawks, 2016",
  "license": "CC0",
  "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
  "description": "2016 Packers–Seahawks snow game"
 },
 "Hard Rock Stadium": {
  "name": "Hard Rock Stadium",
  "url": "assets/img/sport-venues/hard-rock-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Interior_of_updated_Hard_Rock_Stadium.jpg",
  "credit": "Gatorfan252525",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
  "description": "View from the stands toward the field"
 },
 "Paycor Stadium": {
  "name": "Paycor Stadium",
  "url": "assets/img/sport-venues/paycor-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Paul_Brown_Stadium_interior_2017.jpg",
  "credit": "JonRidinger",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
  "description": "The stadium in 2017, then known as Paul Brown Stadium"
 },
 "M&T Bank Stadium": {
  "name": "M&T Bank Stadium",
  "url": "assets/img/sport-venues/m-and-t-bank-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:M%26T_Bank_Stadium_in_Baltimore.jpg",
  "credit": "Quintin Soloviev",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
  "description": "Baltimore stadium exterior"
 },
 "Allegiant Stadium": {
  "name": "Allegiant Stadium",
  "url": "assets/img/sport-venues/allegiant-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:2022_Las_Vegas_Bowl_Allegiant_Stadium.jpg",
  "credit": "Frogis",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
  "description": "Inside Allegiant Stadium during the 2022 Las Vegas Bowl"
 },
 "Levi's Stadium": {
  "name": "Levi's Stadium",
  "url": "assets/img/sport-venues/levis-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:Levis_Stadium_interior_02_dllu.jpg",
  "credit": "Daniel Lu",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
  "description": "Interior of Levi's Stadium in 2020"
 },
 "EverBank Stadium": {
  "name": "EverBank Stadium",
  "url": "assets/img/sport-venues/everbank-stadium.webp",
  "source": "https://commons.wikimedia.org/wiki/File:EverBank_Stadium_aerial_view.jpg",
  "credit": "Quintin Soloviev",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
  "description": "January 2026 aerial view of EverBank Stadium"
 }
});
const visualCards=document.body.classList.contains('sport-page');
const refresh=panel.querySelector('[data-game-refresh]'),updated=panel.querySelector('[data-game-updated]');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const format=t=>new Intl.DateTimeFormat('en-AU',{timeZone:TZ,weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(t));
const clock=t=>new Intl.DateTimeFormat('en-AU',{timeZone:TZ,hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}).format(new Date(t));
const dateParam=n=>new Date(n).toISOString().slice(0,10).replace(/-/g,'');
const caches=new Map();
const recoveredEnds=new Map(),waitingEnds=new Map();
const finishedKey=(c,e)=>'sports-official-finish:'+c.league+':'+e.id;
function storedFinish(c,e,now){
 const key=finishedKey(c,e);
 if(recoveredEnds.has(key))return recoveredEnds.get(key);
 try{
  const t=Number(root.localStorage?.getItem(key));
  if(Number.isFinite(t)&&t>=stamp(e)&&t<=now){recoveredEnds.set(key,t);return t;}
 }catch{}
 return NaN;
}
function observe(c,games,now){
 c.seenLive??=new Set();
 const prior=new Map((c.games||[]).filter(e=>Number.isFinite(e.finishObservedAt)).map(e=>[e.id,e.finishObservedAt]));
 return games.map(e=>{
  if(state(e)==='in')c.seenLive.add(e.id);
  if(!eligibleFinal(e))return e;
  const st=status(e),comp=e.competitions[0],start=stamp(e);
  const times=[st.completedAt,st.endDate,st.endTime,comp.actualEndDate,comp.endDate,e.actualEndDate,e.endDate];
  const exact=finishTime(times,start,now),record=storedFinish(c,e,now);
  const official=Number.isFinite(exact)?exact:record;
  return {...e,finishFromSource:Number.isFinite(official),finishObservedAt:Number.isFinite(official)?official:(prior.get(e.id)??finalTime(c.league,e.id,times,start,now,c.seenLive.has(e.id)))};
 });
}
function recoverFinalTimes(c){
 const now=Date.now();
 // One bounded, nonblocking lookup per recent final; never delay the scoreboard.
 const candidates=[...new Map((c.games||[]).filter(e=>{
  const key=finishedKey(c,e),retry=waitingEnds.get(key)||0;
  return eligibleFinal(e)&&!e.finishFromSource&&now-stamp(e)<FINAL_WINDOW+6*3600000&&retry<=now;
 }).map(e=>[e.id,e])).values()].sort((a,b)=>stamp(b)-stamp(a)).slice(0,4);
 for(const e of candidates){
  const key=finishedKey(c,e);
  waitingEnds.set(key,now+600000);
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7000);
  fetch('https://site.api.espn.com/apis/site/v2/sports/'+c.path+'/summary?event='+encodeURIComponent(e.id),{signal:controller.signal}).then(r=>{
    if(!r.ok)throw Error('Summary unavailable');return r.json();
  }).then(d=>{
    const at=summaryFinish(d,e,c.league,Date.now());
    if(!Number.isFinite(at))return;
    recoveredEnds.set(key,at);
    try{root.localStorage?.setItem(key,String(at));}catch{}
    c.games=observe(c,c.games||[],Date.now());
    if(!document.hidden)render(c);
  }).catch(()=>{}).finally(()=>clearTimeout(timer));
 }
}
async function read(c,query=''){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{const r=await fetch('https://site.api.espn.com/apis/site/v2/sports/'+c.path+'/scoreboard'+query,{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();if(!Array.isArray(d.events))throw Error('No events');return d;}finally{clearTimeout(timer);}
}
async function events(c,now){
 if(c.league==='NFL'){
  const first=await read(c),w=Number(first.week?.number),s=first.season;
  const out=[...first.events];let partial=false;
  if(w&&s?.year){
   // ESPN can advance its default week early. Keep the previous round available
   // until Wednesday, and have the next round ready for the rollover.
   const adjacent=await Promise.allSettled([w-1,w+1].filter(n=>n>0&&n<=(s.type===2?18:s.type===3?5:5)).map(n=>read(c,`?seasontype=${s.type}&week=${n}&dates=${s.year}`)));
   for(const r of adjacent)if(r.status==='fulfilled')out.push(...r.value.events);
   partial=adjacent.some(r=>r.status==='rejected');
  }return {games:out,partial};
 }
 // ESPN's EPL endpoint accepts individual UTC dates, not a date range.
 // Cache quiet dates for ten minutes; recheck active dates every 30 seconds.
 const start=windowStart(now),today=Math.floor(now/DAY)*DAY;
 const firstDay=Math.min(start-DAY,today-DAY);
 const days=Array.from({length:Math.round((start+7*DAY-firstDay)/DAY)+1},(_,i)=>firstDay+i*DAY);
 const load=async d=>{const k=dateParam(d),old=caches.get(k);const active=Math.abs(d-today)<=DAY||old?.events.some(e=>state(e)==='in');if(old&&now-old.at<(active?20000:600000))return old.events;const data=await read(c,'?dates='+k);caches.set(k,{at:now,events:data.events});return data.events;};
 let successes=0;
 const failedDates=[];
 const collect=async dates=>{
  const results=await Promise.allSettled(dates.map(load));
  const found=[];
  results.forEach((r,i)=>{if(r.status==='fulfilled'){successes++;found.push(...r.value);}else failedDates.push(dates[i]);});
  return found;
 };
 let out=await collect(days);
 // An international break/off-week should not display old results as current.
 if(!selectRound(out,now,c.league).length)out.push(...await collect(Array.from({length:8},(_,i)=>start+(8+i)*DAY)));
 if(!successes)throw Error('All fixture feeds failed');
 return {games:out,partial:failedDates.length>0,failedDates};
}
function teamName(t){return t?.team?.displayName||t?.team?.name||'Team';}
function render(c){
 const now=Date.now();
 let games=selectRound(c.games||[],now,c.league);
 const eplPartial=c.league==='EPL'&&c.partial&&!c.stale;
 let unverifiedEarlier=false;
 if(c.league==='EPL'&&c.failedDates?.length&&games.length){
  const start=windowStart(now),end=start+7*DAY;
  const later=games.find(e=>state(e)==='pre'&&stamp(e)>now);
  const utcFloor=t=>Math.floor(t/DAY)*DAY;
  // Do not present a future-window fallback as next when an earlier date
  // is unverified. ESPN buckets by UTC date; matches are grouped in Sydney.
  unverifiedEarlier=!!later&&!games.some(e=>state(e)==='in'||(dayNumber(stamp(e))>=start&&dayNumber(stamp(e))<end))&&
    c.failedDates.some(day=>day>=utcFloor(now)&&day<=utcFloor(stamp(later)));
 }
 if(unverifiedEarlier)games=games.filter(e=>state(e)!=='pre');
 // Expired results are omitted even when using the last successful snapshot.
 if(!games.length){c.target.innerHTML='<div class="live-game-badge">'+c.league+' · '+(c.stale?'UPDATE DELAYED':c.partial?'INCOMPLETE COVERAGE':'SCHEDULE')+'</div><p class="live-game-empty">'+(unverifiedEarlier?'Could not confirm the next fixtures because earlier dates could not be checked. Retrying automatically.':c.stale?'Current round could not be checked.':c.partial?'Some fixture feeds could not be checked. Fixtures may be missing; retrying automatically.':'No fixtures in the current schedule window.')+'</p><a class="live-game-link" href="'+c.url+'" target="_blank" rel="noopener noreferrer">Official fixtures & results ↗</a>';return;}
 const live=games.filter(e=>state(e)==='in'),pre=games.filter(e=>state(e)==='pre'),post=games.filter(e=>state(e)==='post');
 const featured=live.length?live[Math.floor(now/12000)%live.length]:pre[0]||games[games.length-1];
 const boardState=live.length?(c.stale?'stale-live':'in'):pre.length?'pre':'post';
 const weeks=[...new Set(games.map(e=>e.week?.number).filter(Boolean))];
 const title=c.league==='NFL'&&weeks.length?'Week'+(weeks.length>1?'s ':' ')+weeks.join(' & '):'Fixtures and recent results';
 const label=c.stale?'UPDATE DELAYED':live.length?'● LIVE NOW':eplPartial?(pre.length?'PARTIAL FIXTURES':'PARTIAL RESULTS'):pre.length?(post.length?'ROUND IN PROGRESS':'COMING UP'):'RECENT RESULTS';
 const row=e=>{
  const s=state(e),comp=e.competitions[0],ts=comp.competitors;
  const home=ts.find(t=>t.homeAway==='home')||ts[0],away=ts.find(t=>t.homeAway==='away')||ts[1];
  const detail=s==='pre'?format(e.date)+' Sydney':status(e).type?.shortDetail||status(e).type?.detail||'Status unavailable';
  // Football convention is home first; NFL retains its away-first display.
  const first=c.league==='EPL'?home:away,last=c.league==='EPL'?away:home;
  const score=s==='pre'?'v':esc(first.score??'–')+' – '+esc(last.score??'–');
  const href=(e.links||[]).map(l=>l.href).find(u=>/^https:\/\/www\.espn\.com\//.test(u))||c.url;
  const teamMarkup=t=>{
   const raw=t.team?.logo||t.team?.logos?.[0]?.href;
   const size=visualCards?52:38;
   const logo=typeof raw==='string'&&/^https:\/\/a\.espncdn\.com\//.test(raw)?'<img src="'+esc(raw)+'" alt="" loading="lazy" decoding="async" width="'+size+'" height="'+size+'">':'';
   return '<span class="'+(visualCards?'round-team-visual':'round-team-home')+'">'+logo+'<span>'+esc(teamName(t))+'</span></span>';
  };
  const photo=visualCards?venuePhotos[comp.venue?.fullName]:null;
  const picture=photo?'<img class="round-venue-photo" src="'+esc(photo.url)+'" alt="'+esc(photo.name)+' venue photograph" loading="lazy" decoding="async"><span class="round-venue-label">'+esc(comp.venue.fullName)+' · venue photo, not live</span>':'';
  const credit=photo?'<small class="round-photo-credit"><a href="'+esc(photo.source)+'" target="_blank" rel="noopener noreferrer">'+esc(photo.credit)+' · photo source</a> · <a href="'+esc(photo.licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(photo.license)+'</a> · resized and cropped to fit</small>':'';
  return '<li class="round-game '+(s==='in'?'round-live':'')+'" data-game-id="'+esc(e.id)+'"'+(s==='post'&&e.finishFromSource?' data-finished-at="'+new Date(e.finishObservedAt).toISOString()+'"':'')+'><a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+picture+'<span class="round-status">'+(s==='in'?(c.stale?'LAST LIVE SNAPSHOT':'LIVE'):s==='post'?'FINAL':'UPCOMING')+' · '+esc(detail)+'</span><span class="round-teams">'+teamMarkup(first)+'<strong>'+score+'</strong>'+teamMarkup(last)+'</span></a>'+credit+'</li>';
 };
 const focus=live.length?'<p class="round-focus">Now: '+esc(featured.shortName||featured.name)+' · '+esc(status(featured).type?.shortDetail||'In play')+(live.length>1?' · live focus rotates every 12 seconds':'')+'</p>':'';
 const coverage=c.partial&&!c.stale?'<p class="round-policy" role="status">Incomplete coverage: some fixture feeds could not be checked. '+(eplPartial?'Showing verified fixtures only; some games may be missing.':'Showing successful feeds; games may be missing.')+' Retrying automatically.</p>':'';
 const msg=c.stale?'Update delayed. Scores below are the last successful snapshot, not confirmed current.':'Checked '+clock(c.at)+' Sydney · refreshes every 30 seconds';
 c.target.innerHTML='<article data-sport-state="'+boardState+'" data-sport-start="'+stamp(featured)+'"><div class="live-game-badge '+(live.length&&!c.stale?'is-live':'')+'">'+c.league+' · '+label+'</div><h3 class="round-title">'+esc(title)+'</h3><p class="round-policy">Final scores stay for 12 hours; live games and upcoming fixtures are shown separately.</p>'+coverage+focus+'<ul class="round-games">'+games.map(row).join('')+'</ul><p class="live-game-empty '+(c.stale?'live-game-stale':'')+'">'+esc(msg)+'</p><a class="live-game-link" href="'+c.url+'" target="_blank" rel="noopener noreferrer">All fixtures & results ↗</a></article>';
}
let busy=false;
async function update(){if(busy)return;busy=true;if(refresh)refresh.disabled=true;
 try{await Promise.all(configs.filter(c=>c.target).map(async c=>{try{const result=await events(c,Date.now());c.games=observe(c,result.games,Date.now());c.partial=result.partial;c.failedDates=result.failedDates;c.at=Date.now();c.stale=false;}catch(e){c.stale=true;}render(c);if(!c.stale)recoverFinalTimes(c);}));if(updated)updated.textContent='Round boards checked '+clock(Date.now())+' Sydney';}finally{busy=false;if(refresh)refresh.disabled=false;}}
const style=document.createElement('style');style.textContent='.round-title{margin:.4rem 0;font-size:1.15rem}.round-policy,.round-focus{font-size:.85rem;line-height:1.4;margin:.5rem 0}.round-games{list-style:none;padding:0;margin:.6rem 0}.round-game{border-top:1px solid #b8cbd1;padding:.55rem 0}.round-game a{display:block;text-decoration:none;color:inherit}.round-status{display:block;font-size:.85rem;line-height:1.4;margin-bottom:.3rem}.round-teams{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:.45rem;font-size:.95rem;line-height:1.35}.round-teams span:last-child{text-align:right}.round-teams strong{white-space:nowrap;font-size:.95rem}.round-live{border-left:3px solid #057d52;padding-left:.4rem}.round-live .round-status{font-weight:800;color:#b9ffd6}.round-game a:hover{text-decoration:underline}.round-game a:focus-visible{outline:2px solid #006541;outline-offset:3px}';document.head.appendChild(style);
if(!visualCards){
 const homeStyle=document.createElement('style');
 homeStyle.textContent='.front-live-today .round-teams>.round-team-home{display:grid;justify-items:center;align-content:start;gap:.22rem;min-width:0;text-align:center}.front-live-today .round-team-home>span{text-align:center;overflow-wrap:anywhere}.front-live-today .round-team-home>img{display:block;width:38px;height:38px;object-fit:contain;border-radius:8px;padding:3px;box-sizing:border-box;background:#f5f8fa}.front-live-today .round-team-home>img[hidden]{display:none}';
 document.head.appendChild(homeStyle);
 panel.addEventListener('error',event=>{if(event.target.matches?.('.round-team-home>img'))event.target.hidden=true;},true);
}
refresh?.addEventListener('click',update);window.addEventListener('online',update);document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});update();setInterval(()=>{if(!document.hidden)update();},30000);setInterval(()=>{if(!document.hidden)configs.filter(c=>c.target&&c.games).forEach(render);},12000);
})(typeof window==='object'?window:globalThis);
