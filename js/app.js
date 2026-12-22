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
  renderServices();
  initProjects();
  renderEstimator();
  renderProcess();
  renderReviews();
  renderBookForm();
  initChrome();
  initChat();
  initAdmin();
  initReveal();
});


function renderServices(){
  $('#servicesGrid').innerHTML = state.services.map(s=>`
    <article class="card reveal">
      <div class="service-icon" aria-hidden="true">${esc(s.icon)}</div>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.desc)}</p>
      <div class="price-row"><strong>${taka(s.price)}</strong><span>${esc(s.unit)}</span></div>
      <span class="meta-chip">⏱ ${esc(s.days)}</span>
      <ul class="includes">${(s.includes||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul>
      <a class="card-link" href="#book" data-book-service="${esc(s.name)}">Book this service →</a>
    </article>`).join('');
  $$('[data-book-service]').forEach(a=>a.addEventListener('click',()=>{
    const sel = $('#bookService'); if(sel) sel.value = a.dataset.bookService;
  }));
  initReveal(); initSpotlight();
}
function initSpotlight(){
  $$('.card').forEach(card=>{
    if(card.dataset.spot) return; card.dataset.spot = '1';
    card.addEventListener('pointermove', e=>{
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX-r.left)/r.width*100)+'%');
      card.style.setProperty('--my', ((e.clientY-r.top)/r.height*100)+'%');
    });
  });
}


let projectFilter = 'All';
function projectArtStyle(p){
  const h = Number(p.hue)||28;
  return `background:linear-gradient(150deg,hsl(${h} 55% 72%),hsl(${h+24} 48% 46%) 70%,hsl(${h+40} 42% 34%))`;
}
function renderProjectFilters(){
  const types = ['All', ...new Set(state.projects.map(p=>p.type))];
  $('#projectFilters').innerHTML = types.map(t=>
    `<button type="button" role="tab" class="filter-btn ${t===projectFilter?'active':''}" data-filter="${esc(t)}">${esc(t)}</button>`).join('');
  $$('#projectFilters .filter-btn').forEach(b=>b.addEventListener('click',()=>{
    projectFilter = b.dataset.filter; renderProjectFilters(); renderProjects();
  }));
}
function renderProjects(){
  const q = ($('#projectSearch').value||'').trim().toLowerCase();
  const list = state.projects.filter(p =>
    (projectFilter==='All' || p.type===projectFilter) &&
    (!q || (p.title+' '+p.area+' '+p.type).toLowerCase().includes(q)));
  $('#projectsGrid').innerHTML = list.map(p=>`
    <button type="button" class="card project-card reveal visible" data-project="${esc(p.id)}" aria-label="View ${esc(p.title)}">
      <div class="project-art" style="${projectArtStyle(p)}"><span class="project-type">${esc(p.type)}</span></div>
      <div class="project-body">
        <p class="project-area">📍 ${esc(p.area)}, Dhaka</p>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="project-facts"><span>${Number(p.size).toLocaleString()} sq ft</span><span>${taka(p.budget)}</span><span>${p.weeks} weeks</span></div>
      </div>
    </button>`).join('');
  $('#projectsEmpty').hidden = list.length > 0;
  $$('[data-project]').forEach(el=>el.addEventListener('click',()=>openProject(el.dataset.project)));
  initSpotlight();
}
function openProject(id){
  const p = state.projects.find(x=>x.id===id); if(!p) return;
  let root = $('#projectModalRoot');
  if(!root){ root = document.createElement('div'); root.id='projectModalRoot'; document.body.appendChild(root); }
  root.innerHTML = `
  <div class="modal-backdrop open" id="projectBackdrop">
    <div class="modal project-modal" role="dialog" aria-modal="true" aria-label="${esc(p.title)}">
      <button class="modal-close" id="projectClose" aria-label="Close">✕</button>
      <div class="project-art" style="${projectArtStyle(p)}"><span class="project-type">${esc(p.type)}</span></div>
      <p class="project-area">📍 ${esc(p.area)}, Dhaka</p>
      <h2 style="text-align:left">${esc(p.title)}</h2>
      <p style="color:var(--ink-2);margin:.6rem 0 1.2rem">${esc(p.desc)} Delivered with fixed quotation, weekly photo updates and a 2-year workmanship warranty.</p>
      <div class="project-facts" style="border-top:1px dashed var(--line);padding-top:1rem">
        <span>Size: ${Number(p.size).toLocaleString()} sq ft</span><span>Budget: ${taka(p.budget)}</span><span>Timeline: ${p.weeks} weeks</span>
      </div>
      <a class="btn btn-primary" style="width:100%;margin-top:1.4rem;padding:.95rem" href="#book" id="projectBook">I want something like this →</a>
    </div>
  </div>`;
  const close = ()=>{ root.innerHTML=''; };
  $('#projectClose').addEventListener('click', close);
  $('#projectBook').addEventListener('click', close);
  $('#projectBackdrop').addEventListener('click', e=>{ if(e.target.id==='projectBackdrop') close(); });
}
function initProjects(){
  renderProjectFilters(); renderProjects();
  $('#projectSearch').addEventListener('input', renderProjects);
}


