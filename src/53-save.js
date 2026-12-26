// ---------- the whole game kept on this device: it opens at once, and without a connection. sw.js hands the files out; this fetches, checks and refreshes them ----------
const Keep = (() => {
  const d = document, can = location.protocol.startsWith('http') && 'serviceWorker' in navigator && 'caches' in window && !!window.crypto?.subtle, BOX = 'lucid-keep', key = h => 'keep/' + h, K = { state: can ? 'none' : 'cannot', done: 0, size: 0, note: '', show: 0 }, IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1, app = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches && !d.fullscreenElement || navigator.standalone === true;
  const mb = n => (n / 1048576).toFixed(n < 1e7 ? 1 : 0) + ' MB', $ = id => d.getElementById(id);
  // one bar on the button, one along the top edge for whoever plays on meanwhile, one in Settings
  function paint() {
    const s = K.state, pc = K.size ? Math.min(100, Math.floor(K.done / K.size * 100)) : 0, t = $('kTitle'), R = d.documentElement, part = k => t.querySelector(k), set = (e, v) => { if (e.textContent !== v) e.textContent = v; }, fresh = s === 'kept' && !K.newer, now = s === 'kept' ? K.newer ? 'new' : K.fresh === 'go' ? 'go' : K.fresh ? 'done' : s : s, of = `${(Math.min(K.done, K.size) / 1048576).toFixed(1)} of ${mb(K.size)}`;
    R.classList.toggle('cankeep', can); R.classList.toggle('kept', fresh); R.classList.toggle('keeping', s === 'busy' && !K.hush); R.style.setProperty('--k', s === 'kept' ? 1 : K.size ? Math.min(1, K.done / K.size) : 0); t.dataset.s = now; t.disabled = s === 'busy' || fresh && now !== 'go'; $('kBar').setAttribute('aria-valuenow', pc);
    set(part('span'), s === 'busy' ? K.up ? 'Updating' : 'Downloading' : now === 'new' ? `Update the game, ${mb(K.need)}` : s === 'kept' ? K.fresh === 'up' || now === 'go' ? 'Updated' : 'Downloaded' : s === 'failed' ? 'Try again' : `Download the game${K.size ? `, ${mb(K.size)}` : ''}`); set(part('b'), pc + '%'); set(part('small'), s === 'busy' ? !K.size ? 'Starting' : K.slow ? `${of}. Waiting for the connection` : pc === 100 ? 'Putting it in place' : `${of}. Keep playing` : now === 'new' ? K.note || 'A new version is ready.' : now === 'go' ? 'Open the new version now, or get it next time.' : now === 'done' ? K.fresh === 'up' ? 'You have the newest version.' : 'Opens at once, even without internet.' : s === 'failed' ? K.note : '');
    set($('kGo'), s === 'busy' ? `${K.up ? 'Updating' : 'Downloading'} ${pc}%` : now === 'new' ? 'Update the game' : s === 'kept' ? 'Remove it' : s === 'failed' ? 'Try again' : 'Download the game'); $('kGo').disabled = s === 'busy';
    set($('kNote'), K.note || (now === 'new' ? `A new version is ready, ${mb(K.need)}. It is also fetched by itself while you play, and opens the next time you start Lucid.` : s === 'kept' ? `Downloaded, ${mb(K.size)}. Lucid opens from this device, also without a connection. New versions are fetched by themselves. Apex and Dustline still need the internet.` : s === 'busy' ? `${K.size ? of + '. ' : ''}You can go on playing.` : `Keeps all of Lucid and the Wake Up message on this device${K.size ? `, ${mb(K.size)}` : ''}. Next time it opens without downloading again, even with no connection.${IOS && !app ? ' On an iPhone or iPad, first choose Share, then Add to Home Screen, open Lucid from there and download it there. Safari may clear what it kept for pages you have not opened in a week.' : ''}`));
  }
  const list = async () => { const r = await fetch('save.json?keep=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; return r.json(); }, held = async () => { const c = await caches.open(BOX), r = await c.match('keep/now'); return r ? r.json() : null; };
  const hex = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 24);
  // one file, counted as it comes in. Nothing for 20 seconds: given up and asked for again
  async function pull(url, stop, count) {
    const w = new AbortController(), off = () => w.abort(); stop.addEventListener('abort', off); let last = performance.now(), got = 0; const iv = setInterval(() => { if (performance.now() - last > own.patience) w.abort(); }, 500);
    try {
      const r = await fetch(url, { cache: 'no-store', mode: 'cors', signal: w.signal }); if (!r.ok) throw new Error('answer ' + r.status); last = performance.now(); const type = r.headers.get('content-type') || ''; if (!r.body?.getReader) { const b = await r.arrayBuffer(); got = b.byteLength; count(got); return { b, type }; }
      const L = [], rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; last = performance.now(); L.push(value); got += value.length; count(value.length); } const b = new Uint8Array(got); let i = 0; for (const x of L) { b.set(x, i); i += x.length; } return { b: b.buffer, type };
    } catch (e) { count(-got); throw e; } finally { clearInterval(iv); stop.removeEventListener('abort', off); }
  }
  // how much of a version is not here yet
  const lack = async N => { const c = await caches.open(BOX), have = new Set((await c.keys()).map(q => q.url.split('/keep/')[1])), L = new Map(Object.values(N.files)); let n = 0; for (const [h, k] of L) if (!have.has(h)) n += k; return n; };
  // everything new is fetched and checked first; only when all of it is there does it take the place of the old
  async function bring(N, up) {
    const c = await caches.open(BOX), all = Object.entries(N.files).sort((a, b) => b[1][1] - a[1][1]), ctl = new AbortController(), stop = ctl.signal; K.size = up ? await lack(N) : N.size; K.done = 0; K.slow = false; let was = 0, news = performance.now();
    const count = n => { if (stop.aborted) return; K.done += n; if (n > 0) { news = performance.now(); K.slow = false; } if (performance.now() - was > 100) { was = performance.now(); paint(); } }, watch = setInterval(() => { const q = performance.now() - news > 5000; if (q !== K.slow) { K.slow = q; paint(); } }, 1000);
    const one = async ([path, [h, n]]) => {
      if (await c.match(key(h))) return up || count(n); let f = null, why = null;
      for (let k = 0; k < 4 && !f; k++) { if (k) await new Promise(r => setTimeout(r, 700 * k)); if (stop.aborted) throw why; try { const x = await pull((path === 'index.html' ? './' : path) + '?keep=' + h + (k ? '-' + k : ''), stop, count); if (await hex(x.b) === h) f = x; else { count(-x.b.byteLength); why = new Error('changed'); } } catch (e) { why = e; } }
      if (!f) throw why; await c.put(key(h), new Response(f.b, { headers: { 'content-type': f.type, 'content-length': f.b.byteLength, 'cache-control': 'private, no-store' } }));
    };
    // half of the lanes begin with the large files, half with the small ones, so that the bar moves evenly
    try { await Promise.all([0, 1, 2, 3, 4, 5].map(async i => { while (all.length && !stop.aborted) await one(i % 2 ? all.pop() : all.shift()); })); } catch (e) { ctl.abort(); throw e; } finally { clearInterval(watch); K.slow = false; }
    K.done = K.size; paint(); await c.put('keep/now', new Response(JSON.stringify(N), { headers: { 'content-type': 'application/json' } })); const use = new Set(Object.values(N.files).map(e => e[0])); for (const q of await c.keys()) { const h = q.url.split('/keep/')[1]; if (h && h !== 'now' && !use.has(h)) await c.delete(q); }
  }
  const own = { patience: 20000, quiet: 25000, show: 10 }, here = () => Opening.done && Game.state === 'play' && !Dust.on && !Wake.on && !Arcade.busy && !Arcade.gone && !$('isle').classList.contains('on');
  // The card comes when the opening is over and the dreamer can walk: ten seconds to press it, or U, since the mouse is busy looking around. While something is being fetched it stays
  function step(dt) {
    const t = $('kTitle'), ok = here(); if (ok && K.known && !K.asked) { K.asked = true; if (K.state === 'none' || K.newer || K.fresh) K.show = Math.max(K.show, own.show); }
    const on = ok && (K.show > 0 || K.state === 'busy' && !K.hush); if (ok && K.show > 0 && K.state !== 'busy' && (K.show -= dt) <= 0) K.over = 1; if (t.classList.contains('on') !== on) t.classList.toggle('on', on); if (K.over && !on && (K.over += dt) > 1.6) { K.over = 0; if (K.fresh) { K.fresh = false; paint(); } }
  }
  const go = () => { if (K.state === 'busy') return; if (K.newer) update(); else if (K.fresh === 'go') { try { sessionStorage.setItem('lucid.updated', '1'); } catch { /* it opens all the same */ } location.reload(); } else if (K.state !== 'kept') save(); };
  async function save() {
    if (!can || K.state === 'busy') return; K.state = 'busy'; K.note = ''; K.done = 0; K.fresh = false; paint();
    try {
      let N = await list(); K.size = N.size; paint(); const e = await navigator.storage?.estimate?.().catch(() => null); if (e && e.quota - e.usage < N.size * 1.2) throw new DOMException('', 'QuotaExceededError'); navigator.storage?.persist?.().catch(() => false); /* never waited for: some browsers ask the player first */
      try { await bring(N); } catch (e) { if (e?.message !== 'changed') throw e; await bring(await list()); } /* a new version came out in the middle: what still fits is kept */
      await navigator.serviceWorker.register('sw.js'); await Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error('worker')), 15000))]); K.state = 'kept'; K.fresh = true; K.show = 7;
    } catch (e) { K.state = 'failed'; K.note = e?.name === 'QuotaExceededError' ? 'There is not enough free room on this device. Free some, then try again.' : navigator.onLine === false ? 'The connection was lost. Trying again goes on from here.' : 'Not everything arrived. Trying again goes on from here.'; K.show = 10; } paint();
  }
  async function drop() { K.state = 'busy'; await caches.delete(BOX); for (const r of await navigator.serviceWorker.getRegistrations()) if (r.active?.scriptURL.endsWith('/sw.js') && r.scope === new URL('./', location.href).href) await r.unregister(); K.state = 'none'; K.newer = null; K.note = ''; K.done = 0; paint(); }
  async function begin() { if (!can) return paint(); paint(); try { const N = await held(); if (N) { K.state = 'kept'; K.size = N.size; if (sessionStorage.getItem('lucid.updated')) { sessionStorage.removeItem('lucid.updated'); K.fresh = 'up'; } paint(); navigator.serviceWorker.register('sw.js').catch(() => {}); await check(); K.known = true; later(); } else if (navigator.onLine !== false) { list().then(n => { K.size = n.size; K.known = true; paint(); }).catch(() => {}); } } catch { /* a private window */ } }
  // Is there a newer version than the one kept here? The opening screen then offers it, with the size of what has changed
  async function check() { const [M, N] = [await list().catch(() => null), await held()]; if (!M || !N || K.state !== 'kept' || M.v === N.v) return false; K.need = await lack(M); K.newer = M; K.note = ''; paint(); return true; }
  // hush: by itself while somebody plays. Until all of it is there the old version stays whole
  async function update(hush = false) {
    if (K.state !== 'kept' || !K.newer) return; K.state = 'busy'; K.up = true; K.hush = hush; K.note = ''; K.size = K.need; K.done = 0; paint();
    try {
      try { await bring(K.newer, true); } catch (e) { if (e?.message !== 'changed') throw e; await bring(K.newer = await list(), true); }
      K.size = K.newer.size; K.newer = null; K.note = 'The new version opens the next time you start Lucid.';
      if (!hush) { K.fresh = 'go'; K.show = own.show; }
    } catch (e) { K.note = e?.name === 'QuotaExceededError' ? 'There is not enough free room for the update. Your game still works.' : 'The update stopped. Your game still works. Try again to go on.'; if (!hush) K.show = own.show; K.need = await lack(K.newer).catch(() => K.need); K.size = K.newer.size; }
    K.state = 'kept'; K.up = K.hush = false; paint();
  }
  // whoever does not press gets it anyway, quietly, once the game is being played
  function later() { if (navigator.connection?.saveData) return; const iv = setInterval(() => { if (K.state === 'none' || K.state === 'kept' && !K.newer) return clearInterval(iv); if (!K.asked || K.show > 0 || K.state !== 'kept' || navigator.onLine === false) return; clearInterval(iv); update(true); }, own.quiet); }
  $('kTitle').addEventListener('click', e => { e.stopPropagation(); e.currentTarget.blur(); go(); });
  addEventListener('keydown', e => { if (e.code === 'KeyU' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && $('kTitle').classList.contains('on')) go(); }); $('kGo').addEventListener('click', () => K.newer ? update() : K.state === 'kept' ? drop() : save()); begin();
  return Object.assign(K, { own, paint, step, save, drop, held, check, update, refresh: async () => { if (!await check()) return false; await update(true); return !K.newer; } });
})();
