// Honda CR-X SiR EF8, 1990. Sizes from Honda's specification sheet; outline measured from side, front and rear photographs scaled on the 2300 mm wheelbase.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { aitch, strip, skirt, blade, corner } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 3800, base: 2300, over: 765,
  top: [[-1810, 600], [-1750, 646], [-1600, 694], [-1400, 738], [-1137, 780], [-900, 808], [-700, 818], [-200, 822], [300, 836], [700, 868], [1000, 910], [1300, 954], [1500, 974], [1640, 972], [1730, 948], [1770, 920]],
  side: [[-1810, 598], [-1650, 642], [-1400, 690], [-1137, 722], [-800, 742], [-300, 756], [200, 764], [700, 782], [1163, 818], [1450, 844], [1700, 846], [1770, 838]],
  plan: [[-1900, 748], [-1760, 792], [-1500, 822], [-1137, 836], [-750, 829], [0, 828], [600, 831], [1163, 837], [1500, 820], [1720, 786], [1900, 748]],
  sill: [[-1900, 190], [-1620, 172], [-1450, 168], [-790, 168], [850, 178], [1380, 206], [1640, 232], [1900, 250]],
  nose: [[172, -1836], [210, -1858], [290, -1872], [390, -1884], [455, -1900], [500, -1897], [518, -1856], [575, -1812], [625, -1772], [680, -1690]],
  tail: [[240, 1846], [330, 1862], [430, 1880], [505, 1900], [540, 1892], [560, 1806], [620, 1788], [760, 1772], [880, 1758], [950, 1744]], bend: [[34, 58, 50], [28, 46, 46]] })
