// cash.js - Cash In / Cash Out / Receive - CORRECT NA!
let pendingCashIn = null;
let pendingCashOut = null;

function toCentsSafe(peso){
  if(typeof toCents === 'function') return toCents(peso);
  return Math.round(Number(peso || 0) * 100);
}
function fmtSafe(n){
  if(typeof fmt === 'function') return fmt(n);
  return '₱' + Number(n || 0).toFixed(2);
}

// Daily limit - ₱50,000 per day!
function checkDailyLimit(amt){
  const today = new Date().toDateString();
  if(state.dailyDate !== today){ state.dailyDate = today; state.dailyTotalCents = 0; }
  const amtCents = toCentsSafe(amt);
  if((state.dailyTotalCents || 0) + amtCents > toCentsSafe(50000)){
    return 'Daily limit reached! ₱50,000 per day. Used: ' + fmtSafe((state.dailyTotalCents || 0) / 100);
  }
  return null;
}
function addToDaily(amt){
  const today = new Date().toDateString();
  if(state.dailyDate !== today){ state.dailyDate = today; state.dailyTotalCents = 0; }
  state.dailyTotalCents = (state.dailyTotalCents || 0) + toCentsSafe(amt);
}

// --- CASH IN ---
function renderCashInForm(){
  const title = document.getElementById('sheetTitle');
  const body = document.getElementById('sheetBody');
  const modal = document.getElementById('modal');
  if(!title || !body || !modal) return;
  title.textContent = 'Cash In';
  body.innerHTML = `<div style="text-align:center"><div style="font-size:40px">⬇️</div><h3>Cash In</h3><p class="sub">Add money to your wallet</p></div><label for="cashInAmt">Amount (PHP)</label><input id="cashInAmt" type="number" placeholder="0.00"><label for="cashInMethod">Method</label><select id="cashInMethod"><option>7-Eleven</option><option>GCash</option><option>Bank Transfer</option><option>Over-the-Counter</option></select><p class="error" id="cashInErr"></p><button class="primary mt" onclick="continueCashInToPin()">Continue to PIN →</button>`;
  modal.classList.add('open');
}
function continueCashInToPin(){
  const amt = parseFloat(document.getElementById('cashInAmt').value);
  const method = document.getElementById('cashInMethod').value;
  const errEl = document.getElementById('cashInErr');
  if(errEl) errEl.style.display = 'none';
  if(!amt || amt <= 0){ if(errEl){ errEl.style.display='block'; errEl.textContent='Please enter valid amount.'; } return; }
  if(amt > 20000){ if(errEl){ errEl.style.display='block'; errEl.textContent='Per-transaction limit is ₱20,000.'; } return; }
  const dailyErr = checkDailyLimit(amt);
  if(dailyErr){ if(errEl){ errEl.style.display='block'; errEl.textContent = dailyErr; } return; }
  const fee = method === 'GCash' ? 0 : 15;
  const net = amt - fee;
  pendingCashIn = { amt: amt, method: method, fee: fee, net: net };
  const body = document.getElementById('sheetBody');
  body.innerHTML = `<h3 style="text-align:center">Review Cash In</h3><div class="card" style="margin:0"><div class="row-between"><span>Method</span><b>${method}</b></div><div class="row-between"><span>Amount</span><b>${fmtSafe(amt)}</b></div><div class="row-between"><span>Fee</span><b>${fmtSafe(fee)}</b></div><div class="row-between"><span>You will receive</span><b>${fmtSafe(net)}</b></div></div><button class="primary mt" onclick="confirmReviewCashIn()">Confirm & Continue to PIN →</button><button class="secondary mt" onclick="renderCashInForm()">Back</button>`;
}
function confirmReviewCashIn(){ closeSheet(); openPinModal('cashin', 'Enter PIN to Cash In ' + fmtSafe(pendingCashIn.net)); }
function finishCashIn(){
  if(!pendingCashIn) return;
  if(typeof state !== 'undefined' && state.balanceCents !== undefined){
    state.balanceCents = state.balanceCents + toCentsSafe(pendingCashIn.net);
    state.balance = state.balanceCents / 100;
  } else {
    state.balance = Number(state.balance || 0) + pendingCashIn.net;
  }
  addToDaily(pendingCashIn.amt);
  if(!state.tx) state.tx = [];
  const tx = { type: 'Cash In', to: pendingCashIn.method, amt: pendingCashIn.net, gross: pendingCashIn.amt, fee: pendingCashIn.fee, net: pendingCashIn.net, status: 'Completed', ref: 'ALK-' + Date.now(), date: new Date().toLocaleString() };
  state.tx.unshift(tx);
  save();
  const balEl = document.getElementById('balText');
  if(balEl) balEl.textContent = fmtSafe(state.balance);
  try{ renderWallet(); }catch(e){}
  try{ renderHistory(); }catch(e){}
  pendingCashIn = null;
  showReceipt(tx);
}

