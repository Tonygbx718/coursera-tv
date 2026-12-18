/* Shared sync engine for Cleaning Planner.
   CPSync(col, opt) keeps the planner (window.CP) in step with a document collection that
   behaves like Firestore's: col.doc(id).set(data) / .delete(), and col.onSnapshot(next, error)
   delivering {docs:[{id, data()}], empty, metadata:{fromCache, hasPendingWrites}}.
   Used with Firebase (cloud.js) and with Claude's own storage (desktop.js).
   opt.firstMerge(remoteSummary) -> Promise<'remote'|'local'> decides what wins the first
   time a device with its own chores joins an account that already has chores.
   opt.status(text) reports progress. Returns {stop()}. */
(function () {
  const CP = window.CP;
  if (!CP) return;
  CP.hooks = CP.hooks || [];

  // JSON with sorted keys, so the same data always compares equal whatever order a server returns.
  const stab = v => v && typeof v === 'object'
    ? (Array.isArray(v) ? '[' + v.map(stab).join(',') + ']'
      : '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + stab(v[k])).join(',') + '}')
    : JSON.stringify(v === undefined ? null : v);
  const plain = v => JSON.parse(JSON.stringify(v)); // drops undefined values, which Firestore refuses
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
  function stateOf(remote) {
    const s = { tasks: {}, log: {}, prog: {}, people: {}, set: {} };
    for (const d of Object.values(remote)) {
      if (!d || !d.v) continue;
      if (d.kind === 'task' && d.v.id) s.tasks[d.v.id] = d.v;
      else if (d.kind === 'log') Object.assign(s.log, d.v);
      else if (d.kind === 'prog') s.prog = d.v;
      else if (d.kind === 'people') s.people = d.v;
      else if (d.kind === 'set') s.set = d.v;
    }
    return s;
  }
  const hasData = s => Object.keys(s.tasks || {}).length + Object.keys(s.log || {}).length > 0;

  window.CPSync = function (col, opt) {
    opt = opt || {};
    const say = t => { try { opt.status && opt.status(t); } catch (e) {} };
    const sent = new Map();
    let ready = false, flushing = false, again = false, timer = 0, warned = false, stopped = false, deciding = false;
    const fail = () => {
      say('error');
      if (!warned) { warned = true; CP.toast('Couldn’t save to your account. Changes stay on this device for now.', null); }
    };

    async function flush() {
      if (stopped) return;
      if (flushing) { again = true; return; }
      flushing = true; timer = 0; let wrote = false;
      try {
        const want = docsOf(CP.get());
        for (const [id, d] of Object.entries(want)) {
          const j = stab(d);
          if (sent.get(id) === j) continue;
          if (!wrote) { wrote = true; say('saving'); }
          sent.set(id, j);
          await col.doc(id).set(plain(d)).catch(() => { sent.delete(id); fail(); });
        }
        for (const id of [...sent.keys()]) if (!(id in want)) {
          sent.delete(id);
          await col.doc(id).delete().catch(fail);
        }
        if (wrote && !warned) say('synced');
      } finally {
        flushing = false;
        if (again) { again = false; flush(); }
      }
    }
    const hook = () => { if (ready && !stopped) { clearTimeout(timer); timer = setTimeout(flush, 400); } };
    CP.hooks.push(hook);

    const slow = setTimeout(() => { if (!ready) { say('offline'); CP.toast('Can’t reach your saved chores yet. Showing this device’s copy.', null); } }, 10000);
    say('connecting');
    const unsub = col.onSnapshot(async snap => {
      if (stopped || deciding) return;
      if (snap.metadata.fromCache && !ready) return;
      if (snap.metadata.hasPendingWrites || flushing || timer) return;
      clearTimeout(slow);
      const remote = {};
      for (const d of snap.docs) remote[d.id] = d.data();
      const fill = () => { sent.clear(); for (const id in remote) sent.set(id, stab(remote[id])); };
      if (!ready) {
        const local = CP.get(), rs = stateOf(remote);
        if (snap.empty || !hasData(rs)) { // a new account: save what's on this device
          fill(); ready = true; flush(); say('synced'); return;
        }
        if (hasData(local) && opt.firstMerge && stab(docsOf(local)) !== stab(docsOf({ ...rs, set: { ...local.set, ...rs.set } }))) {
          deciding = true;
          const pick = await opt.firstMerge({ chores: Object.keys(rs.tasks).length, stickers: Object.keys(rs.log).length }).catch(() => 'remote');
          deciding = false;
          if (stopped) return;
          if (pick === 'local') { fill(); ready = true; flush(); return; }
        }
        ready = true;
      }
      fill();
      const s = stateOf(remote), cur = CP.get();
      if (stab(docsOf(cur)) !== stab(docsOf({ ...s, set: { ...cur.set, ...s.set } }))) CP.load(s);
      say('synced');
    }, () => { clearTimeout(slow); say('error'); });

    return {
      stop() {
        stopped = true; clearTimeout(slow); clearTimeout(timer);
        const i = CP.hooks.indexOf(hook); if (i >= 0) CP.hooks.splice(i, 1);
        try { unsub && unsub(); } catch (e) {}
      },
      flush
    };
  };
})();
