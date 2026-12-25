// From the numbers of a side, front and top drawing to the stations the body builder wants. All in millimetres, z runs back from the middle of the car, y up from the road.
//   L W over base    length, width, front overhang, wheelbase
//   top              the outline seen from the side along the middle: [[z, y]...] bonnet, then the line under the glass, then the tail deck
//   side             where the flank turns over into the top: [[z, y]...]
//   plan             half width seen from above: [[z, half]...]
//   sill             lower edge: [[z, y]...]
//   nose, tail       the ends seen from the side, bottom to top: [[y, z]...]; bend: how the ends curve away towards the corners [k2, k6, k24]
import { curve } from '@apex/bodies/tooling.js'
export function form({ L, base, over, top, side, plan, sill, nose, tail, bend, rise = [], reach = 340, at = [] }) {
  const H = L / 2, axle = [over - H, over - H + base], ends = [nose.map(([y, z]) => [y, z + H]), tail.map(([y, z]) => [y, H - z])]
  const S = [top, side, plan, sill].map(p => curve(p)), D = ends.map(p => curve(p)), R = rise.length ? curve(rise) : () => 0
  const fade = [H + axle[0] - reach, H - axle[1] - reach], lo = p => p[0][0], hi = p => p[p.length - 1][0], clip = (f, p) => z => f(Math.min(hi(p), Math.max(lo(p), z)))
  const [T, B, P, F] = [top, side, plan, sill].map((p, i) => clip(S[i], p))
  // the builder pushes every station near an end inwards by the depth of the profile: ask what will be there after the push
  const where = (z, y, k) => { const i = z > 0 ? 1 : 0, q = Math.min(1, Math.max(0, 1 - (H - Math.abs(z)) / fade[i])); return q ? z + (i ? -1 : 1) * (D[i](y) + k * (bend[i][0] + bend[i][1] + bend[i][2])) * q ** 1.19 : z }
  const seek = (f, z, k) => { let y = f(z); for (let n = 0; n < 24; n++) y = y * .5 + .5 * f(where(z, y, k)); return y }
  const zs = [...new Set([-H, -H + 75, -H + 190, axle[0] - 240, axle[0], axle[0] + 240, axle[0] + 420, axle[0] + 560, -350, 0, 350, axle[1] - 560, axle[1] - 300, axle[1], axle[1] + 220, H - 190, H - 75, H, ...at].map(Math.round))].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > 45 || z === H)
  if (zs.at(-1) - zs.at(-2) < 45) zs.splice(-2, 1)
  const deck = zs.map(z => { const b = seek(B, z, 1); return [z, P(where(z, (b + F(z)) / 2, .8)), b, seek(T, z, 0), R(z), F(z)] })
  return { over, deck, nose: [bend[0], ends[0]], tail: [bend[1], ends[1]] }
}