const FINISHES = [
  {key:'essential', name:'Essential', note:'Smart & simple', mult:1},
  {key:'premium', name:'Premium', note:'Most popular', mult:1.45},
  {key:'luxury', name:'Luxury', note:'Finest materials', mult:2.1}
];
let finishKey = 'premium';
function renderEstimator(){
  const perSqft = state.services.filter(s=>/per sq ft/.test(s.unit));
  $('#estimatorBox').innerHTML = `
    <div>
      <div class="field"><label for="estService">Project type</label>
        <select id="estService">${perSqft.map(s=>`<option value="${esc(s.id)}">${esc(s.name)} — ${taka(s.price)}/sq ft</option>`).join('')}</select></div>
      <div class="field"><label for="estSize">Space size: <span class="range-val" id="estSizeVal">1,200 sq ft</span></label>
        <input type="range" id="estSize" min="200" max="5000" step="50" value="1200">
        <p class="hint">Drag to match your flat or office size.</p></div>
      <div class="field"><label>Finish level</label>
        <div class="finish-row">${FINISHES.map(f=>`<button type="button" class="finish-btn ${f.key===finishKey?'active':''}" data-finish="${f.key}">${f.name}<small>${f.note}</small></button>`).join('')}</div></div>
      <div class="field"><label for="estRooms">Rooms / zones included</label>
        <input type="number" id="estRooms" min="1" max="20" value="4"></div>
    </div>
    <div class="estimate-result" aria-live="polite">
      <span class="label">Estimated budget</span>
      <div class="estimate-total" id="estTotal">—</div>
      <div class="estimate-lines" id="estLines"></div>
      <a class="btn btn-primary" href="#book">Get exact quotation →</a>
      <p style="font-size:.82rem;color:#cbb99f;margin-top:.9rem">Ballpark only. Site visit + measurement gives a fixed written quotation — free.</p>
    </div>`;
  const update = ()=>{
    const svc = state.services.find(s=>s.id===$('#estService').value) || perSqft[0];
    const size = Number($('#estSize').value);
    const rooms = Math.max(1, Number($('#estRooms').value)||1);
    const fin = FINISHES.find(f=>f.key===finishKey);
    $('#estSizeVal').textContent = size.toLocaleString() + ' sq ft';
    const base = svc.price * size;
    const finishCost = base * (fin.mult - 1);
    const designFee = Math.round(base * 0.06);
    const total = Math.round((base + finishCost + designFee) / 1000) * 1000;
    $('#estTotal').textContent = taka(total);
    $('#estLines').innerHTML = `
      <div><span>${esc(svc.name)} (${size.toLocaleString()} sq ft)</span><strong>${taka(base)}</strong></div>
      <div><span>${fin.name} finish upgrade</span><strong>${taka(Math.round(finishCost))}</strong></div>
      <div><span>Design & supervision (6%)</span><strong>${taka(designFee)}</strong></div>
      <div><span>Rooms / zones</span><strong>${rooms}</strong></div>
      <div><span>Typical timeline</span><strong>${esc(svc.days)}</strong></div>`;
  };
  ['estService','estSize','estRooms'].forEach(id=>$('#'+id).addEventListener('input', update));
  $$('[data-finish]').forEach(b=>b.addEventListener('click',()=>{
    finishKey = b.dataset.finish;
    $$('[data-finish]').forEach(x=>x.classList.toggle('active', x===b));
    update();
  }));
  update();
}


function renderProcess(){
  const steps = [
    ['01','Free consultation','Call or book online. We listen first — lifestyle, budget, deadline — then suggest honestly what fits.','Day 1'],
    ['02','Site visit & measure','We visit your space, measure everything and note light, wiring and plumbing realities.','Day 2–4'],
    ['03','Design & fixed quote','Layout, 3D views, material board and one fixed written quotation. No hidden lines.','Week 1–2'],
    ['04','Build & handover','Our own team builds, with weekly photo updates. Deep clean, walkthrough, 2-year warranty.','Week 3+']
  ];
  $('#processGrid').innerHTML = steps.map(([n,t,d,when])=>`
    <article class="step reveal"><div class="step-num">${n}</div><h3>${t}</h3><p>${d}</p><span class="meta-chip">${when}</span></article>`).join('');
  initReveal();
}


function renderReviews(){
  const reviews = [
    ['Our flat finally feels like us — warm, not showroom-cold. They finished four days early and the final bill matched the quote.','Farhana Rahman','Full Home Interior · Dhanmondi'],
    ['Clients now compliment our office before meetings start. Weekly photo updates meant I never had to chase anyone.','Tanvir Hasan','Office Fit-out · Gulshan'],
    ['Kitchen ta ekdom perfect. Cooking ekhon moja lage, storage-o onek bereche. Dam ja bolechilo, tai niyeche.','Sharmin Akter','Modular Kitchen · Uttara']
  ];
  $('#reviewsGrid').innerHTML = reviews.map(([text,name,meta])=>`
    <article class="card review-card reveal">
      <div class="stars" aria-label="5 star rating">★★★★★</div>
      <blockquote>“${text}”</blockquote>
      <div class="reviewer"><span class="avatar">${name.split(' ').map(w=>w[0]).join('')}</span>
      <div><strong>${name}</strong><span>${meta}</span></div></div>
    </article>`).join('');
  const team = [['Arif Chowdhury','Principal Architect'],['Nabila Islam','Lead Interior Designer'],['Rashedul Karim','Project Manager'],['Mitu Das','3D Visualiser']];
  $('#teamBox').innerHTML = `<h3>Meet the studio</h3><div class="team-grid">${team.map(([name,role])=>`
    <div class="member"><span class="avatar">${name.split(' ').map(w=>w[0]).join('')}</span><strong>${name}</strong><br><span>${role}</span></div>`).join('')}</div>`;
  const faqs = [
    ['How much does interior design cost in Dhaka?','Full home interior starts at ৳1,850 per sq ft for Essential finish. A 1,200 sq ft flat typically lands between ৳22–32 lakh depending on finish. Use the estimator above, then we fix the exact number after a free site visit.'],
    ['Do you charge for the first consultation?','No. First consultation and site visit inside Dhaka are free. You only pay when you approve the design and quotation.'],
    ['Can I stay in the flat during renovation?','For paint and light renovation, usually yes — we seal work zones and clean daily. For full interior work we recommend staying elsewhere for the dusty middle weeks; we will tell you honestly which applies.'],
    ['What warranty do I get?','2-year workmanship warranty on everything we build, plus manufacturer warranty on hardware (up to 5 years on kitchen fittings).'],
    ['Apnara ki Dhaka-r baire kaj koren?','Hya, Chattogram, Sylhet o Khulna-te boro project kori. Choto kajer jonno design-only package niye nijer contractor diye korate paren — amra online-e guide kori.']
  ];
  $('#faqList').innerHTML = faqs.map(([q,a])=>`
    <div class="faq-item"><button type="button" class="faq-q" aria-expanded="false">${q}<span class="chev">+</span></button>
    <div class="faq-a"><p>${a}</p></div></div>`).join('');
  $$('.faq-item').forEach(item=>{
    const btn = $('.faq-q', item), body = $('.faq-a', item);
    btn.addEventListener('click', ()=>{
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      body.style.maxHeight = open ? body.scrollHeight + 'px' : '0';
    });
  });
  initReveal();
}


