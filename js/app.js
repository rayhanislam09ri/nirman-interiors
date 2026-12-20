'use strict';
/* Nirman Interiors — data, rendering, booking, AI Assistant, in-site admin */
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const taka = n => '৳' + Number(n).toLocaleString('en-IN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const DEFAULTS = {
  settings: {
    phone: '+880 1700-000000',
    email: 'hello@nirmaninteriors.example',
    address: 'House 12, Road 5, Dhanmondi, Dhaka 1205',
    hours: 'Saturday–Thursday, 10 AM – 8 PM',
    heroTitle: '',
    heroSub: ''
  },
  services: [
    {id:'s1', icon:'🛋️', name:'Full Home Interior', price:1850, unit:'per sq ft', days:'45–75 days', desc:'Living, bedroom, kitchen and bath designed as one calm whole — furniture, lighting, colour and storage planned together.', includes:['3D design & material board','Custom furniture & wardrobe','Lighting & false ceiling','Site supervision till handover']},
    {id:'s2', icon:'🍳', name:'Modular Kitchen', price:145000, unit:'starting package', days:'21–30 days', desc:'Water-resistant board, soft-close hardware and a work triangle that makes daily cooking easy.', includes:['HPL / acrylic shutter options','Quartz or granite counter','Chimney & hob cut-outs','5-year hardware warranty']},
    {id:'s3', icon:'🏢', name:'Office Fit-out', price:1650, unit:'per sq ft', days:'30–60 days', desc:'Workstations, meeting rooms and branding that help a small team look established from day one.', includes:['Space & seat planning','Glass partition & branding','Network & power points','After-hours work option']},
    {id:'s4', icon:'☕', name:'Café & Restaurant', price:2100, unit:'per sq ft', days:'40–70 days', desc:'Seating, counter flow and photo-friendly corners designed around your menu and rush hour.', includes:['Counter & kitchen flow','Custom seating & tables','Signage & menu wall','Lighting for food photos']},
    {id:'s5', icon:'🎨', name:'Renovation & Paint', price:420, unit:'per sq ft', days:'10–25 days', desc:'Fresh paint, flooring, tiles and repairs that make an old flat feel new without moving out for months.', includes:['Wall repair & putty','Premium paint, 2 coats','Flooring & tile options','Deep clean on handover']},
    {id:'s6', icon:'📐', name:'Design-Only Package', price:35000, unit:'per room package', days:'7–14 days', desc:'Layout, 3D views and a shopping list you can execute with your own contractor, at your pace.', includes:['2 layout options','3D views of each room','Material & colour list','One revision round']}
  ],
  projects: [
    {id:'p1', title:'Sunlit Family Flat', area:'Dhanmondi', type:'Home', size:1650, budget:1850000, weeks:9, hue:28, desc:'Warm oak, arched niches and a reading corner by the south window.'},
    {id:'p2', title:'Minimal Bachelor Pad', area:'Banani', type:'Home', size:850, budget:920000, weeks:6, hue:95, desc:'One-room living with hidden storage and a fold-away work desk.'},
    {id:'p3', title:'Startup Office, 24 Seats', area:'Gulshan', type:'Office', size:2400, budget:3400000, weeks:8, hue:210, desc:'Glass meeting pods, brand wall and acoustic panels in clay tones.'},
    {id:'p4', title:'Courtyard Café', area:'Uttara', type:'Café', size:1200, budget:2300000, weeks:10, hue:140, desc:'Indoor plants, cane chairs and a counter built for the evening rush.'},
    {id:'p5', title:'Classic Duplex Living', area:'Mirpur', type:'Home', size:2200, budget:2600000, weeks:12, hue:18, desc:'Double-height wall panelling, brass lights and a family adda corner.'},
    {id:'p6', title:'Dental Clinic Reception', area:'Mohammadpur', type:'Office', size:980, budget:1350000, weeks:7, hue:175, desc:'Calm mint and white palette that lowers patient anxiety.'},
    {id:'p7', title:'Rooftop Tea Lounge', area:'Bashundhara', type:'Café', size:1500, budget:1950000, weeks:8, hue:45, desc:'Weather-proof deck, string lights and low seating for adda.'},
    {id:'p8', title:'Kids Room That Grows', area:'Wari', type:'Home', size:420, budget:480000, weeks:4, hue:265, desc:'Study wall, bunk with storage stairs and washable paint.'},
    {id:'p9', title:'Law Firm Chamber', area:'Motijheel', type:'Office', size:1100, budget:1680000, weeks:6, hue:230, desc:'Dark wood, book wall and a client room that feels trustworthy.'}
  ],
  bookings: [
    {id:'b1', name:'Farhana Rahman', phone:'01711-000001', service:'Full Home Interior', area:'Dhanmondi', date:'2026-12-24', note:'3BHK flat, wants warm minimal look.', status:'New'},
    {id:'b2', name:'Tanvir Hasan', phone:'01811-000002', service:'Office Fit-out', area:'Gulshan', date:'2026-12-26', note:'24-seat startup office, urgent.', status:'Confirmed'}
  ],
  messages: [
    {id:'m1', name:'Sharmin Akter', email:'sharmin@example.com', text:'Do you work in Chattogram or only Dhaka?', read:false},
    {id:'m2', name:'Ariful Islam', email:'arif@example.com', text:'Kitchen package-e chimney included?', read:false}
  ]
};

