// ---------- doors, bonnet and boot: stand beside a parked car and open the panel you are next to ----------
// The finished car stays as it is. While something is open its triangles are shared out: what stays, and one piece for each panel, all from the same lists.
const Open = (() => {
  const on = new Map(), a = V3(), b = V3(), qi = new Quaternion(), T = new Matrix4(), R = new Matrix4(), U = new Matrix4(), WORD = { hood: 'bonnet', trunk: 'boot', doors: 'door' };
  const share = (g, I) => { const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(new THREE.BufferAttribute(I, 1)); n.boundingSphere = g.boundingSphere; n.boundingBox = g.boundingBox; n.userData.keep = n.userData.lit = 1; return n; };
  // only the list of triangles is its own: the shared lists must survive
  const free = n => { if (n.userData.ix) n.index = null; for (const k in n.attributes) n.deleteAttribute(k); n.dispose(); };
  // I: triangles; own(k): whose the triangle at k is, -1 for the car itself
  const split = (I, n, own, parts) => { const L = Array.from({ length: parts + 1 }, () => []); for (let k = 0; k < n; k += 3) L[own(k) + 1].push(I[k], I[k + 1], I[k + 2]); return L.map(l => I.constructor.from(l)); };
  const owner = runs => { let i = 0; return k => { while (i < runs.length && runs[i][1] <= k) i++; return i < runs.length && runs[i][0] <= k ? runs[i][2] : -1; }; };
  function make(c) {
    if (c.m.parts.own) { const st = Ajar.make(c, { share }); on.set(c, st); Ajar.bay(st, () => on.get(c) === st).then(() => pose(st)); return st; }
    const m = c.m, p = m.parts, still = m.still.children[0], lv = m.lv.children[0], n = p.swing.length, st = { c, m, geo: [], meshes: [], was: [[still, still.geometry], [lv, lv.geometry], [m.gls, m.gls.geometry], [m.inside, m.inside.geometry]], P: [], bay: null, rest: 0 };
    const own = owner(p.runs.s), I = still.geometry.index.array, S = split(I, p.nB, own, n), kit = p.kit.map(([k0, k1, w]) => [k0 + p.nB, k1 + p.nB, w]), of = owner(kit), K = split(I.subarray(p.nB, p.nK), p.nK - p.nB, k => of(k + p.nB), n);
    const G = split(m.gls.geometry.index.array, m.gls.geometry.index.count, owner(p.runs.g), n), body = I.constructor.from([...S[0], ...K[0], ...I.subarray(p.nK)]);
    // the door cards belong to the cabin, but hang on the doors
    const X = m.inside.geometry, XI = X.index.array, Z = p.cardZ, crd = owner(p.cards.map(([k0, k1, s]) => [k0, k1, s > 0 ? 1 : 0])), rim = p.swing.map((w, i) => { if (w.action !== 'doors') return null; const L = Array.from({ length: 24 }, () => [9, -9]), low = L.low = new Float32Array(40).fill(9), A = st.was[0][1].attributes.position.array, y0 = m.pit.position.y, z0 = m.pit.position.z; for (const j of S[i + 1]) { const x = Math.abs(A[j * 3]); if (x > Math.max(Math.abs(w.at[0]), .7) + .09) continue; const h = (A[j * 3 + 1] - y0) / .04 | 0, z = A[j * 3 + 2] - z0; const e = (z + 1.6) / .08 | 0; for (const k of [e - 1, e, e + 1]) low[k] = Math.min(low[k], A[j * 3 + 1] - y0); for (const k of [h - 1, h, h + 1]) if (L[k]) { L[k][0] = Math.min(L[k][0], z); L[k][1] = Math.max(L[k][1], z); } } return L; }), side = [0, 1].map(s => p.swing.map((w, i) => [w, i]).filter(([w]) => w.action === 'doors' && (w.at[0] > 0) === !!s)), N = split(XI, X.index.count, k => { const s = crd(k); if (s < 0) return -1; const z = Z[k / 3 | 0], h = clamp(p.cardY[k / 3 | 0] / .04 | 0, 0, 23); for (const [, i] of side[s]) { const e = rim[i][h]; if (z > e[0] + .012 && z < e[1] - .035 && p.cardY[k / 3 | 0] > rim[i].low[(z + 1.6) / .08 | 0] + .014) return i; } return -1; }, n);
    const put = (g, mat, parent, cast) => { const w = new THREE.Mesh(g, mat); w.layers.set(1); w.frustumCulled = false; w.matrixAutoUpdate = false; parent.add(w); if (cast) caster(w); st.meshes.push(w); return w; }, geo = (g, l) => { const q = share(g, l); st.geo.push(q); return q; };
    still.geometry = geo(still.geometry, body); lv.geometry = share(still.geometry, body); st.geo.push(lv.geometry); lv.geometry.setDrawRange(0, S[0].length + K[0].length);
    m.gls.geometry = geo(m.gls.geometry, G[0]); m.inside.geometry = geo(X, N[0]);
    p.swing.forEach((w, i) => { const o = { w, i, k: 0, to: 0, L: [], pit: null }, all = [...S[i + 1], ...K[i + 1]]; o.L.push(put(geo(st.was[0][1], I.constructor.from(all)), m.mB, m.hull, true)); if (G[i + 1].length) { const q = put(geo(st.was[2][1], G[i + 1]), m.gls.material, m.hull, false); q.renderOrder = 72; o.L.push(q); } if (N[i + 1].length) o.pit = put(geo(X, N[i + 1]), m.inside.material, m.pit, false); st.P.push(o); });
    on.set(c, st); fill(st); return st;
  }
  // what is under there is drawn when it is first looked at
  async function fill(st) {
    const q = await Meet.raw({ ...st.m.parts.job, bay: true, lamps: false, hood: false }); if (!q || q.error || on.get(st.c) !== st) { if (q?.error) console.warn('open', q.error); return; }
    const g = Visit.geoOf(q.solid), n = g.ni, geo = g.build(true); geo.userData.keep = 1; const I = geo.index.array, keys = q.info.swing.map(w => st.P.findIndex(o => o.w.key === w.key)), run = owner(q.info.runs.s), L = split(I, n, k => { const w = run(k); return w < 0 ? -1 : keys[w]; }, st.P.length); st.base = geo;
    const one = (l, cast) => { const s = share(geo, l), w = new THREE.Mesh(s, st.m.mB); st.geo.push(s); w.layers.set(1); w.frustumCulled = false; w.matrixAutoUpdate = false; st.m.hull.add(w); if (cast) caster(w); st.meshes.push(w); return w; };
    st.bay = one(L[0], false); st.P.forEach((o, i) => { if (L[i + 1].length) o.L.push(one(L[i + 1], false)); }); pose(st);
  }
  function pose(st) { const t = st.m.pit.position; for (const o of st.P) { const k = o.k * o.k * (3 - 2 * o.k), w = o.w; R.makeRotationAxis(a.set(...w.dir), w.angle * k); if (w.pitch) R.multiply(U.makeRotationX(-w.pitch * k)).multiply(U.makeRotationZ(-w.bank * k)); T.makeTranslation(...w.at).multiply(R).multiply(U.makeTranslation(-w.at[0], -w.at[1], -w.at[2])); for (const q of o.L) { q.matrix.copy(T); q.matrixWorldNeedsUpdate = true; } if (o.pit) { o.pit.matrix.makeTranslation(-t.x, -t.y, -t.z).multiply(T).multiply(U.makeTranslation(t.x, t.y, t.z)); o.pit.matrixWorldNeedsUpdate = true; } } }
  function shut(c) {
    const st = on.get(c); if (!st) return; on.delete(c); for (const [w, g] of st.was) w.geometry = g; for (const [w, k] of st.mats || []) w.material = k; for (const w of st.meshes) { w.removeFromParent(); const i = casters.indexOf(w); if (i >= 0) casters.splice(i, 1); } for (const g of st.geo) free(g); st.base?.dispose(); for (const g of st.gone || []) g.dispose(); for (const k of st.own || []) k.dispose();
  }
  const local = (c, p) => { const C = c.m.C; return b.copy(p).sub(c === Garage.cur ? Car.pos : c.pos).applyQuaternion(qi.copy(c === Garage.cur ? Car.q : c.q).invert()).add(a.set(0, C.cg, C.cz || 0)); };
  // the panel beside me: bonnet from the front, boot from behind, the door I stand at
  let at = null, atT = -1;
  function near() {
    if (P.mode !== 'walk' || Game.state !== 'play' || P.inKon >= 0) return null; const t = performance.now(); if (t - atT < 90 && (!at || Garage.L.includes(at.c))) return at; atT = t; at = null; const c = Garage.near(); if (c?.m && Ajar.isOwn(c)) { Ajar.parts(c); Ajar.ready(c.m); } if (!c?.m?.parts || c === Garage.cur && Car.S.active) return null;
    const p = local(c, P.pos), L = c.m.parts.swing; let best = null, d = 1.35; for (const w of L) { const B = w.box, x0 = w.action === 'doors' ? (w.at[0] > 0 ? B[3] : B[0]) : clamp(p.x, B[0], B[3]), z0 = w.action === 'doors' ? clamp(p.z, B[2] + .25, B[5] - .1) : w.action === 'hood' ? (w.at[2] > 0 ? B[5] : B[2]) : (w.at[2] > 0 ? B[5] : B[2]); let e = Math.hypot(p.x - x0, p.z - z0); if (w.action !== 'doors') e -= Math.abs(p.z) > c.m.C.L1 - .15 || Math.abs(p.z) > -c.m.C.L0 - .15 ? .25 : 0; if (e < d) { d = e; best = w; } }
    return at = best && { c, w: best, open: !!on.get(c)?.P.some(o => o.w === best && o.to > 0), word: WORD[best.action] };
  }
  function go() {
    atT = -1; const n = near(); if (!n) return false; const st = on.get(n.c) || make(n.c), to = n.open ? 0 : 1; let q = null; for (const o of st.P) if (o.w === n.w || n.w.action === 'trunk' && o.w.action === 'trunk') { o.to = to; q ||= o; } a.set(...q.w.at).sub(b.set(0, n.c.m.C.cg, n.c.m.C.cz || 0)).applyQuaternion(n.c.q).add(n.c.pos); if (to) Snd.latch(a.clone()); atT = -1; O.used++; return true;
  }
  function step(dt) {
    for (const [c, st] of on) { if (c === Garage.cur && P.mode === 'drive' || !Garage.L.includes(c)) { shut(c); continue; } let move = false, any = false; for (const o of st.P) { if (o.k !== o.to) { const was = o.k; o.k = o.to > o.k ? Math.min(1, o.k + dt / (o.w.action === 'doors' ? .85 : 1.15)) : Math.max(0, o.k - dt / .62); move = true; if (was > 0 && o.k === 0) { a.set(...o.w.at).applyMatrix4(st.m.hull.matrixWorld); Snd.shut(a.clone()); } } if (o.k > 0 || o.to > 0) any = true; } if (move) pose(st); if (st.bay) { const up = a => st.P.some(o => o.k > 0 && o.w.action === a), h = up('hood'), t = up('trunk'); st.bay.visible = st.tub ? h : h || t; if (st.tub) st.tub.visible = t; } st.rest = any ? 0 : st.rest + dt; if (st.rest > 2 || camera.position.distanceTo(c.pos) > 60) shut(c); }
  }
  const O = { near, go, step, shut, on, used: 0 }; return O;
})();
