// ---------- solid things: axis-aligned boxes in a hash grid ----------
const World = {
  cells: new Map(), C: 12, stamp: 0,
  key(i, j) { return (i + 2048) * 4096 + j + 2048; },
  add(x0, y0, z0, x1, y1, z1, surf = 'stone') {
    if (x0 > x1) [x0, x1] = [x1, x0]; if (z0 > z1) [z0, z1] = [z1, z0]; if (y0 > y1) [y0, y1] = [y1, y0];
    const b = { x0, y0, z0, x1, y1, z1, surf, s: 0, on: true }; const C = this.C;
    for (let i = Math.floor((x0 - 1) / C); i <= Math.floor((x1 + 1) / C); i++) for (let j = Math.floor((z0 - 1) / C); j <= Math.floor((z1 + 1) / C); j++) { const k = this.key(i, j); let a = this.cells.get(k); if (!a) this.cells.set(k, a = []); a.push(b); }
    return b;
  },
  // out of the grid again for good: a box that is only switched off would keep whatever it belongs to
  drop(b) { b.on = false; const C = this.C; for (let i = Math.floor((b.x0 - 1) / C); i <= Math.floor((b.x1 + 1) / C); i++) for (let j = Math.floor((b.z0 - 1) / C); j <= Math.floor((b.z1 + 1) / C); j++) { const k = this.key(i, j), a = this.cells.get(k), n = a ? a.indexOf(b) : -1; if (n >= 0) { a.splice(n, 1); if (!a.length) this.cells.delete(k); } } },
  // a straight piece of wall that may stand at any angle: two feet, how thick, from where to where
  seg(ax, az, bx, bz, r, y0, y1, surf = 'stone') { const b = this.add(Math.min(ax, bx) - r, y0, Math.min(az, bz) - r, Math.max(ax, bx) + r, y1, Math.max(az, bz) + r, surf), dx = bx - ax, dz = bz - az; b.seg = { ax, az, dx, dz, l2: dx * dx + dz * dz || 1e-6, r }; return b; },
  // the nearest point of a box or a wall piece in plan, and how thick it is there
  cx: 0, cz: 0, foot(b, x, z) { const s = b.seg; if (s) { const t = clamp(((x - s.ax) * s.dx + (z - s.az) * s.dz) / s.l2); this.cx = s.ax + s.dx * t; this.cz = s.az + s.dz * t; return s.r; } this.cx = clamp(x, b.x0, b.x1); this.cz = clamp(z, b.z0, b.z1); return 0; },
  at(x, z) { return this.cells.get(this.key(Math.floor(x / this.C), Math.floor(z / this.C))) || World.none; }, none: [],
  // the same, with whatever drives around nearby
  dyn: [], tmp: [], all(x, z) { const a = this.at(x, z); if (!this.dyn.length) return a; const t = this.tmp; t.length = 0; for (const b of a) t.push(b); for (const b of this.dyn) if (Math.abs(b.x0 + b.x1 - 2 * x) < 12 && Math.abs(b.z0 + b.z1 - 2 * z) < 12) t.push(b); return t; },
  // push a vertical capsule out of walls; returns true if it touched one
  push(p, r0, h, step, vel) {
    let hit = false;
    for (let it = 0; it < 2; it++) for (const b of this.all(p.x, p.z)) {
      if (!b.on || b.y1 <= p.y + step || b.y0 >= p.y + h) continue;
      const r_ = this.foot(b, p.x, p.z), r = r0 + r_, cx = this.cx, cz = this.cz; let dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-9) { const d = Math.sqrt(d2); dx /= d; dz /= d; p.x = cx + dx * r; p.z = cz + dz * r; }
      else { const e = [p.x - b.x0, b.x1 - p.x, p.z - b.z0, b.z1 - p.z], m = Math.min(...e), i = e.indexOf(m); dx = dz = 0; if (i === 0) { p.x = b.x0 - r; dx = -1; } else if (i === 1) { p.x = b.x1 + r; dx = 1; } else if (i === 2) { p.z = b.z0 - r; dz = -1; } else { p.z = b.z1 + r; dz = 1; } }
      if (vel) { const vn = vel.x * dx + vel.z * dz; if (vn < 0) { vel.x -= vn * dx; vel.z -= vn * dz; } } hit = true;
    }
    return hit;
  },
  ceiling(p, r, h) { let c = Infinity; for (const b of this.at(p.x, p.z)) if (b.on && !b.seg && b.y0 > p.y + h * .6 && b.y0 < c && p.x > b.x0 - r * .5 && p.x < b.x1 + r * .5 && p.z > b.z0 - r * .5 && p.z < b.z1 + r * .5) c = b.y0; return c; },
  solid(x, y, z, m = .12, eye = false) { for (const b of this.at(x, z)) if (b.on && !(eye && b.thin) && x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m && z > b.z0 - m && z < b.z1 + m) { if (!b.seg) return true; const r = this.foot(b, x, z); if (Math.hypot(x - this.cx, z - this.cz) < r + m) return true; } return false; },
};

