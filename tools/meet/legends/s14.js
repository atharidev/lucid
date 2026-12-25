// Nissan Silvia K's S14, late face of 1996. Sizes from Nissan's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import { form } from './form.js'
import { skirt, blade, bowl, corner, ledge, sr20 } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 4520, base: 2525, over: 930,
  top: [[-2120, 706], [-2060, 730], [-1900, 780], [-1650, 832], [-1400, 870], [-1150, 898], [-900, 916], [-700, 928], [-300, 940], [200, 954], [700, 970], [1100, 978], [1450, 980], [1750, 976], [2000, 966], [2170, 950]],
  side: [[-2120, 652], [-1900, 722], [-1600, 776], [-1330, 808], [-900, 836], [-300, 862], [300, 884], [900, 904], [1300, 914], [1750, 910], [2170, 884]],
  plan: [[-2260, 706], [-2080, 786], [-1800, 836], [-1330, 864], [-850, 846], [-200, 842], [500, 850], [1195, 865], [1650, 850], [2000, 812], [2260, 742]],
  sill: [[-2260, 204], [-1700, 196], [-880, 192], [850, 192], [1580, 226], [1740, 252], [2260, 296]],
  nose: [[188, -2170], [240, -2218], [330, -2232], [440, -2250], [520, -2260], [580, -2248], [620, -2200], [650, -2172], [700, -2130], [740, -2060]],
  tail: [[266, 2166], [320, 2212], [420, 2244], [520, 2260], [600, 2256], [650, 2226], [720, 2210], [820, 2200], [910, 2188], [958, 2160]], bend: [[58, 96, 64], [38, 70, 60]] })
