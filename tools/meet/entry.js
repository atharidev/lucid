// The cars of the night meet, made on the spot. The drawings and panel tools are my own from Project Apex; here each car
// becomes two plain meshes (body and glass) in Lucid's vertex format. Runs in a worker, sends back typed arrays.
import * as T from '@apex/three.js'
import { construct } from '@apex/bodies/body.js'
import { wheelGeometry, caliperGeometry, wheelSpec } from '@apex/wheels.js'
import { road } from '@apex/parts.js'
import { tailpipeLayout, drawTailpipes } from '@apex/tailpipes.js'
import { compactSheet } from '@apex/mesh.js'
import { spec } from '@apex/physics.js'
import { plaque } from '@apex/emblems.js'
import * as ap1 from '@apex/ap1.js'
import { type34, shape34 } from '@apex/bnr34.js'
import * as a80 from '@apex/supra.js'
import * as s15 from '@apex/silvia.js'
import { TABLES, LIKE } from './tables.js'

const { sin, cos, PI, min, max, sqrt, round } = Math
const mat = (name, map) => ({ name, map: !!map, userData: {}, color: {} })
// name: [r, g, b (linear), roughness, metal, glow, type]
const LOOK = {
  paint: [1, 1, 1, .25, 0, 0, 3], stripe: [1, 1, 1, .25, 0, 0, 3], carbon: [.02, .02, .022, .2, 0, 0, 10], trim: [.010, .011, .013, .55, 0, 0, 0], glass: [.006, .008, .010, .12, .3, 0, 0], bright: [.10, .11, .12, .36, .7, 0, 0], metal: [.56, .58, .60, .24, .92, 0, 0], lining: [.018, .019, .021, .8, 0, 0, 0],
  head: [.92, .95, 1, .1, 0, 3.4, 15], tail: [.42, .006, .008, .2, 0, 3.6, 16], stop: [.30, .008, .010, .2, 0, 2.6, 16], reverse: [.55, .60, .64, .2, 0, 3, 17], signal: [.60, .17, .02, .2, 0, 2.6, 18], reflector: [.26, .006, .008, .25, .2, 0, 0], detail: [1, 1, 1, .42, .30, 0, 0], fabric: [1, 1, 1, .85, 0, 0, 0], gold: [.75, .48, .16, .24, .95, 0, 0], plenum: [.14, .13, .12, .4, .7, 0, 0], guides: [.6, .65, .7, .2, 0, 2, 15], plate: [1, 1, 1, .45, 0, .3, 19], enamel: [1, 1, 1, .2, .85, 0, 19],
}
const M = {}; for (const k in LOOK) M[k] = mat(k, k === 'plate' || k === 'enamel')
M.signal = [M.signal, M.signal]; M.guides = null; M.stopTurn = null; M.window = mat('window'); M.coverGlass = mat('coverGlass'); M.carbonHood = false
globalThis.JAMB = 18 // door edges end before the door cards of the cabins here
const tyre = mat('tyre'); let packN = 0

function batch(parent) {
  const packs = new Map(), col = new T.Color(), pack = ++packN
  function patch(m, n, k, F, color, normals) {
    if (!packs.has(m)) packs.set(m, { p: [], i: [], c: [], normal: [] })
    const { p, i, c, normal } = packs.get(m), off = p.length / 3, tint = color === undefined ? null : col.set(color).clone()
    for (let b = 0; b <= k; b++) for (let a = 0; a <= n; a++) {
      const q = off + (n + 1) * b + a; p.push(...F(a / n, b / k)); if (normals) normal.push([q, ...normals(a / n, b / k)]); if (tint) c.push(tint.r, tint.g, tint.b)
      if (b < k && a < n) i.push(q, q + 1, q + n + 1, q + n + 1, q + 1, q + n + 2)
    }
  }
  function block(m, x, y, z, w, h, d, rot = 0, color) {
    const cs = cos(rot), sn = sin(rot)
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) patch(m, 1, 1, (u, v) => { const q = [0, 0, 0]; q[k] = s * .5; q[(k + 1) % 3] = u - .5; q[(k + 2) % 3] = v - .5; return [x + q[0] * w, y + q[1] * h * cs - q[2] * d * sn, z + q[2] * d * cs + q[1] * h * sn] }, color)
  }
  const ball = (m, x, y, z, w, h, d, n = 12, k = 8) => patch(m, n, k, (u, v) => [x + w * cos(u * 2 * PI) * sin(v * PI), y + h * cos(v * PI), z + d * sin(u * 2 * PI) * sin(v * PI)])
  function bake() {
    for (const [m, { p, i, c, normal }] of packs) {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(i)
      if (m.map) { const uv = []; for (let j = 0; j < p.length; j += 12) uv.push(0, 0, 1, 0, 0, 1, 1, 1); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)) }
      if (c.length) g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      g.computeVertexNormals(); for (const n of normal) g.attributes.normal.setXYZ(...n)
      const e = new T.Mesh(g, m); e.userData.pack = pack; parent.add(e)
    }
    packs.clear()
  }
  return { patch, block, ball, bake }
}