function renderBookForm(){
  const today = new Date().toISOString().slice(0,10);
  $('#bookForm').innerHTML = `
    <div class="form-grid">
      <div class="field"><label for="bookName">Your name *</label>
        <input type="text" id="bookName" placeholder="e.g. Farhana Rahman" autocomplete="name">
        <p class="error">Please write your name.</p></div>
      <div class="field"><label for="bookPhone">Mobile number *</label>
        <input type="tel" id="bookPhone" placeholder="01XXXXXXXXX" autocomplete="tel">
        <p class="error">Enter a valid Bangladeshi mobile number (01…). </p></div>
      <div class="field"><label for="bookService">Service needed</label>
        <select id="bookService">${state.services.map(s=>`<option>${esc(s.name)}</option>`).join('')}<option>Not sure yet</option></select></div>
      <div class="field"><label for="bookArea">Area</label>
        <input type="text" id="bookArea" placeholder="e.g. Dhanmondi"></div>
      <div class="field full"><label for="bookDate">Preferred site-visit date</label>
        <input type="date" id="bookDate" min="${today}"></div>
      <div class="field full"><label for="bookNote">About your space</label>
        <textarea id="bookNote" rows="3" placeholder="Flat size, rooms, budget idea, deadline…"></textarea></div>
    </div>
    <button class="btn btn-primary" type="submit">Request Free Consultation →</button>
    <p class="form-note">We call back within one working day. No spam, no obligation.</p>`;
  $('#bookForm').addEventListener('submit', e=>{
    e.preventDefault();
    const name = $('#bookName'), phone = $('#bookPhone');
    let ok = true;
    const mark = (input, valid)=>{ input.closest('.field').classList.toggle('invalid', !valid); if(!valid) ok=false; };
    mark(name, name.value.trim().length >= 2);
    mark(phone, /^01[3-9]\d{8}$/.test(phone.value.replace(/[\s-]/g,'')));
    if(!ok){ toast('Please fix the highlighted fields.'); return; }
    const booking = {
      id:'b'+Date.now(), name:name.value.trim(), phone:phone.value.trim(),
      service:$('#bookService').value, area:$('#bookArea').value.trim()||'—',
      date:$('#bookDate').value||'Flexible', note:$('#bookNote').value.trim(), status:'New'
    };
    state.bookings.unshift(booking); saveState();
    $('#bookForm').innerHTML = `<div class="success-box">
      <div class="big">🎉</div><h3>Thank you, ${esc(booking.name.split(' ')[0])}!</h3>
      <p>Your <strong>${esc(booking.service)}</strong> consultation request is saved.<br>
      We will call <strong>${esc(booking.phone)}</strong> within one working day to fix the site visit.</p>
      <button type="button" class="btn btn-ghost" id="bookAgain">Book another consultation</button></div>`;
    $('#bookAgain').addEventListener('click', renderBookForm);
    toast('✅ Consultation request received!');
  });
}


function initChrome(){
  const header = $('#header'), toTop = $('#toTop');
  addEventListener('scroll', ()=>{
    header.classList.toggle('scrolled', scrollY > 10);
    toTop.classList.toggle('show', scrollY > 600);
  }, {passive:true});
  toTop.addEventListener('click', ()=>scrollTo({top:0, behavior:'smooth'}));
  const nav = $('#nav'), menuBtn = $('#menuBtn');
  menuBtn.addEventListener('click', ()=>{
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? '✕' : '☰';
  });
  $$('#nav a').forEach(a=>a.addEventListener('click', ()=>{
    nav.classList.remove('open'); menuBtn.textContent='☰'; menuBtn.setAttribute('aria-expanded','false');
  }));
  $('#newsletterForm').addEventListener('submit', e=>{
    e.preventDefault();
    const email = $('#newsletterEmail').value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ toast('Please enter a valid email address.'); return; }
    state.messages.unshift({id:'m'+Date.now(), name:'Newsletter subscriber', email, text:'Subscribed to monthly design notes.', read:false});
    saveState();
    $('#newsletterEmail').value = '';
    toast('✅ Subscribed! First design note arrives next month.');
  });
}


