// Nissan Silvia K's S13, 1991. Sizes from Nissan's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import { form } from './form.js'
import { skirt, blade, corner, ledge, sr20 } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 4470, base: 2475, over: 920,
  top: [[-2140, 700], [-2060, 726], [-1900, 768], [-1650, 818], [-1400, 856], [-1150, 886], [-900, 908], [-700, 922], [-300, 934], [200, 946], [700, 958], [1100, 962], [1400, 958], [1700, 950], [1950, 938], [2150, 916]],
  side: [[-2140, 650], [-1900, 716], [-1600, 764], [-1315, 798], [-900, 830], [-300, 856], [300, 874], [900, 890], [1300, 896], [1700, 886], [2150, 858]],
  plan: [[-2235, 716], [-2050, 784], [-1750, 824], [-1315, 842], [-850, 832], [-200, 830], [500, 834], [1160, 845], [1600, 834], [1950, 806], [2235, 752]],
  sill: [[-2235, 206], [-1700, 200], [-880, 196], [800, 196], [1540, 226], [1700, 252], [2235, 290]],
  nose: [[190, -2150], [240, -2196], [330, -2210], [450, -2228], [530, -2235], [585, -2224], [618, -2186], [640, -2178], [690, -2164], [730, -2112]],
  tail: [[262, 2150], [320, 2196], [420, 2222], [500, 2235], [560, 2230], [606, 2200], [690, 2190], [800, 2176], [880, 2166], [926, 2140]], bend: [[52, 92, 62], [34, 62, 56]] })
