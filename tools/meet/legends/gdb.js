// Subaru Impreza WRX STI GDB, 2006 face. Sizes from Subaru's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth, blend } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import boxer from '@apex/bodies/22b.js'
import { form } from './form.js'
import { skirt, blade, bowl, corner, stars, plate } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 4465, base: 2540, over: 925,
  top: [[-2140, 740], [-2050, 772], [-1900, 812], [-1650, 858], [-1307, 902], [-1000, 940], [-760, 958], [-300, 968], [300, 984], [900, 1010], [1300, 1034], [1600, 1048], [1850, 1046], [2050, 1026], [2140, 1000]],
  side: [[-2140, 724], [-1950, 792], [-1650, 846], [-1307, 866], [-900, 894], [-300, 912], [300, 930], [900, 950], [1233, 964], [1650, 966], [1950, 950], [2140, 910]],
  plan: [[-2232, 716], [-2060, 800], [-1800, 846], [-1307, 870], [-900, 850], [0, 846], [800, 850], [1233, 870], [1650, 850], [1980, 800], [2232, 724]],
  sill: [[-2232, 196], [-1700, 186], [-900, 178], [840, 186], [1620, 240], [1830, 264], [2232, 304]],
  nose: [[176, -2140], [216, -2214], [262, -2226], [420, -2214], [500, -2228], [580, -2232], [640, -2206], [690, -2150], [740, -2060], [780, -1970]],
  tail: [[276, 2140], [340, 2200], [440, 2230], [540, 2232], [610, 2214], [660, 2170], [780, 2160], [900, 2146], [980, 2136], [1010, 2100]], bend: [[64, 100, 68], [44, 80, 66]] })
