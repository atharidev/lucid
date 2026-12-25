// Small pieces many of the cars need. Shapes and places always come from the car's own drawing.
import { lerp, sides, smooth, mirror, rect, round, shrink } from '@apex/bodies/tooling.js'
import { wrap } from '@apex/bodies/fixtures.js'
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
