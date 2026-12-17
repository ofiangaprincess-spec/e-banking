// auth.js - Login / Register / Logout - CORRECT NA!

function showRegister(){
  hideAllViews();
  document.getElementById('view-register').classList.remove('hidden');
  document.getElementById('bottomNav').style.display = 'none';
}

// Simple hash - pang-simulate lang! Sa totoong backend - bcrypt dapat!
function hashPass(p){ try{ return btoa(String(p || '')); }catch(e){ return String(p || ''); } }

function getUsers(){
  try{ return JSON.parse(localStorage.getItem('alkansync_users') || '[]'); }catch(e){ return []; }
}
function saveUsers(users){ localStorage.setItem('alkansync_users', JSON.stringify(users)); }

// --- Login Attempts + 30s Lock ---
let loginLockTimer = null;

function getLoginGuard(email){
  try{
    const g = JSON.parse(localStorage.getItem('alkansync_login_guard') || '{}');
    if(g.email && g.email.toLowerCase() === email.toLowerCase()) return g;
  }catch(e){}
  return { email: email, attempts: 0, lockedUntil: 0 };
}
function saveLoginGuard(g){
  localStorage.setItem('alkansync_login_guard', JSON.stringify(g));
}
function showLockCountdown(email){
  const btn = document.querySelector('#view-login .primary');
  clearInterval(loginLockTimer);

  function tick(){
    const g = getLoginGuard(email);
    const seconds = Math.ceil((g.lockedUntil - Date.now()) / 1000);

    if(seconds <= 0){
      clearInterval(loginLockTimer);
      saveLoginGuard({ email: email, attempts: 0, lockedUntil: 0 });
      hideErr('loginErr');
      if(btn){ btn.disabled = false; btn.textContent = 'Login →'; }
      return;
    }

    showErr('loginErr', 'Account locked. Try again in ' + seconds + ' seconds.');
    if(btn){ btn.disabled = true; btn.textContent = 'Locked (' + seconds + 's)'; }
  }

  tick();
  loginLockTimer = setInterval(tick, 1000);
}
function failedLogin(email){
  const g = getLoginGuard(email);
  g.attempts = (g.attempts || 0) + 1;

  if(g.attempts >= 3){
    g.lockedUntil = Date.now() + 30000; // 30 seconds
    saveLoginGuard(g);
    showLockCountdown(email);
  } else {
    saveLoginGuard(g);
    showErr('loginErr', 'Incorrect name or password. Attempt ' + g.attempts + ' of 3.');
  }
}

function login(){
  hideErr('loginErr');
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPass').value;

  if(!email || !pass){
    showErr('loginErr', 'Please enter email and password.');
    return;
  }

  // Check muna kung naka-lock
  const guard = getLoginGuard(email);
  if(guard.lockedUntil && Date.now() < guard.lockedUntil){
    showLockCountdown(email);
    return;
  }

  const users = getUsers();
  const found = users.find(function(u){
    return u.email.toLowerCase() === email.toLowerCase();
  });

  if(found){
    if(found.password !== hashPass(pass) && found.password !== pass){
      failedLogin(email);
      return;
    }

    state.user = found;
    if(found.savedState){
      if(found.savedState.balance !== undefined) state.balance = Number(found.savedState.balance);
      if(found.savedState.balanceCents !== undefined) state.balanceCents = Number(found.savedState.balanceCents);
      if(found.savedState.tx) state.tx = found.savedState.tx;
      if(found.savedState.dailyTotalCents !== undefined) state.dailyTotalCents = Number(found.savedState.dailyTotalCents);
      if(found.savedState.dailyDate) state.dailyDate = found.savedState.dailyDate;
    }
  } else {
    if(state.user.email && state.user.email.toLowerCase() === email.toLowerCase()){
      if(state.user.password && state.user.password !== hashPass(pass) && state.user.password !== pass){
        failedLogin(email);
        return;
      }
    } else {
      failedLogin(email);
      return;
    }
  }

  // Tama login, reset attempts
  localStorage.removeItem('alkansync_login_guard');
  clearInterval(loginLockTimer);

  if(typeof saveSession === 'function') saveSession();
  if(typeof save === 'function') save();
  startApp();
}

function register(){
  hideErr('regErr');
  const rawName = document.getElementById('regName').value;
  const rawEmail = document.getElementById('regEmail').value;
  const rawMobile = document.getElementById('regMobile').value;
  const pass = document.getElementById('regPass').value;
  const cpass = document.getElementById('regConfirmPass').value;
  const pin = document.getElementById('regPin').value.trim();
  const cpin = document.getElementById('regConfirmPin').value.trim();

  // FIX #4 - Sanitize + Validation!
  const name = (typeof sanitizeInput === 'function' ? sanitizeInput(rawName) : rawName.trim());
  const email = rawEmail.trim();
  const mobile = (typeof sanitizeInput === 'function' ? sanitizeInput(rawMobile) : rawMobile.trim());

  if(!name || !email || !mobile || !pass || !pin){ showErr('regErr', 'Please fill in all fields.'); return; }
  if(typeof isValidEmail === 'function' && !isValidEmail(email)){ showErr('regErr', 'Please enter a valid email.'); return; }
  if(typeof isValidName === 'function' && !isValidName(name)){ showErr('regErr', 'Name must be letters only (2-50 chars).'); return; }
  if(typeof isValidMobile === 'function' && !isValidMobile(mobile)){ showErr('regErr', 'Please enter valid Mobile / Handle.'); return; }
  if(typeof isValidPassword === 'function' && !isValidPassword(pass)){ showErr('regErr', 'Password must be at least 6 characters.'); return; }
  if(pass !== cpass){ showErr('regErr', 'Passwords do not match.'); return; }
  if(typeof isValidPin === 'function' && !isValidPin(pin)){ showErr('regErr', 'PIN must be 4-6 digits.'); return; }
  if(pin !== cpin){ showErr('regErr', 'PINs do not match.'); return; }

  // FIX #3 - Check kung may account na!
  const users = getUsers();
  if(users.find(function(u){ return u.email.toLowerCase() === email.toLowerCase(); })){
    showErr('regErr', 'Account already exists. Please Login.');
    return;
  }

  const newUser = {
    name: name,
    email: email,
    mobile: mobile,
    password: hashPass(pass),
    pin: pin,
    verified: false,
    walletId: 'ALK-' + Math.floor(1000 + Math.random() * 9000)
  };

  users.push(newUser);
  saveUsers(users);

  state.user = newUser;
  state.balance = 0;
  state.balanceCents = 0;
  state.tx = [];
  state.dailyTotalCents = 0;
  state.dailyDate = new Date().toDateString();

  save();
  saveSession();
  alert('Account created! Welcome, ' + name);
  startApp();
}

// Logout - isave muna yung state sa user bago mag-logout!
function logout(){
  const users = getUsers();
  const idx = users.findIndex(function(u){ return u.email === state.user.email; });
  if(idx !== -1){
    users[idx] = { ...state.user, savedState: { balance: state.balance, balanceCents: state.balanceCents, tx: state.tx, dailyTotalCents: state.dailyTotalCents, dailyDate: state.dailyDate } };
    saveUsers(users);
  }
  if(typeof clearSession === 'function') clearSession();
  if(typeof save === 'function') save();
  showLogin();
}
