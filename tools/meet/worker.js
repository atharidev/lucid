import { make, badge } from './entry.js'
self.onmessage = ({ data }) => { try {
  if (data.badge !== undefined) { const b = badge(data.badge).transferToImageBitmap(); self.postMessage({ key: data.key, bitmap: b }, [b]); return }
  if (data.thin) { const g = thin(data.thin, data.cell); self.postMessage({ key: data.key, solid: g }, Object.values(g).map(v => v.buffer)); return }
  const t = performance.now(), r = make(data), L = []; for (const g of [r.solid, r.glass, ...(r.wheels || []), ...(r.hubs || []), r.pods]) if (g) for (const k in g) L.push(g[k].buffer); r.info.ms = Math.round(performance.now() - t); self.postMessage({ key: data.key, ...r }, L)
} catch (e) { self.postMessage({ key: data.key, error: String(e && e.stack || e) }) } }
// a far version of a finished car: corners that fall into one small cell, of one material and one facing, become one corner
function thin(q, cell) {
  const n = q.p.length / 3, id = new Uint32Array(n), map = new Map(), from = []
  for (let i = 0; i < n; i++) { const x = Math.round(q.p[i * 3] / cell), y = Math.round(q.p[i * 3 + 1] / cell), z = Math.round(q.p[i * 3 + 2] / cell), f = q.n instanceof Int16Array ? 32767 : 127, a = q.n[i * 4] / f, b = q.n[i * 4 + 1] / f, c = q.n[i * 4 + 2] / f, face = Math.abs(a) > Math.abs(b) && Math.abs(a) > Math.abs(c) ? (a > 0 ? 0 : 1) : Math.abs(b) > Math.abs(c) ? (b > 0 ? 2 : 3) : (c > 0 ? 4 : 5), t = q.a[i * 4 + 3], k = (((x + 128) * 256 + y + 64) * 256 + z + 128) * 512 + t * 8 + face
    let e = map.get(k); if (e === undefined) { e = from.length; map.set(k, e); from.push(i) } id[i] = e }
  const out = {}; for (const [k, s] of [['p', 3], ['n', 4], ['u', 2], ['c', 4], ['a', 4]]) { const A = q[k], B = new A.constructor(from.length * s); from.forEach((i, j) => { for (let e = 0; e < s; e++) B[j * s + e] = A[i * s + e] }); out[k] = B }
  const I = [], seen = new Set(); for (let i = 0; i < q.i.length; i += 3) { const a = id[q.i[i]], b = id[q.i[i + 1]], c = id[q.i[i + 2]]; if (a === b || b === c || a === c) continue; const [l, m, h] = [a, b, c].sort((x, y) => x - y), k = (l * 65536 + m) * 65536 + h; if (seen.has(k)) continue; seen.add(k); I.push(a, b, c) }
  out.i = from.length < 65536 ? new Uint16Array(I) : new Uint32Array(I); return out
}