// ---------- the one road: coast highway, climb, stars, and back down to the start ----------
const Road = (() => {
  const xz = [[-95, -470], [-95, -340], [-95, -200], [-95, -60], [-95, 80], [-95, 220], [-94, 340], [-78, 440], [-30, 520], [50, 565], [140, 560], [215, 500], [245, 405], [205, 315], [115, 285], [25, 325], [-5, 420], [40, 520], [140, 575], [260, 560], [360, 490], [400, 380], [365, 270], [280, 190], [250, 95], [300, 10], [395, -30], [480, 25], [545, 105], [640, 120], [705, 45], [690, -65], [605, -130], [505, -125], [420, -165], [345, -245], [240, -265], [165, -205], [95, -120], [0, -90], [-85, -140], [-110, -240], [-60, -330], [40, -350], [125, -300], [215, -330], [250, -430], [195, -525], [85, -550], [-5, -500], [-15, -405], [60, -340], [165, -365], [215, -465], [180, -575], [80, -650], [-30, -660], [-85, -590]];
  const curve = new THREE.CatmullRomCurve3(xz.map(([x, z]) => V3(x, 0, z)), true, 'centripetal'); curve.arcLengthDivisions = 4000;
  const len = curve.getLength(), N = Math.round(len / 2.5), P = curve.getSpacedPoints(N); P.length = N;
  const nearI = (x, z, a, b) => { let m = 1e9, r = a; for (let i = a; i < b; i++) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < m) { m = d; r = i; } } return r; };
  const iUp = nearI(-94, 350, 0, N >> 1), iSp0 = nearI(365, 270, 0, N), iSp1 = nearI(-85, -140, 0, N), iDn = nearI(-93, -520, N * .8 | 0, N);
  const hY = 4.05, sY = 432;
  const y = i => { if (i < iUp || i >= iDn) return hY; if (i < iSp0) { const t = (i - iUp) / (iSp0 - iUp); return hY + (sY - hY) * (t < .12 ? t * t / .24 : t > .88 ? .88 - (1 - t) * (1 - t) / .24 : t - .06) / .88; } if (i < iSp1) { const t = (i - iSp0) / (iSp1 - iSp0); return sY + 34 * Math.sin(t * Math.PI) * (1 - .55 * Math.cos(t * TAU * 1.5 + .6)) ; } const t = (i - iSp1) / (iDn - iSp1); return sY - (sY - hY) * (t < .12 ? t * t / .24 : t > .88 ? .88 - (1 - t) * (1 - t) / .24 : t - .06) / .88; };
  const ys = new Float32Array(N); for (let i = 0; i < N; i++) ys[i] = y(i);
  { // keep the join values exact, then smooth away any kink
    const t = i => (i + N) % N; for (let k = 0; k < 60; k++) { const c = ys.slice(); for (let i = 0; i < N; i++) if (c[i] > hY + .001 || c[t(i + 1)] > hY + .001) ys[i] = (c[t(i - 1)] + 2 * c[i] + c[t(i + 1)]) / 4; } }
  for (let i = 0; i < N; i++) P[i].y = Math.max(hY, ys[i]);
  const T = [], R = [], Up = [], G = new Float32Array(N), K = new Float32Array(N), bank = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = P[(i + N - 1) % N], b = P[(i + 1) % N]; T.push(b.clone().sub(a).normalize()); G[i] = Math.min(sstep(5.2, 12, P[i].y), 1); }
  for (let i = 0; i < N; i++) { const a = T[(i + N - 2) % N], b = T[(i + 2) % N]; K[i] = wrapPi(Math.atan2(b.x, b.z) - Math.atan2(a.x, a.z)) / 10; }
  let bk = Float32Array.from(K, (k, i) => clamp(k * 26, -.42, .42) * G[i]); for (let k = 0; k < 40; k++) { const c = bk.slice(); for (let i = 0; i < N; i++) bk[i] = (c[(i + N - 1) % N] + c[(i + 1) % N] + c[i] * 2) / 4; } bank.set(bk);
  for (let i = 0; i < N; i++) { const r = V3().crossVectors(T[i], V3(0, 1, 0)).normalize(), up0 = V3().crossVectors(r, T[i]).normalize(); const c = Math.cos(bank[i]), s = Math.sin(bank[i]); // yaw increasing means turning left, so lift the right side
    R.push(r.clone().multiplyScalar(c).addScaledVector(up0, s)); Up.push(V3().crossVectors(R[i], T[i]).normalize()); }
  const cells = new Map(), C = 20; P.forEach((p, i) => { const k = World.key(Math.floor(p.x / C), Math.floor(p.z / C)); let a = cells.get(k); if (!a) cells.set(k, a = []); a.push(i); });
  const HW = 6.2, d = V3(); let maxG = 0; for (let i = 0; i < N; i++) maxG = Math.max(maxG, Math.abs(T[i].y));
  return {
    P, T, R, Up, G, N, HW, len: N * 2.5, iUp, iSp0, iSp1, iDn, maxG,
    // nearest piece of road to p, or null
    query(p, o, reach = 9) {
      let best = 1e9, bi = -1; const ci = Math.floor(p.x / C), cj = Math.floor(p.z / C);
      for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const a = cells.get(World.key(i, j)); if (a) for (const k of a) { const q = P[k], e = (q.x - p.x) ** 2 + (q.z - p.z) ** 2 + (q.y - p.y) ** 2 * .7; if (e < best) { best = e; bi = k; } } }
      if (bi < 0 || best > reach * reach) return null;
      const t = clamp(d.copy(p).sub(P[bi]).dot(T[bi]) / 2.5, -1, 1), nb = (bi + (t < 0 ? N - 1 : 1)) % N, w = Math.abs(t);
      o.i = bi; o.s = bi + t; o.pos.copy(P[bi]).lerp(P[nb], w); o.up.copy(Up[bi]).lerp(Up[nb], w).normalize(); o.right.copy(R[bi]).lerp(R[nb], w).normalize(); o.tan.copy(T[bi]).lerp(T[nb], w).normalize();
      d.copy(p).sub(o.pos); o.lat = d.dot(o.right); o.h = d.dot(o.up); o.glass = lerp(G[bi], G[nb], w); o.y = o.pos.y - ((p.x - o.pos.x) * o.up.x + (p.z - o.pos.z) * o.up.z) / o.up.y; return o;
    },
  };
})();
const mkRQ = () => ({ i: 0, s: 0, pos: V3(), up: V3(), right: V3(), tan: V3(), lat: 0, h: 0, glass: 0, y: 0 });