export default {
  like: 10, eye: [.355, 1.108, .070],
  data: { make: 'Subaru', name: 'Impreza WRX STI GDB', year: 2006, drive: 'AWD', cc: 1994, mass: 1390, tank: 60,
    meta: ['JP', 'Rally saloon', 'Low weight, long pull', '#1f3f9e', 'EJ207', 'F4', 'turbo', 'front', 'RHD', 'strut / strut', 'helical'],
    dimensions: [4465, 1740, 1425, 2540, 1490, 1495], tires: [[235, 45, 17], [235, 45, 17]], wheels: [35, [44, 44], [8, 8], 18, 235, 255, 18, 18], brakes: [[326, 30], [316, 20]],
    geom: [.590, .478, .186, 1.52, .74, .86], rc: [850, 8000, 1.2, 3300, .26], shaft: [[3.636, 2.375, 1.761, 1.346, 1.062, .842], 3.9, 3.545, .24],
    dyno: [[850, 104], [1500, 150], [2100, 214], [2700, 306], [3400, 392], [4400, 422], [5000, 404], [5600, 366], [6400, 308], [7000, 268], [7600, 216], [8000, 178]],
    setup: [32.2, 13.4, -1.25, -1.2, 4.8, 32, 46, 2350, 3760, 22, 13, 37, 15, 72, 103, 18, 35, 1, .89], response: [.10, .32, .080, 3150, .05], tuning: [104, 114, 108, 1.3, 1.6, 1.5], options: { gripY: .96, lineRate: 4.1, center: [.41, .43, .57, 1.6], vectoring: .13 }, engine: 'EJ207 · 2.0 F4 Turbo' },
  body: { ...shape, roll: 8,
    section: [[0, 38], [.07, 17], [.14, 9], [.26, 9], [.44, 4], [.60, 0], [.74, 0], [.86, 8], [.93, 17], [1, 34]],
    sculpt: (z, y, t, [f, r]) => -(bell((z - f) / 400) + bell((z - r) / 420)) * 22 * smooth((t - .62) / .26) + 4 * bell((y - lerp(530, 560, (z + 2232) / 4465)) / 12) * smooth((z + 880) / 100) * smooth((860 - z) / 100),
    crown: (x, z, r) => z < -900 ? 12 * bell((x - lerp(560, 330, smooth((-z - 1300) / 800))) / 56) * (1 - r ** 8) : 0,
    hood: [-2060, 300, 690], boot: [2232, 540, 620], gate: [650, 540],
    doors: [-800, 280, 1150], threshold: z => 104 * smooth((z + 900) / 110) * smooth((960 - z) / 200), cut: (j, v) => j === 0 ? 44 * (1 - v) ** 5 - 14 * sin(PI * v) : j === 1 ? 12 * v : -390 * (1 - v) ** .95 + 16 * sin(PI * v),
    glass: { foot: [-950, 712, 180], header: [-210, 572, 1366, 70, 32], roof: [[90, 594, 1408, 40, 30], [440, 598, 1425, 4, 30], [800, 588, 1402, -22, 30]], back: [990, 570, 1358, -66, 30], heel: [1560, 636, -110],
      post: 48, sail: 200, kick: -100, cRound: 190, divider: 150, rake: 92, b: 44, a: .058, c: .08, top: .924, frameless: true },
    mirrors: [-560, 990, 52, 94, 72, 78, .52, -54], handles: [[110, 806, 1.05], [960, 830, 1.05]], cap: [1, 1450, 846, 84, 80, .5], indicator: [-950, 720, 32, 16], plates: [[0, 440, 8], [0, 430, 8]], exhaust: [[-500, 236, 58, 2196]],
    badge: 'STi', emblem: '#e0457b', keepWing: true, optics: [540, 680, 740, 800, 96, 78],
    detail(g) {
      const { M, front: f, rear: r, hull: b, bonnet, hood, top, gate, lid, low, L, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // the three-part grille of the last face: shield in the middle, a wing at each side
      const shield = reflect([[0, 690], [116, 688], [158, 640], [138, 556], [70, 524], [0, 520]]); f.hole(shield, 18, { depth: 40, lip: 7, grill: 10 }); f.line(metal, [...shield, shield[0]], 9, 7); if (!low) stars(f, M, 0, 610, 104, 8)
      f.hole(reflect([[0, 470], [440, 468], [404, 330], [0, 318]]), 24, { depth: 92, lip: 9, grill: 20 }); f.fill(trim, reflect([[0, 226], [620, 232], [760, 250], [752, 196], [0, 176]]), 12, 14)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const wing = P([[206, 680], [376, 676], [352, 592], [214, 576], [200, 628]]); f.hole(wing, 10, { depth: 40, lip: 6, grill: 10 }); if (!low && i === 0) f.mark(enamel, s * 290, 636, 84, 34, 9, true)
        const lamp = round(P([[402, 592], [404, 690], [560, 738], [770, 734], [806, 676], [770, 606], [560, 574]]), [12, 26, 60, 40, 40, 30, 40]); f.fill(trim, lamp, 0, 4); f.fill(bright, shrink(lamp, 6), 0, 7); f.fill(0x22262b, shrink(lamp, 13), 0, 9)
        bowl(f, M, s * 520, 664, 44, true); bowl(f, M, s * 636, 684, 40, false); f.fill(signal[i], P([[706, 640], [700, 726], [762, 724], [788, 676], [762, 634]]), 14, 12); f.fill(coverGlass, shrink(lamp, 3), 0, 21)
        const tip = [[-L, 602], [-2010, 616], [-1840, 700], [-1780, 762], [-1900, 764], [-L, 738]]; corner(g, i, -1, tip, [[trim, 0, 4], [bright, 8, 6], ...(low ? [] : [[coverGlass, 4, 11]])])
        f.circle(trim, s * 610, 402, 56, 56, 5); f.circle(bright, s * 610, 402, 46, 46, 8); f.circle(coverGlass, s * 610, 402, 50, 50, 13); const side = sideTools(i, b); side.fill(trim, [[-1990, 330], [-1930, 500], [-1890, 500], [-1870, 340]], 14, 5)
        const lens = round(P([[430, 712], [446, 830], [560, 900], [800, 910], [800, 704], [560, 690]]), [20, 40, 50, 8, 8, 40]); r.fill(trim, lens, 0, 4); r.fill(bright, shrink(lens, 6), 0, 7); r.fill(tail, P([[456, 812], [560, 890], [800, 898], [800, 812]]), 14, 10); r.circle(metal, s * 556, 756, 44, 44, 10); r.circle(reverse, s * 556, 756, 38, 38, 12); r.circle(metal, s * 676, 756, 44, 44, 10); r.circle(signal[i], s * 676, 756, 38, 38, 12); r.fill(coverGlass, shrink(lens, 4), 0, 17)
        const back = [[L, 700], [1950, 722], [1870, 800], [1950, 890], [2040, 914], [L, 906]]; corner(g, i, 1, back, [[trim, 0, 4], [bright, 9, 6], [stop, 26, 8], ...(low ? [] : [[coverGlass, 4, 13]])])
        r.fill(reflector, P([[610, 424], [750, 432], [750, 404], [610, 396]]), 6, 5)
        if (!low) { skirt(g, i, s, paint, -930, 830, 166, 264, 20, 40); plate(lid, paint, s, v => [688 - 60 * (1 - v) + 10 * v, lerp(1020, 1312, v), lerp(1800, 1950, v), lerp(2040, 2190, v)], 40) } }
      // bonnet scoop
      const lift = (u, v) => { const x = 2 * u - 1; return top(x * lerp(276, 230, v), -1420 + 330 * v + 26 * x * x, 62 * (1 - v) ** .8 * (1 - x ** 8) + 4) }; hood.patch(paint, 26, 12, lift, null, true); hood.patch(trim, 26, 4, (u, v) => blend(lift(u, 0), top((2 * u - 1) * 276, -1416 + 26 * (2 * u - 1) ** 2, 2), v))
      blade(lid, paint, trim, (t, v) => [t * 660, 1274 + 10 * sin(PI * v) + 20 * v, 1960 + 210 * v], (t, v) => 10 + 20 * sin(PI * smooth(v))); lid.pod(paint, 0, 1040, 1960, 560, 22, 80, .4, 8); lid.pod(stop, 0, 1050, 2044, 150, 8, 10, .4)
      r.fill(trim, reflect([[0, 336], [420, 334], [500, 290], [490, 256], [0, 250]]), 12, 4); if (!low) { stars(gate, M, 0, 900, 110, 7); gate.mark(enamel, 340, 716, 120, 44, 7) }
    },
    engine(b) { boxer.engine(b) } },
}