export default {
  like: 45, eye: [.350, 1.030, .100],
  data: { make: 'Nissan', name: "Silvia K's S13", year: 1991, drive: 'RWD', cc: 1998, mass: 1120, tank: 60,
    meta: ['JP', 'Coupe', 'Light and willing', '#8fb8a4', 'SR20DET', 'I4', 'turbo', 'front', 'RHD', 'strut / multilink', 'plate'],
    dimensions: [4470, 1690, 1290, 2475, 1465, 1460], tires: [[205, 50, 16], [205, 50, 16]], wheels: [45, [30, 30], [7, 7], 18, 215, 235, 16, 16], brakes: [[280, 26], [258, 18]],
    geom: [.550, .478, .178, 1.40, .60, .86], rc: [850, 7200, .72, 3300, .22], shaft: [[3.321, 1.902, 1.308, 1, .759], 4.083, 3.382, .24],
    dyno: [[850, 94], [1600, 132], [2300, 172], [2900, 224], [3500, 262], [4000, 274], [4800, 272], [5400, 262], [6000, 244], [6500, 222], [7200, 184]],
    setup: [35, 15.0, -1.4, -1.2, 6.5, 32, 38, 2120, 3260, 16, 11, 45, 20, 66, 99, 5, 38, 1, .93], response: [.10, .33, .060, 3300, .05], tuning: [106, 124, 118, 1.2, 1.5, 1.4], options: { gripX: 1.0 }, engine: 'SR20DET · 2.0 I4 Turbo' },
  body: { ...shape, crease: true, roll: 8,
    section: [[0, 34], [.07, 14], [.14, 6], [.28, 3], [.42, 1], [.55, 0], [.70, 1], [.84, 5], [.92, 12], [1, 30]],
    sculpt: (z, y) => 3 * bell((y - lerp(560, 580, (z + 2235) / 4470)) / 9),
    crown: (x, z, r) => z < -760 ? 7 * bell((x - lerp(600, 470, smooth((-z - 900) / 1000))) / 50) * (1 - r ** 8) : 0,
    hood: [-2106, 640, 700], boot: [2235, 560, 640], gate: [636, 640],
    doors: [-700, 640], threshold: z => 88 * smooth((z + 840) / 120) * smooth((960 - z) / 220), cut: (j, v) => j ? -34 * (1 - v) ** 4 + 14 * sin(PI * v) : 34 * (1 - v) ** 4 - 14 * sin(PI * v),
    glass: { foot: [-856, 706, 170], header: [-176, 566, 1238, 66, 30], roof: [[120, 594, 1281, 40, 28], [420, 598, 1287, 6, 28], [640, 586, 1277, -16, 28]], back: [846, 566, 1246, -54, 30], heel: [1424, 640, -110],
      post: 50, sail: 196, kick: -150, cRound: 26, rake: 20, b: 34, a: .058, c: .07, top: .925, frameless: true },
    mirrors: [-476, 944, 34, 88, 62, 68, .5, -42], handles: [[470, 776, 1.02]], cap: [-1, 1476, 770, 84, 80, .4], indicator: [-900, 640, 34, 16], plates: [[0, 470, 6], [0, 470, 8]], exhaust: [[-520, 246, 52, 2200]],
    badge: 'SILVIA', emblem: '#d9dce0', keepWing: true, optics: [560, 664, 664, 740, 84, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, gate, low, L, doors, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // slim band between the lamps with three fine slats, the wide mouth of the bumper below
      f.hole(reflect([[0, 692], [282, 690], [276, 648], [0, 646]]), 6, { depth: 34, lip: 5 }); for (const y of [660, 676]) f.line(paint, [[-276, y], [276, y]], 7, 4)
      f.hole(reflect([[0, 416], [430, 414], [398, 276], [0, 270]]), 16, { depth: 92, lip: 8, base: 0x141518 })
      if (!low) { for (let j = 0; j < 7; j++) f.line(j % 2 ? 0x83878c : 0x5a5e64, [[-392, 290 + j * 18], [392, 290 + j * 18]], 8, -70); f.mark(enamel, 0, 669, 150, 30, 9, true) }
      f.line(trim, [[-820, 556], [820, 556]], 4, 3)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[296, 640], [296, 700], [560, 704], [740, 694], [746, 634], [560, 634]]), [8, 8, 30, 16, 14, 30])
        f.fill(trim, lamp, 0, 4); f.fill(bright, shrink(lamp, 6), 0, 7)
        // three square projector cells, then the amber corner
        for (const [x, w] of [[348, 74], [436, 80], [530, 86]]) { f.fill(0x15171a, rect(s * x, 669, w, 50), 8, 9); f.circle(metal, s * x, 669, 23, 23, 11); f.circle(x > 340 && x < 500 ? head : bright, s * x, 669, 18, 18, 13) }
        f.fill(signal[i], P([[590, 642], [590, 696], [742, 688], [742, 640]]), 6, 11); f.fill(coverGlass, shrink(lamp, 3), 0, 19)
        const tip = [[-L, 636], [-2070, 640], [-1960, 660], [-1930, 690], [-1990, 706], [-L, 702]]; corner(g, i, -1, tip, [[trim, 0, 4], [signal[i], 7, 8], ...(low ? [] : [[coverGlass, 4, 11]])])
        f.fill(trim, P([[500, 604], [664, 602], [660, 568], [504, 570]]), 6, 4); f.fill(signal[i], P([[508, 598], [656, 596], [653, 574], [511, 576]]), 4, 8)
        f.hole(P([[500, 410], [676, 404], [650, 296], [478, 284]]), 16, { depth: 60, lip: 7, base: 0x141518 })
        // tail lamp: one long dark red lens, amber and white in its lower half
        const lens = round(P([[270, 700], [270, 806], [560, 826], [820, 826], [820, 692], [560, 690]]), [18, 30, 40, 6, 6, 40]); r.fill(trim, lens, 0, 4); r.fill(0x3a0709, shrink(lens, 8), 0, 7)
        r.fill(tail, P([[474, 764], [474, 804], [560, 814], [812, 814], [812, 760]]), 6, 10); r.fill(reverse, P([[296, 762], [296, 794], [464, 804], [464, 764]]), 8, 10); r.fill(signal[i], P([[290, 714], [290, 750], [560, 750], [560, 704]]), 6, 10); r.fill(stop, P([[568, 704], [568, 750], [812, 748], [812, 702]]), 6, 10); r.fill(coverGlass, shrink(lens, 5), 0, 17)
        const back = [[L, 690], [2040, 700], [1996, 716], [1996, 806], [2060, 826], [L, 826]]; corner(g, i, 1, back, [[trim, 0, 4], [tail, 8, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        r.fill(reflector, P([[610, 420], [748, 424], [748, 396], [610, 392]]), 6, 5)
        if (!low) { skirt(g, i, s, paint, -930, 800, 168, 262, 18, 30); const q = [b, doors[i][0], b]; for (const [k, z0, z1] of [[0, -900, -706], [1, -690, 628], [2, 652, 780]]) sideTools(i, q[k]).line(trim, [[z0, 566 + z0 * .006], [z1, 566 + z1 * .006]], 5, 5)
          sideTools(i, b).mark(enamel, 1420, 640, 150, 44, 8, s === 1)
          lid.patch(paint, 6, 8, (u, v) => { const z = lerp(1936, 2070, u) + 40 * v; return [s * (540 + 10 * v), lerp(930, 1062, v), z] }, null, s > 0); lid.patch(paint, 6, 8, (u, v) => { const z = lerp(1936, 2070, u) + 40 * v; return [s * (506 + 10 * v), lerp(930, 1062, v), z] }, null, s < 0); lid.patch(paint, 2, 8, (u, v) => [s * lerp(506, 540, u) + s * 10 * v, lerp(930, 1062, v), 1936 + 40 * v]) } }
      ledge(b, trim, -830, -470, 904, 806, 676, 656, 160)
      // the lip under the nose and the apron under the tail
      f.fill(trim, reflect([[0, 240], [560, 246], [720, 262], [716, 214], [0, 196]]), 10, 16); r.fill(trim, reflect([[0, 330], [380, 330], [440, 296], [430, 262], [0, 258]]), 12, 4)
      blade(lid, paint, trim, (t, v) => [t * 690, 1066 + 10 * sin(PI * v) + 16 * v - 12 * t * t, 1972 + 158 * v - 16 * t * t], (t, v) => 8 + 14 * sin(PI * smooth(v)))
      if (!low) { gate.fill(metal, reflect([[0, 868], [15, 862], [13, 842], [0, 834]]), 3, 7); gate.mark(enamel, 0, 770, 200, 40, 7); lid.pod(stop, 0, 1056, 2070, 130, 6, 8, .4) }
    },
    engine(b) { sr20(b, { z: -1290, front: -2030 }) } },
}
