// The cars of the night meet, made on the spot. The drawings and panel tools are my own from Project Apex; here each car
// becomes two plain meshes (body and glass) in Lucid's vertex format. Runs in a worker, sends back typed arrays.
import * as T from '@apex/three.js'
import { construct } from '@apex/bodies/body.js'
import { wheelGeometry, caliperGeometry, wheelSpec } from '@apex/wheels.js'
import { road } from '@apex/parts.js'
import { tailpipeLayout, drawTailpipes } from '@apex/tailpipes.js'
import { compactSheet } from '@apex/mesh.js'
import { spec } from '@apex/physics.js'
import * as ap1 from '@apex/ap1.js'
import { type34, shape34 } from '@apex/bnr34.js'
import * as a80 from '@apex/supra.js'
import * as s15 from '@apex/silvia.js'
import { TABLES, LIKE } from './tables.js'
import { FIT } from './fit.js'
import { SLOTS } from './badges.js'
// a door handle stood 37 mm off the widest part of the door; the real ones stay inside the published width
for (const id in TABLES) if (TABLES[id].handles) TABLES[id] = { ...TABLES[id], handleBow: Math.min(TABLES[id].handleBow ?? 21, 3) }

const { sin, cos, PI, min, max, sqrt, round } = Math
const mat = (name, map) => ({ name, map: !!map, userData: {}, color: {} })
// name: [r, g, b (linear), roughness, metal, glow, type]
const LOOK = {
  paint: [1, 1, 1, .25, 0, 0, 3], stripe: [1, 1, 1, .25, 0, 0, 3], carbon: [.02, .02, .022, .2, 0, 0, 10], trim: [.010, .011, .013, .55, 0, 0, 0], glass: [.006, .008, .010, .12, .3, 0, 0], bright: [.10, .11, .12, .36, .7, 0, 0], metal: [.56, .58, .60, .24, .92, 0, 0], lining: [.018, .019, .021, .8, 0, 0, 0],
  head: [.92, .95, 1, .1, 0, 3.4, 15], tail: [.42, .006, .008, .2, 0, 3.6, 16], stop: [.30, .008, .010, .2, 0, 2.6, 16], reverse: [.55, .60, .64, .2, 0, 3, 17], signal: [.60, .17, .02, .2, 0, 2.6, 18], reflector: [.26, .006, .008, .25, .2, 0, 0], detail: [1, 1, 1, .42, .30, 0, 0], fabric: [1, 1, 1, .85, 0, 0, 0], gold: [.75, .48, .16, .24, .95, 0, 0], plenum: [.14, .13, .12, .4, .7, 0, 0], guides: [.6, .65, .7, .2, 0, 2, 15], plate: [1, 1, 1, .45, 0, .3, 19], enamel: [1, 1, 1, .2, .85, 0, 19],
}
const BADGE = [1, 1, 1, .2, .85, 0, 19]
const M = {}; for (const k in LOOK) M[k] = mat(k, k === 'plate' || k === 'enamel')
M.signal = [M.signal, M.signal]; M.guides = null; M.stopTurn = null; M.window = mat('window'); M.coverGlass = mat('coverGlass'); M.carbonHood = false
globalThis.JAMB = 18 // door edges end before the door cards of the cabins here
const tyre = mat('tyre'); let packN = 0
// logos that a drawing brings along are left out: any piece that lies wholly inside one of these boxes. The badge slots take their place
let wipes = []
function wiped(m, F) {
  if (!wipes.length || /paint|lining|glass|window|plate/.test(m.name)) return false
  const P = [F(0, 0), F(1, 0), F(0, 1), F(1, 1), F(.5, .5)]
  return wipes.some(([f, x, y, w, h]) => P.every(p => { const a = f === 's' ? p[2] : p[0], b = f === 'h' || f === 'd' ? p[2] : p[1]; return Math.abs(a - x) < w && Math.abs(b - y) < h && (f === 'f' ? p[2] < -1.4 : f === 'r' ? p[2] > 1.3 : f === 's' ? Math.abs(p[0]) > .6 : p[1] > .5) }))
}

