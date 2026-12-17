// send.js - P2P Send + Receive - CORRECT NA!
let pendingSend = null;

function escSend(s){
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').trim();
}

function renderSendForm(){
  const title = document.getElementById('sheetTitle');
  const body = document.getElementById('sheetBody');
  const modal = document.getElementById('modal');
  if(!title || !body || !modal) return;
  title.textContent = 'Send Money';
  body.innerHTML = `<div style="text-align:center"><div style="font-size:40px">📤</div><h3>Send Money</h3><p class="sub">Send to anyone</p></div><label for="sendTo">Recipient Name / Mobile / Wallet ID</label><input id="sendTo" type="text" placeholder="Juan Dela Cruz / 09123456789 / ALK-1001" oninput="lookupRecipient()"><div id="recipientPreview" style="font-size:12px;color:#00A651;margin-top:4px"></div><label for="sendAmt">Amount (PHP)</label><input id="sendAmt" type="number" placeholder="0.00"><label for="sendNote">Note (optional)</label><input id="sendNote" type="text" placeholder="For lunch"><p class="error" id="sendErr"></p><button class="primary mt" onclick="continueSendToPin()">Continue to PIN →</button>`;
  modal.classList.add('open');
}

// Receive + QR - BAGO! Pang-Guidelines C!
function renderReceiveForm(){
  const title = document.getElementById('sheetTitle');
  const body = document.getElementById('sheetBody');
  const modal = document.getElementById('modal');
  if(!title || !body || !modal) return;
  title.textContent = 'Receive Money';
  const walletId = state.user.walletId || 'ALK-1001';
  const name = escSend(state.user.name || '');
  const email = escSend(state.user.email || '');
  const mobile = escSend(state.user.mobile || '');
  body.innerHTML = `<div style="text-align:center"><div style="font-size:40px">📥</div><h3>Receive Money</h3><p class="sub">Share your Wallet ID or QR</p></div><div class="center" style="margin:14px 0"><div style="width:170px;height:170px;margin:0 auto;background:#fff;border:2px solid #0A2540;border-radius:14px;display:grid;place-items:center;text-align:center"><div><div style="font-size:52px;line-height:1">⬛⬜⬛<br>⬜⬛⬜<br>⬛⬜⬛</div><small style="font-size:10px;color:#0A2540;font-weight:700">QR • ${walletId}</small></div></div><p class="sub" style="margin-top:8px">Scan to pay ${name}</p></div><div class="card" style="margin:0"><div class="row-between"><span>Wallet ID</span><b>${walletId}</b></div><div class="row-between"><span>Name</span><b>${name}</b></div><div class="row-between"><span>Email</span><b>${email}</b></div><div class="row-between"><span>Mobile</span><b>${mobile}</b></div></div><button class="secondary mt" onclick="if(navigator.clipboard) navigator.clipboard.writeText('${walletId}'); alert('Wallet ID copied: ${walletId}')">Copy Wallet ID 📋</button><button class="secondary mt" onclick="closeSheet()">Close</button><p class="sub center" style="margin-top:10px">Simulated QR for prototype — in production, generated from Wallet ID.</p>`;
  modal.classList.add('open');
}

function lookupRecipient(){
  const input = document.getElementById('sendTo');
  const preview = document.getElementById('recipientPreview');
  if(!input || !preview) return;
  const q = input.value.trim();
  if(!q){ preview.textContent = ''; return; }
  try{
    const users = JSON.parse(localStorage.getItem('alkansync_users') || '[]');
    const found = users.find(function(u){
      const low = q.toLowerCase();
      return (u.walletId && u.walletId.toLowerCase() === low) || (u.email && u.email.toLowerCase() === low) || (u.mobile && u.mobile.toLowerCase() === low) || (u.name && u.name.toLowerCase() === low);
    });
    if(found){
      preview.textContent = '✅ Found: ' + found.name + ' • ' + found.walletId + ' • ' + (found.verified ? 'Verified' : 'Unverified');
      preview.style.color = '#00A651';
    } else {
      preview.textContent = 'ℹ️ Sending to new recipient: ' + q + ' (not in contacts)';
      preview.style.color = '#7A8CA0';
    }
  }catch(e){}
}

