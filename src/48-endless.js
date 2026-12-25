// these can be folded into the sky. Where each of them hangs then is worked out here, so that it is drawn, and drawn finely, whenever it can be seen: from the first moment
const westChunks = [];
const Folded = (() => {
  const FX = -262, TM = 2.15; let was = 0;
  const at = (x, y, z, o, e = U.uFold.value) => { const a = FX - x; o.set(x, y, z); if (e < .002 || a <= 0) return o; const k = e * .0105; let th = a * k, ex = 0; if (th > TM) { ex = (th - TM) / k; th = TM; } const c = Math.cos(th), s = Math.sin(th), r = 1 / k - (y - 4); return o.set(FX - s * r - c * ex, 4 + 1 / k - c * r + s * ex, z); };
  const p = V3(), q = V3();
  function place(m) { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, S = m.boundingSphere || (m.boundingSphere = new THREE.Sphere()), dx = m.position.x, dz = m.position.z, z = (b.min.z + b.max.z) / 2 + dz, B = new THREE.Box3(); for (let i = 0; i <= 6; i++) for (const y of [b.min.y, b.max.y]) B.expandByPoint(at(lerp(b.min.x, b.max.x, i / 6) + dx, y, z, p)); B.getCenter(S.center); S.radius = Math.hypot(B.getSize(q).length() / 2, (b.max.z - b.min.z) / 2) * 1.03 + 6; S.center.x -= dx; S.center.z -= dz; S.center.y -= m.position.y; m.userData.fold = S; }
  // everything that bends: found once, whatever it was built by
  const inst = []; let found = false; function find() { found = true; westChunks.length = 0; for (const m of scene.children) { if (!m.isMesh || !m.material.vertexShader?.includes('foldP(')) continue; if (m.isInstancedMesh) { if (m.frustumCulled) inst.push(m); continue; } if (!m.frustumCulled || m.matrixAutoUpdate) continue; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox.min.x + m.position.x < FX) westChunks.push(m); } }
  return { at, sync() { const e = U.uFold.value; if (e === was) return; if (!found) find(); was = e; for (const m of inst) m.frustumCulled = e < .002; for (const m of westChunks) if (e < .002) { delete m.boundingSphere; m.userData.fold = null; } else place(m); } };
})();
// ---------- a town without an edge ----------
// North of the last street stands the first one of the south: whoever walks on comes back, and never sees where. The same houses are drawn again on every side, as they are when
// near, as plain shapes further off. To the west the copies run out to the sky; the hills with the racing roads are only there once a bank of mist has been crossed.
const Endless = (() => {
  const { T, X, z0, z1, x1 } = LOOP, root = [], all = [], tiles = [], KN = 4, MN = 2, DET = 175;
  // the triangles of a Geo that pass a test, as a new one
  function pick(g, test) { const o = new Geo(), map = new Int32Array(g.nv).fill(-1), { p, n, uv, c, a, i } = g; for (let t = 0; t < g.ni; t += 3) { if (!test(i[t], i[t + 1], i[t + 2])) continue; for (let q = 0; q < 3; q++) { const v = i[t + q]; let k = map[v]; if (k < 0) { map[v] = k = o.nv++; if (k >= o.cap) o.room(k + 1); for (let s = 0; s < 3; s++) { o.p[k * 3 + s] = p[v * 3 + s]; o.n[k * 3 + s] = n[v * 3 + s]; } o.uv[k * 2] = uv[v * 2]; o.uv[k * 2 + 1] = uv[v * 2 + 1]; for (let s = 0; s < 4; s++) { o.c[k * 4 + s] = c[v * 4 + s]; o.a[k * 4 + s] = a[v * 4 + s]; } } if (o.ni >= o.i.length) o.roomI(o.ni + 1); o.i[o.ni++] = k; } } return o; }
  const thin = (g, big, lit) => { const { p, a } = g; return pick(g, (u, v, w) => { u *= 3; v *= 3; w *= 3; const ax = p[v] - p[u], ay = p[v + 1] - p[u + 1], az = p[v + 2] - p[u + 2], bx = p[w] - p[u], by = p[w + 1] - p[u + 1], bz = p[w + 2] - p[u + 2], s = .5 * Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx), t = a[u / 3 * 4 + 3]; return s > (t === T_.sign || t === T_.neon || t === T_.shop || t === T_.cut ? lit : big); }); };
  const lone = new Geo(); let info = [];
  // called with every piece of the town before it is mounted; gives back what belongs to no tile
  function split(key, g) {
    const [cx, cz] = key.split(',').map(Number); if (cx < 0 || cx > 3 || cz < 0 || cz > 6) return g; const p = g.p, inn = (u, v, w) => { const x = (p[u * 3] + p[v * 3] + p[w * 3]) / 3, z = (p[u * 3 + 2] + p[v * 3 + 2] + p[w * 3 + 2]) / 3; return x < x1 && x > -433.5 ? z > z0 && z < z1 ? 1 : 2 : 0; };
    const A = pick(g, (u, v, w) => inn(u, v, w) === 1), B = pick(g, (u, v, w) => inn(u, v, w) === 0); if (A.ni) info.push({ cx, cz, A, B: thin(A, 1.1, .22) }); return B.ni ? B : null;
  }
  const add = (g, k, m, o) => { const e = new THREE.Mesh(g, builtMat); e.position.set(-X * k, 0, T * m); e.updateMatrix(); e.updateMatrixWorld(true); e.matrixAutoUpdate = false; e.visible = false; e.userData.tile = true; scene.add(e); all.push(e); return Object.assign(e, o || {}); };
  function mount() {
    const parts = info.map(q => { lone.take(thin(q.B, 7, 1.4)); const g = q.A.build(), l = q.B.build(); q.A.free(); q.B.free(); for (const s of [g, l]) s.computeBoundingBox(); return { cx: q.cx, cz: q.cz, g, l, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z, r: g.boundingSphere.radius, w0: g.boundingBox.min.x, w1: g.boundingBox.max.x }; }); info = [];
    { const p = lone.p, f = pick(lone, (u, v, w) => [u, v, w].every(i => p[i * 3] > -342 && p[i * 3] < -248.5 && p[i * 3 + 2] < -236 && p[i * 3 + 1] > 4.5)); for (let i = 0; i < f.nv * 3; i += 3) f.p[i] += 98; lone.take(f); } // from afar the open lot is built over
    const far = lone.build(); lone.free(); far.computeBoundingBox(); // a whole tile in one piece
    for (let k = 0; k <= KN; k++) for (let m = -MN; m <= MN; m++) { const t = { k, m, near: k < 2 && Math.abs(m) < 2, parts: [], far: null }; tiles.push(t);
      if (t.near) for (const q of parts) { if (k === 1 && m === 0 && q.cz === 3 && q.cx > 1) continue; /* the way out to the tower and the hills */ const det = add(q.g, k, m), low = add(q.l, k, m); caster(det); t.parts.push({ q, det, low, x: q.x - X * k, z: q.z + T * m, on: false, hill: k === 1 && q.w0 - X < -588 }); }
      else t.far = add(far, k, m); }
    root.parts = parts;
  }
  // things that are not part of the blocks but stand among them
  const guests = []; const guest = (src, reach) => { for (const m of [-1, 1]) { const e = new THREE.Mesh(src.geometry, src.material); e.position.copy(src.position); e.position.z += T * m; e.updateMatrix(); e.updateMatrixWorld(true); e.matrixAutoUpdate = false; e.visible = false; e.renderOrder = src.renderOrder; e.userData.tile = true; scene.add(e); guests.push({ e, reach, x: e.position.x, z: e.position.z }); } };
  // ground under the copies, and the beach going on
  const plain = [];
  { const grid = (xa, xb, za, zb, sx, sz, f) => { const nx = Math.ceil((xb - xa) / sx), nz = Math.ceil((zb - za) / sz), p = [], n = [], ix = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = lerp(xa, xb, i / nx), z = lerp(za, zb, j / nz); p.push(x, f(x, z), z); const e = 2, a = f(x - e, z) - f(x + e, z), b = f(x, z - e) - f(x, z + e), l = Math.hypot(a, 2 * e, b); n.push(a / l, 2 * e / l, b / l); if (i < nx && j < nz) { const k = j * (nx + 1) + i; ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, terrainMat); m.matrixAutoUpdate = false; m.renderOrder = 2; m.userData.tile = true; m.frustumCulled = true; g.computeBoundingSphere(); g.boundingSphere.radius += 300; scene.add(m); return m; };
    const flat = () => 3.985; plain.push([grid(-1750, -639, -1750, 1750, 16, 120, flat), 1]); for (const s of [-1, 1]) { const a = s * 799, b = s * 1750; plain.push([grid(-640, -108, Math.min(a, b), Math.max(a, b), 16, 120, flat), 0], [grid(-109, 90, Math.min(a, b), Math.max(a, b), 8, 24, (x, z) => heightRaw(x, z) - .02), 0]); } }
  let on = true, was = null; const hills = [];
  // everything made only of hills is put away while the town goes on to the horizon
  function gather() { for (const m of scene.children) { if (!m.isMesh || m.isInstancedMesh || m.matrixAutoUpdate || m.userData.tile) continue; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox.max.x < -600) hills.push(m); } }
  let ready = false; function update(c, force) {
    if (!ready) { gather(); ready = true; } on = force !== undefined ? force : c.x > -515 || c.y > 330; const cw = U.uCityW.value, high = c.y < 210 ? 0 : 1; cw.x = on ? 1 : 0; const mx = c.x + 515, e = clamp((Math.abs(mx) - 7) / 42); cw.y = force === undefined ? Math.max(c.y < 240 ? .30 * (1 - e) ** 3 * (1 - e * .2) : 0, .30 * thick ** 3, .30 * veil ** 2) : 0;
    cw.z = c.x < -150 && c.y < 120 ? sstep(62, 26, Math.min(Math.abs(c.z - z1), Math.abs(c.z - z0))) : 0;
    if (on !== was) { was = on; for (const m of hills) { if (on) { m.userData.k ??= m.layers.mask; m.layers.mask = 0; } else if (m.userData.k !== undefined) m.layers.mask = m.userData.k; } }
    const gone = c.y > 330 || U.uUnder.value > .5, det = DET * (Q.grass < .7 ? .7 : 1) * (c.y > 90 ? .72 : 1); for (const [m, w] of plain) m.visible = !gone && (!w || on);
    for (const t of tiles) { const hide = gone || !on && t.k > 1; if (t.far) { t.far.visible = !hide && (on || t.k === 0); continue; } for (const p of t.parts) { const h = hide || !on && p.hill, S = p.det.userData.fold, d = S ? Math.hypot(S.center.x + p.det.position.x - c.x, S.center.y - c.y, S.center.z + p.det.position.z - c.z) - S.radius : Math.hypot(p.x - c.x, p.z - c.z) - p.q.r * .8; p.on = d < (S ? Math.max(det, 240) : det) + (p.on ? 14 : 0) && c.y < 150; p.det.visible = !h && p.on; p.low.visible = !h && !p.on; } }
    for (const g of guests) g.e.visible = !gone && Math.hypot(g.x - c.x, g.z - c.z) < g.reach; void high;
  }
  const put = []; lean.push((s, c) => { if (s) { for (const m of all) if (m.visible) { const b = m.geometry.boundingSphere, d = Math.hypot(b.center.x + m.position.x - c.x, b.center.z + m.position.z - c.z) - b.radius; if (d > 90) { m.visible = false; put.push(m); } } for (const [m] of plain) if (m.visible) { m.visible = false; put.push(m); } } else { for (const m of put) m.visible = true; put.length = 0; } });
  // the walls of the first streets of the west can be touched
  function walls() { const S = new Set(); for (const a of World.cells.values()) for (const b of a) if (!b.car && !b.veh) S.add(b); for (const b of S) { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; if (x > x1 || x < -244 || b.y0 > 90 || z < z0 || z > z1 || z > -62 && z < 42) continue; if (b.seg) World.seg(b.seg.ax - X, b.seg.az, b.seg.ax + b.seg.dx - X, b.seg.az + b.seg.dz, b.seg.r, b.y0, b.y1, b.surf); else World.add(b.x0 - X, b.y0, b.z0, b.x1 - X, b.y1, b.z1, b.surf); }
    // and those just past the seam, north and south
    for (const b of S) { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; if (x > x1 || x < -434 || b.y0 > 90 || z < z0 || z > z1) continue; const d = z < z0 + 70 ? T : z > z1 - 70 ? -T : 0; if (!d) continue; if (b.seg) World.seg(b.seg.ax, b.seg.az + d, b.seg.ax + b.seg.dx, b.seg.az + b.seg.dz + d, b.seg.r, b.y0, b.y1, b.surf); else World.add(b.x0, b.y0, b.z0 + d, b.x1, b.y1, b.z1 + d, b.surf); } }
  // where a thing that lives in the middle tile is best seen from here
  const nz = (z, x = -200) => x < x1 ? z + T * Math.round((camera.position.z - z) / T) : z;
  // ---- crossing over. Everything that belongs to the one who walks is carried along; the streets are the same, so nothing is seen of it.
  // The coast in the east is not the same everywhere, so it waits for a look away from it, or for a breath of mist off the sea
  const riders = []; let thick = 0, veil = 0, turned = 0; const cd = V3();
  function carry(dx, dz) { const mv = q => { q.x += dx; q.z += dz; return q; }; mv(P.pos); mv(P.prev); mv(Cam.pos); mv(Cam.focus); mv(Cam.look); if (Cam.offT === 1) mv(Cam.off); mv(camera.position); Dreamer.shift(mv); Fx.warp(mv); for (const f of riders) f(mv); if (P.mode === 'drive') Car.shift(mv); { const s = Motes.un.uMoteShift.value, w = (v, d) => ((v + d) % 510 + 510) % 510; s.x = w(s.x, dx); s.z = w(s.z, dz); } turned++; }
  function eastSeen() { const c = camera.position; if (c.y > 45) return true; camera.getWorldDirection(cd); const h = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect), th = Math.abs(Math.atan2(cd.z, cd.x)), room = Math.atan((x1 - c.x) / 150); return th - h < Math.PI / 2 - room; }
  function cross(dt) {
    thick = Math.max(0, thick - dt * .42); const p = P.pos; if (Replay.on || Game.state !== 'play') { veil = 0; return; }
    if (on && p.x < x1 && p.x > -560 && p.y < 330 && p.y > -3) {
      const over = Math.max(p.z - z1, z0 - p.z), low = p.y < 45, slack = low ? 30 : 230; if (over > 0) { const seen = eastSeen(); if (!seen || veil >= 1) { carry(0, p.z > 0 ? -T : T); thick = Math.max(thick, veil); veil = 0; } else if (over > slack) veil = Math.min(1, veil + dt * 1.5); } else veil = Math.max(0, veil - dt);
      // westward too, off the wide street that leads to the hills: into the mist, and out of it three streets back
      if (p.x < -515 && low && P.mode !== 'fly' && P.mode !== 'plane' && Math.abs(p.z + 10) > 46) { carry(X, 0); thick = 1; }
    } else veil = 0;
  }
  // how far along the ring from the one who walks
  const away = z => { const d = z - P.pos.z; return P.pos.x < x1 ? d - T * Math.round(d / T) : d; };
  return { riders, away, split, mount, walls, guest, update, cross, carry, nz, get turned() { return turned; }, tiles, all, plain, hills, get on() { return on; } };
})();
