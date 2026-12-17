/* Desktop and web extras for Cleaning Planner, used when the page runs on claude.ai
   or as an installed Claude desktop app. On Android (no window.claude) it does nothing.
   - saves your chores, history and settings to your Claude account (private to you)
   - file downloads for the calendar (.ics) and backups
   - an "Install as desktop app" button, an app icon, a due-count badge and daily notifications */
(function () {
  const C = window.claude, CP = window.CP;
  if (!C || !C.use || !CP) return;
  const $ = s => document.querySelector(s);
  const hooks = [];
  CP.onSave = () => hooks.forEach(f => { try { f(); } catch (e) {} });
  const box = () => $('#deskBox');
  const icon = (svgPath) => `<svg viewBox="0 0 24 24"><path d="${svgPath}"/></svg>`;

  /* ---------- downloads ---------- */
  C.use('downloads').then(d => {
    if (!d) return;
    CP.download = (name, text) => d.save({ filename: name, data: text })
      .then(r => { if (r && r.status === 'saved') CP.toast('Saved ' + name, null); },
            e => { if (!e || e.code !== 'declined') CP.toast('Couldn’t save the file here', null); });
  });

  /* ---------- app icon ---------- */
  function drawIcon() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#2453FF'; x.beginPath(); x.roundRect(0, 0, 256, 256, 56); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 16; x.lineJoin = x.lineCap = 'round';
    x.beginPath(); x.moveTo(60, 118); x.lineTo(128, 62); x.lineTo(196, 118); x.lineTo(196, 196); x.lineTo(60, 196); x.closePath(); x.stroke();
    x.lineWidth = 18; x.beginPath(); x.moveTo(96, 146); x.lineTo(120, 170); x.lineTo(164, 124); x.stroke();
    return c.toDataURL('image/png');
  }

  /* ---------- desktop app ---------- */
  C.use('desktop').then(async dk => {
    if (!dk) return;
    if (!dk.notification) { // not inside the installed app: offer to install it
      let st = await dk.install.state().catch(() => 'unavailable');
      const b = document.createElement('button');
      const show = s => {
        st = s;
        const open = s === 'installed' && dk.install.open;
        if (!(open || s === 'available')) { b.remove(); return; }
        b.innerHTML = `<span class="tile">${icon('M4 5h16v11H4zM9 20h6M12 16v4')}</span><span>${open ? 'Open the desktop app' : 'Install as a desktop app'}<small>Its own window and icon on your computer, with daily notifications</small></span>`;
        box().appendChild(b);
      };
      b.onclick = () => dk.install[(st === 'installed' && dk.install.open) ? 'open' : 'request']().then(r => { if (r === 'installed') show('installed'); }, () => {});
      show(st);
      return;
    }
    dk.app.dock.setIcon(drawIcon()).catch(() => {});
    dk.window.setOptions({ width: 1180, height: 820, minWidth: 380, minHeight: 560 }).catch(() => {});

    // notifications: a daily summary at the reminder time while the app is open
    const nb = document.createElement('button');
    const perm = async () => {
      const s = await dk.permissions.state('notifications').catch(() => 'unavailable');
      if (s === 'granted' || s === 'unavailable') { nb.remove(); return s; }
      nb.innerHTML = `<span class="tile">${icon('M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4')}</span><span>${s === 'denied' ? 'Notifications are off' : 'Turn on desktop notifications'}<small>${s === 'denied' ? 'Open permissions to allow them' : 'A daily list of what’s due, at your reminder time'}</small></span>`;
      box().prepend(nb); return s;
    };
    nb.onclick = async () => {
      const s = await dk.permissions.state('notifications').catch(() => 'unavailable');
      if (s === 'denied') await dk.permissions.manage().catch(() => {});
      else await dk.permissions.request(['notifications']).catch(() => {});
      perm();
    };
    perm();

    const key = 'cleaning-planner-notified';
    const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    async function tick() {
      const due = CP.due();
      dk.app.dock.setBadge(due.length ? String(due.length) : '').catch(() => {});
      const set = CP.get().set;
      if (!set.on || !due.length) return;
      const [h, m] = (set.time || '08:00').split(':').map(Number), now = new Date();
      if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
      let last = ''; try { last = localStorage.getItem(key) || ''; } catch (e) {}
      if (last === today()) return;
      if (await dk.permissions.state('notifications').catch(() => '') !== 'granted') return;
      const body = (due.length === 1 ? '1 chore is due: ' : due.length + ' chores are due: ') + due.join(', ');
      dk.notification.show({ body: body.length > 300 ? body.slice(0, 297) + '…' : body })
        .then(() => { try { localStorage.setItem(key, today()); } catch (e) {} }, () => {});
    }
    hooks.push(() => setTimeout(tick, 50));
    setInterval(tick, 60000); setTimeout(tick, 1500);
  });

  /* ---------- your data in your Claude account ---------- */
  Promise.all([C.use('db'), C.use('user')]).then(async ([db, user]) => {
    if (!db || !user) return;
    const uid = await user.id().catch(() => null);
    if (!uid) return;
    const col = db.collection('data/users/' + uid);
    const sent = new Map();
    let ready = false, flushing = false, again = false, timer = 0, warned = false;

    const safe = id => String(id).replace(/[^A-Za-z0-9_\-.~:@+]/g, '_');
    function docsOf(s) {
      const o = {};
      for (const t of Object.values(s.tasks || {})) o['t_' + safe(t.id)] = { kind: 'task', v: t };
      for (const e of Object.values(s.log || {})) {
        const k = 'log_' + safe((e.day || '').slice(0, 7) || 'old');
        (o[k] = o[k] || { kind: 'log', v: {} }).v[e.id] = e;
      }
      o.prog = { kind: 'prog', v: s.prog || {} };
      o.people = { kind: 'people', v: s.people || {} };
      const { cal, who, ...st } = s.set || {};
      o.settings = { kind: 'set', v: st };
      return o;
    }
    const fail = () => { if (!warned) { warned = true; CP.toast('Couldn’t save to your account. Changes stay on this device for now.', null); } };
    async function flush() {
      if (flushing) { again = true; return; }
      flushing = true; timer = 0;
      try {
        const want = docsOf(CP.get());
        for (const [id, d] of Object.entries(want)) {
          const j = JSON.stringify(d);
          if (sent.get(id) === j) continue;
          sent.set(id, j);
          await col.doc(id).set(d).catch(e => { sent.delete(id); fail(); });
        }
        for (const id of [...sent.keys()]) if (!(id in want)) {
          sent.delete(id);
          await col.doc(id).delete().catch(fail);
        }
      } finally {
        flushing = false;
        if (again) { again = false; flush(); }
      }
    }
    hooks.push(() => { if (ready) { clearTimeout(timer); timer = setTimeout(flush, 400); } });

    const slow = setTimeout(() => { if (!ready) CP.toast('Can’t reach your saved chores yet. Showing this device’s copy.', null); }, 10000);
    col.onSnapshot(snap => {
      if (snap.metadata.fromCache && !ready) return;
      if (snap.metadata.hasPendingWrites || flushing || timer) return;
      clearTimeout(slow);
      const remote = {};
      for (const d of snap.docs) remote[d.id] = d.data();
      if (!ready) {
        ready = true;
        if (snap.empty) { flush(); return; } // first use of this account: save what's on this device
      }
      sent.clear();
      for (const id in remote) sent.set(id, JSON.stringify(remote[id]));
      const s = { tasks: {}, log: {}, prog: {}, people: {}, set: {} };
      for (const d of Object.values(remote)) {
        if (!d || !d.v) continue;
        if (d.kind === 'task' && d.v.id) s.tasks[d.v.id] = d.v;
        else if (d.kind === 'log') Object.assign(s.log, d.v);
        else if (d.kind === 'prog') s.prog = d.v;
        else if (d.kind === 'people') s.people = d.v;
        else if (d.kind === 'set') s.set = d.v;
      }
      const cur = CP.get();
      if (JSON.stringify(docsOf(cur)) !== JSON.stringify(docsOf({ ...s, set: { ...cur.set, ...s.set } }))) CP.load(s);
    }, () => { clearTimeout(slow); });
  });
})();
