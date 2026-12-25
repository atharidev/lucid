// Small pieces many of the cars need. Shapes and places always come from the car's own drawing.
import { lerp, sides, smooth, mirror, rect, round, shrink } from '@apex/bodies/tooling.js'
import { wrap } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
const { sin, cos, abs, min, PI } = Math
// Honda's H in its frame. tint: what stands behind the bright letter
export function aitch(o, M, x, y, w, k, tint) {
  o.fill(M.metal, rect(x, y, w, w * .80), w * .16, k); o.fill(tint ?? 0x0b0c0e, rect(x, y, w * .86, w * .67), w * .13, k + 2)
  for (const s of sides) o.line(M.metal, [[x + s * w * .29, y + w * .27], [x + s * w * .20, y - w * .26]], w * .085, k + 5); o.line(M.metal, [[x - w * .22, y], [x + w * .22, y]], w * .085, k + 5)
}
// a strip along the whole flank, cut where the door is cut. cuts: [front end, front gap, rear gap, (rear door), rear end]
export function strip(g, i, s, m, cuts, y0, y1, out, lift = y => y) { const own = [g.hull, g.doors[i][0], ...(cuts.length > 4 ? [g.doors[i][1] || g.hull] : []), g.hull]; for (let k = 0; k < cuts.length - 1; k++) { const a = cuts[k] + (k ? 5 : 0), b = cuts[k + 1] - (k < cuts.length - 2 ? 5 : 0); (own[k] || g.hull).patch(m, 24, 6, (u, v) => { const z = lerp(a, b, u); return g.flank(s, z, lift(lerp(y0, y1, v), z), out * sin(PI * lerp(.08, .92, v)) ** .55) }, null, s > 0) } }
// the skirt between the wheels
export function skirt(g, i, s, m, z0, z1, y0, y1, out, rise = 0, low = 0) { g.hull.patch(m, 36, 6, (u, v) => { const z = lerp(z0, z1, u); return g.flank(s, z, lerp(y0 + low * smooth((u - .7) / .3), y1 + rise * smooth((u - .7) / .3), v), out * sin(PI * lerp(.06, .94, v)) ** .6) }, null, s > 0) }
// a blade over the rear glass: at(t, v) gives a point of its upper side
export function blade(o, m, under, at, thick, n = 30) { o.patch(m, n, 8, (u, v) => at(u * 2 - 1, v), null, true); o.patch(m, n, 3, (u, v) => { const q = at(u * 2 - 1, 1); q[1] -= thick(u * 2 - 1, 1) * v; return q }); o.patch(under, n, 6, (u, v) => { const t = u * 2 - 1, q = at(t, v); q[1] -= thick(t, v); return q }); for (const s of sides) o.patch(m, 8, 3, (u, v) => { const q = at(s, u); q[1] -= thick(s, u) * v; return q }) }
// a lamp round a corner: the same outline once on the face and once on the flank
export const bend = (g, i, e, P, m, k, n = 8) => wrap(g, i, e, P, m, k, n)
// round reflector lamp
export function bowl(o, M, x, y, r, on, k = 11) { o.circle(M.metal, x, y, r + 7, r + 7, k); o.circle(M.trim, x, y, r, r, k + 2); o.circle(on ? M.head : M.bright, x, y, r * .74, r * .74, k + 4) }
export { mirror, rect, round, shrink }
// draws a corner lamp's flank side: layers [[material, inset, height]...]; the edge that meets the face is never pulled in, so no gap shows
export function corner(g, i, e, P, layers, n = 14) { for (const [m, k, d] of layers) wrap(g, i, e, k ? shrink(P, k).map((q, j) => abs(P[j][0]) >= g.L - 1 ? [P[j][0], q[1]] : q) : P, m, d, n) }
// the black ledge between dashboard and windscreen
export function ledge(b, m, z0, z1, y0, y1, w0, w1, bow) { b.patch(m, 12, 4, (u, v) => { const t = u * 2 - 1; return [t * lerp(w0, w1, v), lerp(y0, y1, v), lerp(z0 + bow * t * t, z1, v)] }, null, true) }
// Nissan's SR20DET, lengthways: black rocker cover, turbo low on the left, pipes forward to the cooler
export function sr20(b, { x = 10, y = 735, z = -1290, front = -1900, lid = 0x17181b, wide = 600, low = 0 } = {}) {
  inline(b, { x, y: y - low, z, n: 4, pitch: 94, cover: lid, lid: 0x2a2c30, code: 'NISSAN', flow: -1 }); const Y = y - low
  b.pod(0x8d8478, x + 232, Y - 92, z - 40, 66, 60, 62, .4); b.pod(0x5a5046, x + 214, Y - 60, z + 60, 52, 34, 96, .3)
  b.tube(0xb9bec4, 32, [[x + 232, Y - 80, z - 110], [x + 240, Y - 110, z - 260], [x + 250, Y - 190, z - 400]]); b.tube(0xb9bec4, 32, [[x - 250, Y - 190, z - 400], [x - 262, Y - 70, z - 300], [x - 236, Y - 60, z - 170]])
  b.tube(0x1d1f23, 40, [[x + 236, Y - 80, z - 10], [x + 330, Y - 10, z - 160], [x + 352, Y - 20, z - 260]]); b.airbox(x + 372, Y - 36, z - 330, 92, 130)
  b.radiator(front + 110, Y - 60, wide); b.battery(-(wide - 190), Y - 40, z + 180); b.tank(wide - 150, Y - 30, z + 190, 52, 58, 0xd8d6c8); b.tank(-(wide - 180), Y - 50, z - 250, 60, 58, 0x2a2d30)
  b.tube(0xc4c8cc, 15, [[-(wide - 90), Y + 34, z + 150], [0, Y + 52, z + 170], [wide - 90, Y + 34, z + 150]])
}
// Mitsubishi's three diamonds
export function tri(o, m, x, y, R, k) { for (let j = 0; j < 3; j++) { const a = j * PI * 2 / 3, t = [[0, 0], [-.31, .51], [0, 1], [.31, .51]]; o.fill(m, t.map(([u, h]) => [x + (u * cos(a) - h * sin(a)) * R, y + (u * sin(a) + h * cos(a)) * R]), 0, k) } }
// Toyota's three rings
export function rings(o, m, x, y, w, k) { o.ring(m, x, y, w * .5, w * .34, w * .06, k); o.ring(m, x, y, w * .17, w * .30, w * .055, k + 1); o.ring(m, x, y + w * .13, w * .32, w * .13, w * .055, k + 1) }
// Subaru's six stars on their blue plate
export function stars(o, M, x, y, w, k) { o.circle(M.metal, x, y, w * .5, w * .29, k); o.circle(0x12337f, x, y, w * .45, w * .245, k + 2); for (const [a, h, t] of [[-.24, .05, .13], [.02, .12, .07], [.18, .08, .07], [.24, -.04, .07], [.08, -.12, .07], [-.06, -.06, .07]]) { const r = t * w, q = r * .28; o.fill(M.metal, [[r, 0], [q, q], [0, r], [-q, q], [-r, 0], [-q, -q], [0, -r], [q, -q]].map(([u, v]) => [x + a * w + u, y + h * w + v]), 0, k + 4) } }
// four-door flank: end plates of a boot wing; at(v) = [half width, y, front z, rear z]
export function plate(o, m, s, at, w = 34, n = 14) { for (const q of [1, 0]) o.patch(m, 10, n, (u, v) => { const [x, y, a, c] = at(v); return [s * (x - (q ? 0 : w)), y, lerp(a, c, u)] }, null, q ? s > 0 : s < 0); for (const e of [2, 3]) o.patch(m, 2, n, (u, v) => { const p = at(v); return [s * lerp(p[0] - w, p[0], u), p[1], p[e]] }); o.patch(m, 10, 2, (u, v) => { const p = at(1); return [s * lerp(p[0] - w, p[0], v), p[1], lerp(p[2], p[3], u)] }, null, true) }
// a bright bumper of half-round section that follows the face and runs on along the flanks. e: -1 front, 1 rear; y(t): its middle, t = 0 centre ... 1 end; x: where the face ends; z: how far it reaches along the flank
export function bar(g, e, m, { x = 560, y, h, out = 34, z = 1800, core = 0x1a1b1d, n = 34 }) {
  const f = e < 0 ? g.front : g.rear, Y = typeof y === 'function' ? y : () => y, at = (s, t, d, o) => { const face = q => f.at(s * x * q, Y(q * .62) + d, o), side = q => g.flank(s, e * lerp(g.L - 40, z, q), Y(.72 + .28 * q) + d, o); if (t <= .56) return face(t / .56); if (t >= .70) return side((t - .70) / .30); const k = smooth((t - .56) / .14), a = face(1), b = side(0), c = [s * (abs(b[0]) + 4), a[1], a[2] + e * 2]; return [0, 1, 2].map(i => (1 - k) ** 2 * a[i] + 2 * k * (1 - k) * c[i] + k * k * b[i]) }
  for (const s of sides) { const end = t => 1 - .55 * smooth((t - .94) / .06); g.hull.patch(m, n * 2, 8, (u, v) => { const a = lerp(-.5, .5, v) * PI; return at(s, u, sin(a) * h * .5 * end(u), out * (.25 + .75 * cos(a)) * end(u)) }, null, s * e < 0); g.hull.patch(core, n, 2, (u, v) => at(s, u, h * .62 * (v - .5) * end(u), 2 + out * .2)) }
}