const STORE_KEY = 'nirman_interiors_v1';
function loadState(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw){ const parsed = JSON.parse(raw); if(parsed && parsed.services && parsed.projects) return parsed; }
  }catch(e){/* fresh start */}
  return JSON.parse(JSON.stringify(DEFAULTS));
}
let state = loadState();
function saveState(){ try{ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }catch(e){} }

let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove('show'), 3400);
}

let revealObserver;
function initReveal(){
  if(!('IntersectionObserver' in window)){ $$('.reveal').forEach(el=>el.classList.add('visible')); return; }
  if(!revealObserver){
    revealObserver = new IntersectionObserver(entries=>{
      entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('visible'); revealObserver.unobserve(en.target); } });
    }, {threshold:.12});
  }
  $$('.reveal:not(.visible)').forEach(el=>revealObserver.observe(el));
}

function applySettings(){
  const s = state.settings;
  $$('[data-setting="phone"]').forEach(el=>{ el.textContent = s.phone; if(el.tagName==='A') el.href = 'tel:' + s.phone.replace(/[^+\d]/g,''); });
  $$('[data-setting="email"]').forEach(el=>{ el.textContent = s.email; if(el.tagName==='A') el.href = 'mailto:' + s.email; });
  $$('[data-setting="address"]').forEach(el=> el.textContent = s.address);
  $$('[data-setting="hours"]').forEach(el=> el.textContent = s.hours);
  if(s.heroTitle) $('#heroTitle').innerHTML = esc(s.heroTitle).replace(/\n/g,'<br>');
  if(s.heroSub) $('#heroSub').textContent = s.heroSub;
}

function renderHeroStats(){
  const stats = [['240+','spaces delivered'],['9 yrs','designing in Dhaka'],['98%','handover on time'],['4.9 ★','average client rating']];
  $('#heroStats').innerHTML = stats.map(([n,l])=>`<div><strong>${n}</strong><span>${l}</span></div>`).join('');
  const words = ['Full Home Interior','Modular Kitchen','Office Fit-out','Café Design','Renovation','3D Design','Custom Furniture','Space Planning'];
  const seq = words.map(w=>`<span>${w}</span><i>✦</i>`).join('');
  $('#marqueeTrack').innerHTML = seq + seq;
}

document.addEventListener('DOMContentLoaded', ()=>{
  $('#year').textContent = new Date().getFullYear();
  applySettings();
  renderHeroStats();
  initReveal();
});
