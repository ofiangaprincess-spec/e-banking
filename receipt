// receipt.js - Digital Receipt - CORRECT NA!
function escReceipt(s){
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function showReceipt(tx){
  if(!tx) return;
  const rm = document.getElementById('receiptModal');
  if(!rm){ alert(tx.type + ' ' + fmt(tx.amt || 0)); return; }
  const body = document.getElementById('receiptBody');
  if(!body) return;
  const amt = tx.amt !== undefined ? tx.amt : (tx.amount || 0);
  const gross = tx.gross !== undefined ? tx.gross : amt;
  const fee = tx.fee !== undefined ? tx.fee : 0;
  const net = tx.net !== undefined ? tx.net : amt;
  const status = tx.status || 'Completed';
  const isPending = status === 'Pending';
  const icon = isPending ? '⏳' : '✅';
  const title = isPending ? (tx.type + ' Pending!') : (tx.type + ' Successful!');
  body.innerHTML = `<div style="text-align:center"><div style="font-size:40px">${icon}</div><h3>${escReceipt(title)}</h3><h2 style="font-variant-numeric:tabular-nums">${fmt(amt)}</h2><p class="sub">${isPending ? 'Your transaction is being processed. Estimated: 1-2 days.' : 'Transaction completed.'}</p></div><div class="card" style="margin:12px 0"><div class="row-between"><span>Reference ID</span><b>${escReceipt(tx.ref || '')}</b></div><div class="row-between"><span>Date / Time</span><b>${escReceipt(tx.date || '')}</b></div><div class="row-between"><span>Type</span><b>${escReceipt(tx.type)}</b></div><div class="row-between"><span>Counterparty</span><b>${escReceipt(tx.to || tx.from || '')}</b></div>${tx.from && tx.to ? `<div class="row-between"><span>From</span><b>${escReceipt(tx.from)}</b></div>` : ''}${tx.note ? `<div class="row-between"><span>Note</span><b>${escReceipt(tx.note)}</b></div>` : ''}<div class="row-between"><span>Gross Amount</span><b>${fmt(gross)}</b></div><div class="row-between"><span>Fee</span><b>${fmt(fee)}</b></div><div class="row-between"><span>Net Amount</span><b>${fmt(net)}</b></div><div class="row-between"><span>Status</span><b>${escReceipt(status)}</b></div><div class="row-between"><span>Balance After</span><b>${fmt(state.balance)}</b></div></div><button class="secondary mt" onclick="navigator.clipboard && navigator.clipboard.writeText('${escReceipt(tx.ref || '')}'); alert('Ref copied!')">Copy Reference ID</button><button class="secondary mt" onclick="window.print()">Print / Save Receipt</button>${tx.ref && !String(tx.ref).startsWith('ALK-REV-') ? `<button class="secondary mt" onclick="reverseTransaction('${escReceipt(tx.ref)}'); closeSheet();">Reverse This Transaction</button>` : ''}<button class="primary mt" onclick="closeSheet()">Done</button>`;
  rm.classList.add('open');
  // Celebration — Completed lang! Pag Pending — wag mag-party!
  if(!isPending) showCelebration();
}

// 🎉 Confetti + Money Shower + Party Popper - SAFE!
function showCelebration(){
  if(document.querySelector('.celebrate-wrap')) return;
  const pop = document.createElement('div');
  pop.className = 'celebrate-pop';
  pop.textContent = '🎉';
  document.body.appendChild(pop);
  const wrap = document.createElement('div');
  wrap.className = 'celebrate-wrap';
  const emojis = ['💵','💸','🪙','🎉','✨','🎊','💰','⭐'];
  for(let i = 0; i < 30; i++){
    const s = document.createElement('span');
    s.className = 'celebrate-item';
    s.textContent = emojis[i % emojis.length];
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDelay = (Math.random() * 0.8) + 's';
    s.style.fontSize = (20 + Math.random() * 20) + 'px';
    wrap.appendChild(s);
  }
  document.body.appendChild(wrap);
  try{ navigator.vibrate && navigator.vibrate(100); }catch(e){}
  setTimeout(function(){ pop.remove(); wrap.remove(); }, 2500);
}
