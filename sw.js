// Made by build.mjs from src/sw.txt. Hands out the saved copy of Lucid (see src/53-save.js). It touches nothing else on this address: the other games pass by untouched.
const BOX = 'lucid-keep', ROOT = new URL(self.registration.scope), CDN = ["https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"];
addEventListener('install', () => skipWaiting()); addEventListener('activate', e => e.waitUntil(clients.claim()));
const nameOf = u => { if (u.searchParams.has('keep')) return null; if (CDN.includes(u.href)) return u.href; if (u.origin !== ROOT.origin || !u.pathname.startsWith(ROOT.pathname)) return null; const p = decodeURIComponent(u.pathname.slice(ROOT.pathname.length)); if (p === '' || p === 'index.html' || p === 'lucid' && ROOT.pathname === '/') return 'index.html'; return /^(wake|assets)\/|^(manifest\.webmanifest|icon-\d+\.png)$/.test(p) ? p : null; };
async function hand(q, name) {
  try {
    const c = await caches.open(BOX), now = await c.match(new URL('keep/now', ROOT)), f = now && (await now.json()).files, e = f && (f[name] || f[name + '.html']), r = e && await c.match(new URL('keep/' + e[0], ROOT)); if (!r) return fetch(q);
    const m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.get('range') || ''); if (!m) return r; const b = await r.blob(), a = +m[1], z = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1; // a player of sound asks for pieces
    return a > z ? new Response(null, { status: 416, headers: { 'content-range': `bytes */${b.size}` } }) : new Response(b.slice(a, z + 1), { status: 206, headers: { 'content-type': r.headers.get('content-type') || '', 'content-length': z - a + 1, 'content-range': `bytes ${a}-${z}/${b.size}`, 'accept-ranges': 'bytes' } });
  } catch { return fetch(q); }
}
addEventListener('fetch', e => { if (e.request.method !== 'GET') return; const n = nameOf(new URL(e.request.url)); if (n) e.respondWith(hand(e.request, n)); });
