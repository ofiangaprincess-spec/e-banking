// store.js - TAMA NA! WALANG DUPLICATE!

let state = {
  user: { name: 'Juan Dela Cruz', email: '', mobile: '', pin: '123456', verified: false, walletId: 'ALK-1001' },
  balance: 0,
  balanceCents: 0,
  tx: [],
  dailyTotalCents: 0,
  dailyDate: new Date().toDateString()
};

// MONEY - Laging cents! 1 peso = 100 cents! Iwas floating error!
function toCents(peso){ return Math.round(Number(peso || 0) * 100); }
function fromCents(cents){ return (cents || 0) / 100; }
function fmtCents(cents){ return '₱' + (fromCents(cents)).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
// Halimbawa: toCents(500.50) = 50050, fromCents(50050) = 500.50

function load(){
  try{
    const saved = localStorage.getItem('alkansync_state');
    if(saved){
      const p = JSON.parse(saved);
      if(p.user) state.user = p.user;
      if(p.balance !== undefined) state.balance = Number(p.balance);
      // FIX - I-load din yung balanceCents + daily!
      if(p.balanceCents !== undefined) state.balanceCents = Number(p.balanceCents);
      if(p.tx) state.tx = p.tx;
      if(p.dailyTotalCents !== undefined) state.dailyTotalCents = Number(p.dailyTotalCents);
      if(p.dailyDate) state.dailyDate = p.dailyDate;
    }
    const b = localStorage.getItem('alkansync_balance');
    if(b && !saved) state.balance = Number(b);
    // FIX - Pag walang balanceCents — gawin mo from balance!
    if(!state.balanceCents && state.balance) state.balanceCents = toCents(state.balance);
  }catch(e){}
}

function save(){
  // FIX - Bago mag-save — i-sync muna yung balanceCents!
  state.balanceCents = toCents(state.balance);
  localStorage.setItem('alkansync_state', JSON.stringify(state));
  localStorage.setItem('alkansync_user', JSON.stringify(state.user));
}

function saveSession(){
  localStorage.setItem('alkansync_token', 'ALK-TOKEN-' + Date.now() + '-' + state.user.email);
  localStorage.setItem('alkansync_user', JSON.stringify(state.user));
  save();
}
function clearSession(){ localStorage.removeItem('alkansync_token'); }
function hasSession(){ return !!localStorage.getItem('alkansync_token'); }

load();
