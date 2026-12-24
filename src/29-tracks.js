// ---------- the western roads: six drift courses and the valley road that joins them ----------
// Every road is a ribbon with a sample each two metres. The hills are cut and filled to meet it (30-heights), the car asks it for the ground.
const Tracks = (() => {
  const SPEC = { // hw half width, kind 0 circuit, 1 mountain pass, 2 link road; closed: a lap
    ebisu: { name: 'Ebisu Minami', jp: 'エビス南', hw: 5.0, kind: 0, closed: true }, haruna: { name: 'Mount Haruna', jp: '榛名山', hw: 3.7, kind: 1 }, iroha: { name: 'Irohazaka', jp: 'いろは坂', hw: 3.5, kind: 1, oneway: true },
    meihan: { name: 'Meihan Sportsland', jp: '名阪', hw: 4.1, kind: 0, closed: true }, nikko: { name: 'Nikko Circuit', jp: '日光', hw: 5.2, kind: 0, closed: true }, tsukuba: { name: 'Tsukuba Circuit', jp: '筑波', hw: 5.8, kind: 0, closed: true },
    hub: { name: 'Valley road', hw: 4.4, kind: 2 }, toEbisu: { hw: 3.6, kind: 2 }, toMeihan: { hw: 3.6, kind: 2 }, toTsukuba: { hw: 3.6, kind: 2 }, toNikko: { hw: 3.6, kind: 2 }, toIroha: { hw: 3.6, kind: 2 } };
  const L = [], ST = 2, up0 = V3(0, 1, 0), d = V3();
  const make = (id, pts, o) => { if (id === 'ebisu') { let m = 0; pts.forEach((p, i) => { if (p.y > pts[m].y) m = i; }); o.crest = m; }
    const cl = !!o.closed, curve = new THREE.CatmullRomCurve3(pts, cl, 'centripetal'); curve.arcLengthDivisions = pts.length * 12; const len = curve.getLength(), n = Math.max(3, Math.round(len / ST)), P = curve.getSpacedPoints(n), T = [], R = [], Up = [], K = new Float32Array(n + 1), bank = new Float32Array(n + 1); if (cl) P.length = n; const N = P.length, st = len / n, at = i => cl ? (i + N * 4) % N : clamp(i, 0, N - 1);
    // the road to Ebisu runs level past the paddock and climbs before and after it
    if (id === 'toEbisu') { const y = P[104].y; for (let i = 0; i < N; i++) P[i].y += (y - P[i].y) * sstep(48, 90, i) * (1 - sstep(119, 154, i)); }
    // the valley road leaves the town on level ground
    if (id === 'hub') for (let i = 0; i < N; i++) P[i].y = lerp(4, P[i].y, sstep(-560, -700, P[i].x));
    // the passes leave their turning places level
    if (o.kind === 1) { const y0 = P[0].y, y1 = P[N - 1].y; for (let i = 0; i < 44; i++) { const w = 1 - sstep(13, 43, i); P[i].y += (y0 - P[i].y) * w; P[N - 1 - i].y += (y1 - P[N - 1 - i].y) * w; } }
    // the jump at Ebisu: the long climb ends in a lip, and the road falls away from under the car just before the bend
    if (id === 'ebisu') { let m = 0; for (let i = 0; i < N; i++) if (P[i].y > P[m].y) m = i; o.lip = m = at(m - 11); for (let i = -14; i <= 9; i++) { const x = i * st; P[at(m + i)].y += x <= 0 ? 1.05 * Math.pow(1 + x / 28, 2) : 1.05 * (1 - sstep(0, 15, x)); } }
    for (let i = 0; i < N; i++) T.push(P[at(i + 1)].clone().sub(P[at(i - 1)]).normalize());
    for (let i = 0; i < N; i++) { const a = T[at(i - 2)], b = T[at(i + 2)]; K[i] = wrapPi(Math.atan2(b.x, b.z) - Math.atan2(a.x, a.z)) / (4 * st); }
    const bk = o.kind === 1 ? 1.1 : o.kind === 0 ? .9 : .8; for (let i = 0; i < N; i++) bank[i] = clamp(K[i] * bk, -.075, .075); for (let k = 0; k < 14; k++) { const c = bank.slice(); for (let i = 0; i < N; i++) bank[i] = (c[at(i - 1)] + 2 * c[i] + c[at(i + 1)]) / 4; }
    if (!cl) for (let i = 0; i < 12; i++) { bank[i] *= i / 12; bank[N - 1 - i] *= i / 12; }
    const HWs = new Float32Array(N); for (let i = 0; i < N; i++) HWs[i] = o.hw + (o.kind === 1 ? .9 * sstep(.03, .07, Math.abs(K[i])) : 0); for (let k = 0; k < 6; k++) { const c = HWs.slice(); for (let i = 0; i < N; i++) HWs[i] = (c[at(i - 1)] + 2 * c[i] + c[at(i + 1)]) / 4; }
    for (let i = 0; i < N; i++) { const r = V3().crossVectors(T[i], up0).normalize(), u0 = V3().crossVectors(r, T[i]).normalize(), c = Math.cos(bank[i]), s = Math.sin(bank[i]); R.push(r.multiplyScalar(c).addScaledVector(u0, s)); Up.push(V3().crossVectors(R[i], T[i]).normalize()); }
    const t = { ...o, id, i: L.length, P, T, R, Up, K, hws: HWs, N, st, len, at }; L.push(t); return t; };
  for (const id in TRACK_LINES) { const v = TRACK_LINES[id].split(' ').map(Number), pts = []; let x = 0, z = 0, y = 0; for (let i = 0; i < v.length; i += 3) { x += v[i]; z += v[i + 1]; y += v[i + 2]; pts.push(V3(x / 10, y / 20, z / 10)); } make(id, pts, SPEC[id]); }
  const by = Object.fromEntries(L.map(t => [t.id, t])), courses = L.slice(0, 6);
  // open asphalt: a paddock beside every circuit, a turning place at both ends of the passes. x, z, height, half sizes along and across, direction
  const pads = []; const pad = (t, i, side, off, hl, hw, y) => { const p = t.P[t.at(i)], r = t.R[t.at(i)], a = Math.atan2(t.T[t.at(i)].x, t.T[t.at(i)].z), q = { t, x: p.x + r.x * side * off, z: p.z + r.z * side * off, y: y ?? p.y, hl, hw, a, s: Math.sin(a), c: Math.cos(a) }; pads.push(q); t.pad = t.pad || q; return q; };
  // nearest ribbon
  const C = 16, cells = new Map(), key = (i, j) => (i + 2048) * 4096 + j + 2048; for (const t of L) for (let i = 0; i < t.N; i++) { const p = t.P[i], k = key(Math.floor(p.x / C), Math.floor(p.z / C)); let a = cells.get(k); if (!a) cells.set(k, a = []); a.push(t.i * 65536 + i); }
  const mk = () => ({ t: null, i: 0, s: 0, lat: 0, hw: 0, y: 0, pos: V3(), up: V3(), right: V3(), tan: V3(), K: 0 });
  function query(x, y, z, o, extra = 3.4, only = null) {
    if (x > -424) return null; const ci = Math.floor(x / C), cj = Math.floor(z / C); let best = 1e9, bt = null, bi = 0;
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const a = cells.get(key(i, j)); if (a) for (const k of a) { const t = L[k >> 16], n = k & 65535; if (only && t !== only) continue; const p = t.P[n], dy = p.y - y, e = (p.x - x) ** 2 + (p.z - z) ** 2 + dy * dy * 1.5, w = t.kind === 2 ? e * 1.15 + 2 : e; if (w < best) { best = w; bt = t; bi = n; } } }
    if (!bt) return null; const t = bt, p = t.P[bi], T = t.T[bi], f = ((x - p.x) * T.x + (z - p.z) * T.z) / (T.x * T.x + T.z * T.z) / t.st, u = clamp(f, -1, 1), nb = t.at(bi + (u < 0 ? -1 : 1)), w = Math.abs(u); if (!t.closed && (bi === 0 && f < -.8 || bi === t.N - 1 && f > .8)) return null;
    o.t = t; o.i = bi; o.s = (bi + u) * t.st; o.pos.copy(p).lerp(t.P[nb], w); o.right.copy(t.R[bi]).lerp(t.R[nb], w).normalize(); o.up.copy(t.Up[bi]).lerp(t.Up[nb], w).normalize(); o.tan.copy(T).lerp(t.T[nb], w).normalize(); o.hw = lerp(t.hws[bi], t.hws[nb], w); o.K = t.K[bi]; o.lat = (x - o.pos.x) * o.right.x + (z - o.pos.z) * o.right.z; if (Math.abs(o.lat) > o.hw + extra) return null;
    o.y = o.pos.y - ((x - o.pos.x) * o.up.x + (z - o.pos.z) * o.up.z) / o.up.y; return o; }
  // ---- cutting and filling: how high the hills should be near a road
  const X0 = -2440, Z0 = -800, S = 2.5, NX = 817, NZ = 641; let F = null;
  function field() { // far: a hill that carries the road; near: the bench it runs on
    const A = new Float32Array(NX * NZ), W = new Float32Array(NX * NZ), D = new Float32Array(NX * NZ).fill(1e9), Y = new Float32Array(NX * NZ), H = new Float32Array(NX * NZ), WN = new Float32Array(NX * NZ), YN = new Float32Array(NX * NZ);
    const stamp = (x, z, r, f) => { const i0 = Math.max(0, Math.ceil((x - r - X0) / S)), i1 = Math.min(NX - 1, Math.floor((x + r - X0) / S)), j0 = Math.max(0, Math.ceil((z - r - Z0) / S)), j1 = Math.min(NZ - 1, Math.floor((z + r - Z0) / S)); for (let j = j0; j <= j1; j++) { const dz = Z0 + j * S - z; for (let i = i0; i <= i1; i++) { const dx = X0 + i * S - x, e = dx * dx + dz * dz; if (e <= r * r) f(j * NX + i, e); } } };
    for (const t of L) for (let i = 0; i < t.N; i += 9) { const p = t.P[i]; stamp(p.x, p.z, 230, (k, e) => { const w = 1 / (e * e / 900 + e + 300); A[k] += w * p.y; W[k] += w; if (e < D[k]) D[k] = e; }); }
    const N_ = new Float32Array(NX * NZ).fill(1e9), KD = new Uint8Array(NX * NZ).fill(2); for (const t of L) for (let i = 0; i < t.N; i++) { const p = t.P[i], h = t.hws[i]; stamp(p.x, p.z, 46, (k, e) => { const g = Math.max(Math.sqrt(e) - h, 0), w = 1 / (g * g * g + .6); WN[k] += w; YN[k] += w * p.y; if (g < N_[k]) { N_[k] = g; KD[k] = t.kind; } }); }
    for (const q of pads) stamp(q.x, q.z, Math.hypot(q.hl, q.hw) + 40, k => { const x = X0 + (k % NX) * S - q.x, z = Z0 + Math.floor(k / NX) * S - q.z, l = Math.abs(x * q.s + z * q.c) - q.hl, m = Math.abs(x * q.c - z * q.s) - q.hw, g = Math.hypot(Math.max(l, 0), Math.max(m, 0)), w = 6 / (g * g * g + .6); WN[k] += w; YN[k] += w * q.y; if (g < N_[k]) N_[k] = g; });
    void Y; void H; F = { A, W, D, WN, YN, N_, KD }; }
  // the shaped height of a grid point whose wild height would be h
  function shape(x, z, h) { if (!F) field(); const i = Math.round((x - X0) / S), j = Math.round((z - Z0) / S); if (i < 0 || i >= NX || j < 0 || j >= NZ) return h; const k = j * NX + i; let b = h;
    if (F.W[k] > 0) { const e = Math.sqrt(F.D[k]); b = lerp(F.A[k] / F.W[k] + (h - 60) * .22 * sstep(10, 120, e) * sstep(-580, -800, x), h, sstep(70, 228, e)); } if (x > -650) b = lerp(h, b, sstep(-575, -650, x));
    const g = F.N_[k]; if (g > 45) return b; const y = F.YN[k] / F.WN[k]; const r = clamp(Math.abs(b - y) * 1.5, 12, 41); return lerp(y - (g < 1.7 ? .5 : lerp(.42, .12, sstep(1.7, 5, g))), b, sstep(3.6, 3.6 + r, g)); }
  return { NX, NZ, clear: k => Math.min(F.N_[k], 46), kindAt: k => F.KD[k], L, by, courses, pads, pad, query, mk, shape, SPEC, X0, Z0 };
})();
{ // the open places
  const { by, pad } = Tracks, n = (t, f) => Math.round(t.N * f), E = by.ebisu, H = by.haruna, I = by.iroha; pad(by.toEbisu, n(by.toEbisu, .66), -1, 14, 21, 9.5); E.pad = by.toEbisu.pad; pad(by.meihan, n(by.meihan, .12), -1, 17, 26, 9); pad(by.nikko, n(by.nikko, .97), 1, 22, 30, 12); pad(by.tsukuba, n(by.tsukuba, .055), 1, 20, 46, 10);
  pad(H, 0, -1, 0, 15, 13); pad(H, H.N - 1, 1, 0, 12, 11); pad(I, 0, 1, 0, 15, 13); pad(I, I.N - 1, 1, 0, 10, 8);
}
