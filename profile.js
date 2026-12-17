// profile.js - Profile / Verify / Avatar / Change PIN - CORRECT NA!

function getInitials(name){
  const parts = String(name || '').trim().split(' ').filter(function(p){ return p; });
  if(parts.length === 0) return 'JD';
  if(parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderProfile(){
  const nameEl = document.getElementById('profileName'); if(nameEl) nameEl.value = state.user.name;
  const mobileEl = document.getElementById('profileMobile'); if(mobileEl) mobileEl.value = state.user.mobile || '';
  const emailEl = document.getElementById('profileEmail'); if(emailEl) emailEl.value = state.user.email || '';
  const title = document.getElementById('profileNameTitle'); if(title) title.textContent = state.user.name;
  const walletText = document.getElementById('profileWalletText'); if(walletText) walletText.textContent = 'Wallet ID: ' + state.user.walletId + ' • ' + (state.user.verified ? 'Verified' : 'Unverified');
  const verifyText = document.getElementById('profileVerifyText'); if(verifyText) verifyText.textContent = state.user.verified ? 'Your account is Verified!' : 'Verify your account to unlock Send, Cash In, and Cash Out.';
  const avatar = document.getElementById('profileAvatar');
  if(avatar){
    avatar.textContent = getInitials(state.user.name);
    if(state.user.avatarColor) avatar.style.background = state.user.avatarColor;
  }
  const btn = document.getElementById('verifyBtn'); if(btn){ btn.textContent = state.user.verified ? '✅ Verified' : 'Verify Account → Become Verified'; btn.disabled = !!state.user.verified; }
}

function saveProfile(){
  const rawName = document.getElementById('profileName').value;
  const rawMobile = document.getElementById('profileMobile').value;
  // FIX #1 - Sanitize + Validation!
  const name = (typeof sanitizeInput === 'function' ? sanitizeInput(rawName) : rawName.trim());
  const mobile = (typeof sanitizeInput === 'function' ? sanitizeInput(rawMobile) : rawMobile.trim());
  if(!name){ alert('Name cannot be empty.'); renderProfile(); return; }
  if(typeof isValidName === 'function' && !isValidName(name)){ alert('Name must be letters only (2-50 chars).'); renderProfile(); return; }
  if(mobile && typeof isValidMobile === 'function' && !isValidMobile(mobile)){ alert('Please enter valid Mobile / Handle.'); renderProfile(); return; }
  state.user.name = name;
  if(mobile) state.user.mobile = mobile;
  // I-sync din sa users list para hindi mawala pag nag-logout!
  try{
    const users = JSON.parse(localStorage.getItem('alkansync_users') || '[]');
    const idx = users.findIndex(function(u){ return u.email === state.user.email; });
    if(idx !== -1){ users[idx].name = name; users[idx].mobile = state.user.mobile; localStorage.setItem('alkansync_users', JSON.stringify(users)); }
  }catch(e){}
  save(); renderWallet(); renderProfile();
  alert('Profile saved!');
}

function verify(){
  if(state.user.verified){ alert('You are already Verified!'); return; }
  // FIX - Dapat complete yung profile bago ma-verify!
  if(!state.user.name || !state.user.mobile || !state.user.email){
    alert('Please complete your Name, Mobile, and Email first.');
    return;
  }
  if(confirm('Verify account for ' + state.user.name + ' (' + state.user.walletId + ')?')){
    state.user.verified = true;
    try{
      const users = JSON.parse(localStorage.getItem('alkansync_users') || '[]');
      const idx = users.findIndex(function(u){ return u.email === state.user.email; });
      if(idx !== -1){ users[idx].verified = true; localStorage.setItem('alkansync_users', JSON.stringify(users)); }
    }catch(e){}
    save(); renderProfile(); renderWallet();
    alert('Congratulations! You are now Verified! ✅');
  }
}

// FIX #2 - Avatar - Color picker, hindi Name!
function changeAvatar(){
  const colors = [
    'linear-gradient(135deg,#0A2540,#00B7E6)',
    'linear-gradient(135deg,#6A00F4,#B5179E)',
    'linear-gradient(135deg,#00A651,#00D26A)',
    'linear-gradient(135deg,#FF6B00,#FFB800)',
    'linear-gradient(135deg,#E53935,#FF5252)'
  ];
  const pick = prompt('Choose avatar color (1-5):\n1. Blue\n2. Purple\n3. Green\n4. Orange\n5. Red\n\nCurrent: ' + (state.user.avatarColor || 'Blue'));
  const n = parseInt(pick);
  if(n >= 1 && n <= 5){
    state.user.avatarColor = colors[n - 1];
    save(); renderProfile();
    alert('Avatar color changed!');
  } else if(pick !== null){
    alert('Please enter 1-5 only.');
  }
}

// FIX #3 - Change PIN - Old PIN + New PIN + Confirm!
function changePin(){
  const oldPin = prompt('Enter your OLD PIN:');
  if(oldPin === null) return;
  if(oldPin.trim() !== String(state.user.pin)){
    alert('Wrong OLD PIN.'); return;
  }
  const np = prompt('Enter NEW 4-6 digit PIN:');
  if(np === null) return;
  if(typeof isValidPin === 'function' && !isValidPin(np.trim())){
    alert('New PIN must be 4-6 digits.'); return;
  }
  const cnp = prompt('Confirm NEW PIN:');
  if(cnp === null) return;
  if(np.trim() !== cnp.trim()){
    alert('New PINs do not match.'); return;
  }
  state.user.pin = np.trim();
  try{
    const users = JSON.parse(localStorage.getItem('alkansync_users') || '[]');
    const idx = users.findIndex(function(u){ return u.email === state.user.email; });
    if(idx !== -1){ users[idx].pin = state.user.pin; localStorage.setItem('alkansync_users', JSON.stringify(users)); }
  }catch(e){}
  save();
  alert('PIN changed successfully! ✅');
}