export default {
  like: 45, eye: [.355, 1.036, .110],
  data: { make: 'Nissan', name: "Silvia K's S14", year: 1996, drive: 'RWD', cc: 1998, mass: 1220, tank: 65,
    meta: ['JP', 'Coupe', 'Broad and settled', '#3a2f63', 'SR20DET', 'I4', 'turbo', 'front', 'RHD', 'strut / multilink', 'plate'],
    dimensions: [4520, 1730, 1295, 2525, 1480, 1470], tires: [[225, 40, 18], [235, 40, 18]], wheels: [36, [30, 26], [8.5, 9], 18, 220, 240, 18, 18], brakes: [[296, 28], [266, 18]],
    geom: [.555, .482, .186, 1.46, .62, .86], rc: [850, 7200, .78, 3300, .22], shaft: [[3.321, 1.902, 1.308, 1, .759], 4.083, 3.382, .24],
    dyno: [[850, 96], [1600, 136], [2300, 178], [2900, 230], [3500, 268], [4200, 275], [4800, 274.6], [5400, 270], [6000, 258], [6500, 238], [7200, 198]],
    setup: [35, 15.1, -1.6, -1.3, 6.8, 33, 44, 2260, 3420, 17, 13, 45, 22, 68, 101, 6, 38, 1, .92], response: [.10, .33, .060, 3300, .05], tuning: [106, 122, 116, 1.2, 1.5, 1.4], options: { gripX: 1.02 }, engine: 'SR20DET · 2.0 I4 Turbo' },
  body: { ...shape, roll: 9,
    section: [[0, 34], [.07, 14], [.14, 7], [.28, 5], [.42, 2], [.56, 0], [.70, 1], [.84, 7], [.92, 15], [1, 34]],
    sculpt: (z, y, t, [f, r]) => -5 * (bell((z - f) / 380) + bell((z - r) / 400)) * smooth((t - .5) / .3) + 3 * bell((y - lerp(590, 612, (z + 2260) / 4520)) / 10),
    crown: (x, z, r) => z < -760 ? 10 * bell((x - lerp(610, 420, smooth((-z - 900) / 1000))) / 52) * (1 - r ** 8) : 0,
    frontRelief: (x, y) => 70 * smooth((y - 630) / 56) * (x / 800) ** 3,
    hood: [-2060, 560, 712], boot: [2260, 570, 660], gate: [672, 640],
    doors: [-690, 680], threshold: z => 88 * smooth((z + 840) / 120) * smooth((1000 - z) / 220), cut: (j, v) => j ? -40 * (1 - v) ** 4 + 14 * sin(PI * v) : 36 * (1 - v) ** 4 - 14 * sin(PI * v),
    glass: { foot: [-870, 716, 180], header: [-170, 572, 1242, 68, 30], roof: [[130, 602, 1286, 40, 28], [440, 606, 1292, 6, 28], [680, 594, 1281, -16, 28]], back: [900, 572, 1246, -58, 30], heel: [1500, 648, -110],
      post: 52, sail: 176, kick: -120, cRound: 60, rake: 26, b: 36, a: .058, c: .07, top: .925, frameless: true },
    mirrors: [-480, 954, 36, 90, 64, 70, .5, -42], handles: [[500, 792, 1.02]], cap: [-1, 1540, 790, 84, 80, .4], indicator: [-930, 660, 32, 16], plates: [[0, 478, 6], [0, 470, 8]], exhaust: [[-520, 246, 56, 2226]],
    badge: 'SILVIA', emblem: '#d9dce0', keepWing: true, optics: [540, 676, 640, 776, 96, 72],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, gate, low, L, doors, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.hole(reflect([[0, 694], [250, 690], [286, 650], [262, 634], [0, 630]]), 10, { depth: 44, lip: 6 }); f.line(paint, [[-262, 660], [262, 660]], 9, 4)
      f.hole(reflect([[0, 424], [420, 422], [450, 400], [420, 266], [0, 258]]), 18, { depth: 96, lip: 9, base: 0x141518 })
      if (!low) { for (let j = 0; j < 8; j++) f.line(j % 2 ? 0x83878c : 0x5a5e64, [[-404, 280 + j * 18], [404, 280 + j * 18]], 8, -72); f.ring(metal, 0, 716, 24, 18, 4, 7); f.line(metal, [[-28, 716], [28, 716]], 6, 8) }
      f.line(trim, [[-820, 572], [820, 572]], 3, 3)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // the narrow, angry lamp of the late cars
        const lamp = round(P([[318, 640], [340, 694], [560, 726], [770, 716], [780, 640], [560, 630]]), [10, 14, 40, 14, 14, 40])
        f.fill(trim, lamp, 0, 4); f.fill(bright, shrink(lamp, 6), 0, 7); f.fill(0x202327, P([[348, 648], [362, 686], [610, 716], [606, 640]]), 10, 9)
        bowl(f, M, s * 430, 668, 23, true, 11); bowl(f, M, s * 540, 676, 30, true, 11); f.fill(signal[i], P([[640, 644], [644, 716], [768, 708], [772, 646]]), 8, 12); f.fill(coverGlass, shrink(lamp, 3), 0, 21)
        const tip = [[-L, 636], [-2060, 646], [-1950, 676], [-1900, 712], [-1990, 728], [-L, 722]]; corner(g, i, -1, tip, [[trim, 0, 4], [signal[i], 7, 8], ...(low ? [] : [[coverGlass, 4, 11]])])
        f.fill(signal[i], P([[540, 540], [704, 534], [700, 500], [544, 504]]), 6, 7); f.hole(P([[500, 420], [690, 408], [668, 290], [478, 278]]), 18, { depth: 62, lip: 8, base: 0x141518 })
        const lens = round(P([[262, 750], [262, 846], [560, 866], [820, 866], [820, 740], [560, 738]]), [10, 16, 40, 6, 6, 40]); r.fill(trim, lens, 0, 4); r.fill(0x4a090c, shrink(lens, 8), 0, 7)
        r.fill(signal[i], P([[600, 804], [604, 852], [812, 852], [812, 800]]), 6, 10); r.fill(stop, P([[596, 752], [598, 796], [812, 792], [812, 750]]), 6, 10); r.fill(tail, P([[410, 758], [410, 842], [584, 850], [580, 754]]), 8, 10); r.fill(reverse, P([[282, 764], [282, 832], [398, 840], [398, 760]]), 6, 10); r.fill(coverGlass, shrink(lens, 5), 0, 17)
        const back = [[L, 738], [2090, 750], [2020, 772], [2010, 834], [2080, 866], [L, 866]]; corner(g, i, 1, back, [[trim, 0, 4], [stop, 8, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        r.fill(reflector, P([[610, 430], [748, 434], [748, 406], [610, 402]]), 6, 5)
        if (!low) { skirt(g, i, s, paint, -930, 840, 164, 262, 20, 40)
          lid.patch(paint, 8, 10, (u, v) => { const a = lerp(1840, 1960, v), c = lerp(2120, 2190, v); return [s * (690 + 14 * v), lerp(958, 1094, v), lerp(a, c, u)] }, null, s > 0); lid.patch(paint, 8, 10, (u, v) => { const a = lerp(1840, 1960, v), c = lerp(2120, 2190, v); return [s * (650 + 20 * v), lerp(958, 1094, v), lerp(a, c, u)] }, null, s < 0); lid.patch(paint, 2, 10, (u, v) => [s * lerp(650 + 20 * v, 690 + 14 * v, u), lerp(958, 1094, v), lerp(1840, 1960, v)]) } }
      // dark garnish that joins the lamps
      r.fill(trim, rect(0, 800, 520, 84), 6, 5); r.line(tail, [[-256, 818], [256, 818]], 7, 9); if (!low) r.mark(enamel, 0, 786, 120, 30, 10)
      ledge(b, trim, -840, -450, 910, 826, 684, 660, 170)
      f.fill(trim, reflect([[0, 236], [560, 242], [720, 260], [716, 210], [0, 190]]), 10, 16); r.fill(trim, reflect([[0, 336], [380, 336], [440, 300], [430, 266], [0, 262]]), 12, 4)
      blade(lid, paint, trim, (t, v) => [t * 712, 1088 + 12 * sin(PI * v) + 22 * v - 4 * t * t, 1950 + 210 * v - 6 * t * t], (t, v) => 10 + 16 * sin(PI * smooth(v)))
      if (!low) { gate.mark(enamel, -420, 912, 150, 36, 7); lid.pod(stop, 0, 1084, 2130, 150, 6, 8, .4) }
    },
    engine(b) { sr20(b, { z: -1300, front: -2030, lid: 0x9c1c20, wide: 616 }) } },
}
