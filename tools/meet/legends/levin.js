// Toyota Corolla Levin GT Apex AE86, 1983 three-door. Behind the windscreen it is the Trueno's own body; nose, fixed lamps and tail lamps are drawn for the Levin.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import trueno from '@apex/bodies/ae86.js'
import { blade } from './kit.js'
const { sin, PI, max, min, ceil } = Math
// everything but the pop-up lamps
const { detail, engine, optics, bayBreaks, hoodWeb, seams, panel, rimCuts, lampArc, ...shell } = trueno
export default {
  like: 12, eye: [.345, 1.075, .085],
  data: { make: 'Toyota', name: 'Corolla Levin AE86', year: 1983, drive: 'RWD', cc: 1587, mass: 925, tank: 50,
    meta: ['JP', 'Coupe', 'Light on its feet', '#c3161c', '4A-GE', 'I4', 'NA', 'front', 'RHD', 'strut / live axle', 'plate'],
    dimensions: [4180, 1625, 1335, 2400, 1355, 1345], tires: [[195, 50, 15], [195, 50, 15]], wheels: [12, [12, 12], [7, 7], 15, 200, 215, 15, 15], brakes: [[234, 18], [234, 10]],
    geom: [.530, .470, .135, 1.17, .53, .78], rc: [900, 7800, 0, 0, 0], shaft: [[3.587, 2.022, 1.384, 1, .861], 4.3, 3.484, .24],
    dyno: [[900, 88], [2000, 116], [3000, 130], [4000, 140], [5200, 149], [6000, 145], [6600, 141], [7200, 126], [7800, 104]],
    setup: [38, 15.4, -1.3, -.4, 5.2, 26, 30, 1700, 2500, 15, 10, 48, 18, 60, 92, 4, 36, 1, .90], response: [.17, .26, .055, 3000, .05], tuning: [108, 126, 118], options: { gripX: 1.0 }, engine: '4A-GE · 1.6 I4' },
  body: { ...shell, over: 790,
    deck: [[-2090, 783, 716, 742, 1, 226], [-2000, 789, 732, 762, 0, 222], [-1880, 794, 744, 780, 0, 214], [-1645, 807, 758, 802, -4, 206], [-1300, 812.5, 786, 836, -7, 192], [-975, 805, 815, 866, -8, 186], ...trueno.deck.slice(6, 14), [2024, 792, 817, 883, -2, 304], [2090, 759, 789, 835, 2, 336]],
    nose: [[12, 26, 38], [[216, 92], [302, 44], [352, 14], [400, 0], [520, 0], [544, 48], [560, 60], [690, 66], [742, 96]]],
    hood: [-2040, 640, 676], plates: [[0, 372, 10, .97], [0, 674, 8, .98]], badge: 'LEVIN', optics: [560, 640, 640, 730, 110, 60],
    detail(g) {
      const { M, hull: b, front: f, rear: r, low, axles, sideTools, flank, doors, sill, L, gate, lid } = g, { trim, bright, paint, metal, signal, reverse, tail, reflector, enamel, coverGlass, head, stop } = M
      // black slatted grille between two square lamps
      f.hole(reflect([[0, 712], [372, 708], [372, 590], [0, 586]]), 6, { edge: trim, depth: 44, lip: 6 }); if (!low) for (let j = 0; j < 6; j++) f.line(0x2a2c30, [[-366, 602 + j * 19], [366, 602 + j * 19]], 9, 3); if (!low) f.mark(enamel, -230, 648, 150, 40, 9, true)
      f.fill(trim, rect(0, 545, 1500, 26), 6, 5); f.hole(rect(0, 316, 940, 84), 10, { edge: trim, depth: 40, grill: 18 }); r.fill(trim, rect(0, 519, 1503, 38), 6, 6); r.line(0x1a1b1e, [[-748, 600], [748, 600]], 40, 3)
      for (const [i, s] of sides.entries()) { const P = a => mirror(a, s), edge = sideTools(i, b)
        // two-tone: everything under the rub rail is black, cut where the door is cut
        for (const [start, end, owner] of [[-L, -741, b], [-735, 620, doors[i][0]], [626, L, b]]) { const course = z => 536 + z * .006; for (const [a, h, m, d] of [[-520, 0, trim, 4], [0, 26, trim, 9]]) owner.patch(m, ceil((end - start) / (low ? 84 : 17)), low ? 2 : 8, (u, v) => { const z = lerp(start, end, u), y = course(z), lo = max(sill(z) + 1, y + a); return flank(s, z, lerp(lo, max(lo, y + h), v), d) }, null, s > 0) }
        f.fill(trim, P([[386, 588], [386, 712], [742, 706], [742, 588]]), 6, 4); f.fill(bright, P([[396, 598], [396, 702], [664, 698], [664, 598]]), 6, 7); f.fill(metal, P([[404, 606], [404, 694], [656, 690], [656, 606]]), 5, 9); f.circle(head, s * 530, 650, 60, 38, 12, .7); if (!low) for (let k = 0; k < 14; k++) f.line(bright, [[s * (412 + k * 18), 608], [s * (412 + k * 18), 690]], 2, 14); f.fill(coverGlass, P([[396, 598], [396, 702], [664, 698], [664, 598]]), 6, 18)
        f.fill(signal[i], P([[672, 598], [672, 698], [738, 696], [738, 598]]), 5, 9); for (const e of [-1, 1]) wrap(g, i, e, [[e * L, 562], [e * 1940, 562], [e * 1930, e > 0 ? 384 : 300], [e * 1960, e > 0 ? 366 : 268], [e * L, e > 0 ? 372 : 262]], trim, 11, 10); wrap(g, i, -1, [[-L, 590], [-1960, 594], [-1960, 700], [-L, 704]], trim, 4, 6); wrap(g, i, -1, [[-L, 598], [-1970, 602], [-1970, 692], [-L, 696]], signal[i], 7, 5)
        f.fill(trim, rect(596 * s, 452, 250, 66), 6, 9); f.fill(signal[i], rect(596 * s, 452, 230, 48), 5, 13)
        // tail lamps: amber outside, red, clear in the middle, on a black panel
        const lamp = P([[236, 630], [727, 629], [720, 781], [232, 781]]); r.fill(trim, lamp, 5, 5); r.fill(signal[i], P([[610, 640], [718, 640], [712, 770], [610, 770]]), 4, 8); r.fill(tail, P([[380, 640], [600, 640], [600, 770], [380, 770]]), 4, 8); r.fill(reverse, P([[246, 640], [370, 640], [370, 770], [246, 770]]), 4, 8); if (!low) for (let j = 0; j < 7; j++) r.line(0x3a0a0d, P([[384, 652 + j * 18], [598, 652 + j * 18]]), 2, 11); r.fill(coverGlass, shrink(lamp, 4), 0, 16)
        wrap(g, i, 1, [[L, 636], [2010, 654], [1967, 779], [L, 779]], signal[i], 5, 7); if (low) continue
        edge.mark(enamel, 701, 474, 118, 47, 14, i === 1); b.patch(trim, 25, 3, (u, v) => flank(s, lerp(-925, 727, u), 176 + 41 * v, 15 + 26 * sin(PI * v)))
        for (const [j, z] of axles.entries()) b.patch(trim, 34, 3, (u, v) => { const q = lerp(.03, .97, u) * PI, o = (j ? 343 : 350) + 34 * v; return flank(s, z + o * Math.cos(q), 296 + (343 + 34 * v) * sin(q), 8 + 10 * sin(PI * v)) }) }
      blade(lid, trim, trim, (t, v) => [t * 640, 944 + 20 * v + 8 * sin(PI * v) - 14 * t * t, 1906 + 136 * v - 20 * t * t], (t, v) => 14 + 22 * smooth(v)); lid.pod(trim, 0, 922, 1950, 40, 26, 40, .4); for (const s of sides) lid.pod(trim, s * 500, 922, 1940, 34, 30, 44, .4); r.fill(trim, rect(0, 702, 460, 146), 5, 4)
      if (!low) { gate.mark(enamel, 421, 830, 190, 52, 9); wiper(g, -.03, .113, .68, .135); gate.circle(metal, 0, 806, 13, 13, 9) }
    }, engine },
}
