// main.js - showView + openSheet + PIN + session - CORRECT NA!
let pendingPinAction = null;
let isProcessing = false;

function hideAllViews(){
  ['view-login','view-register','view-home','view-history','view-profile'].forEach(function(id){
    const el = document.getElementById(id);
    if(el) el.classList.add('hidden');
  });
}

function showLogin(){
  hideAllViews();
  document.getElementById('view-login').classList.remove('hidden');
  document.getElementById('bottomNav').style.display = 'none';
}

function showRegister(){
  hideAllViews();
  document.getElementById('view-register').classList.remove('hidden');
  document.getElementById('bottomNav').style.display = 'none';
}

function startApp(){
  hideAllViews();
  document.getElementById('view-home').classList.remove('hidden');
  document.getElementById('bottomNav').style.display = 'flex';
  if(typeof renderWallet === 'function') renderWallet();
}

function showView(view){
  hideAllViews();
  document.getElementById('bottomNav').style.display = 'flex';
  document.querySelectorAll('.nav button').forEach(function(b){ b.classList.remove('active'); });
  if(view === 'home'){
    document.getElementById('view-home').classList.remove('hidden');
    const n = document.getElementById('navHome');
    if(n) n.classList.add('active');
    if(typeof renderWallet === 'function') renderWallet();
  }
  if(view === 'history'){
    document.getElementById('view-history').classList.remove('hidden');
    const n = document.getElementById('navHist');
    if(n) n.classList.add('active');
    if(typeof renderHistory === 'function') renderHistory();
  }
  if(view === 'profile'){
    document.getElementById('view-profile').classList.remove('hidden');
    const n = document.getElementById('navProfile');
    if(n) n.classList.add('active');
    if(typeof renderProfile === 'function') renderProfile();
  }
  window.scrollTo(0, 0);
}

function openSheet(type){
  if(type === 'send' && typeof renderSendForm === 'function') renderSendForm();
  if(type === 'receive' && typeof renderReceiveForm === 'function') renderReceiveForm();
  if(type === 'cashin' && typeof renderCashInForm === 'function') renderCashInForm();
  if(type === 'cashout' && typeof renderCashOutForm === 'function') renderCashOutForm();
}

function closeSheet(){
  const m = document.getElementById('modal');
  if(m) m.classList.remove('open');
  const pm = document.getElementById('pinModal');
  if(pm) pm.classList.remove('open');
  const rm = document.getElementById('receiptModal');
  if(rm) rm.classList.remove('open');
}

function closeModal(){ closeSheet(); }

function openPinModal(action, msg){
  pendingPinAction = action;
  const pm = document.getElementById('pinModal');
  if(!pm) return;
  const msgEl = document.getElementById('pinModalMsg');
  if(msgEl) msgEl.textContent = msg || 'Confirm your 4-6 digit PIN to continue.';
  const input = document.getElementById('pinInput');
  if(input) input.value = '';
  const err = document.getElementById('pinModalErr');
  if(err) err.style.display = 'none';
  pm.classList.add('open');
  setTimeout(function(){ if(input) input.focus(); }, 100);
}

function confirmPin(){
  if(isProcessing) return;
  const input = document.getElementById('pinInput');
  const err = document.getElementById('pinModalErr');
  const btn = document.querySelector('#pinModal .primary');
  const pin = input ? input.value.trim() : '';
  const savedPin = (state.user && state.user.pin) || '123456';
  if(pin !== savedPin){
    if(err){ err.style.display = 'block'; err.textContent = 'Wrong PIN. Try 123456'; }
    else alert('Wrong PIN. Try 123456');
    return;
  }
  isProcessing = true;
  if(btn){ btn.disabled = true; btn.textContent = 'Processing... ⏳'; }
  if(err) err.style.display = 'none';
  setTimeout(function(){
    const action = pendingPinAction;
    const pm = document.getElementById('pinModal');
    if(pm) pm.classList.remove('open');
    pendingPinAction = null;
    if(action === 'send' && typeof finishSend === 'function') finishSend();
    if(action === 'cashin' && typeof finishCashIn === 'function') finishCashIn();
    if(action === 'cashout' && typeof finishCashOut === 'function') finishCashOut();
    isProcessing = false;
    if(btn){ btn.disabled = false; btn.textContent = 'Confirm & Proceed →'; }
  }, 800);
}

function closePinModal(){
  pendingPinAction = null;
  isProcessing = false;
  const pm = document.getElementById('pinModal');
  if(pm) pm.classList.remove('open');
  const btn = document.querySelector('#pinModal .primary');
  if(btn){ btn.disabled = false; btn.textContent = 'Confirm & Proceed →'; }
}

function cancelPin(){ closePinModal(); }

function toggleEye(id, btn){
  const el = document.getElementById(id);
  if(!el) return;
  el.type = (el.type === 'password' ? 'text' : 'password');
  if(btn) btn.textContent = (el.type === 'password' ? '👁️' : '🙈');
}

function showError(id, msg){
  const el = document.getElementById(id);
  if(el){ el.style.display = 'block'; el.textContent = msg; }
  else alert(msg);
}

window.addEventListener('load', function(){
  if(typeof hasSession === 'function' && hasSession()){
    try{
      const users = JSON.parse(localStorage.getItem('alkansync_users') || '[]');
      const saved = localStorage.getItem('alkansync_user');
      if(saved){
        const u = JSON.parse(saved);
        state.user = u;
        const found = users.find(function(x){ return x.email === u.email; });
        if(found && found.savedState){
          if(found.savedState.balance !== undefined) state.balance = Number(found.savedState.balance);
          if(found.savedState.balanceCents !== undefined) state.balanceCents = Number(found.savedState.balanceCents);
          if(found.savedState.tx) state.tx = found.savedState.tx;
          if(found.savedState.dailyTotalCents !== undefined) state.dailyTotalCents = Number(found.savedState.dailyTotalCents);
          if(found.savedState.dailyDate) state.dailyDate = found.savedState.dailyDate;
        }
      }
    }catch(e){}
    startApp();
  } else {
    showLogin();
  }
});

// ❄️ Snow + Small Logo Scattered - MAS MARAMI NA! 70 SNOW! ISA LANG!
function addBackgroundDecor(){
  if(document.querySelector('.snow-wrap')) return;
  const snowWrap = document.createElement('div');
  snowWrap.className = 'snow-wrap';
  const snowEmojis = ['❄️','❅','❆','✦','•','❄️','❅'];
  for(let i = 0; i < 70; i++){
    const s = document.createElement('span');
    s.className = 'snowflake';
    s.textContent = snowEmojis[i % snowEmojis.length];
    s.style.left = Math.random() * 100 + '%';
    s.style.fontSize = (12 + Math.random() * 22) + 'px';
    s.style.animationDuration = (4 + Math.random() * 5) + 's';
    s.style.animationDelay = (Math.random() * 4) + 's';
    snowWrap.appendChild(s);
  }
  document.body.appendChild(snowWrap);
  const positions = [
    {top:'10%', left:'5%'}, {top:'25%', left:'85%'},
    {top:'45%', left:'8%'}, {top:'60%', left:'88%'},
    {top:'80%', left:'10%'}, {top:'85%', left:'80%'},
    {top:'35%', left:'45%'}, {top:'70%', left:'50%'}
  ];
  positions.forEach(function(pos){
    const d = document.createElement('div');
    d.className = 'logo-scatter';
    d.style.top = pos.top;
    d.style.left = pos.left;
    d.innerHTML = '<img src="logo.png" alt="">';
    document.body.appendChild(d);
  });
}
document.addEventListener('DOMContentLoaded', addBackgroundDecor);
