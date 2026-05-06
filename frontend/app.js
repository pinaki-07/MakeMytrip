'use strict';
// SkyWings – app.js  (connected to Spring Boot backend)

/* ─── fallback static data (used only when backend is unreachable) ─── */
const AIRLINES=[
  {n:'IndiGo',c:'6E',bg:'#ede0ff',fc:'#4b0082'},
  {n:'Air India',c:'AI',bg:'#ffe0e0',fc:'#8B0000'},
  {n:'SpiceJet',c:'SG',bg:'#ffebee',fc:'#d32f2f'},
  {n:'Vistara',c:'UK',bg:'#f0f0f0',fc:'#2c2c2c'},
  {n:'Go First',c:'G8',bg:'#fff3e0',fc:'#e65100'},
  {n:'Akasa Air',c:'QP',bg:'#fff8e1',fc:'#ff6d00'}
];
const TIMES=[
  {d:'05:30',a:'07:45',dur:'2h 15m'},{d:'07:00',a:'09:20',dur:'2h 20m'},
  {d:'09:15',a:'11:30',dur:'2h 15m'},{d:'11:45',a:'14:00',dur:'2h 15m'},
  {d:'13:30',a:'15:50',dur:'2h 20m'},{d:'16:00',a:'18:15',dur:'2h 15m'},
  {d:'18:30',a:'20:50',dur:'2h 20m'},{d:'20:45',a:'23:00',dur:'2h 15m'},
  {d:'22:15',a:'00:30',dur:'2h 15m'}
];
const PRICES=[1899,2299,2499,2799,3099,3299,3499,3899,4199];
const SEATS=[2,5,8,12,18,24,32,6,15];

const ST={
  user:null, bookings:[],
  selFlight:null, booking:null,
  seatPref:'Window', payMethod:'card',
  selUPI:null, selBank:null,
  flights:[], lastTicket:null,
  // stores backend booking id after bookFlight API call
  backendBookingId: null
};

/* ── utils ── */
const $=id=>document.getElementById(id);
const fINR=n=>'₹'+Number(n).toLocaleString('en-IN');
const uid=(p='ID')=>p+'-'+Math.random().toString(36).substring(2,9).toUpperCase();
const randSeat=()=>['A','B','C','D','E','F'][Math.floor(Math.random()*6)]+'-'+(Math.floor(Math.random()*35)+1);
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

