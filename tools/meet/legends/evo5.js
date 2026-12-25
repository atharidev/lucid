// Mitsubishi Lancer Evolution V, 1998. The shell is the one the Evolution VI kept; nose, lamps' surround, doors and wing are drawn for this car.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap } from '@apex/bodies/fixtures.js'
import six from '@apex/bodies/evo6.js'
import { skirt, blade, bowl, corner, tri } from './kit.js'
const { sin, PI, abs } = Math
const { detail, engine, optics, ...shell } = six
export default {
  like: 11, eye: [.355, 1.098, .085],
  data: { make: 'Mitsubishi', name: 'Lancer Evolution V', year: 1998, drive: 'AWD', cc: 1997, mass: 1360, tank: 50,
    meta: ['JP', 'Rally saloon', 'Wide, square and willing', '#e9e9e4', '4G63T', 'I4', 'turbo', 'front', 'RHD', 'strut / multilink', 'helical'],
    dimensions: [4350, 1770, 1415, 2510, 1510, 1505], tires: [[225, 45, 17], [225, 45, 17]], wheels: [35, [38, 38], [7.5, 7.5], 18, 235, 255, 17, 17], brakes: [[320, 32], [300, 22]],
    geom: [.610, .490, .193, 1.476, .744, .821], rc: [830, 7600, 1.10, 3000, .25], shaft: [[2.785, 1.95, 1.407, 1.031, .761], 4.529, 3.416, .265],
    dyno: [[830, 105], [1350, 146], [1950, 224], [2400, 312], [3000, 372.6], [3400, 369], [4120, 356], [5230, 338], [5800, 320], [6500, 302], [6810, 281], [7340, 231], [7600, 201]],
    setup: [32.4, 13, -1.18, -1.07, 5, 31, 46, 2300, 3700, 22, 13, 36, 15, 70, 102, 18, 35, 1, .876], response: [.10, .32, .082, 2780, .052], tuning: [104, 113, 108, 1.32, 1.68, 1.59], options: { gripY: .95, lineRate: 4.2, center: [.5, .43, .57, 1.6], vectoring: .15 }, engine: '4G63 · 2.0 I4 Turbo' },
  body: { ...shell, plates: [[0, 400, 6], [0, 717, -54]], indicator: [-925, 742, 34, 16], badge: 'EVOLUTION V', optics,
    detail(g) {
      const { M, front: f, rear: r, bonnet, hull: b, hood, lid, low, L, doors, top, flank, sideTools, axles } = g, { paint, tail, trim, bright, reverse, signal, metal, head, reflector, coverGlass, enamel, stop } = M
      f.hole(reflect([[0, 700], [352, 700], [306, 588], [0, 582]]), 14, { depth: 47, lip: 9, grill: 11 })
      f.hole(reflect([[0, 500], [398, 498], [404, 262], [0, 252]]), 18, { depth: 98, lip: 12, base: 0x3d4144, channel: 10 })
      if (!low) { for (let j = -9; j < 10; j++) f.line(0x25292b, [[j * 40, 262], [j * 40, 490]], 3, -70); for (let j = 0; j < 6; j++) f.line(0x7c8186, [[-390, 282 + j * 38], [390, 282 + j * 38]], 5, -74); tri(f, 0xb8262a, 0, 640, 33, 2) } tri(r, metal, 0, 872, 26, 7)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const l = round(P([[374, 564], [405, 704], [694, 704], [789, 667], [792, 566]]), [8, 11, 15, 41, 12]); f.fill(trim, l, 0, 5); f.fill(metal, shrink(l, 7), 0, 9); f.fill(bright, P([[404, 576], [427, 693], [640, 691], [663, 575]]), 6, 11); f.circle(head, s * 543, 633, 103, 52, 13, .73); f.circle(0x585c62, s * 531, 627, 28, 17, 14); f.circle(head, s * 531, 639, 15, 13, 15)
        f.fill(signal[i], P([[659, 574], [641, 696], [756, 681], [787, 653], [785, 574]]), 11, 14); f.line(trim, P([[654, 570], [643, 699]]), 6, 16); if (!low) for (let j = 0; j < 12; j++) f.line(j % 4 === 2 ? bright : metal, [[s * (421 + j * 18), 583], [s * (421 + j * 18), 686]], 2, 16); f.fill(coverGlass, shrink(l, 5), 0, 21)
        wrap(g, i, -1, [[-L, 565], [-1982, 581], [-2014, 649], [-2068, 685], [-L, 684]], trim, 4, 8); wrap(g, i, -1, [[-L, 574], [-1989, 587], [-2021, 647], [-2078, 679], [-L, 679]], signal[i], 7, 12); if (!low) wrap(g, i, -1, [[-L, 578], [-1992, 589], [-2028, 647], [-2078, 674], [-L, 674]], coverGlass, 11, 13)
        // the big round lamp and the tall duct in the corner of the bumper
        f.circle(trim, s * 530, 392, 92, 92, 2); f.circle(metal, s * 530, 392, 84, 84, 6); f.circle(bright, s * 530, 392, 76, 76, 9); f.circle(head, s * 530, 392, 30, 30, 12); if (!low) for (let k = -5; k < 6; k++) f.line(metal, [[s * 530 + k * 13, 392 - 68 * (1 - (k / 6) ** 2) ** .5], [s * 530 + k * 13, 392 + 68 * (1 - (k / 6) ** 2) ** .5]], 2, 13); f.circle(coverGlass, s * 530, 392, 80, 80, 16)
        f.hole(P([[668, 482], [780, 470], [772, 282], [660, 270]]), 20, { depth: 62, lip: 8, grill: 13 }); f.hole(P([[430, 216], [610, 212], [600, 184], [438, 188]]), 6, { depth: 36, lip: 4 })
        // two extractor vents and the small intake on the bonnet
        bonnet.fill(trim, P([[70, -1640], [322, -1628], [286, -1470], [70, -1478]]), 12, 5); if (!low) for (let k = 0; k < 4; k++) hood.patch(0x2c2e31, 9, 3, (u, v) => top(s * (78 + (238 - k * 12) * u), -1628 + 40 * k + 20 * v, 8 + 6 * v)); if (i === 1) bonnet.fill(trim, P([[430, -1800], [540, -1788], [520, -1722], [424, -1732]]), 8, 5)
        const A = round(P([[321, 808], [696, 846], [756, 836], [797, 721], [792, 610], [439, 607]]), [11, 22, 16, 29, 11, 5]); r.fill(trim, A, 0, 5); r.fill(0x4a070b, shrink(A, 11), 0, 7)
        r.fill(tail, P([[452, 716], [566, 728], [784, 716], [776, 628], [470, 620]]), 12, 10); r.fill(0x85191d, P([[438, 619], [535, 617], [464, 714], [380, 714]]), 6, 11); r.fill(reverse, P([[345, 787], [548, 798], [566, 737], [383, 732]]), 5, 13); r.fill(signal[i], P([[610, 799], [733, 809], [774, 744], [633, 739]]), 7, 13); r.line(trim, P([[521, 611], [443, 813]]), 6, 15); r.fill(coverGlass, shrink(A, 4), 0, 18)
        wrap(g, i, 1, [[L, 608], [2062, 616], [2040, 692], [2124, 822], [L, 833]], trim, 4, 17); wrap(g, i, 1, [[L, 622], [2072, 628], [2054, 692], [2124, 806], [L, 818]], 0x5a090e, 6, 17)
        if (!low) { skirt(g, i, s, paint, -930, 806, 162, 268, 20, 0)
          sideTools(i, doors[i][1]).mark(enamel, 560, 470, 230, 56, 9, s === 1)
          for (const [z0, z1] of [[.68, 1.784], [1.784, 2.84]]) b.patch(paint, 23, 6, (u, v) => { const a = lerp(z0, z1, u), q = axles[1] + (376 + v * 63) * Math.cos(a), y = 324 + (353 + v * 80) * sin(a), [x, , z] = flank(s, q, y, 3 + 8 * sin(PI * v)); return [s * Math.min(885, abs(x)), y, z] })
          b.patch(paint, 21, 4, (u, v) => flank(s, lerp(-2078, -1726, u), 163 + 64 * v, 10 + 18 * sin(PI * v) * sin(PI * u)))
          // tall end plates that lean forward, one single blade between them
          for (const q of [1, 0]) lid.patch(paint, 12, 14, (u, v) => { const y = lerp(1030, 1270, v), a = lerp(1700, 1880, smooth(v)), c = lerp(2040, 2100, v) + 24 * sin(PI * v); return [s * ((q ? 742 : 704) - 26 * (1 - v)), y, lerp(a, c, u)] }, null, q ? s > 0 : s < 0); lid.patch(paint, 2, 14, (u, v) => [s * (lerp(704, 742, u) - 26 * (1 - v)), lerp(1030, 1270, v), lerp(1700, 1880, smooth(v))]); lid.patch(paint, 12, 2, (u, v) => [s * lerp(704, 742, v), 1270, lerp(1880, 2100, u)], null, true) } }
      blade(lid, paint, trim, (t, v) => [t * 706, 1214 + 12 * sin(PI * v) + 18 * v, 1908 + 168 * v], (t, v) => 9 + 18 * sin(PI * smooth(v)))
      lid.pod(paint, 0, 1037, 1960, 560, 30, 70, .4, 14); lid.pod(stop, 0, 1050, 2030, 150, 9, 10, .4)
      r.line(trim, [[-787, 531], [787, 531]], 5, 4); r.fill(trim, rect(0, 366, 861, 22), 10, 5); if (!low) { r.mark(enamel, 638, 557, 206, 60, 10) }
    }, engine },
}
