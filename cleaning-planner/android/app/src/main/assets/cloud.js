/* Phone and computer sync for Cleaning Planner, through the owner's own Firebase project.
   Sign in with an email and password on each device; chores, stickers, family and settings then
   stay in step. Data lives at users/{uid}/items/{doc}, readable only by that signed-in user. */
(function () {
  const CP = window.CP, box = document.getElementById('syncBox');
  if (!CP || !box) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  if (window.claude) { // the copy inside Claude cannot reach other servers
    const u = window.CP_WEB_URL;
    box.innerHTML = `<p class="hint">This copy inside Claude saves to your Claude account only. To sync with the phone app, use the web app${u && /^https:\/\//.test(u) ? `: <a href="${esc(u)}">${esc(u.replace(/^https:\/\//, ''))}</a>` : ''}.</p>`;
    return;
  }
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.apiKey) {
    box.innerHTML = '<p class="hint">Sync isn’t set up in this copy yet. Once it is, you’ll sign in here with an email and password on each device.</p>';
    return;
  }

  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  let auth = null, fs = null, run = null, state = 'connecting', last = 0, mode = 'in', user = null;

  const ERR = {
    'auth/invalid-credential': 'That email or password isn’t right.', 'auth/wrong-password': 'That email or password isn’t right.',
    'auth/user-not-found': 'There’s no account with that email. Tap Create account.', 'auth/email-already-in-use': 'That email already has an account. Tap Sign in instead.',
    'auth/weak-password': 'Use a password of at least 6 characters.', 'auth/invalid-email': 'That doesn’t look like an email address.',
    'auth/missing-password': 'Enter your password.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
    'auth/network-request-failed': 'No internet connection. Try again when you’re online.'
  };
  const msg = e => ERR[e && e.code] || 'Something went wrong. Please try again.';

  function ago() {
    if (!last) return '';
    const s = Math.round((Date.now() - last) / 1000);
    return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : new Date(last).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  function draw(note) {
    if (user) {
      const st = { connecting: 'Connecting…', saving: 'Saving…', synced: 'Synced ' + ago(), offline: 'Offline. Changes will sync when you’re back online.', error: 'Couldn’t sync just now. Changes are kept on this device.' }[state] || '';
      box.innerHTML = `<div class="syncon"><span class="dot ${state}"></span><span><b>${esc(user.email)}</b><small>${esc(st)}</small></span></div>
        <p class="hint">Sign in with this email on your other devices to share the same chores, stickers and family.</p>
        <button type="button" class="btn ghost wide" id="syOut">Sign out of sync</button>`;
      box.querySelector('#syOut').onclick = () => auth.signOut();
      return;
    }
    box.innerHTML = `<p class="hint">${mode === 'up' ? 'Create one account for your household, then sign in with it on every phone and computer.' : 'Sign in on each phone and computer with the same email to keep them in step.'}</p>
      <form id="syForm" class="syform">
        <input id="syEmail" type="email" autocomplete="email" placeholder="Email" aria-label="Email" required>
        <input id="syPass" type="password" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" placeholder="${mode === 'up' ? 'Choose a password (6+ characters)' : 'Password'}" aria-label="Password" required minlength="6">
        <p class="hint bad" id="syErr" role="alert">${esc(note || '')}</p>
        <button class="btn wide" type="submit">${mode === 'up' ? 'Create account' : 'Sign in'}</button>
      </form>
      <div class="acts"><button type="button" class="btn ghost sm" id="syMode">${mode === 'up' ? 'I already have an account' : 'Create account'}</button>${mode === 'in' ? '<button type="button" class="btn ghost sm" id="syForgot">Forgot password?</button>' : ''}</div>`;
    const f = box.querySelector('#syForm'), em = box.querySelector('#syEmail'), pw = box.querySelector('#syPass'), er = box.querySelector('#syErr');
    f.onsubmit = async ev => {
      ev.preventDefault(); er.textContent = '';
      const b = f.querySelector('button[type=submit]'); b.disabled = true;
      try {
        if (mode === 'up') await auth.createUserWithEmailAndPassword(em.value.trim(), pw.value);
        else await auth.signInWithEmailAndPassword(em.value.trim(), pw.value);
      } catch (e) { er.textContent = msg(e); b.disabled = false; }
    };
    box.querySelector('#syMode').onclick = () => { mode = mode === 'up' ? 'in' : 'up'; draw(); };
    const fg = box.querySelector('#syForgot');
    if (fg) fg.onclick = async () => {
      if (!em.value.trim()) { er.textContent = 'Type your email above first.'; return; }
      try { await auth.sendPasswordResetEmail(em.value.trim()); er.textContent = ''; CP.toast('Check your email for a link to reset your password', null); }
      catch (e) { er.textContent = msg(e); }
    };
  }

  // Shown once, when this device already has chores and the account does too.
  function firstMerge(r) {
    return new Promise(ok => {
      let d = document.getElementById('dMerge');
      if (!d) { d = document.createElement('dialog'); d.id = 'dMerge'; document.body.appendChild(d); }
      const mine = CP.get(), n = Object.keys(mine.tasks).length;
      d.innerHTML = `<div class="sh"><div class="grab"></div><h3>Which chores should we keep?</h3>
        <p class="hint">Your account already has ${r.chores} chore${r.chores === 1 ? '' : 's'} and ${r.stickers} sticker${r.stickers === 1 ? '' : 's'}. This device has ${n} chore${n === 1 ? '' : 's'} of its own.</p>
        <div class="menu"><button data-pick="remote"><span>Use the account’s chores<small>Recommended if you set up another device first. This device’s list is replaced.</small></span></button>
        <button data-pick="local"><span>Use this device’s chores<small>The account’s chores are replaced by this device’s.</small></span></button></div></div>`;
      let done = false;
      const end = v => { if (done) return; done = true; d.close(); ok(v); };
      d.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => end(b.dataset.pick));
      d.addEventListener('close', () => end('remote'), { once: true });
      document.querySelectorAll('dialog[open]').forEach(x => x !== d && x.close());
      d.showModal();
    });
  }

  box.innerHTML = '<p class="hint">Loading sync…</p>';
  load('lib/firebase-app-compat.js')
    .then(() => Promise.all([load('lib/firebase-auth-compat.js'), load('lib/firebase-firestore-compat.js')]))
    .then(() => {
      const app = firebase.initializeApp(cfg);
      auth = app.auth(); fs = app.firestore();
      auth.onAuthStateChanged(u => {
        user = u;
        if (run) { run.stop(); run = null; }
        if (u) {
          state = 'connecting';
          run = window.CPSync(fs.collection('users').doc(u.uid).collection('items'), {
            firstMerge,
            status: s => { state = s; if (s === 'synced') last = Date.now(); if (document.getElementById('dSet').open) draw(); }
          });
        }
        draw();
      });
      setInterval(() => { if (user && document.getElementById('dSet').open && state === 'synced') draw(); }, 30000);
      // redraw on opening Settings so "Synced 2 min ago" is fresh
      new MutationObserver(() => { if (document.getElementById('dSet').open) draw(); }).observe(document.getElementById('dSet'), { attributes: true, attributeFilter: ['open'] });
    })
    .catch(() => { box.innerHTML = '<p class="hint">Sync couldn’t load. Check your internet connection and reopen the app.</p>'; });
})();
