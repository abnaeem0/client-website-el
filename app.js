'use strict';
const GA_ID = 'G-K84HNTXJLX';
const PHONE = '923028508850';
const $ = id => document.getElementById(id);
let analyticsAllowed = false;
let analyticsStarted = false;
const safeRead = key => { try { return localStorage.getItem(key); } catch { return null; } };
const safeWrite = (key,value) => { try { localStorage.setItem(key,value); } catch {} };
function startAnalytics() {
  analyticsAllowed = true;
  window['ga-disable-' + GA_ID] = false;
  if (analyticsStarted) return;
  analyticsStarted = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  const cleanURL = new URL(location.origin + location.pathname);
  const params = new URLSearchParams(location.search);
  // Only deliberately named campaign parameters; never send form content.
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
    const value = params.get(key);
    if (value && /^[a-zA-Z0-9_-]{1,80}$/.test(value)) cleanURL.searchParams.set(key,value);
  }
  window.gtag('config', GA_ID, { page_location: cleanURL.href, page_referrer: document.referrer ? new URL(document.referrer).origin : '', allow_google_signals:false, allow_ad_personalization_signals:false });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(script);
}
function track(name, placement) {
  if (analyticsAllowed && typeof window.gtag === 'function') window.gtag('event', name, { placement, transport_type:'beacon' });
}
function chooseAnalytics(allow) {
  safeWrite('embassy-analytics', allow ? 'yes' : 'no');
  analyticsAllowed = allow;
  window['ga-disable-' + GA_ID] = !allow;
  $('cookie-banner').hidden = true;
  if (allow) startAnalytics();
}
$('accept-analytics').addEventListener('click',()=>chooseAnalytics(true));
$('decline-analytics').addEventListener('click',()=>chooseAnalytics(false));
$('cookie-settings').addEventListener('click',()=>{ $('cookie-banner').hidden=false; $('accept-analytics').focus(); });
const priorChoice = safeRead('embassy-analytics');
if (priorChoice === 'yes') startAnalytics();
else if (priorChoice !== 'no') $('cookie-banner').hidden=false;
document.addEventListener('click',event=>{
 const link=event.target.closest('[data-event]');
 if(link) track(link.dataset.event,link.dataset.placement);
});
$('year').textContent=new Date().getFullYear();
// Urdu page (ur.html): the few words written by this script, and photo captions.
const UR=document.documentElement.lang==='ur';
const UR_CAPTIONS={'exterior-full':'لاج کا سامنے کا منظر','deluxe-1':'ڈیلکس کمرہ','deluxe-2':'ڈیلکس کمرہ','reception':'استقبالیہ','family-2':'فیملی کمرہ','family-3':'فیملی کمرہ','hall-1':'ہال','hall-2':'ہال','hall-3':'ہال','twin-2':'ٹوئن کمرہ','twin-3':'ٹوئن کمرہ','dining':'ڈائننگ','king-1':'کنگ روم','king-2':'کنگ روم','suite-1':'منسلک کمرے','suite-2':'منسلک کمرے','corridor':'راہداری','lift-stairs':'لفٹ'};
const caption=p=>UR?(UR_CAPTIONS[p[0]]||p[1]):p[2];
const photos = [
 ["exterior-full", "Front of the lodge", "The sandstone front of Embassy Lodge on Park Road"],
 ["deluxe-1", "Deluxe room", "Deluxe room with a king bed and a tall window"],
 ["reception", "Reception", "Reception desk"],
 ["family-2", "Family room", "Triple room with a double and a single bed"],
 ["hall-1", "Hall", "The open hall"],
 ["twin-2", "Twin room", "Twin room with two single beds"],
 ["dining", "Dining", "Dining area"],
 ["king-1", "King room", "King room with a blue headboard"],
 ["suite-1", "Connecting rooms", "Twin beds in a connecting room"],
 ["hall-2", "Hall", "Hall laid for a function"],
 ["deluxe-2", "Deluxe room", "Seating by the window in a deluxe room"],
 ["corridor", "Corridor", "Guest-room corridor"],
 ["family-3", "Family room", "Seating, desk and wardrobe in a family room"],
 ["lift-stairs", "Lift", "Lift beside the staircase"],
 ["king-2", "King room", "Desk and seating in a king room"],
 ["suite-2", "Connecting rooms", "The door between connecting rooms"],
 ["twin-3", "Twin room", "Seating and desk in a twin room"],
 ["hall-3", "Hall", "Gold chairs and a marble table"]
];
let expanded=false,currentPhoto=0;
function renderGallery(){
 $('photo-grid').replaceChildren();
 photos.slice(0,expanded?photos.length:(matchMedia('(max-width:700px)').matches?6:8)).forEach((photo,index)=>{
  const button=document.createElement('button');button.type='button';button.setAttribute('aria-label',(UR?'تصویر کھولیں: ':'Open photo: ')+caption(photo));
  const img=document.createElement('img');img.src=`assets/park-road/${photo[0]}.webp`;img.alt=caption(photo);img.loading='lazy';img.width=400;img.height=300;
  button.append(img);
  button.addEventListener('click',()=>{currentPhoto=index;showPhoto();$('lightbox').showModal();track('gallery_open','gallery');});
  $('photo-grid').append(button);
 });
 $('more-photos').textContent=UR?(expanded?'کم تصاویر دکھائیں −':`تمام ${photos.length} تصاویر دیکھیں ＋`):(expanded?'Show fewer photos −':`View all ${photos.length} photos ＋`);
 $('more-photos').setAttribute('aria-expanded',String(expanded));
}
function showPhoto(){const p=photos[currentPhoto];$('lightbox-image').src=`assets/park-road/${p[0]}.webp`;$('lightbox-image').alt=caption(p);$('photo-caption').textContent=caption(p);$('photo-count').textContent=`${currentPhoto+1} / ${photos.length}`;}
renderGallery();
$('more-photos').addEventListener('click',()=>{expanded=!expanded;renderGallery();});
$('close-lightbox').addEventListener('click',()=>$('lightbox').close());
function advancePhoto(delta){currentPhoto=(currentPhoto+delta+photos.length)%photos.length;showPhoto();}
$('prev-photo').addEventListener('click',()=>advancePhoto(-1));$('next-photo').addEventListener('click',()=>advancePhoto(1));
$('lightbox').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')advancePhoto(-1);if(e.key==='ArrowRight')advancePhoto(1);});
const ORIGIN='Embassy Lodge, Park Road, Chattha Bakhtawar, Islamabad, Pakistan';
const travelMode=()=>document.querySelector('input[name="travel"]:checked').value;
function updateRoute(){const url=new URL('https://www.google.com/maps/dir/');url.search=new URLSearchParams({api:'1',origin:ORIGIN,destination:$('destination').value==='custom'?$('custom-destination').value.trim():$('destination').value,travelmode:travelMode()});$('route-link').href=url.href;}
// Directions experiment: count destination choices, and route opens (directions_click, placement "route").
$('destination').addEventListener('change',()=>{$('custom-destination-field').hidden=$('destination').value!=='custom';updateRoute();track('directions_open','route');});
$('custom-destination').addEventListener('input',updateRoute);
document.querySelectorAll('input[name="travel"]').forEach(r=>r.addEventListener('change',updateRoute));
$('route-link').addEventListener('click',event=>{if($('destination').value==='custom'&&!$('custom-destination').value.trim()){event.preventDefault();$('custom-destination').focus();}});
updateRoute();
document.querySelectorAll('[data-price]').forEach(el=>{el.textContent=pkr(perNight(Number(el.dataset.price)));});
// Things to do: count how often each folded list is opened.
[['fold-places','places_open']].forEach(([id,name])=>$(id).addEventListener('toggle',()=>{if($(id).open)track(name,'things');}));
