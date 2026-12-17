// wallet.js - Balance + Recent Activity - CORRECT NA!
function fmt(n){
  if(typeof fmtCents === 'function' && typeof toCents === 'function'){
    // Kung cents na (integer) — wag na i-toCents ulit!
    if(Number.isInteger(n) && Math.abs(n) >= 100 && typeof state !== 'undefined' && state.balanceCents !== undefined){
      // Pag galing sa cents — direct na!
      return fmtCents(n);
    }
    return fmtCents(toCents(n));
  }
  return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Sanitize para iwas XSS — CORRECT ORDER!
function esc(s){
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function renderWallet(){
  const balEl = document.getElementById('balText');
  if(balEl){
    // Gamitin yung cents kung meron — mas accurate!
    const bal = (typeof state !== 'undefined' && state.balanceCents !== undefined) ? state.balanceCents : state.balance;
    balEl.textContent = (typeof fmtCents === 'function' && typeof state !== 'undefined' && state.balanceCents !== undefined) ? fmtCents(bal) : fmt(bal);
    balEl.style.fontVariantNumeric = 'tabular-nums';
  }
  const nameEl = document.getElementById('userName');
  if(nameEl) nameEl.textContent = 'Hi, ' + esc(state.user.name);
  const walletEl = document.getElementById('walletId');
  if(walletEl) walletEl.textContent = 'Wallet ID: ' + state.user.walletId + ' • ' + (state.user.verified ? 'Verified' : 'Unverified');
  renderRecent();
}

function renderRecent(){
  const list = document.getElementById('recentList');
  const empty = document.getElementById('emptyRecent');
  if(!list) return;
  if(!state.tx) state.tx = [];
  const recent = state.tx.slice(0, 5);
  if(recent.length === 0){
    list.innerHTML = '';
    if(empty) empty.classList.remove('hidden');
    return;
  }
  if(empty) empty.classList.add('hidden');
  list.innerHTML = recent.map(function(t){
    const isPlus = (t.type === 'Cash In' || t.type === 'Receive');
    const sign = isPlus ? '+' : '-';
    const cls = isPlus ? 'plus' : 'minus';
    const name = esc(t.to || t.from || t.name || t.type);
    const amt = t.amt !== undefined ? t.amt : (t.amount || 0);
    const status = t.status || 'Completed';
    const dateStr = t.date ? ' • ' + t.date : '';
    const feeStr = (t.fee && Number(t.fee) > 0) ? ' • Fee ' + fmt(t.fee) : '';
    return `<div class="tx" role="button" tabindex="0" aria-label="${esc(t.type)} ${fmt(amt)} to ${name}, status ${status}" onclick="showView('history')" onkeydown="if(event.key==='Enter') showView('history')"><div><b>${esc(t.type)} • ${name}</b><br><small>${t.ref || ''} • ${status}${dateStr}${feeStr}</small></div><div style="text-align:right"><div class="amt ${cls}" style="font-variant-numeric:tabular-nums">${sign} ${fmt(amt)}</div><span class="status ${status}">${status}</span></div></div>`;
  }).join('');
}

// Daily usage - para makita sa dashboard!
function getDailyUsage(){
  const today = new Date().toDateString();
  if(state.dailyDate !== today) return 0;
  return (state.dailyTotalCents || 0) / 100;
}
