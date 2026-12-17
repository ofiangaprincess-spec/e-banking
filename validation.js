// validation.js - LAHAT NG VALIDATION - CORRECT NA!

function isValidEmail(v){ return /\S+@\S+\.\S+/.test(v || ''); }

function showErr(id, msg){
  const el = document.getElementById(id);
  if(el){ el.style.display = 'block'; el.textContent = msg; }
  else alert(msg);
}
function hideErr(id){ const el = document.getElementById(id); if(el) el.style.display = 'none'; }

// --- BAGONG DAGDAG - PARA MA-COMPLETE YUNG GUIDELINES MO! ---

// PIN - 4-6 digits lang!
function isValidPin(pin){
  return /^\d{4,6}$/.test(String(pin || '').trim());
}

// Amount - Bawal zero, negative, non-numeric, above-balance!
// Balik niya: null pag okay, error message pag mali!
function validateAmount(amt, balance){
  if(amt === '' || amt === null || amt === undefined || isNaN(amt)) return 'Please enter a valid numeric amount.';
  amt = Number(amt);
  if(amt <= 0) return 'Amount must be greater than ₱0.';
  if(amt < 1) return 'Minimum amount is ₱1.00.';
  if(amt > 20000) return 'Per-transaction limit is ₱20,000.';
  if(balance !== undefined && amt > Number(balance || 0)) return 'Insufficient balance. Balance: ₱' + Number(balance || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });
  return null; // Okay!
}

// Name - Bawal numbers at special chars!
function isValidName(name){
  return /^[A-Za-z ]{2,50}$/.test(String(name || '').trim());
}

// Mobile / Handle - @juan or 0917... or email!
function isValidMobile(v){
  const s = String(v || '').trim();
  if(!s) return false;
  if(s.startsWith('@')) return s.length >= 3;
  if(/^\d{10,11}$/.test(s)) return true;
  if(isValidEmail(s)) return true;
  return false;
}

// Password - At least 6 chars!
function isValidPassword(p){ return String(p || '').length >= 6; }

// Security Hygiene - Sanitize! Tanggalin yung < > " ' para iwas XSS!
function sanitizeInput(str){
  return String(str || '').replace(/[<>"'&]/g, '').trim();
}

// Recipient - Hanapin by Wallet ID / Email / Handle!
function findRecipient(query, users){
  const q = String(query || '').trim().toLowerCase();
  if(!q || !Array.isArray(users)) return null;
  return users.find(function(u){
    return (u.walletId && u.walletId.toLowerCase() === q) ||
           (u.email && u.email.toLowerCase() === q) ||
           (u.mobile && u.mobile.toLowerCase() === q) ||
           (u.name && u.name.toLowerCase() === q);
  }) || null;
}