function continueSendToPin(){
  const rawTo = document.getElementById('sendTo').value;
  const to = escSend(rawTo);
  const amt = parseFloat(document.getElementById('sendAmt').value);
  const note = escSend(document.getElementById('sendNote').value);
  const errEl = document.getElementById('sendErr');
  if(errEl) errEl.style.display = 'none';
  if(!to){
    if(errEl){ errEl.style.display='block'; errEl.textContent='Please enter recipient.'; }
    return;
  }
  if(typeof validateAmount === 'function'){
    const vErr = validateAmount(amt, state.balance);
    if(vErr){ if(errEl){ errEl.style.display='block'; errEl.textContent = vErr; } return; }
  } else {
    if(!amt || amt <= 0){ if(errEl){ errEl.style.display='block'; errEl.textContent='Please enter valid amount.'; } return; }
    if(amt > Number(state.balance || 0)){ if(errEl){ errEl.style.display='block'; errEl.textContent='Insufficient balance.'; } return; }
  }
  const lowTo = to.toLowerCase();
  if(lowTo === String(state.user.walletId || '').toLowerCase() || lowTo === String(state.user.email || '').toLowerCase() || lowTo === String(state.user.name || '').toLowerCase()){
    if(errEl){ errEl.style.display='block'; errEl.textContent='You cannot send to yourself.'; }
    return;
  }
  if(typeof checkDailyLimit === 'function'){
    const dErr = checkDailyLimit(amt);
    if(dErr){ if(errEl){ errEl.style.display='block'; errEl.textContent = dErr; } return; }
  }
  const fee = 0;
  const total = amt + fee;
  pendingSend = { to: to, amt: amt, fee: fee, total: total, note: note };
  const body = document.getElementById('sheetBody');
  body.innerHTML = `<h3 style="text-align:center">Review Transfer</h3><div class="card" style="margin:0"><div class="row-between"><span>Recipient</span><b>${escSend(to)}</b></div><div class="row-between"><span>Amount</span><b>${fmt(amt)}</b></div><div class="row-between"><span>Fee</span><b>${fmt(fee)} (Free)</b></div><div class="row-between"><span>Total to deduct</span><b>${fmt(total)}</b></div><div class="row-between"><span>Balance after</span><b>${fmt(Number(state.balance||0) - total)}</b></div>${note ? `<div class="row-between"><span>Note</span><b>${escSend(note)}</b></div>` : ''}</div><button class="primary mt" onclick="confirmReviewSend()">Confirm & Continue to PIN →</button><button class="secondary mt" onclick="renderSendForm()">Back</button>`;
}

function confirmReviewSend(){
  if(!pendingSend) return;
  closeSheet();
  openPinModal('send', 'Enter PIN to send ' + fmt(pendingSend.total) + ' to ' + pendingSend.to);
}

function finishSend(){
  if(!pendingSend) return;
  // Atomic - cents kung meron!
  if(typeof state !== 'undefined' && state.balanceCents !== undefined && typeof toCents === 'function'){
    state.balanceCents = state.balanceCents - toCents(pendingSend.total);
    state.balance = state.balanceCents / 100;
  } else {
    state.balance = Number(state.balance || 0) - pendingSend.total;
  }
  if(typeof addToDaily === 'function') addToDaily(pendingSend.total);
  if(!state.tx) state.tx = [];
  const tx = { type: 'Send', to: pendingSend.to, amt: pendingSend.total, gross: pendingSend.amt, fee: pendingSend.fee, net: pendingSend.amt, note: pendingSend.note || '', status: 'Completed', ref: 'ALK-' + Date.now(), date: new Date().toLocaleString() };
  state.tx.unshift(tx);
  try{
    const users = JSON.parse(localStorage.getItem('alkansync_users') || '[]');
    const idx = users.findIndex(function(u){
      const low = pendingSend.to.toLowerCase();
      return (u.walletId && u.walletId.toLowerCase() === low) || (u.email && u.email.toLowerCase() === low) || (u.mobile && u.mobile.toLowerCase() === low) || (u.name && u.name.toLowerCase() === low);
    });
    if(idx !== -1){
      if(!users[idx].savedState) users[idx].savedState = { balance: 0, tx: [] };
      users[idx].savedState.balance = Number(users[idx].savedState.balance || 0) + pendingSend.amt;
      if(!users[idx].savedState.tx) users[idx].savedState.tx = [];
      users[idx].savedState.tx.unshift({ type: 'Receive', from: state.user.name, to: state.user.walletId, amt: pendingSend.amt, fee: 0, net: pendingSend.amt, note: pendingSend.note || '', status: 'Completed', ref: tx.ref, date: tx.date });
      localStorage.setItem('alkansync_users', JSON.stringify(users));
    }
  }catch(e){}
  save();
  const balEl = document.getElementById('balText');
  if(balEl) balEl.textContent = fmt(state.balance);
  try{ renderWallet(); }catch(e){}
  try{ renderHistory(); }catch(e){}
  pendingSend = null;
  showReceipt(tx);
}