export default {
  like: 0, eye: [.330, 1.010, .180],
  data: { make: 'Honda', name: 'CR-X SiR EF8', year: 1990, drive: 'FWD', cc: 1595, mass: 970, tank: 45,
    meta: ['JP', 'Light coupe', 'Short and eager', '#15171a', 'B16A', 'I4', 'NA', 'front', 'RHD', 'double wishbone', 'open'],
    dimensions: [3800, 1675, 1270, 2300, 1440, 1445], tires: [[195, 60, 14], [195, 60, 14]], wheels: [34, [45, 45], [5.5, 5.5], 16, 175, 205, 15, 15], brakes: [[242, 21], [239, 10]],
    geom: [.630, .465, .125, 1.34, .60, .915], rc: [850, 8000, 0, 0, 0], shaft: [[3.166, 2.052, 1.416, 1.103, .870], 4.266, 3.000, .19],
    dyno: [[850, 76], [2000, 118], [3000, 132], [4000, 138], [5000, 141], [5500, 144], [6000, 149], [7000, 152], [7600, 148], [8000, 135]],
    setup: [28.0, 12.6, -.75, -1.05, 2.6, 31, 42, 2100, 3100, 16, 17, 40, 6, 71, 96, 3, 38, 1, .92], response: [.27, .25, .052, 2950, .047], tuning: [106, 137, 121], options: { gripX: 1.02, highCam: 5500 }, engine: 'B16A · 1.6 I4 VTEC' },
  body: { ...shape,
    section: [[0, 40], [.07, 20], [.14, 13], [.24, 11], [.42, 5], [.60, 0], [.78, 0], [.88, 5], [.94, 12], [1, 28]],
    sculpt: (z, y) => -3 * bell((y - 708) / 16) * smooth((z + 1400) / 300) * smooth((900 - z) / 300),
    crown: (x, z, r) => z < -780 ? (16 * smooth((330 - x) / 90) * smooth((z + 1660) / 120) * smooth((-880 - z) / 90)) * (1 - r ** 8) : 0,
    hood: [-1796, 560, 640], boot: [1900, 620, 620], hatch: true, gate: [743, 616],
    doors: [-716, 648], threshold: z => 66 * smooth((z + 820) / 130) * smooth((840 - z) / 230), cut: (j, v) => j ? -52 * (1 - v) ** 4 + 14 * v : 56 * (1 - v) ** 5 - 26 * sin(PI * v),
    glass: { foot: [-756, 696, 172], header: [-74, 562, 1206, 74, 30], roof: [[160, 582, 1258, 40, 28], [380, 588, 1269, 14, 28], [560, 582, 1262, -10, 28]], back: [716, 566, 1238, -34, 26], heel: [1566, 612, -70],
      post: 42, sail: 96, kick: -170, cRound: 30, belly: 120, rake: 34, b: 38, a: .06, c: .09, top: .92 },
    mirrors: [-480, 846, 50, 84, 56, 60, .5, -34], handles: [[470, 700, 1.0]], cap: [-1, 880, 640, 78, 70, .3], indicator: [-840, 556, 40, 15], plates: [[0, 400, 10], [0, 420, 12]], exhaust: [[-440, 222, 30, 1868], [-372, 222, 30, 1868]],
    badge: 'SiR', emblem: '#d8dadc', keepWing: true, optics: [600, 575, 690, 680, 90, 56],
    detail(g) {
      const { M, front: f, rear: r, hull: b, gate, lid, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.fill(trim, reflect([[0, 530], [366, 530], [366, 508], [0, 506]]), 4, 6)
      f.hole(reflect([[0, 424], [430, 424], [446, 392], [438, 330], [0, 324]]), 12, { depth: 86, lip: 8, grill: 22 }); f.line(trim, [[-430, 380], [430, 380]], 15, -10)
      f.line(trim, [[-822, 484], [822, 484]], 10, 4); if (!low) aitch(f, M, 0, 588, 78, 7)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // long narrow lamps that taper towards the middle
        const lamp = round(P([[376, 520], [386, 590], [450, 612], [640, 624], [756, 618], [768, 520]]), [10, 24, 30, 30, 26, 8])
        f.fill(trim, lamp, 0, 4); f.fill(bright, shrink(lamp, 6), 0, 7); f.fill(head, P([[436, 540], [444, 594], [604, 602], [604, 540]]), 24, 12); f.line(bright, P([[668, 526], [668, 618]]), 6, 15); if (!low) for (let k = 0; k < 9; k++) f.line(k % 2 ? metal : bright, P([[410 + k * 28, 534], [410 + k * 28, 598 + k]]), 2, 14); f.fill(coverGlass, shrink(lamp, 3), 0, 20)
        const side = [[-L, 520], [-1660, 528], [-1640, 540], [-1690, 604], [-1750, 620], [-L, 620]]; corner(g, i, -1, side, [[trim, 0, 4], [signal[i], 7, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        const turn = round(P([[500, 456], [772, 456], [772, 404], [512, 404]]), 12); f.fill(trim, turn, 0, 4); f.fill(signal[i], shrink(turn, 6), 0, 8); f.fill(coverGlass, shrink(turn, 4), 0, 14)
        f.hole(P([[512, 352], [690, 352], [680, 276], [522, 276]]), 14, { depth: 34, lip: 5 }); f.fill(0xe0a712, P([[530, 342], [664, 342], [656, 286], [538, 286]]), 12, -8)
        // a band of lamps from corner to corner under the upright rear window
        const lens = [[500, 730], [500, 606], [800, 606], [800, 730]]; r.fill(trim, P([[494, 738], [494, 598], [800, 598], [800, 738]]), 6, 4); r.fill(tail, P([[508, 726], [508, 612], [690, 612], [690, 726]]), 6, 8); r.fill(signal[i], P([[696, 726], [696, 612], [800, 612], [800, 726]]), 6, 8); r.fill(reverse, P([[430, 726], [430, 612], [496, 612], [496, 726]]), 6, 9); r.fill(stop, P([[530, 712], [530, 640], [670, 640], [670, 712]]), 10, 11); r.fill(coverGlass, P([[432, 728], [432, 610], [800, 610], [800, 728]]), 4, 16)
        const back = [[L, 604], [1740, 606], [1644, 610], [1658, 722], [L, 734]]; corner(g, i, 1, back, [[trim, 0, 4], [signal[i], 6, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        if (!low) { strip(g, i, s, paint, [-790, -722, 644, 846], 432, 476, 11); strip(g, i, s, trim, [-790, -722, 644, 846], 427, 433, 5); skirt(g, i, s, paint, -800, 846, 160, 262, 16, 34); const v = sideTools(i, b); v.mark(enamel, 760, 350, 120, 42, 14, s === 1); g.doors[i][0] && sideTools(i, g.doors[i][0]).mark(enamel, 520, 380, 150, 46, 8, s === 1) } }
      r.fill(0x5a0a0d, rect(0, 669, 850, 116), 5, 6); r.fill(coverGlass, rect(0, 669, 846, 112), 5, 14); if (!low) { r.mark(enamel, 0, 672, 210, 62, 17); aitch(gate, M, 0, 800, 58, 12) }
      // the lower, upright window with its black frame
      gate.fill(trim, round(reflect([[0, 918], [566, 912], [606, 756], [0, 750]]), [4, 30, 26, 4, 4, 26, 30, 4].slice(0, reflect([[0, 918], [566, 912], [606, 756], [0, 750]]).length)), 0, 4); gate.fill(coverGlass, reflect([[0, 904], [548, 898], [582, 770], [0, 764]]), 22, 7)
      r.line(trim, [[-816, 500], [816, 500]], 10, 4); r.line(trim, [[-740, 296], [740, 296]], 4, 3)
      blade(lid, paint, trim, (t, v) => [t * (604 + 10 * v), 978 + 34 * sin(PI * v * .5) - 26 * t * t, 1560 + 214 * v - 54 * t * t], (t, v) => 10 + 20 * smooth(v * 1.4))
      lid.pod(stop, 0, 990, 1762, 96, 7, 6, .4); if (!low) wiper(g, 0, .10, .5, .15)
    },
    engine(b) { inline(b, { x: 60, y: 694, z: -1230, n: 4, pitch: 90, across: true, cover: 0x2b2d31, lid: 0xb9bec4 }); b.radiator(-1620, 540, 660); b.airbox(-430, 630, -1200, 118, 140); b.tube(0x24272a, 36, [[-350, 630, -1200], [-250, 656, -1300], [-180, 650, -1350]]); b.battery(440, 670, -980); b.tank(500, 630, -1320, 58, 58, 0xd8d6c8); b.tank(300, 730, -940, 44, 48, 0x2a2d30); b.pod(0xb9bec4, 40, 600, -1420, 200, 56, 66, .4) } },
}