const _tq = Tracks.mk(); const islands = []; // filled by the space module: {x,y,z,r,f(x,z)->top height}
const ground = { y: 0, n: V3(0, 1, 0), surf: 'asphalt', glass: 0, road: false }; const _rq = mkRQ();
// the earth over the tunnel: drawn from these heights and driven on at the same heights
World.lid = (x, z) => { const d = x - TUN.x, a = TUN.z0 + .2, b = TUN.z1 - .2, j = clamp((z - a) / (b - a)) * 16, e = Math.min(1, Math.min(j, 16 - j) / 2); return lerp(12.62 + e * (.5 + .9 * noise2(d * .15 + 3, z * .1)), terrainY(TUN.x + Math.sign(d) * 13.2, z) + .02, sstep(7, 13, Math.abs(d))); };
function groundAt(x, y, z, up = .5, o = ground) {
  o.road = false; o.glass = 0; o.surf = 'sand'; let best = -Infinity;
  if (y < 280) { best = terrainY(x, z); terrainN(x, z, o.n); o.surf = x < -101.5 && best < 4.1 ? 'asphalt' : best > 4.6 && x < -60 ? 'grass' : x - coast(z) < 0 ? (coast(z) - x > 40 && best > 2.6 ? 'grass' : 'sand') : best > 1.7 && ISLE.on(x, z) ? 'grass' : 'sand'; }
  if (y > 11 && y < 40 && z > TUN.z0 && z < TUN.z1 && Math.abs(x - TUN.x) < 13.2) { const h = World.lid(x, z); if (h > best && h <= y + up + .6) { best = h; const e = .6; o.n.set(World.lid(x - e, z) - World.lid(x + e, z), 2 * e, World.lid(x, z - e) - World.lid(x, z + e)).normalize(); o.surf = 'grass'; } }
  for (const b of World.at(x, z)) if (b.on && !b.seg && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 <= y + up && b.y1 > best && !(o.car && (b.x1 - b.x0 < .35 || b.z1 - b.z0 < .35))) { best = b.y1; o.n.set(0, 1, 0); o.surf = b.surf; } // a car does not rest on the edge of a rail
  if (y > 300) for (const s of islands) { const d = Math.hypot(x - s.x, z - s.z); if (d < s.r) { const h = s.f(x, z); if (h <= y + up + .6 && h > best) { best = h; const e = .5; o.n.set(s.f(x - e, z) - s.f(x + e, z), 2 * e, s.f(x, z - e) - s.f(x, z + e)).normalize(); o.surf = s.surf || 'grass'; } } }
  o.track = null; if (x < -424 && y < 260) { const q = Tracks.query(x, y, z, _tq); if (q) { const e = Math.abs(q.lat) - q.hw, k = clamp((e - .8) / 2.6), Y = e < .8 ? q.y : lerp(q.y, best, k); if (Y <= y + up + .5 && Y > best - .02) { best = Y; o.n.copy(k > 0 ? o.n.lerp(q.up, 1 - k).normalize() : q.up); o.surf = e < .8 ? 'asphalt' : 'grass'; } if (e < 0) o.track = q; o.edge = e; }
    for (const p of Tracks.pads) { const dx = x - p.x, dz = z - p.z; if (Math.abs(dx * p.s + dz * p.c) < p.hl && Math.abs(dx * p.c - dz * p.s) < p.hw && p.y - .03 <= y + up + .5 && p.y - .03 > best - .02) { best = p.y - .03; o.n.set(0, 1, 0); o.surf = 'asphalt'; } } }
  _qp.set(x, y, z); const q = Road.query(_qp, _rq); if (q && Math.abs(q.lat) < Road.HW + (q.glass > .5 ? .9 : 0) && q.y <= y + up + .35 && q.y > best - .02) { best = q.y; o.n.copy(q.up); o.surf = q.glass > .5 ? 'glass' : 'asphalt'; o.road = true; o.glass = q.glass; }
  o.y = best; return o;
}
const _qp = V3();
{ // tuck the terrain under the asphalt so the two never fight for the same pixels
  for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) { const x = TX0 + i * TS, z = TZ0 + j * TS; if (x < -120 || x > -60) continue; const y = HG[j * TN + i]; const q = Road.query(_qp.set(x, 4, z), _rq, 30); if (q && q.pos.y < 9 && Math.abs(q.lat) < 4.8 && y > 3.2) HG[j * TN + i] = 3.45; }
}
{ const q = Road.query(_qp.set(555, 440, -128), _rq, 200); if (q) SITE.konbini[2].y = q.pos.y + .12; }