const QUICK_QUESTIONS = ['💰 Price koto?','🛋️ Services ki ki?','📍 Address kothay?','📅 Booking kivabe?','⏱ Koto din lagbe?'];
function initChat(){
  $('#chatRoot').innerHTML = `
    <button class="chat-fab" id="chatFab" type="button" aria-label="Open AI Assistant chat">
      <span class="dot" aria-hidden="true"></span> 💬 <span class="label">AI Assistant</span>
    </button>
    <section class="chat-panel" id="chatPanel" aria-label="AI Assistant chat">
      <div class="chat-head">
        <span class="avatar">🤖</span>
        <div><strong>AI Assistant</strong><span>Nirman Interiors · online</span></div>
        <button class="chat-close" id="chatClose" type="button" aria-label="Close chat">✕</button>
      </div>
      <div class="chat-body" id="chatBody"></div>
      <div class="quick-row" id="quickRow">${QUICK_QUESTIONS.map(q=>`<button type="button" class="quick-btn">${q}</button>`).join('')}</div>
      <form class="chat-form" id="chatForm">
        <input type="text" id="chatInput" placeholder="Ask in Bangla or English…" aria-label="Type your message" autocomplete="off">
        <button class="chat-send" type="submit" aria-label="Send message">➤</button>
      </form>
    </section>`;
  const panel = $('#chatPanel');
  let greeted = false;
  const toggle = open=>{
    panel.classList.toggle('open', open);
    if(open && !greeted){
      greeted = true;
      addMsg('bot', 'Assalamu alaikum! 👋 Ami Nirman Interiors-er AI Assistant.\nService, dam, somoy ba booking niye jekono proshno korun — Bangla ba English, dutotei bujhi.');
    }
    if(open) setTimeout(()=>$('#chatInput').focus(), 250);
  };
  $('#chatFab').addEventListener('click', ()=>toggle(!panel.classList.contains('open')));
  $('#chatClose').addEventListener('click', ()=>toggle(false));
  $$('#quickRow .quick-btn').forEach(b=>b.addEventListener('click', ()=>sendChat(b.textContent.replace(/^\S+\s/,''))));
  $('#chatForm').addEventListener('submit', e=>{
    e.preventDefault();
    const v = $('#chatInput').value.trim(); if(!v) return;
    $('#chatInput').value = ''; sendChat(v);
  });
}
function addMsg(who, text){
  const body = $('#chatBody'); if(!body) return null;
  const div = document.createElement('div');
  div.className = 'msg ' + who; div.textContent = text;
  body.appendChild(div); body.scrollTop = body.scrollHeight;
  return div;
}
function sendChat(text){
  addMsg('user', text);
  const typing = addMsg('bot', '');
  if(typing){ typing.classList.add('typing'); typing.innerHTML = '<i></i><i></i><i></i>'; }
  setTimeout(()=>{
    if(typing) typing.remove();
    addMsg('bot', chatAnswer(text));
  }, 650 + Math.random()*450);
}


function chatAnswer(raw){
  const q = ' ' + raw.toLowerCase() + ' ';
  const has = (...words)=>words.some(w=>q.includes(w));
  const s = state.settings;
  // Specific service match first
  const svc = state.services.find(x=>q.includes(x.name.toLowerCase().split(' ')[0]) && x.name.length > 3 &&
    (q.includes('kitchen') ? x.name.includes('Kitchen') : q.includes('office') ? x.name.includes('Office') :
     q.includes('café')||q.includes('cafe')||q.includes('restaurant') ? x.name.includes('Café') :
     q.includes('paint')||q.includes('renovation') ? x.name.includes('Renovation') :
     q.includes('design-only')||q.includes('design only') ? x.name.includes('Design') :
     q.includes('home')||q.includes('flat')||q.includes('basha')||q.includes('বাসা') ? x.name.includes('Home') : false));
  if(has('assalamu','hello','hi ','hey','হ্যালো','সালাম'))
    return 'Wa alaikum assalam! 😊 Kemon achen? Service, dam ba booking niye ki jante chan?';
  if(has('thank','dhonnobad','ধন্যবাদ','shukriya'))
    return 'Apnakeo dhonnobad! 🙏 Ar kichu jante chaile bolun, nahole niche theke free consultation book kore felun.';
  if(has('address','thikana','ঠিকানা','kothay','location','office kothay'))
    return `Amader studio: ${s.address}.\n🕙 ${s.hours}\n📞 ${s.phone}\n✉️ ${s.email}`;
  if(has('phone','number','call','jogajog','যোগাযোগ','mobile'))
    return `Call korun: ${s.phone} (${s.hours}).\nEmail: ${s.email}\nChaile website thekei free consultation book korte paren — niche "Book Consultation" form ache.`;
  if(has('booking','book','appointment','consultation','site visit','visit'))
    return 'Booking khub shohoj! 📅\n1) Niche "Book Consultation" form-e name + mobile number din\n2) Service ar area select korun\n3) Amra 1 working day-er moddhe call kore free site visit-er somoy thik korbo.\nFirst consultation + site visit sompurno FREE.';
  if(has('warranty','guarantee','ওয়ারেন্টি'))
    return 'Amader sob kaj-e 2-year workmanship warranty thake. Kitchen hardware-e manufacturer warranty up to 5 years. Kono problem hole free-te thik kore dei.';
  if(has('payment','pay','kisti','installment','advance','টাকা দিতে','payment kivabe'))
    return 'Payment 3 dhap-e: booking-e 30% advance, kajer majhe 50%, handover-e baki 20%. Bank transfer, bKash ba card — sob chole. Quotation fixed, majhkhane dam bare na.';
  if(has('time','somoy','সময়','koto din','kotodin','duration','lagbe','deadline','khola','open'))
    return `Studio khola: ${s.hours}.\nKajer somoy service onujayi:\n` +
      state.services.map(x=>`• ${x.name}: ${x.days}`).join('\n');
  if(svc && has('dam','price','koto','cost','charge','rate','দাম','খরচ'))
    return `${svc.icon} ${svc.name}: ${taka(svc.price)} ${svc.unit}.\n⏱ Somoy lage ${svc.days}.\nIncluded: ${(svc.includes||[]).join(', ')}.\nExact dam free site visit-er por fixed quotation-e paben.`;
  if(has('dam','price','koto taka','cost','charge','rate','দাম','খরচ','budget'))
    return 'Amader price list 💰\n' +
      state.services.map(x=>`• ${x.name}: ${taka(x.price)} ${x.unit}`).join('\n') +
      '\n\nWebsite-e Cost Estimator ache — size dile motamuti budget peye jaben. Exact fixed quotation free site visit-er por.';
  if(has('service','ki ki','কী কী','kaj koren','offer'))
    return 'Amra ja ja kori 🛋️\n' +
      state.services.map(x=>`${x.icon} ${x.name} — ${taka(x.price)} ${x.unit}`).join('\n') +
      '\n\nKono ekta niye bistarito jante chaile nam bolun!';
  if(has('project','kaj dekha','portfolio','example','ager kaj'))
    return 'Recent kichu kaj 🏠\n' +
      state.projects.slice(0,5).map(p=>`• ${p.title} (${p.area}) — ${p.size.toLocaleString()} sq ft, ${taka(p.budget)}`).join('\n') +
      '\n\nWebsite-er Projects section-e sobgulo filter kore dekhte parben.';
  if(has('area','chattogram','sylhet','khulna','dhaka-r baire','baire kaj'))
    return 'Amra mainly Dhaka-te kaj kori. Chattogram, Sylhet o Khulna-te boro project (office/café/full home) kori. Choto kaj hole Design-Only Package niye nijer contractor diye korate paren, amra online guide kori.';
  if(has('kitchen','ranna','রান্না'))
    { const k = state.services.find(x=>x.name.includes('Kitchen'));
      return `🍳 Modular Kitchen package shuru ${taka(k.price)} theke, somoy ${k.days}.\nIncluded: ${(k.includes||[]).join(', ')}.`; }
  if(has('admin'))
    return 'Admin Panel website-er vitorei ache — upore dan dike boro "🔐 Admin Panel" button. (Demo password README-te deya ache.)';
  return 'Bujhlam! 😊 Ami service, dam, somoy, address ar booking niye uttor dite pari.\nJemon jiggesh korun: "Kitchen-er dam koto?" ba "Booking kivabe korbo?"\nSorashori kotha bolte chaile call korun: ' + s.phone;
}