// one growing list of vertices
function pool() {
  let n = 0, cap = 1 << 15, ni = 0, ci = 1 << 17, P = new Float32Array(cap * 3), N = new Int8Array(cap * 4), C = new Uint8Array(cap * 4), A = new Uint8Array(cap * 4), V = new Uint16Array(cap * 2), I = new Uint32Array(ci)
  const more = (k, i) => { while (n + k > cap) { cap *= 2; const g = (a, s) => { const b = new a.constructor(cap * s); b.set(a); return b }; P = g(P, 3); N = g(N, 4); C = g(C, 4); A = g(A, 4); V = g(V, 2) } while (ni + i > ci) { ci *= 2; const b = new Uint32Array(ci); b.set(I); I = b } }
  const v = new T.Vector3(), nm = new T.Matrix3()
  function put(g, m, look, seat, cell) {
    const p = g.attributes.position, q = g.attributes.normal, c = g.attributes.color, f = g.attributes.finish, u = g.attributes.uv, ix = g.index.array, k = p.count, o = n; more(k, ix.length); nm.getNormalMatrix(m)
    for (let j = 0; j < k; j++) {
      v.fromBufferAttribute(p, j).applyMatrix4(m); P[n * 3] = -v.x; P[n * 3 + 1] = v.y; P[n * 3 + 2] = -v.z + seat
      v.fromBufferAttribute(q, j).applyMatrix3(nm).normalize(); N[n * 4] = -v.x * 127; N[n * 4 + 1] = v.y * 127; N[n * 4 + 2] = -v.z * 127
      const s = f ? f.getZ(j) : 1; for (let e = 0; e < 3; e++) C[n * 4 + e] = 255 * sqrt(min(1, (c ? c.getComponent(j, e) : look[e]) * s))
      A[n * 4] = 255 * (f ? f.getX(j) : look[3]); A[n * 4 + 1] = 255 * (f ? f.getY(j) : look[4]); A[n * 4 + 2] = 255 * sqrt(look[5] / 8); A[n * 4 + 3] = look[6]
      if (cell) { V[n * 2] = 65535 * (cell[0] + (cell[2] - cell[0]) * u.getX(j)); V[n * 2 + 1] = 65535 * (cell[1] + (cell[3] - cell[1]) * u.getY(j)) }
      n++
    }
    for (let j = 0; j < ix.length; j++) I[ni++] = ix[j] + o
  }
  return { put, get n() { return n }, get ni() { return ni }, out: () => ({ p: P.slice(0, n * 3), n: N.slice(0, n * 4), c: C.slice(0, n * 4), a: A.slice(0, n * 4), u: V.slice(0, n * 2), i: n < 65536 ? new Uint16Array(I.subarray(0, ni)) : I.slice(0, ni) }) }
}

const OWN = { 5: { shape: shape34, body: type34 }, 6: ap1, 7: a80, 8: s15 }, models = new Map(), modelOf = id => { if (!models.has(id)) models.set(id, OWN[id] || construct(id, TABLES[id])); return models.get(id) }
const smooth = t => t * t * (3 - 2 * t)