function showToast(msg,type='success'){
  const wrap=$('toast-wrap');
  const el=document.createElement('div');
  el.className=`toast-item toast-${type}`;
  const icons={success:'✅',error:'❌',info:'ℹ️',warning:'⚠️'};
  el.innerHTML=`<span>${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
  wrap.appendChild(el);
  setTimeout(()=>{el.classList.add('fade-out');setTimeout(()=>el.remove(),320)},3200);
}
function showSpinner(){$('spinner').classList.remove('hidden')}
function hideSpinner(){$('spinner').classList.add('hidden')}

/* ── navigation ── */
function showPage(pg){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const el=$('page-'+pg);
  if(el){el.classList.add('active');window.scrollTo({top:0,behavior:'smooth'})}
  document.querySelectorAll('.nav-link').forEach(l=>l.classList.toggle('active',l.dataset.page===pg));
  if(pg==='bookings') renderBookings();
  if(pg==='profile')  renderProfile();
  if(pg==='payment')  renderPaySummary();
}
function toggleMobileNav(){$('nav-links').classList.toggle('open')}

/* ════════════════════════════════════════════════
   AUTH  –  connected to /userregister  /userlogin
   ════════════════════════════════════════════════ */
function oauthLogin(provider){
  showSpinner();
  setTimeout(()=>{
    hideSpinner();
    const u={first:provider,last:'User',email:provider.toLowerCase()+'@oauth.demo',phone:'+91 00000 00000',pass:'__oauth__',id:uid('USR')};
    ST.user=u;
    localStorage.setItem('sw_cu',JSON.stringify(u));
    updateNav();
    showToast(`Signed in with ${provider} OAuth2 ✅`,'success');
    showPage('home');
  },1100);
}

async function doLogin(){
  const e=$('login-email').value.trim(), p=$('login-pass').value.trim();
  if(!e||!p){showToast('Please fill all fields','error');return}
  if(!validEmail(e)){showToast('Invalid email address','error');return}
  showSpinner();
  try{
    // ── BACKEND CALL: POST /userlogin ──
    const res = await apiLogin({email:e, password:p});
    hideSpinner();
    if(res.statuscode===200 && res.status==='success'){
      const userData = res.data;
      // map backend UserRegistration fields → ST.user
      const u={
        id: userData.id,
        first: userData.firstName,
        last:  userData.lastName,
        email: userData.email,
        phone: String(userData.phoneNumber||''),
        pass:  '__backend__'
      };
      ST.user=u;
      localStorage.setItem('sw_cu',JSON.stringify(u));
      updateNav();
      showToast('Welcome back, '+u.first+'! ✈','success');
      showPage('home');
    } else {
      showToast(res.message||'Wrong credentials','error');
    }
  }catch(err){
    hideSpinner();
    showToast('Cannot reach server. Check if backend is running.','error');
    console.error('Login error:',err);
  }
}

async function doSignup(){
  const f=$('s-first').value.trim(), l=$('s-last').value.trim(),
        e=$('s-email').value.trim(), ph=$('s-phone').value.trim(),
        p=$('s-pass').value.trim();
  if(!f||!l||!e||!ph||!p){showToast('Please fill all fields','error');return}
  if(!validEmail(e)){showToast('Invalid email','error');return}
  if(p.length<8){showToast('Password must be at least 8 characters','error');return}
  if(!$('s-terms').checked){showToast('Please accept Terms & Conditions','warning');return}
  showSpinner();
  try{
    // ── BACKEND CALL: POST /userregister ──
    const res = await apiRegister({
      firstName:   f,
      lastName:    l,
      email:       e,
      password:    p,
      phoneNumber: ph.replace(/\D/g,'') // send digits only
    });
    hideSpinner();
    if(res.statuscode===201 && res.status==='success'){
      const userData = res.data;
      const u={
        id:    userData.id,
        first: userData.firstName,
        last:  userData.lastName,
        email: userData.email,
        phone: String(userData.phoneNumber||ph),
        pass:  '__backend__'
      };
      ST.user=u;
      localStorage.setItem('sw_cu',JSON.stringify(u));
      updateNav();
      showToast('Welcome, '+f+'! 🎉','success');
      showPage('home');
    } else {
      showToast(res.message||'Registration failed','error');
    }
  }catch(err){
    hideSpinner();
    showToast('Cannot reach server. Check if backend is running.','error');
    console.error('Signup error:',err);
  }
}

function doLogout(){
  ST.user=null;
  ST.bookings=[];
  localStorage.removeItem('sw_cu');
  localStorage.removeItem('sw_bk');
  updateNav();
  showToast('Logged out','info');
  showPage('home');
}

function updateNav(){
  const u=ST.user;
  $('nav-auth').classList.toggle('hidden',!!u);
  $('nav-user').classList.toggle('hidden',!u);
  if(u) $('nav-username').textContent='✈ '+u.first;
}
function togglePwd(id){const i=$(id);i.type=i.type==='password'?'text':'password'}

/* ── home ── */
function setTrip(type,btn){
  document.querySelectorAll('.tt-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  if(type==='round') showToast('Round Trip – return date coming soon!','info');
}
function swapCities(){
  const f=$('from-city'),t=$('to-city');
  [f.value,t.value]=[t.value,f.value];
  showToast('Cities swapped!','info');
}
function quickSearch(from,to){
  $('from-city').value=from;
  $('to-city').value=to;
  searchFlights();
}

/* ════════════════════════════════════════════════
   FLIGHT SEARCH  –  connected to /searchByFlights
   ════════════════════════════════════════════════ */
async function searchFlights(){
  const from=$('from-city').value, to=$('to-city').value,
        date=$('travel-date').value, pax=$('pax-count').value;
  if(!from){showToast('Select departure city','error');return}
  if(!to){showToast('Select destination city','error');return}
  if(from===to){showToast('Departure and destination must be different!','error');return}
  if(!date){showToast('Select travel date','error');return}
  showSpinner();
  try{
    // ── BACKEND CALL: GET /searchByFlights ──
    const res = await apiSearchFlights(from, to, date, parseInt(pax));
    hideSpinner();
    let flightList = [];

    if(res.statuscode===200 && res.status==='success'){
      // Backend returned real flights — map to frontend format
      const raw = Array.isArray(res.data) ? res.data : (res.list||[]);
      flightList = raw.map((f,i)=>{
        const al = AIRLINES[i % AIRLINES.length];
        return {
          id:       String(f.id),
          fn:       f.flightNumber,
          airline:  f.airline,
          code:     f.flightNumber?.substring(0,2)||al.c,
          bg:       al.bg, fc: al.fc,
          from:     f.fromCity,
          to:       f.toCity,
          dep:      f.departureTime ? f.departureTime.substring(11,16) : '--:--',
          arr:      f.arrivalTime   ? f.arrivalTime.substring(11,16)   : '--:--',
          dur:      calcDuration(f.departureTime, f.arrivalTime),
          price:    f.price,
          seats:    f.availableSeats,
          travelDate: f.travelDate
        };
      });
      showToast(`Found ${flightList.length} flights!`,'success');
    } else {
      // Backend returned no flights or error → show friendly message
      showToast(res.message||'No flights found for this route','warning');
    }

    ST.flights = flightList;
    const d=new Date(date);
    const dFmt=d.toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short',year:'numeric'});
    $('flights-title').innerHTML=`✈ ${from} → ${to} &nbsp;<small style="font-weight:400;opacity:.75;font-size:.8rem">${dFmt} · ${pax} pax · ${flightList.length} flights</small>`;
    renderFlightCards(ST.flights);
    showPage('flights');
  }catch(err){
    hideSpinner();
    console.error('Search error:',err);
    showToast('Cannot reach backend. Showing demo data.','warning');
    // Fallback to static demo data so UI still works
    useDemoFlights(from, to, date, pax);
  }
}

/** fallback when backend unreachable */
function useDemoFlights(from, to, date, pax){
  ST.flights = TIMES.map((t,i)=>{
    const al=AIRLINES[i%AIRLINES.length];
    return{id:'FLT-'+al.c+(100+i*13),fn:al.c+(100+i*13),airline:al.n,code:al.c,bg:al.bg,fc:al.fc,from,to,dep:t.d,arr:t.a,dur:t.dur,price:PRICES[i],seats:SEATS[i]};
  });
  const d=new Date(date);
  const dFmt=d.toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short',year:'numeric'});
  $('flights-title').innerHTML=`✈ ${from} → ${to} &nbsp;<small style="font-weight:400;opacity:.75;font-size:.8rem">${dFmt} · ${pax} pax · ${ST.flights.length} flights (demo)</small>`;
  renderFlightCards(ST.flights);
  showPage('flights');
  showToast(`Showing ${ST.flights.length} demo flights`,'info');
}

function calcDuration(dep, arr){
  try{
    const d=new Date(dep), a=new Date(arr);
    const mins=Math.round((a-d)/60000);
    return `${Math.floor(mins/60)}h ${mins%60}m`;
  }catch{return '--'}
}

function renderFlightCards(list){
  const c=$('flights-container');
  if(!list.length){c.innerHTML='<div class="empty-state"><i class="fas fa-plane-slash"></i><p>No flights found for this route</p></div>';return}
  c.innerHTML=list.map((f,i)=>`
    <div class="flight-card" style="animation-delay:${i*.05}s">
      <div class="airline-badge" style="background:${f.bg};color:${f.fc}">${f.code}</div>
      <div class="airline-meta"><div class="name">${f.airline}</div><div class="num">${f.fn}</div></div>
      <div class="flight-route">
        <div class="r-city"><div class="r-time">${f.dep}</div><div class="r-city-name">${f.from}</div></div>
        <div class="r-mid"><div class="r-line"></div><div class="r-dur">${f.dur}</div><div class="r-stop">Non-stop</div></div>
        <div class="r-city"><div class="r-time">${f.arr}</div><div class="r-city-name">${f.to}</div></div>
      </div>
      <div class="flight-tags">
        <span class="ftag ftag-eco">Economy</span>
        <span class="ftag ftag-seat">${f.seats} seats left</span>
      </div>
      <div class="flight-price-wrap">
        <div class="f-price">${fINR(f.price)}</div>
        <div class="f-price-lbl">per person</div>
        <button class="book-now-btn" onclick="selectFlight('${f.id}')">
          <i class="fas fa-ticket-alt"></i> BOOK NOW
        </button>
      </div>
    </div>`).join('');
}
function sortFlights(by){
  const s=[...ST.flights];
  if(by==='price') s.sort((a,b)=>a.price-b.price);
  else if(by==='dep') s.sort((a,b)=>a.dep.localeCompare(b.dep));
  else if(by==='dur') s.sort((a,b)=>a.dur.localeCompare(b.dur));
  renderFlightCards(s);
}

/* ── booking form ── */
function selectFlight(id){
  if(!ST.user){showToast('Please login to book a flight','warning');showPage('login');return}
  ST.selFlight=ST.flights.find(f=>f.id===id);
  if(!ST.selFlight)return;
  $('b-name').value=`${ST.user.first} ${ST.user.last}`;
  $('b-email').value=ST.user.email;
  $('b-phone').value=ST.user.phone||'';
  $('b-pax').value=$('pax-count').value||1;
  renderBookingSummaryBox();
  showPage('booking');
}
function renderBookingSummaryBox(){
  const f=ST.selFlight;if(!f)return;
  $('booking-flight-summary').innerHTML=`
    <div class="booking-flight-info-box">
      <div style="display:flex;justify-content:space-between;margin-bottom:10px">
        <div><div style="font-size:.7rem;opacity:.7">Flight</div><div style="font-weight:800;font-size:.95rem">${f.airline} · ${f.fn}</div></div>
        <div style="text-align:right"><div style="font-size:.7rem;opacity:.7">Class</div><div style="font-weight:700">Economy</div></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><div style="font-size:1.25rem;font-weight:900">${f.dep}</div><div style="font-size:.7rem;opacity:.7">${f.from}</div></div>
        <div style="text-align:center;flex:1;font-size:.72rem;opacity:.65">✈ ${f.dur}<br>Non-stop</div>
        <div style="text-align:right"><div style="font-size:1.25rem;font-weight:900">${f.arr}</div><div style="font-size:.7rem;opacity:.7">${f.to}</div></div>
      </div>
    </div>`;
  recalcTotal();
}
function recalcTotal(){
  const f=ST.selFlight;if(!f)return;
  const pax=parseInt($('b-pax').value)||1;
  const base=f.price*pax, tax=Math.round(base*.12), conv=199, total=base+tax+conv;
  $('price-rows').innerHTML=`
    <div class="price-row-item"><span>Base fare (${pax} × ${fINR(f.price)})</span><span>${fINR(base)}</span></div>
    <div class="price-row-item"><span>Taxes & fees (12%)</span><span>${fINR(tax)}</span></div>
    <div class="price-row-item"><span>Convenience fee</span><span>${fINR(conv)}</span></div>`;
  $('total-row').innerHTML=`<span>Total Amount</span><span style="color:#1565c0;font-size:1.1rem">${fINR(total)}</span>`;
  ST.booking={...(ST.booking||{}),pax,base,tax,conv,total};
}
function chooseSeat(s,btn){
  ST.seatPref=s;
  document.querySelectorAll('.seat-opt').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}
function goToPayment(){
  const n=$('b-name').value.trim(), e=$('b-email').value.trim(), ph=$('b-phone').value.trim();
  if(!n){showToast('Enter passenger name','error');return}
  if(!e||!validEmail(e)){showToast('Enter a valid email','error');return}
  if(!ph){showToast('Enter phone number','error');return}
  const f=ST.selFlight, pax=parseInt($('b-pax').value)||1;
  const base=f.price*pax, tax=Math.round(base*.12), conv=199;
  ST.booking={name:n,email:e,phone:ph,pax,meal:$('b-meal').value,seat:ST.seatPref,base,tax,conv,total:base+tax+conv,flight:f};
  renderPaySummary();
  showPage('payment');
}

/* ── payment ── */
function switchPayTab(tab,btn){
  ST.payMethod=tab;
  document.querySelectorAll('.pay-tab').forEach(t=>t.classList.remove('active'));
  btn.classList.add('active');
  $('tab-card').classList.toggle('hidden',tab!=='card');
  $('tab-upi').classList.toggle('hidden',tab!=='upi');
  $('tab-nb').classList.toggle('hidden',tab!=='nb');
}
function pickUPI(el,u){ST.selUPI=u;document.querySelectorAll('.upi-opt').forEach(x=>x.classList.remove('selected'));el.classList.add('selected')}
function pickBank(el,b){ST.selBank=b;document.querySelectorAll('.bank-item').forEach(x=>x.classList.remove('selected'));el.classList.add('selected')}
function formatCardNum(inp){
  let v=inp.value.replace(/\D/g,'').substring(0,16);
  v=v.match(/.{1,4}/g)?.join(' ')||v;
  inp.value=v;
  $('cv-num').textContent=v||'•••• •••• •••• ••••';
}
function formatExpiry(inp){
  let v=inp.value.replace(/\D/g,'').substring(0,4);
  if(v.length>=3) v=v.substring(0,2)+'/'+v.substring(2);
  inp.value=v;
}
function renderPaySummary(){
  const b=ST.booking;if(!b||!b.flight)return;
  const f=b.flight;
  const rows=$('pay-summary-rows');
  if(rows) rows.innerHTML=`
    <div class="price-row-item"><span>${f.airline} · ${f.fn}</span></div>
    <div class="price-row-item"><span>${f.from} → ${f.to}</span></div>
    <div class="price-row-item"><span>Passengers</span><span>${b.pax}</span></div>
    <div class="price-row-item"><span>Base fare</span><span>${fINR(b.base)}</span></div>
    <div class="price-row-item"><span>Taxes</span><span>${fINR(b.tax)}</span></div>
    <div class="price-row-item"><span>Convenience</span><span>${fINR(b.conv)}</span></div>`;
  const tot=$('pay-total-row');
  if(tot) tot.innerHTML=`<span>Total</span><span style="color:#1565c0">${fINR(b.total)}</span>`;
  const btn=$('pay-btn-amount');
  if(btn) btn.textContent=fINR(b.total);
}
function processPayment(){
  if(ST.payMethod==='card'){
    const n=$('c-num').value.replace(/\s/g,''), nm=$('c-name').value.trim(),
          ex=$('c-exp').value, cv=$('c-cvv').value;
    if(n.length<16){showToast('Enter valid 16-digit card number','error');return}
    if(!nm){showToast('Enter card holder name','error');return}
    if(ex.length<5){showToast('Enter expiry date MM/YY','error');return}
    if(cv.length<3){showToast('Enter CVV','error');return}
  } else if(ST.payMethod==='upi'){
    if(!ST.selUPI&&!$('upi-id').value.trim()){showToast('Select UPI app or enter UPI ID','error');return}
  } else if(ST.payMethod==='nb'){
    if(!ST.selBank){showToast('Please select a bank','error');return}
  }
  showSpinner();
  // Simulate 2-second payment gateway processing, then call backend
  setTimeout(()=>confirmBookingWithBackend(), 2000);
}

/* ════════════════════════════════════════════════
   BOOK FLIGHT  –  connected to POST /bookflight
   ════════════════════════════════════════════════ */
async function confirmBookingWithBackend(){
  const b=ST.booking, f=b.flight;
  try{
    // ── BACKEND CALL: POST /bookflight ──
    const res = await apiBookFlight({
      flightId:      parseInt(f.id),
      passengers:    b.pax,
      passengerName: b.name,
      email:         b.email,
      phone:         b.phone
    });
    hideSpinner();

    if(res.statuscode===200 && res.status==='success'){
      const bd = res.data; // Booking entity from backend
      ST.backendBookingId = bd.id;
      const seatList = Array.from({length:b.pax},()=>randSeat());
      const bk={
        bookingId:  'SKY-'+String(bd.id),
        backendId:  bd.id,
        paymentId:  uid('PAY'),
        name:       b.name, email: b.email, phone: b.phone, pax: b.pax,
        fn: f.fn, airline: f.airline, from: f.from, to: f.to,
        dep: f.dep, arr: f.arr, dur: f.dur,
        total: b.total, seats: seatList, meal: b.meal,
        status: 'Confirmed',
        bookedAt: new Date().toLocaleString('en-IN')
      };
      ST.bookings.push(bk);
      localStorage.setItem('sw_bk', JSON.stringify(ST.bookings));
      ST.lastTicket=bk;
      generateAndDownload(bk);
      $('success-ids').innerHTML=`🎫 Booking ID: <strong>SKY-${bd.id}</strong><br>💳 Payment ID: <strong>${bk.paymentId}</strong>`;
      showPage('success');
      showToast('Payment successful! Ticket auto-downloaded! 🎉','success');
    } else {
      showToast(res.message||'Booking failed. Please try again.','error');
    }
  }catch(err){
    hideSpinner();
    console.error('Booking error:',err);
    showToast('Cannot reach backend. Saving locally.','warning');
    // Fallback: save locally so user doesn't lose their booking
    confirmBookingLocally();
  }
}

/** local fallback if backend unreachable */
function confirmBookingLocally(){
  const b=ST.booking, f=b.flight;
  const bookingId=uid('SKY'), paymentId=uid('PAY');
  const seatList=Array.from({length:b.pax},()=>randSeat());
  const bk={
    bookingId, paymentId,
    name:b.name, email:b.email, phone:b.phone, pax:b.pax,
    fn:f.fn, airline:f.airline, from:f.from, to:f.to,
    dep:f.dep, arr:f.arr, dur:f.dur,
    total:b.total, seats:seatList, meal:b.meal,
    status:'Confirmed',
    bookedAt:new Date().toLocaleString('en-IN')
  };
  ST.bookings.push(bk);
  localStorage.setItem('sw_bk',JSON.stringify(ST.bookings));
  ST.lastTicket=bk;
  generateAndDownload(bk);
  $('success-ids').innerHTML=`🎫 Booking ID: <strong>${bookingId}</strong><br>💳 Payment ID: <strong>${paymentId}</strong>`;
  showPage('success');
  showToast('Booking saved locally (backend offline)','warning');
}

/* ── ticket generation ── */
function generateAndDownload(bk){
  if(window.jspdf){ generatePDF(bk); }
  else { downloadTextTicket(bk); }
}
function generatePDF(bk){
  try{
    const {jsPDF}=window.jspdf;
    const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
    const W=210;
    doc.setFillColor(6,15,30);doc.rect(0,0,W,58,'F');
    doc.setFillColor(21,101,192);doc.rect(0,44,W,14,'F');
    doc.setTextColor(255,255,255);
    doc.setFont('helvetica','bold');doc.setFontSize(26);doc.text('SkyWings',18,24);
    doc.setFontSize(10);doc.setFont('helvetica','normal');
    doc.setTextColor(180,210,255);doc.text('Your Trusted Flight Partner',18,32);
    doc.setTextColor(255,255,255);doc.setFontSize(13);doc.setFont('helvetica','bold');
    doc.text('BOARDING PASS',W-18,22,{align:'right'});
    doc.setFontSize(9);doc.setFont('helvetica','normal');
    doc.setTextColor(180,210,255);
    doc.text('Booking: '+bk.bookingId,W-18,30,{align:'right'});
    doc.text('Payment: '+bk.paymentId,W-18,36,{align:'right'});
    doc.setFillColor(16,185,129);doc.rect(0,58,W,13,'F');
    doc.setTextColor(255,255,255);doc.setFontSize(10);doc.setFont('helvetica','bold');
    doc.text('CONFIRMED  ✓  E-TICKET',W/2,66,{align:'center'});
    doc.setFillColor(255,255,255);doc.roundedRect(12,78,W-24,46,4,4,'F');
    doc.setDrawColor(200,220,240);doc.setLineWidth(.5);doc.roundedRect(12,78,W-24,46,4,4,'S');
    doc.setTextColor(21,101,192);doc.setFont('helvetica','bold');doc.setFontSize(28);
    doc.text(bk.from,22,102);doc.text(bk.to,W-22,102,{align:'right'});
    doc.setTextColor(100,120,150);doc.setFontSize(9);doc.setFont('helvetica','normal');
    doc.text('Departure',22,110);doc.text('Arrival',W-22,110,{align:'right'});
    doc.setTextColor(30,41,59);doc.setFontSize(12);doc.setFont('helvetica','bold');
    doc.text(bk.dep,22,120);doc.text(bk.arr,W-22,120,{align:'right'});
    doc.setTextColor(21,101,192);doc.setFontSize(11);doc.text('✈',W/2,100,{align:'center'});
    doc.setTextColor(100,120,150);doc.setFontSize(8);doc.setFont('helvetica','normal');
    doc.text(bk.dur,W/2,108,{align:'center'});doc.text('Non-stop',W/2,114,{align:'center'});
    const rows=[
      ['Passenger Name',bk.name],['Email',bk.email],['Phone',bk.phone],
      ['Flight',bk.fn+' · '+bk.airline],['Route',bk.from+' → '+bk.to],
      ['Departure',bk.dep],['Arrival',bk.arr],['Duration',bk.dur],
      ['Passengers',String(bk.pax)],['Seat(s)',bk.seats.join(', ')],
      ['Meal',bk.meal],['Total Paid',fINR(bk.total)],
      ['Status','CONFIRMED'],['Booked At',bk.bookedAt]
    ];
    doc.setFillColor(255,255,255);doc.roundedRect(12,132,W-24,rows.length*8+12,4,4,'F');
    doc.setDrawColor(200,220,240);doc.roundedRect(12,132,W-24,rows.length*8+12,4,4,'S');
    let y=142;
    rows.forEach(([lbl,val],i)=>{
      if(i%2===0){doc.setFillColor(247,251,255);doc.rect(13,y-5,W-26,8,'F')}
      doc.setFont('helvetica','bold');doc.setFontSize(7);doc.setTextColor(100,120,150);
      doc.text(lbl.toUpperCase(),18,y);
      doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(30,41,59);
      doc.text(String(val),95,y);y+=8;
    });
    doc.setFillColor(6,15,30);doc.rect(0,285,W,12,'F');
    doc.setTextColor(100,140,200);doc.setFontSize(7);doc.setFont('helvetica','normal');
    doc.text('SkyWings © 2025 · www.skywings.com · Carry valid photo ID during travel',W/2,291,{align:'center'});
    doc.save('SkyWings-Ticket-'+bk.bookingId+'.pdf');
  }catch(e){ downloadTextTicket(bk); }
}
function downloadTextTicket(bk){
  const pad=(s,n)=>String(s).substring(0,n).padEnd(n);
  const txt=
`╔═══════════════════════════════════════════╗
║        SKYWINGS  –  BOARDING PASS         ║
╠═══════════════════════════════════════════╣
║ Booking  : ${pad(bk.bookingId,31)}║
║ Payment  : ${pad(bk.paymentId,31)}║
║ Status   : CONFIRMED                      ║
╠═══════════════════════════════════════════╣
║ PASSENGER                                 ║
║ Name     : ${pad(bk.name,31)}║
║ Email    : ${pad(bk.email,31)}║
║ Phone    : ${pad(bk.phone,31)}║
╠═══════════════════════════════════════════╣
║ FLIGHT                                    ║
║ Flight   : ${pad(bk.airline+' '+bk.fn,31)}║
║ Route    : ${pad(bk.from+' → '+bk.to,31)}║
║ Departs  : ${pad(bk.dep,31)}║
║ Arrives  : ${pad(bk.arr,31)}║
║ Duration : ${pad(bk.dur,31)}║
║ Pax      : ${pad(bk.pax,31)}║
║ Seats    : ${pad(bk.seats.join(', '),31)}║
║ Meal     : ${pad(bk.meal,31)}║
╠═══════════════════════════════════════════╣
║ PAYMENT                                   ║
║ Total    : ${pad(fINR(bk.total),31)}║
║ Booked   : ${pad(bk.bookedAt,31)}║
╠═══════════════════════════════════════════╣
║  Thank you for flying with SkyWings ✈    ║
║  Carry valid government photo ID.         ║
╚═══════════════════════════════════════════╝`;
  const blob=new Blob([txt],{type:'text/plain'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='SkyWings-Ticket-'+bk.bookingId+'.txt';
  document.body.appendChild(a);a.click();document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
}
function redownloadTicket(){
  if(ST.lastTicket){generateAndDownload(ST.lastTicket);showToast('Ticket downloaded!','success')}
}
function downloadBookingTicket(id){
  const bk=ST.bookings.find(b=>b.bookingId===id);
  if(bk){generateAndDownload(bk);showToast('Ticket downloaded!','success')}
}

/* ════════════════════════════════════════════════
   MY BOOKINGS  –  connected to /bookinghistory
                   and /cancelbooking/{id}
   ════════════════════════════════════════════════ */
async function renderBookings(){
  const sec=$('bookings-section');
  if(!ST.user){
    sec.innerHTML=`<div class="empty-state" style="background:#fff;border-radius:14px">
      <i class="fas fa-user-lock"></i><p>Please login to view your bookings</p>
      <button class="btn-primary" onclick="showPage('login')" style="margin-top:16px">Login</button>
    </div>`;return;
  }
  showSpinner();
  try{
    // ── BACKEND CALL: GET /bookinghistory?email= ──
    const res = await apiGetBookingHistory(ST.user.email);
    hideSpinner();
    if(res.statuscode===200 && res.status==='success'){
      const raw = Array.isArray(res.data) ? res.data : (res.list||[]);
      // Merge backend bookings with local ST.bookings
      const backendBks = raw.map(b=>({
        bookingId:  'SKY-'+b.id,
        backendId:  b.id,
        paymentId:  'PAY-BACKEND',
        name:       b.passengerName,
        email:      b.email,
        phone:      b.phone||'',
        pax:        b.passengers,
        fn:         b.flight?.flightNumber||'',
        airline:    b.flight?.airline||'',
        from:       b.flight?.fromCity||'',
        to:         b.flight?.toCity||'',
        dep:        b.flight?.departureTime?.substring(11,16)||'',
        arr:        b.flight?.arrivalTime?.substring(11,16)||'',
        dur:        calcDuration(b.flight?.departureTime, b.flight?.arrivalTime),
        total:      b.totalCost,
        seats:      b.seatNumber?[b.seatNumber]:[randSeat()],
        meal:       'Vegetarian',
        status:     b.cancelled ? 'Cancelled' : 'Confirmed',
        bookedAt:   b.createdDate||new Date().toLocaleString('en-IN')
      }));
      ST.bookings = backendBks;
      localStorage.setItem('sw_bk', JSON.stringify(ST.bookings));
    }
  }catch(err){
    hideSpinner();
    console.warn('Could not fetch bookings from backend:', err);
    // Fall through to show locally stored bookings
  }
  displayBookingsTable(sec);
}

function displayBookingsTable(sec){
  if(!ST.bookings.length){
    sec.innerHTML=`<div class="empty-state" style="background:#fff;border-radius:14px">
      <i class="fas fa-ticket-alt"></i><p>No bookings yet. Search and book a flight!</p>
      <button class="btn-primary" onclick="showPage('home')" style="margin-top:16px">Search Flights</button>
    </div>`;return;
  }
  const rows=[...ST.bookings].reverse().map(b=>`
    <tr>
      <td><strong>${b.bookingId}</strong><br><small style="color:#94a3b8;font-size:.7rem">${b.bookedAt}</small></td>
      <td>${b.name}<br><small style="color:#94a3b8">${b.pax} pax</small></td>
      <td><strong>${b.from} → ${b.to}</strong><br><small style="color:#94a3b8">${b.airline} · ${b.fn}</small></td>
      <td>${b.dep} – ${b.arr}</td>
      <td><strong>${fINR(b.total)}</strong></td>
      <td><span class="badge-${b.status==='Confirmed'?'confirmed':'cancelled'}">${b.status}</span></td>
      <td>
        <button class="tbl-btn tbl-dl" onclick="downloadBookingTicket('${b.bookingId}')"><i class="fas fa-download"></i> Ticket</button>
        ${b.status!=='Cancelled'?`<button class="tbl-btn tbl-cancel" onclick="cancelBooking('${b.bookingId}')"><i class="fas fa-times"></i> Cancel</button>`:''}
      </td>
    </tr>`).join('');
  sec.innerHTML=`<div class="table-wrap"><table>
    <thead><tr><th>Booking ID</th><th>Passenger</th><th>Route</th><th>Schedule</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

async function cancelBooking(id){
  if(!confirm('Cancel booking '+id+'? This cannot be undone.'))return;
  const i=ST.bookings.findIndex(b=>b.bookingId===id);
  if(i<0)return;
  const bk=ST.bookings[i];
  showSpinner();
  try{
    if(bk.backendId){
      // ── BACKEND CALL: POST /cancelbooking/{backendId} ──
      const res = await apiCancelBooking(bk.backendId);
      hideSpinner();
      if(res.statuscode===200 && res.status==='success'){
        ST.bookings[i].status='Cancelled';
        localStorage.setItem('sw_bk',JSON.stringify(ST.bookings));
        displayBookingsTable($('bookings-section'));
        showToast('Booking Cancelled Successfully','warning');
      } else {
        showToast(res.message||'Cancellation failed','error');
      }
    } else {
      hideSpinner();
      // Local-only booking
      ST.bookings[i].status='Cancelled';
      localStorage.setItem('sw_bk',JSON.stringify(ST.bookings));
      displayBookingsTable($('bookings-section'));
      showToast('Booking Cancelled Successfully','warning');
    }
  }catch(err){
    hideSpinner();
    console.error('Cancel error:',err);
    // fallback cancel locally
    ST.bookings[i].status='Cancelled';
    localStorage.setItem('sw_bk',JSON.stringify(ST.bookings));
    displayBookingsTable($('bookings-section'));
    showToast('Cancelled (backend offline)','warning');
  }
}

/* ════════════════════════════════════════════════
   BAGGAGE  –  connected to POST /checkluggage
   ════════════════════════════════════════════════ */
async function calculateBaggage(){
  const bookingIdStr=$('bag-bookid').value.trim();
  const w=parseFloat($('bag-weight').value);
  const res=$('bag-result');
  if(!bookingIdStr){showToast('Enter a Booking ID','error');return}
  if(isNaN(w)||w<0){showToast('Enter a valid weight','error');return}

  // Extract numeric backend id (e.g. "SKY-5" → 5, or just "5")
  const numericId = parseInt(bookingIdStr.replace(/[^0-9]/g,''));

  if(numericId){
    showSpinner();
    try{
      // ── BACKEND CALL: POST /checkluggage ──
      const apiRes = await apiCheckLuggage({bookingId: numericId, weight: w});
      hideSpinner();
      res.classList.remove('hidden','bag-free','bag-charge','bag-excess');
      if(apiRes.statuscode===200 && apiRes.status==='success'){
        const bd = apiRes.data;
        const charge = bd.extraCharge||0;
        if(charge===0){
          res.classList.add('bag-free');
          res.innerHTML=`✅ <strong>No Extra Charge!</strong><br>${w} kg is within the free allowance.`;
        } else {
          res.classList.add('bag-excess');
          res.innerHTML=`❌ <strong>Extra Charge: ${fINR(charge)}</strong><br>${bd.message||''}`;
        }
        return;
      } else {
        showToast(apiRes.message||'Baggage check failed','error');
      }
    }catch(err){
      hideSpinner();
      console.warn('Baggage API error, showing local calc:',err);
    }
  }

  // Local calculation fallback
  res.classList.remove('hidden','bag-free','bag-charge','bag-excess');
  if(w<=15){res.classList.add('bag-free');res.innerHTML=`✅ <strong>No Extra Charge!</strong><br>${w} kg is within the 15 kg free allowance. Remaining free: ${(15-w).toFixed(1)} kg`}
  else if(w<=20){res.classList.add('bag-charge');res.innerHTML=`⚠️ <strong>Extra Charge: ₹500 flat</strong><br>${w} kg exceeds free limit by ${(w-15).toFixed(1)} kg.`}
  else{const ex=+(w-20).toFixed(1),ch=500+ex*300;res.classList.add('bag-excess');res.innerHTML=`❌ <strong>Excess Baggage: ${fINR(ch)}</strong><br>${w} kg exceeds 20 kg by ${ex} kg.<br>₹500 flat + ${ex} kg × ₹300 = <strong>${fINR(ch)}</strong>`}
}

/* ── profile ── */
function renderProfile(){
  const wrap=$('profile-wrap'), u=ST.user;
  if(!u){wrap.innerHTML=`<div class="profile-card"><div style="text-align:center;padding:20px;color:#94a3b8"><i class="fas fa-user-lock" style="font-size:3rem;display:block;margin-bottom:14px"></i><p>Please login to view your profile</p><button class="btn-primary" onclick="showPage('login')" style="margin-top:16px">Login</button></div></div>`;return}
  const conf=ST.bookings.filter(b=>b.status==='Confirmed').length;
  const spent=ST.bookings.filter(b=>b.status==='Confirmed').reduce((s,b)=>s+b.total,0);
  wrap.innerHTML=`
    <div class="profile-card">
      <div class="profile-avatar">${u.first[0]}${u.last[0]}</div>
      <div class="profile-name">${u.first} ${u.last}</div>
      <div class="profile-detail"><i class="fas fa-envelope" style="color:#1565c0"></i> ${u.email}</div>
      <div class="profile-detail"><i class="fas fa-phone" style="color:#1565c0"></i> ${u.phone||'Not set'}</div>
      <div class="profile-stats">
        <div><span class="stat-num">${ST.bookings.length}</span><span class="stat-lbl">Bookings</span></div>
        <div><span class="stat-num">${conf}</span><span class="stat-lbl">Active</span></div>
        <div><span class="stat-num">${fINR(spent)}</span><span class="stat-lbl">Spent</span></div>
      </div>
      <button class="btn-ghost dark" onclick="doLogout()" style="margin-top:4px"><i class="fas fa-sign-out-alt"></i> Sign Out</button>
    </div>`;
}

/* ── init ── */
function init(){
  const today=new Date().toISOString().split('T')[0];
  const dt=$('travel-date');if(dt){dt.min=today;dt.value=today}
  const cu=localStorage.getItem('sw_cu');
  if(cu) try{ST.user=JSON.parse(cu)}catch(e){}
  const bk=localStorage.getItem('sw_bk');
  if(bk) try{ST.bookings=JSON.parse(bk)}catch(e){}
  updateNav();
  setTimeout(()=>{
    const intro=$('intro-screen');
    intro.classList.add('fade-out');
    setTimeout(()=>intro.style.display='none',800);
  },4000);
  window.addEventListener('scroll',()=>$('navbar').classList.toggle('scrolled',window.scrollY>10));
}
init();