const ADMIN_PASSWORD = 'admin123';
let adminAuthed = false;
function initAdmin(){
  $('#adminRoot').innerHTML = `
    <div class="modal-backdrop" id="adminLoginBackdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-label="Admin login">
        <button class="modal-close" id="adminLoginClose" aria-label="Close">✕</button>
        <div class="lock">🔐</div>
        <h2>Admin Panel</h2>
        <p class="sub">Nirman Interiors dashboard — inside this website.<br>Enter the admin password to continue.</p>
        <form id="adminLoginForm" novalidate>
          <div class="field"><label for="adminPassword">Password</label>
            <input type="password" id="adminPassword" placeholder="Admin password" autocomplete="current-password">
            <p class="error">Wrong password. Try again.</p></div>
          <button class="btn btn-primary" type="submit">Open Dashboard →</button>
        </form>
        <div class="demo-hint">Demo password: <strong>admin123</strong></div>
      </div>
    </div>
    <div class="admin-shell" id="adminShell" aria-label="Admin dashboard"></div>`;
  const openLogin = ()=>{
    if(adminAuthed){ openAdminShell(); return; }
    $('#adminLoginBackdrop').classList.add('open');
    setTimeout(()=>$('#adminPassword').focus(), 200);
  };
  $('#adminOpenBtn').addEventListener('click', openLogin);
  const btn2 = $('#adminOpenBtn2'); if(btn2) btn2.addEventListener('click', openLogin);
  $('#adminLoginClose').addEventListener('click', ()=>$('#adminLoginBackdrop').classList.remove('open'));
  $('#adminLoginBackdrop').addEventListener('click', e=>{
    if(e.target.id==='adminLoginBackdrop') e.currentTarget.classList.remove('open');
  });
  $('#adminLoginForm').addEventListener('submit', e=>{
    e.preventDefault();
    const input = $('#adminPassword');
    if(input.value === ADMIN_PASSWORD){
      adminAuthed = true;
      input.closest('.field').classList.remove('invalid');
      $('#adminLoginBackdrop').classList.remove('open');
      input.value = '';
      openAdminShell();
      toast('👋 Welcome back, Admin!');
    } else {
      input.closest('.field').classList.add('invalid');
      input.select();
    }
  });
  document.addEventListener('keydown', e=>{
    if(e.key === 'Escape'){
      $('#adminLoginBackdrop').classList.remove('open');
      const shell = $('#adminShell'); if(shell) shell.classList.remove('open');
      const panel = $('#chatPanel'); if(panel) panel.classList.remove('open');
    }
  });
}
function openAdminShell(){
  renderAdminShell();
  $('#adminShell').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeAdminShell(){
  $('#adminShell').classList.remove('open');
  document.body.style.overflow = '';
  refreshSite();
}
function refreshSite(){
  applySettings();
  if(typeof renderServices === 'function') renderServices();
  if(typeof renderProjectFilters === 'function'){ renderProjectFilters(); renderProjects(); }
  if(typeof renderEstimator === 'function') renderEstimator();
  if(typeof renderBookForm === 'function') renderBookForm();
}


let adminTab = 'overview';
const ADMIN_TABS = [
  ['overview','📊','Overview'],['projects','🏠','Projects'],['services','🛋️','Services'],
  ['bookings','📅','Bookings'],['messages','✉️','Messages'],['settings','⚙️','Settings']
];
function renderAdminShell(){
  const newBookings = state.bookings.filter(b=>b.status==='New').length;
  const unread = state.messages.filter(m=>!m.read).length;
  $('#adminShell').innerHTML = `
    <div class="admin-top">
      <span class="logo-mark" aria-hidden="true">N</span>
      <h2>Nirman Interiors</h2><span class="badge">Admin Panel</span>
      <div class="spacer"></div>
      <button type="button" id="adminViewSite">🌐 View Website</button>
      <button type="button" id="adminLogout">Log out</button>
    </div>
    <div class="admin-body">
      <nav class="admin-side" aria-label="Admin sections">
        ${ADMIN_TABS.map(([key,icon,label])=>`
          <button type="button" class="admin-tab ${adminTab===key?'active':''}" data-tab="${key}">
            ${icon} ${label}
            ${key==='bookings'&&newBookings?`<span class="count">${newBookings}</span>`:''}
            ${key==='messages'&&unread?`<span class="count">${unread}</span>`:''}
          </button>`).join('')}
      </nav>
      <div class="admin-main" id="adminMain"></div>
    </div>`;
  $$('#adminShell .admin-tab').forEach(b=>b.addEventListener('click', ()=>{
    adminTab = b.dataset.tab; renderAdminShell();
  }));
  $('#adminViewSite').addEventListener('click', closeAdminShell);
  $('#adminLogout').addEventListener('click', ()=>{
    adminAuthed = false; closeAdminShell(); toast('Logged out. See you soon!');
  });
  renderAdminTab();
}
function renderAdminTab(){
  const main = $('#adminMain'); if(!main) return;
  if(adminTab==='overview') main.innerHTML = adminOverviewHTML(), bindAdminOverview();
  else if(adminTab==='projects') main.innerHTML = adminProjectsHTML(), bindAdminProjects();
  else if(adminTab==='services') main.innerHTML = adminServicesHTML(), bindAdminServices();
  else if(adminTab==='bookings') main.innerHTML = adminBookingsHTML(), bindAdminBookings();
  else if(adminTab==='messages') main.innerHTML = adminMessagesHTML(), bindAdminMessages();
  else if(adminTab==='settings') main.innerHTML = adminSettingsHTML(), bindAdminSettings();
}
function adminOverviewHTML(){
  const pipeline = state.bookings.filter(b=>b.status!=='Cancelled').length;
  const avgBudget = state.projects.length
    ? Math.round(state.projects.reduce((a,p)=>a+Number(p.budget||0),0)/state.projects.length) : 0;
  const byType = {};
  state.projects.forEach(p=>byType[p.type]=(byType[p.type]||0)+1);
  const max = Math.max(1, ...Object.values(byType));
  return `<h3 class="page-title">📊 Overview</h3>
    <div class="stat-grid">
      <div class="stat-card"><span class="icon">🏠</span><strong>${state.projects.length}</strong><span>Projects on website</span></div>
      <div class="stat-card"><span class="icon">🛋️</span><strong>${state.services.length}</strong><span>Services offered</span></div>
      <div class="stat-card"><span class="icon">📅</span><strong>${pipeline}</strong><span>Consultation bookings</span></div>
      <div class="stat-card"><span class="icon">💰</span><strong>${taka(avgBudget)}</strong><span>Average project budget</span></div>
    </div>
    <div class="panel"><h4>Projects by type</h4>
      ${Object.entries(byType).map(([t,n])=>`
        <div class="bar-row"><span>${esc(t)}</span><div class="bar"><i style="width:${n/max*100}%"></i></div><span>${n}</span></div>`).join('') || '<p>No projects yet.</p>'}
    </div>
    <div class="panel"><h4>Latest bookings</h4>
      ${state.bookings.slice(0,4).map(b=>`<p style="padding:.45rem 0;border-bottom:1px dashed var(--line)">
        <strong>${esc(b.name)}</strong> — ${esc(b.service)} · ${esc(b.area)} · <span class="status-pill status-${esc(b.status)}">${esc(b.status)}</span></p>`).join('') || '<p>No bookings yet.</p>'}
      <button type="button" class="btn btn-ghost" id="goBookings" style="margin-top:1rem">Manage bookings →</button>
    </div>`;
}
function bindAdminOverview(){
  const b = $('#goBookings');
  if(b) b.addEventListener('click', ()=>{ adminTab='bookings'; renderAdminShell(); });
}


let editingProjectId = null;
function adminProjectsHTML(){
  const p = state.projects.find(x=>x.id===editingProjectId) || {};
  return `<h3 class="page-title">🏠 Projects</h3>
  <div class="panel"><h4>${editingProjectId?'Edit project':'Add new project'}</h4>
    <form class="admin-form" id="projectForm">
      <div class="field"><label>Title *</label><input type="text" id="pfTitle" value="${esc(p.title||'')}" placeholder="e.g. Sunlit Family Flat"></div>
      <div class="field"><label>Area *</label><input type="text" id="pfArea" value="${esc(p.area||'')}" placeholder="e.g. Dhanmondi"></div>
      <div class="field"><label>Type</label><select id="pfType">
        ${['Home','Office','Café'].map(t=>`<option ${p.type===t?'selected':''}>${t}</option>`).join('')}</select></div>
      <div class="field"><label>Size (sq ft)</label><input type="number" id="pfSize" min="50" value="${p.size||1000}"></div>
      <div class="field"><label>Budget (৳)</label><input type="number" id="pfBudget" min="0" step="10000" value="${p.budget||1000000}"></div>
      <div class="field"><label>Timeline (weeks)</label><input type="number" id="pfWeeks" min="1" value="${p.weeks||8}"></div>
      <div class="field full"><label>Description</label><textarea id="pfDesc" rows="2" placeholder="One warm line about this space…">${esc(p.desc||'')}</textarea></div>
      <div class="full" style="display:flex;gap:.7rem;flex-wrap:wrap">
        <button class="btn btn-primary" type="submit">${editingProjectId?'Save changes':'Add project'}</button>
        ${editingProjectId?'<button class="btn btn-ghost" type="button" id="pfCancel">Cancel edit</button>':''}
      </div>
    </form></div>
  <div class="panel"><h4>All projects (${state.projects.length})</h4><div class="table-wrap"><table>
    <thead><tr><th>Project</th><th>Area</th><th>Type</th><th>Size</th><th>Budget</th><th>Actions</th></tr></thead>
    <tbody>${state.projects.map(x=>`<tr>
      <td><strong>${esc(x.title)}</strong></td><td>${esc(x.area)}</td><td>${esc(x.type)}</td>
      <td>${Number(x.size).toLocaleString()} sq ft</td><td>${taka(x.budget)}</td>
      <td><div class="row-actions">
        <button type="button" class="icon-btn" data-edit-project="${esc(x.id)}">Edit</button>
        <button type="button" class="icon-btn danger" data-del-project="${esc(x.id)}">Delete</button>
      </div></td></tr>`).join('')}</tbody></table></div></div>`;
}
function bindAdminProjects(){
  $('#projectForm').addEventListener('submit', e=>{
    e.preventDefault();
    const title = $('#pfTitle').value.trim(), area = $('#pfArea').value.trim();
    if(!title || !area){ toast('Title and area are required.'); return; }
    const data = { title, area, type:$('#pfType').value,
      size:Number($('#pfSize').value)||0, budget:Number($('#pfBudget').value)||0,
      weeks:Number($('#pfWeeks').value)||1, desc:$('#pfDesc').value.trim() };
    if(editingProjectId){
      Object.assign(state.projects.find(x=>x.id===editingProjectId), data);
      toast('✅ Project updated — website-e dekha jacche.');
    } else {
      state.projects.unshift({id:'p'+Date.now(), hue:Math.floor(Math.random()*360), ...data});
      toast('✅ Project added to website!');
    }
    editingProjectId = null; saveState(); renderAdminShell();
  });
  const cancel = $('#pfCancel');
  if(cancel) cancel.addEventListener('click', ()=>{ editingProjectId=null; renderAdminShell(); });
  $$('[data-edit-project]').forEach(b=>b.addEventListener('click', ()=>{
    editingProjectId = b.dataset.editProject; renderAdminShell();
    $('#adminMain').scrollTop = 0;
  }));
  $$('[data-del-project]').forEach(b=>b.addEventListener('click', ()=>{
    const proj = state.projects.find(x=>x.id===b.dataset.delProject);
    if(!confirm(`Delete "${proj.title}" from the website?`)) return;
    state.projects = state.projects.filter(x=>x.id!==proj.id);
    if(editingProjectId===proj.id) editingProjectId = null;
    saveState(); renderAdminShell(); toast('🗑️ Project deleted.');
  }));
}


let editingServiceId = null;
function adminServicesHTML(){
  const s = state.services.find(x=>x.id===editingServiceId) || {};
  return `<h3 class="page-title">🛋️ Services</h3>
  <div class="panel"><h4>${editingServiceId?'Edit service':'Add new service'}</h4>
    <form class="admin-form" id="serviceForm">
      <div class="field"><label>Icon (emoji)</label><input type="text" id="sfIcon" value="${esc(s.icon||'✨')}" maxlength="4"></div>
      <div class="field"><label>Service name *</label><input type="text" id="sfName" value="${esc(s.name||'')}" placeholder="e.g. Modular Kitchen"></div>
      <div class="field"><label>Price (৳)</label><input type="number" id="sfPrice" min="0" value="${s.price||50000}"></div>
      <div class="field"><label>Price unit</label><select id="sfUnit">
        ${['per sq ft','starting package','per room package'].map(u=>`<option ${s.unit===u?'selected':''}>${u}</option>`).join('')}</select></div>
      <div class="field"><label>Timeline</label><input type="text" id="sfDays" value="${esc(s.days||'14–21 days')}"></div>
      <div class="field"><label>Includes (comma separated)</label><input type="text" id="sfIncludes" value="${esc((s.includes||[]).join(', '))}"></div>
      <div class="field full"><label>Description</label><textarea id="sfDesc" rows="2">${esc(s.desc||'')}</textarea></div>
      <div class="full" style="display:flex;gap:.7rem;flex-wrap:wrap">
        <button class="btn btn-primary" type="submit">${editingServiceId?'Save changes':'Add service'}</button>
        ${editingServiceId?'<button class="btn btn-ghost" type="button" id="sfCancel">Cancel edit</button>':''}
      </div>
    </form></div>
  <div class="panel"><h4>All services (${state.services.length})</h4><div class="table-wrap"><table>
    <thead><tr><th>Service</th><th>Price</th><th>Timeline</th><th>Actions</th></tr></thead>
    <tbody>${state.services.map(x=>`<tr>
      <td><strong>${esc(x.icon)} ${esc(x.name)}</strong></td><td>${taka(x.price)} ${esc(x.unit)}</td><td>${esc(x.days)}</td>
      <td><div class="row-actions">
        <button type="button" class="icon-btn" data-edit-service="${esc(x.id)}">Edit</button>
        <button type="button" class="icon-btn danger" data-del-service="${esc(x.id)}">Delete</button>
      </div></td></tr>`).join('')}</tbody></table></div></div>`;
}
function bindAdminServices(){
  $('#serviceForm').addEventListener('submit', e=>{
    e.preventDefault();
    const name = $('#sfName').value.trim();
    if(!name){ toast('Service name is required.'); return; }
    const data = { icon:$('#sfIcon').value.trim()||'✨', name,
      price:Number($('#sfPrice').value)||0, unit:$('#sfUnit').value,
      days:$('#sfDays').value.trim(), desc:$('#sfDesc').value.trim(),
      includes:$('#sfIncludes').value.split(',').map(x=>x.trim()).filter(Boolean) };
    if(editingServiceId){
      Object.assign(state.services.find(x=>x.id===editingServiceId), data);
      toast('✅ Service updated.');
    } else {
      state.services.push({id:'s'+Date.now(), ...data});
      toast('✅ Service added to website!');
    }
    editingServiceId = null; saveState(); renderAdminShell();
  });
  const cancel = $('#sfCancel');
  if(cancel) cancel.addEventListener('click', ()=>{ editingServiceId=null; renderAdminShell(); });
  $$('[data-edit-service]').forEach(b=>b.addEventListener('click', ()=>{
    editingServiceId = b.dataset.editService; renderAdminShell(); $('#adminMain').scrollTop = 0;
  }));
  $$('[data-del-service]').forEach(b=>b.addEventListener('click', ()=>{
    const svc = state.services.find(x=>x.id===b.dataset.delService);
    if(!confirm(`Delete "${svc.name}" service?`)) return;
    state.services = state.services.filter(x=>x.id!==svc.id);
    if(editingServiceId===svc.id) editingServiceId = null;
    saveState(); renderAdminShell(); toast('🗑️ Service deleted.');
  }));
}


function adminBookingsHTML(){
  return `<h3 class="page-title">📅 Consultation Bookings</h3>
  <div class="panel"><div class="table-wrap"><table>
    <thead><tr><th>Client</th><th>Service</th><th>Area</th><th>Preferred date</th><th>Note</th><th>Status</th><th></th></tr></thead>
    <tbody>${state.bookings.map(b=>`<tr>
      <td><strong>${esc(b.name)}</strong><br><span style="color:var(--muted)">${esc(b.phone)}</span></td>
      <td>${esc(b.service)}</td><td>${esc(b.area)}</td><td>${esc(b.date)}</td>
      <td style="max-width:220px">${esc(b.note||'—')}</td>
      <td><select class="status-select" data-booking-status="${esc(b.id)}" aria-label="Booking status">
        ${['New','Confirmed','Done','Cancelled'].map(st=>`<option ${b.status===st?'selected':''}>${st}</option>`).join('')}
      </select></td>
      <td><button type="button" class="icon-btn danger" data-del-booking="${esc(b.id)}">Delete</button></td>
    </tr>`).join('') || '<tr><td colspan="7">No bookings yet. Website form theke booking ele ekhane dekhabe.</td></tr>'}
    </tbody></table></div></div>`;
}
function bindAdminBookings(){
  $$('[data-booking-status]').forEach(sel=>sel.addEventListener('change', ()=>{
    const b = state.bookings.find(x=>x.id===sel.dataset.bookingStatus);
    b.status = sel.value; saveState(); renderAdminShell();
    toast(`📅 ${b.name}-er booking ekhon: ${b.status}`);
  }));
  $$('[data-del-booking]').forEach(btn=>btn.addEventListener('click', ()=>{
    const b = state.bookings.find(x=>x.id===btn.dataset.delBooking);
    if(!confirm(`Delete booking from ${b.name}?`)) return;
    state.bookings = state.bookings.filter(x=>x.id!==b.id);
    saveState(); renderAdminShell(); toast('🗑️ Booking deleted.');
  }));
}
function adminMessagesHTML(){
  return `<h3 class="page-title">✉️ Messages & Subscribers</h3>
  ${state.messages.map(m=>`
    <div class="msg-item ${m.read?'':'unread'}">
      <strong>${esc(m.name)} ${m.read?'':'<span class="status-pill status-New">New</span>'}</strong>
      <span>${esc(m.email)}</span>
      <p>${esc(m.text)}</p>
      <div class="row-actions">
        ${m.read?'':`<button type="button" class="icon-btn" data-read-msg="${esc(m.id)}">Mark read</button>`}
        <a class="icon-btn" href="mailto:${esc(m.email)}">Reply by email</a>
        <button type="button" class="icon-btn danger" data-del-msg="${esc(m.id)}">Delete</button>
      </div>
    </div>`).join('') || '<div class="panel"><p>No messages yet.</p></div>'}`;
}
function bindAdminMessages(){
  $$('[data-read-msg]').forEach(b=>b.addEventListener('click', ()=>{
    state.messages.find(m=>m.id===b.dataset.readMsg).read = true;
    saveState(); renderAdminShell();
  }));
  $$('[data-del-msg]').forEach(b=>b.addEventListener('click', ()=>{
    state.messages = state.messages.filter(m=>m.id!==b.dataset.delMsg);
    saveState(); renderAdminShell(); toast('🗑️ Message deleted.');
  }));
}


function adminSettingsHTML(){
  const s = state.settings;
  return `<h3 class="page-title">⚙️ Website Settings</h3>
  <div class="panel"><h4>Contact & hero text</h4>
    <form class="admin-form" id="settingsForm">
      <div class="field"><label>Phone</label><input type="text" id="setPhone" value="${esc(s.phone)}"></div>
      <div class="field"><label>Email</label><input type="email" id="setEmail" value="${esc(s.email)}"></div>
      <div class="field full"><label>Studio address</label><input type="text" id="setAddress" value="${esc(s.address)}"></div>
      <div class="field full"><label>Opening hours</label><input type="text" id="setHours" value="${esc(s.hours)}"></div>
      <div class="field full"><label>Hero headline (blank = default, one line per row)</label>
        <textarea id="setHeroTitle" rows="3" placeholder="Homes that feel warm…">${esc(s.heroTitle||'')}</textarea></div>
      <div class="field full"><label>Hero subtitle (blank = default)</label>
        <textarea id="setHeroSub" rows="2">${esc(s.heroSub||'')}</textarea></div>
      <div class="full"><button class="btn btn-primary" type="submit">Save & publish to website</button></div>
    </form></div>
  <div class="panel"><h4>Data</h4>
    <p style="color:var(--ink-2);margin-bottom:1rem">All admin changes save in this browser (localStorage) and show on the website immediately.</p>
    <button type="button" class="btn btn-ghost" id="resetData">↺ Reset demo data</button>
  </div>`;
}
function bindAdminSettings(){
  $('#settingsForm').addEventListener('submit', e=>{
    e.preventDefault();
    state.settings = {
      phone:$('#setPhone').value.trim(), email:$('#setEmail').value.trim(),
      address:$('#setAddress').value.trim(), hours:$('#setHours').value.trim(),
      heroTitle:$('#setHeroTitle').value.trim(), heroSub:$('#setHeroSub').value.trim()
    };
    saveState(); applySettings();
    toast('✅ Settings published — website-e update hoye geche!');
  });
  $('#resetData').addEventListener('click', ()=>{
    if(!confirm('Reset all demo data to the original? Bookings and edits will be lost.')) return;
    state = JSON.parse(JSON.stringify(DEFAULTS));
    saveState(); renderAdminShell(); refreshSite();
    toast('↺ Demo data reset.');
  });
}