// the open car was drawn with sheets that are seen from both sides; here a sheet has to know which side is out, or it is taken for the inside of the shell
function outward(g) {
  const p = g.attributes.position, q = g.attributes.normal;
  for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), a = x / .85, b = (y - .45) / .5, c = z - Math.max(-1.45, Math.min(1.45, z)); if (q.getX(j) * a + q.getY(j) * b + q.getZ(j) * c * 3 < 0) q.setXYZ(j, -q.getX(j), -q.getY(j), -q.getZ(j)); }
}
// a panel and its twin on the other side must both face out; where one of the pair looks inwards it is turned round
function pairs(g) {
  const p = g.attributes.position, q = g.attributes.normal, ix = g.index.array, n = p.count, up = new Int32Array(n).map((_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }
  for (let j = 0; j < ix.length; j += 3) { const a = top(ix[j]); up[top(ix[j + 1])] = a; up[top(ix[j + 2])] = a }
  const parts = new Map(); for (let j = 0; j < n; j++) { const k = top(j); let e = parts.get(k); if (!e) parts.set(k, e = { v: [], x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, out: 0 }); const x = p.getX(j), y = p.getY(j), z = p.getZ(j); e.v.push(j); e.x += x; e.y += y; e.z += z; e.nx += q.getX(j); e.ny += q.getY(j); e.nz += q.getZ(j) }
  const twin = new Map(), key = (e, s) => [e.v.length, round(s * e.x / e.v.length * 250), round(e.y / e.v.length * 250), round(e.z / e.v.length * 250)].join(); for (const e of parts.values()) if (e.x < 0) twin.set(key(e, -1), e)
  for (const a of parts.values()) { if (a.x <= 0 || a.x / a.v.length < .05) continue; const b = twin.get(key(a, 1)); if (!b || -a.nx * b.nx + a.ny * b.ny + a.nz * b.nz >= 0) continue; const w = a.nx + b.nx * -1; void w; const e = a.nx > 0 ? b : a; for (const j of e.v) q.setXYZ(j, -q.getX(j), -q.getY(j), -q.getZ(j)) }
}
export function make(o) {
  const { id, low = false, style = 0, tint, build = 0, drop = 0, camber = 0, poke = 0, rim = 0, hood = false, lamps = false, cells, aero = 0, balance = 36 } = o
  const model = modelOf(id), [L, , , wb, over] = model.shape, axles = [over - L / 2, over - L / 2 + wb], seat = (axles[0] + axles[1]) / 2, S = pool(), G = pool()
  const group = model.body({ T, batch, badges: (_, __, ___, to) => ({ tile() {}, fascia() {}, mount() { this.bake() }, bake() { if (o.bay && to && OWN[id] && id !== 6) to.add(new T.Mesh(new T.BufferGeometry(), M.trim)) } }), low, build, paints: M, cacheWipers() {}, aero, balance, chase: low, exterior: null, interior: null, highLock: false })
  const pipes = tailpipeLayout(id, build, o.tip || 0, -1, model.body.tailpipeData), tips = new T.Group(); drawTailpipes(batch(tips), M, pipes, low, low)
  const down = new T.Matrix4().makeTranslation(0, -drop, 0), id4 = new T.Matrix4(), turns = new Map(); let retract = null
  const place = m => {
    const { panel, reveal, hinge, motion } = m.userData; if (motion) return motion.strut || motion.tie || motion.link ? null : id4
    if (reveal) { const key = reveal.panel || reveal, at = typeof reveal === 'string' ? .002 : reveal.at; if (at > 0 && !o.bay && !(hood && (key === 'Hood' || key === 'Bonnet'))) return null; return id4 }
    if (panel) { if (panel.deep) return o.bay ? id4 : null; if (!(hood && panel.action === 'hood')) return id4; if (!turns.has(panel.key)) { const a = new T.Vector3(...panel.anchor), ax = panel.direction ? new T.Vector3(...panel.direction).normalize() : new T.Vector3(+(panel.axis === 'x'), +(panel.axis === 'y'), +(panel.axis === 'z')); turns.set(panel.key, new T.Matrix4().makeTranslation(a.x, a.y, a.z).multiply(new T.Matrix4().makeRotationAxis(ax, panel.angle)).multiply(new T.Matrix4().makeTranslation(-a.x, -a.y, -a.z))) } return turns.get(panel.key) }
    if (hinge && lamps) { if (!retract) retract = new T.Matrix4().makeTranslation(...hinge).multiply(new T.Matrix4().makeRotationX(model.body.lampArc ?? .591)).multiply(new T.Matrix4().makeTranslation(-hinge[0], -hinge[1], -hinge[2])); return retract }
    return id4
  }
  const seen = {}, tmp = new T.Matrix4(), pods = pool(); let arm = null // drive: the lids of pop-up lamps come on their own, lying shut
  // the rough seats, wheel and dashboard that the drawing brings along: a car made for driving gets a real cabin instead
  const rough = new Set(); if (o.drive) for (const m of group.children) if (m.material.name === 'fabric') { const p = m.geometry.attributes.position; let n = 0; for (let j = 0; j < p.count; j++) if (Math.abs(Math.abs(p.getX(j)) - .36) < .3 && p.getY(j) > .6 && p.getY(j) < 1.2 && Math.abs(p.getZ(j) - seat) < .8) n++; if (n > 40) rough.add(m.userData.pack); }
  const shell = Math.min(...group.children.map(m => m.userData.pack || 1e9)); let wall = 0; for (const m of group.children) if (rough.has(m.userData.pack)) { const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) > .5) wall = Math.min(wall, p.getZ(j)); }
  const eyeZ = seat + .1, rest = g => { const p = g.attributes.position, ix = g.index.array, out = []; if (id === 0) for (let k = 0; k < p.count; k++) if (Math.abs(p.getZ(k) + .719) < .004 && p.getY(k) > .8) p.setY(k, .905); for (let j = 0; j < ix.length; j += 3) { const t = [ix[j], ix[j + 1], ix[j + 2]]; if (t.every(k => id === 0 ? Math.abs(p.getZ(k) + .719) < .004 : p.getZ(k) < wall + .1) || t.every(k => p.getZ(k) > eyeZ + .62)) out.push(...t); } g.setIndex(out); return g; };
  // an open car carries dashboard and seats as part of its body: whatever lies wholly inside the cabin goes
  const inside = g => { const p = g.attributes.position, ix = g.index.array, out = [], up = (() => { for (let k = 0; k < p.count; k++) if (p.getZ(k) < -.44 && p.getZ(k) > -.47 && p.getY(k) > .78 && p.getY(k) < .86) { p.setY(k, .872); p.setX(k, p.getX(k) * 1.09); } })(), q = k => (Math.abs(p.getX(k)) < .56 && p.getY(k) < 1.2 && Math.abs(p.getZ(k)) < .7 || Math.abs(p.getX(k)) < .71 && p.getY(k) < .86) && p.getY(k) > .22 && p.getZ(k) > -.47 && p.getZ(k) < .72; for (let j = 0; j < ix.length; j += 3) if (!(q(ix[j]) && q(ix[j + 1]) && q(ix[j + 2])) || Math.max(p.getZ(ix[j]), p.getZ(ix[j + 1]), p.getZ(ix[j + 2])) < -.44) out.push(ix[j], ix[j + 1], ix[j + 2]); g.setIndex(out); return g; };
  // which of the finished triangles belong to a door, the bonnet or the boot: runs of [first, end, panel]
  const swing = [], runs = { s: [], g: [] }, panelOf = u => { if (!u) return -1; let i = swing.findIndex(p => p.key === u.key); if (i < 0) { i = swing.length; const d = u.direction ? new T.Vector3(...u.direction).normalize() : new T.Vector3(+(u.axis === 'x'), +(u.axis === 'y'), +(u.axis === 'z')); swing.push({ key: u.key, action: u.action, at: [-u.anchor[0], u.anchor[1] - drop, -u.anchor[2] + seat], dir: [-d.x, d.y, -d.z], angle: u.angle, pitch: u.pitch || 0, bank: u.bank || 0, box: [9, 9, 9, -9, -9, -9] }) } return i }
  const mark = (P, L, a, who, g) => { if (who < 0 || P.ni === a) return; const e = L[L.length - 1]; if (e && e[1] === a && e[2] === who) e[1] = P.ni; else L.push([a, P.ni, who]); if (!g) return; const p = g.attributes.position, b = swing[who].box; for (let j = 0; j < p.count; j++) { const v = [-p.getX(j), p.getY(j) - drop, -p.getZ(j) + seat]; for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], v[k]); b[k + 3] = Math.max(b[k + 3], v[k]) } } }
  for (const m of group.children.concat(tips.children)) {
    const u = m.userData; if (o.bay && !(u.reveal && (typeof u.reveal === 'string' || u.reveal.at > 0) || u.panel && u.panel.deep)) continue;
    const at = place(m); if (!at) continue; if (o.drive && m.userData.hinge) { arm = m.userData.hinge; const g = compactSheet(m.geometry); pods.put(g, down, LOOK[m.material.name] || [.02, .022, .026, .1, 0, 0, 2], seat); g.dispose(); continue } const g = rough.has(m.userData.pack) ? rest(compactSheet(m.geometry)) : o.drive && id === 6 && m.userData.pack === shell && /trim|lining/.test(m.material.name) ? inside(compactSheet(m.geometry)) : compactSheet(m.geometry), name = m.material.name; if (id === 6 && name === 'paint') outward(g); else if (g.index && name !== 'window' && name !== 'coverGlass') pairs(g); seen[name] = (seen[name] || 0) + 1; tmp.multiplyMatrices(down, at)
    const who = o.drive || o.bay ? panelOf(u.panel) : -1, s0 = S.ni, g0 = G.ni;
    if (name === 'window') G.put(g, tmp, [.004, .005, .006, .1, 0, 0, 1], seat); else if (name === 'coverGlass') G.put(g, tmp, [.02, .022, .026, .1, 0, 0, 2], seat)
    else S.put(g, tmp, LOOK[name], seat, name === 'plate' ? cells.plate : name === 'enamel' ? cells.badge : null); mark(S, runs.s, s0, who, name === 'paint' && g); mark(G, runs.g, g0, who); g.dispose()
  }
  if (o.bay) return { solid: S.out(), glass: null, info: { swing, runs, id } }
  // wheels: a chosen rim, a little lower, a little further out
  const was = road[style] && road[style].tint; if (tint !== undefined && road[style]) road[style].tint = tint
  const box = [], wheels = [], hubs = [], size = []; for (const [axle, z] of axles.entries()) {
    const w = { ...wheelSpec(id, axle), axle, scale: 1 }; w.rim += rim; w.aspect = round((w.radius - w.rim * .0127) * 1e5 / w.width); w.section ??= w.width / 1000; const wid = LIKE[id] ?? id, a = compactSheet(wheelGeometry(w.radius, w.section, style, low, tyre, wid, w).children[0].geometry), b = low || w.drum ? null : caliperGeometry(w.radius, w.section, style, low, tyre, wid, w).children[0].geometry
    if (o.drive) { const f = new T.Matrix4().makeRotationY(PI), look = [1, 1, 1, .5, .5, 0, 0], A = pool(), B = pool(); A.put(a, f, look, 0); if (b) B.put(b, f, look, 0); wheels.push(A.out()); hubs.push(B.out()); size.push([w.radius, w.track * .5 + poke]); continue }
    for (const s of [-1, 1]) { const Q = new T.Matrix4().makeTranslation(s * (w.track * .5 + poke), w.radius, z).multiply(new T.Matrix4().makeRotationZ(s * camber)).multiply(new T.Matrix4().makeRotationY(s < 0 ? PI : 0)), look = [1, 1, 1, .5, .5, 0, 0]; S.put(a, new T.Matrix4().multiplyMatrices(Q, new T.Matrix4().makeRotationX(s * axle * .7 + .3 * s)), look, 0 + seat); if (b) S.put(b, Q.clone().multiply(new T.Matrix4().makeRotationX(s < 0 ? PI : 0)), look, seat); box.push([-s * w.track * .5, -z + seat, w.radius]) }
  }
  if (was !== undefined) road[style].tint = was
  const c = spec(id, 3)
  return { solid: S.out(), glass: G.out(), ...(o.drive ? { wheels, hubs, pods: pods.n ? pods.out() : null } : {}), info: { ...(o.drive ? { swing, runs } : {}), size, arm: arm && [-arm[0], arm[1] - drop, -arm[2] + seat], arc: model.body.lampArc ?? .591, camber, seat, id, name: c.name, L, wb, W: model.shape[1], H: model.shape[2], zF: L / 2 + seat, zR: -L / 2 + seat, wheels: box, ports: pipes.ports.map(p => [-p.x, p.y, -p.z + seat].map(v => Math.abs(v) > 20 ? v / 1000 : v)), seen } }
}
// a car's own lettering, for the emblem cells
export function badge(id) { const c = new OffscreenCanvas(512, 256); const f = modelOf(id).body.plaque; if (f) f(c.getContext('2d')); else { const d = self.document; self.document = { createElement: () => new OffscreenCanvas(512, 256) }; const p = plaque(id === 6 ? 1 : id); self.document = d; return p } return c }