// --- CASH OUT ---
function renderCashOutForm(){
  const title = document.getElementById('sheetTitle');
  const body = document.getElementById('sheetBody');
  const modal = document.getElementById('modal');
  if(!title || !body || !modal) return;
  title.textContent = 'Cash Out';
  body.innerHTML = `<div style="text-align:center"><div style="font-size:40px">⬆️</div><h3>Cash Out</h3><p class="sub">Withdraw from your wallet</p></div><label for="cashOutAmt">Amount (PHP)</label><input id="cashOutAmt" type="number" placeholder="0.00"><label for="cashOutMethod">Method</label><select id="cashOutMethod"><option>GCash</option><option>Bank Transfer</option><option>7-Eleven</option></select><p class="error" id="cashOutErr"></p><button class="primary mt" onclick="continueCashOutToPin()">Continue to PIN →</button>`;
  modal.classList.add('open');
}
function continueCashOutToPin(){
  const amt = parseFloat(document.getElementById('cashOutAmt').value);
  const method = document.getElementById('cashOutMethod').value;
  const errEl = document.getElementById('cashOutErr');
  if(errEl) errEl.style.display = 'none';
  if(!amt || amt <= 0){ if(errEl){ errEl.style.display='block'; errEl.textContent='Please enter valid amount.'; } return; }
  if(amt > Number(state.balance || 0)){ if(errEl){ errEl.style.display='block'; errEl.textContent='Insufficient balance.'; } return; }
  const dailyErr = checkDailyLimit(amt);
  if(dailyErr){ if(errEl){ errEl.style.display='block'; errEl.textContent = dailyErr; } return; }
  const fee = method === 'GCash' ? 0 : 15;
  const total = amt + fee;
  if(total > Number(state.balance || 0)){ if(errEl){ errEl.style.display='block'; errEl.textContent='Insufficient balance including fee ' + fmtSafe(fee) + '. Need ' + fmtSafe(total); } return; }
  pendingCashOut = { amt: amt, method: method, fee: fee, total: total, net: amt };
  const body = document.getElementById('sheetBody');
  body.innerHTML = `<h3 style="text-align:center">Review Cash Out</h3><div class="card" style="margin:0"><div class="row-between"><span>Method</span><b>${method}</b></div><div class="row-between"><span>Amount</span><b>${fmtSafe(amt)}</b></div><div class="row-between"><span>Fee</span><b>${fmtSafe(fee)}</b></div><div class="row-between"><span>Total to deduct</span><b>${fmtSafe(total)}</b></div><div class="row-between"><span>Status</span><b>${method === 'Bank Transfer' ? 'Pending (1-2 days)' : 'Completed'}</b></div></div><button class="primary mt" onclick="confirmReviewCashOut()">Confirm & Continue to PIN →</button><button class="secondary mt" onclick="renderCashOutForm()">Back</button>`;
}
function confirmReviewCashOut(){ closeSheet(); openPinModal('cashout', 'Enter PIN to Cash Out ' + fmtSafe(pendingCashOut.total)); }
function finishCashOut(){
  if(!pendingCashOut) return;
  const isPending = pendingCashOut.method === 'Bank Transfer';
  if(typeof state !== 'undefined' && state.balanceCents !== undefined){
    state.balanceCents = state.balanceCents - toCentsSafe(pendingCashOut.total);
    state.balance = state.balanceCents / 100;
  } else {
    state.balance = Number(state.balance || 0) - pendingCashOut.total;
  }
  addToDaily(pendingCashOut.total);
  if(!state.tx) state.tx = [];
  const tx = { type: 'Cash Out', to: pendingCashOut.method, amt: pendingCashOut.total, gross: pendingCashOut.amt, fee: pendingCashOut.fee, net: pendingCashOut.amt, status: isPending ? 'Pending' : 'Completed', ref: 'ALK-' + Date.now(), date: new Date().toLocaleString() };
  state.tx.unshift(tx);
  save();
  const balEl = document.getElementById('balText');
  if(balEl) balEl.textContent = fmtSafe(state.balance);
  try{ renderWallet(); }catch(e){}
  try{ renderHistory(); }catch(e){}
  pendingCashOut = null;
  showReceipt(tx);
}

// --- RECEIVE - ISA LANG! DITO LANG! WAG NA SA send.js! ---
function renderReceiveForm(){
  const title = document.getElementById('sheetTitle');
  const body = document.getElementById('sheetBody');
  const modal = document.getElementById('modal');
  if(!title || !body || !modal) return;
  title.textContent = 'Receive Money';
  const qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' + encodeURIComponent('ALKANSYNC:' + state.user.walletId + ':' + state.user.name);
  body.innerHTML = `<div style="text-align:center"><div style="font-size:40px">📥</div><h3>Receive Money</h3><p class="sub">Share your QR or Wallet ID</p><img src="${qrUrl}" alt="QR code for ${state.user.walletId}" style="width:180px;height:180px;border-radius:12px;border:1px solid #E5EAF0"><p style="font-size:12px;color:#7A8CA0">I-scan to send to you</p></div><label>Your Wallet ID</label><input value="${state.user.walletId}" readonly onclick="this.select()"><label>Your Name</label><input value="${state.user.name}" readonly><button class="primary mt" onclick="navigator.clipboard && navigator.clipboard.writeText('${state.user.walletId}'); alert('Wallet ID copied!')">Copy Wallet ID</button><button class="secondary mt" onclick="closeSheet()">Done</button>`;
  modal.classList.add('open');
}
function doCashIn(){ continueCashInToPin(); }