function batch(parent) {
  const packs = new Map(), col = new T.Color(), pack = ++packN
  function patch(m, n, k, F, color, normals) {
    if (wiped(m, F)) return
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

let squeeze = 0 // the S2000's lower edge was drawn 18 mm too far out on each side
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
      if (squeeze && P[n * 3 + 1] < .75) { const x = Math.abs(P[n * 3]); if (x > squeeze) P[n * 3] *= (squeeze + (x - squeeze) * .12) / x }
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
// ---- the badge slots, laid on the finished body: the skin is felt out under each one, a gentle curve is put through what was found, and the picture lies on that
const FACE = { f: [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], r: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], d: [[1, 0, 0], [0, 0, -1], [0, 1, 0]], R: [[0, 0, -1], [0, 1, 0], [1, 0, 0]], L: [[0, 0, 1], [0, 1, 0], [-1, 0, 0]] } // right, up, out as the reader sees them
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
function solve(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let j = i + 1; j < n; j++) { const k = A[j][i] / A[i][i]; for (let q = i; q < n; q++) A[j][q] -= k * A[i][q]; b[j] -= k * b[i] } } const x = []; for (let i = n - 1; i >= 0; i--) { let v = b[i]; for (let q = i + 1; q < n; q++) v -= A[i][q] * x[q]; x[i] = v / A[i][i] } return x }
function feel(list, face, cx, cy, w, h) { // list: [mesh, matrix]
  const [R, U, O] = FACE[face], nx = 9, ny = h > w * .5 ? 9 : 5, best = new Float64Array(nx * ny).fill(-1e9), who = new Array(nx * ny), v = new T.Vector3(), x0 = cx - w / 2, y0 = cy - h / 2
  for (const [m, at] of list) {
    const p = m.geometry.attributes.position, ix = m.geometry.index.array, n = p.count, A = new Float32Array(n), B = new Float32Array(n), D = new Float32Array(n)
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(at); const q = [v.x, v.y, v.z]; A[i] = dot(q, R); B[i] = dot(q, U); D[i] = dot(q, O) }
    for (let j = 0; j < ix.length; j += 3) {
      const a = ix[j], b = ix[j + 1], c = ix[j + 2], l = min(A[a], A[b], A[c]), r = max(A[a], A[b], A[c]), d = min(B[a], B[b], B[c]), t = max(B[a], B[b], B[c]); if (r < x0 || l > x0 + w || t < y0 || d > y0 + h || max(D[a], D[b], D[c]) < .3) continue
      const e = (B[b] - B[c]) * (A[a] - A[c]) + (A[c] - A[b]) * (B[a] - B[c]); if (Math.abs(e) < 1e-12) continue
      for (let iy = 0; iy < ny; iy++) { const y = y0 + h * (iy + .5) / ny; if (y < d || y > t) continue; for (let iX = 0; iX < nx; iX++) { const x = x0 + w * (iX + .5) / nx; if (x < l || x > r) continue
        const s = ((B[b] - B[c]) * (x - A[c]) + (A[c] - A[b]) * (y - B[c])) / e, q = ((B[c] - B[a]) * (x - A[c]) + (A[a] - A[c]) * (y - B[c])) / e; if (s < -1e-6 || q < -1e-6 || s + q > 1 + 1e-6) continue
        const z = s * D[a] + q * D[b] + (1 - s - q) * D[c], k = iy * nx + iX; if (z > best[k]) { best[k] = z; who[k] = m } } }
    }
  }
  const all = []; best.forEach((z, k) => { if (z > -1e8) all.push([((k % nx) + .5) / nx - .5, ((k / nx | 0) + .5) / ny - .5, z, who[k]]) }); if (all.length < 3) return null
  const row = (a, b) => [1, a, b, a * a, b * b, a * b], top = max(...all.map(q => q[2])); let set = all.filter(q => q[2] > top - .045), c = null
  for (let t = 0; t < 5; t++) { const S = Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => i === j ? (i > 2 ? .4 : i ? .02 : 1e-6) : 0)), b = Array(6).fill(0); for (const [x, y, z] of set) { const r = row(x, y); for (let i = 0; i < 6; i++) { b[i] += r[i] * (z - top); for (let j = 0; j < 6; j++) S[i][j] += r[i] * r[j] } } c = solve(S, b); c[0] += top; const near = all.filter(q => q[2] > dot6(c, row(q[0], q[1])) - (t < 2 ? .012 : .005)); if (near.length < 4) break; set = near }
  const f = (x, y) => dot6(c, row(x, y)); let lift = 0; for (const [x, y, z] of all) lift = max(lift, min(.008, z - f(x, y))); c[0] += lift
  const votes = new Map(); for (const q of set) votes.set(q[3], (votes.get(q[3]) || 0) + 1)
  return { f, lift, hits: all.length / (nx * ny), on: [...votes].sort((a, b) => b[1] - a[1])[0][0] }
}
const dot6 = (c, r) => { let s = 0; for (let i = 0; i < 6; i++) s += c[i] * r[i]; return s }
// the picture stands on the skin in a few thin sheets, so its cut-out edge has the thickness of a real emblem
function plaque(list, face, cx, cy, w, h, low, thick) {
  const [R, U, O] = FACE[face], skin = feel(list, face, cx, cy, w, h); if (!skin) return null
  const { f } = skin, sx = (f(.01, 0) - f(-.01, 0)) / (.02 * w), sy = (f(0, .01) - f(0, -.01)) / (.02 * h), kx = 1 / sqrt(1 + sx * sx), ky = 1 / sqrt(1 + sy * sy), out = []
  for (let t = 0, n = low ? 1 : 4; t < n; t++) { const nx = low ? 4 : 10, ny = low ? 2 : h > w * .5 ? 10 : 4, up = .0012 + thick * (low ? 1 : t / (n - 1)), P = [], N = [], V = [], I = []
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = (i / nx - .5) * kx, b = (j / ny - .5) * ky, e = .01, ga = (f(a + e, b) - f(a - e, b)) / (2 * e * w), gb = (f(a, b + e) - f(a, b - e)) / (2 * e * h), l = 1 / sqrt(1 + ga * ga + gb * gb), x = cx + a * w - ga * l * up, y = cy + b * h - gb * l * up, z = f(a, b) + l * up
      for (let k = 0; k < 3; k++) { P.push(R[k] * x + U[k] * y + O[k] * z); N.push((O[k] - R[k] * ga - U[k] * gb) * l) } V.push(i / nx, j / ny); if (i < nx && j < ny) { const q = j * (nx + 1) + i; I.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); g.setIndex(I); out.push(g) }
  return { out, ...skin }
}
// the painted top edge of the EG6's flanks was drawn face down: it looked like a black band beside the bonnet
function shoulders(g) {
  const p = g.attributes.position, q = g.attributes.normal, ix = g.index.array, down = k => q.getY(k) < -.2 && p.getY(k) > (p.getZ(k) < -1.3 ? .56 : .66) && p.getY(k) < .95 && Math.abs(p.getX(k)) > .5, turn = new Set()
  for (let j = 0; j < ix.length; j += 3) if (down(ix[j]) && down(ix[j + 1]) && down(ix[j + 2])) { turn.add(ix[j]).add(ix[j + 1]).add(ix[j + 2]); const t = ix[j]; ix[j] = ix[j + 1]; ix[j + 1] = t }
  for (const k of turn) q.setXYZ(k, -q.getX(k), -q.getY(k), -q.getZ(k))
}
export function make(o) {
  const { id, low = false, style = 0, tint, build = 0, drop = 0, camber = 0, poke = 0, rim = 0, hood = false, lamps = false, cells, aero = 0, balance = 36 } = o
  const model = modelOf(id), [L, , , wb, over] = model.shape, axles = [over - L / 2, over - L / 2 + wb], seat = (axles[0] + axles[1]) / 2, S = pool(), G = pool(), badges = SLOTS[id] || {}; squeeze = id === 6 ? .874 : 0
  wipes = (badges.wipe || []).map(([f, x, y, w, h]) => [f, x / 1000, y / 1000, w / 2000 + .003, h / 2000 + .003])
  const group = model.body({ T, batch, badges: (_, __, ___, to) => ({ tile() {}, fascia() {}, mount() { this.bake() }, bake() { if (o.bay && to && OWN[id] && id !== 6) to.add(new T.Mesh(new T.BufferGeometry(), M.trim)) } }), low, build, paints: M, cacheWipers() {}, aero, balance, chase: low, exterior: null, interior: null, highLock: false })
  const pipes = tailpipeLayout(id, build, o.tip || 0, -1, model.body.tailpipeData), tips = new T.Group(); drawTailpipes(batch(tips), M, pipes, low, low); wipes = []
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
  const skin = []
  for (const m of group.children.concat(tips.children)) {
    const u = m.userData; if (o.bay && !(u.reveal && (typeof u.reveal === 'string' || u.reveal.at > 0) || u.panel && u.panel.deep)) continue;
    const at = place(m); if (!at || m.material.name === 'enamel') continue; if (!o.bay && m.geometry.index && !/window|coverGlass|lining/.test(m.material.name)) skin.push([m, at]); if (o.drive && m.userData.hinge) { arm = m.userData.hinge; const g = compactSheet(m.geometry); pods.put(g, down, LOOK[m.material.name] || [.02, .022, .026, .1, 0, 0, 2], seat); g.dispose(); continue } const g = rough.has(m.userData.pack) ? rest(compactSheet(m.geometry)) : o.drive && id === 6 && m.userData.pack === shell && /trim|lining/.test(m.material.name) ? inside(compactSheet(m.geometry)) : compactSheet(m.geometry), name = m.material.name; if (name === 'plate') { const p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, p.getZ(j) + (p.getZ(j) > 0 ? .004 : -.004)) } if (id === 0 && name === 'paint') shoulders(g); if (id === 6 && name === 'paint') outward(g); else if (g.index && name !== 'window' && name !== 'coverGlass') pairs(g); seen[name] = (seen[name] || 0) + 1; tmp.multiplyMatrices(down, at)
    const who = o.drive || o.bay ? panelOf(u.panel) : -1, s0 = S.ni, g0 = G.ni;
    if (name === 'window') G.put(g, tmp, [.004, .005, .006, .1, 0, 0, 1], seat); else if (name === 'coverGlass') G.put(g, tmp, [.02, .022, .026, .1, 0, 0, 2], seat)
    else S.put(g, tmp, LOOK[name], seat, name === 'plate' ? cells.plate : null); mark(S, runs.s, s0, who, name === 'paint' && g); mark(G, runs.g, g0, who); g.dispose()
  }
  if (o.bay) return { solid: S.out(), glass: null, info: { swing, runs, id } }
  squeeze = 0
  const felt = {}
  for (const slot in badges.at || {}) for (const [face, x, y, w] of badges.at[slot]) for (const e of face === 's' ? ['R', 'L'] : [face]) {
    const [R, U] = FACE[e], q = 'sRL'.includes(e) ? [0, y, x] : 'hd'.includes(e) ? [x, 0, y] : [x, y, 0], long = slot === 'name' || slot === 'script', b = plaque(skin, e, dot(q, R) / 1000, dot(q, U) / 1000, w / 1000, w / (long ? 4000 : 1000), low, 'RL'.includes(e) ? .0006 : long ? .0024 : .0036)
    ;(felt[slot] ||= []).push(b ? [e, +b.hits.toFixed(2), +(b.lift * 1000).toFixed(1), b.on.material.name] : [e, 0]); if (!b) continue
    const who = o.drive ? panelOf(b.on.userData.panel) : -1; for (const g of b.out) { const s0 = S.ni; S.put(g, down, BADGE, seat, cells[slot]); mark(S, runs.s, s0, who); g.dispose() }
  }
  // wheels: a chosen rim, a little lower, a little further out
  const was = road[style] && road[style].tint; if (tint !== undefined && road[style]) road[style].tint = tint
  const box = [], wheels = [], hubs = [], size = []; for (const [axle, z] of axles.entries()) {
    const w = { ...wheelSpec(id, axle), axle, scale: 1 }; if (o.stock && FIT[id]) { [w.radius, w.width, w.rim] = FIT[id][axle]; w.section = w.width / 1000 } w.rim += rim; w.aspect = round((w.radius - w.rim * .0127) * 1e5 / w.width); w.section ??= w.width / 1000; const wid = LIKE[id] ?? id, a = compactSheet(wheelGeometry(w.radius, w.section, style, low, tyre, wid, w).children[0].geometry), b = low || w.drum ? null : caliperGeometry(w.radius, w.section, style, low, tyre, wid, w).children[0].geometry
    // the centre cap
    const cap = []; { const p = a.attributes.position; let x = -9; for (let j = 0; j < p.count; j++) if (Math.hypot(p.getY(j), p.getZ(j)) < .024) x = max(x, p.getX(j)); if (x > -9) for (let t = 0; t < (low ? 1 : 2); t++) { const g = new T.CircleGeometry(.027, low ? 12 : 28); g.rotateY(PI / 2); g.translate(x + .0008 + t * .001, 0, 0); cap.push(g) } }
    if (o.drive) { const f = new T.Matrix4().makeRotationY(PI), look = [1, 1, 1, .5, .5, 0, 0], A = pool(), B = pool(); A.put(a, f, look, 0); for (const g of cap) A.put(g, f, BADGE, 0, cells.cap); if (b) B.put(b, f, look, 0); wheels.push(A.out()); hubs.push(B.out()); size.push([w.radius, w.track * .5 + poke]); continue }
    for (const s of [-1, 1]) { const Q = new T.Matrix4().makeTranslation(s * (w.track * .5 + poke), w.radius, z).multiply(new T.Matrix4().makeRotationZ(s * camber)).multiply(new T.Matrix4().makeRotationY(s < 0 ? PI : 0)), look = [1, 1, 1, .5, .5, 0, 0]; S.put(a, new T.Matrix4().multiplyMatrices(Q, new T.Matrix4().makeRotationX(s * axle * .7 + .3 * s)), look, 0 + seat); for (const g of cap) S.put(g, new T.Matrix4().multiplyMatrices(Q, new T.Matrix4().makeRotationX(s * axle * .7 + .3 * s)), BADGE, seat, cells.cap); if (b) S.put(b, Q.clone().multiply(new T.Matrix4().makeRotationX(s < 0 ? PI : 0)), look, seat); box.push([-s * w.track * .5, -z + seat, w.radius]) }
  }
  if (was !== undefined) road[style].tint = was
  const c = spec(id, 3)
  return { solid: S.out(), glass: G.out(), ...(o.drive ? { wheels, hubs, pods: pods.n ? pods.out() : null } : {}), info: { ...(o.drive ? { swing, runs } : {}), size, arm: arm && [-arm[0], arm[1] - drop, -arm[2] + seat], arc: model.body.lampArc ?? .591, camber, seat, id, name: c.name, L, wb, W: model.shape[1], H: model.shape[2], zF: L / 2 + seat, zR: -L / 2 + seat, wheels: box, ports: pipes.ports.map(p => [-p.x, p.y, -p.z + seat].map(v => Math.abs(v) > 20 ? v / 1000 : v)), seen, felt } }
}
