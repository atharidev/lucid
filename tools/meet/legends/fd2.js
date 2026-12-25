// Honda Civic Type R FD2, 2008 four-door. Sizes and outline from Honda's specification sheet and dimension drawings.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { aitch, skirt, blade, bowl, corner } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 4540, base: 2700, over: 910,
  top: [[-2180, 636], [-2130, 684], [-2050, 744], [-1900, 814], [-1700, 866], [-1500, 906], [-1360, 922], [-1000, 926], [-350, 936], [0, 946], [600, 976], [1100, 1012], [1500, 1048], [1760, 1062], [1950, 1042], [2150, 1016]],
  side: [[-2180, 628], [-2000, 702], [-1800, 756], [-1360, 820], [-1000, 852], [-500, 876], [0, 894], [600, 922], [1100, 944], [1600, 964], [2000, 958], [2150, 926]],
  plan: [[-2270, 744], [-2100, 816], [-1800, 864], [-1360, 884], [-900, 872], [0, 870], [900, 874], [1340, 885], [1750, 862], [2050, 816], [2270, 748]],
  sill: [[-2270, 186], [-1740, 176], [-1000, 170], [970, 186], [1720, 236], [1950, 262], [2270, 300]],
  nose: [[182, -2140], [215, -2246], [232, -2256], [270, -2186], [410, -2200], [432, -2268], [490, -2268], [545, -2216], [640, -2180], [684, -2130], [750, -2046]],
  tail: [[270, 2156], [310, 2196], [400, 2262], [440, 2270], [580, 2268], [612, 2232], [660, 2180], [740, 2162], [900, 2162], [1000, 2168], [1018, 2150]], bend: [[44, 78, 64], [36, 68, 62]] })
export default {
  like: 13, eye: [.355, 1.104, .062],
  data: { make: 'Honda', name: 'Civic Type R FD2', year: 2008, drive: 'FWD', cc: 1998, mass: 1260, tank: 50,
    meta: ['JP', 'Sports saloon', 'Stiff and precise', '#f1efe6', 'K20A', 'I4', 'NA', 'front', 'RHD', 'strut / multi-link', 'helical'],
    dimensions: [4540, 1770, 1430, 2700, 1505, 1515], tires: [[225, 40, 18], [225, 40, 18]], wheels: [36, [60, 60], [7.5, 7.5], 19, 215, 255, 18, 18], brakes: [[320, 28], [282, 9]],
    geom: [.620, .490, .150, 1.62, .66, .915], rc: [850, 8400, 0, 0, 0], shaft: [[3.266, 2.130, 1.517, 1.147, .921, .738], 5.062, 3.583, .17],
    dyno: [[850, 110], [2000, 164], [3000, 190], [4000, 202], [5000, 206], [5600, 211], [6100, 215], [7000, 210], [7500, 204], [8000, 197], [8400, 178]],
    setup: [38.5, 17.0, -.95, -1.15, 3.2, 34, 45, 2350, 3400, 18, 19, 42, 6, 73, 98, 3, 38, 1, .95], response: [.19, .24, .050, 2900, .047], tuning: [106, 137, 121], options: { gripX: 1.09, highCam: 5400 }, engine: 'K20A · 2.0 I4 i-VTEC' },
  body: { ...shape,
    section: [[0, 36], [.07, 16], [.14, 9], [.24, 9], [.42, 3], [.60, 0], [.76, 0], [.86, 6], [.93, 14], [1, 28]],
    sculpt: (z, y) => -4 * bell((y - lerp(800, 926, smooth((z + 1500) / 2900))) / 15) * smooth((z + 1600) / 260),
    crown: (x, z, r) => z < -1000 ? 11 * bell((x - lerp(620, 380, smooth((-z - 1350) / 750))) / 48) * (1 - r ** 8) : 0,
    hood: [-2136, 380, 690], boot: [2270, 592, 596], gate: [596, 500],
    doors: [-905, 215, 1250], threshold: z => 100 * smooth((z + 1000) / 120) * smooth((1010 - z) / 260), cut: (j, v) => j === 0 ? 40 * (1 - v) ** 5 - 22 * sin(PI * v) + 34 * v ** 6 : j === 1 ? 14 * (1 - v) ** 4 - 8 * sin(PI * v) : -470 * (1 - v) ** 1.12,
    glass: { foot: [-1330, 716, 240], header: [-382, 586, 1344, 74, 34], roof: [[-60, 606, 1404, 44, 32], [400, 612, 1433, 6, 30], [850, 606, 1411, -20, 30]], back: [1140, 588, 1350, -60, 28], heel: [1790, 640, -110],
      post: 48, sail: 190, kick: -100, cRound: 340, divider: 176, rake: 92, b: 56, a: .056, c: .08, top: .925 },
    mirrors: [-690, 972, 50, 96, 66, 72, .55, -44], handles: [[70, 834, 1.05], [956, 872, 1.05]], cap: [-1, 1395, 884, 72, 72, .98], indicator: [-1006, 680, 34, 15], plates: [[0, 462, 8], [0, 766, -20, 1, true]], exhaust: [[462, 258, 46, 2190]],
    badge: 'TYPE R', emblem: '#ce2522', keepWing: true, optics: [690, 640, 700, 800, 84, 76],
    detail(g) {
      const { M, front: f, rear: r, hull: b, gate, lid, low, L, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // black mesh between the lamps, trapezoid mouth and two hooded pockets
      f.hole(reflect([[0, 660], [420, 656], [440, 640], [380, 588], [200, 556], [0, 544]]), 10, { depth: 46, lip: 6, grill: -14 })
      f.hole(reflect([[0, 428], [352, 428], [374, 408], [408, 262], [0, 256]]), 12, { depth: 90, lip: 8, grill: 22 })
      if (!low) { aitch(f, M, 0, 606, 82, 14, 0xa4151a); f.mark(enamel, -270, 612, 116, 40, 8, true) }
      f.line(trim, [[-780, 236], [780, 236]], 6, 4)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[446, 582], [506, 684], [640, 712], [800, 742], [836, 716], [824, 604], [700, 574], [580, 586]]), [10, 22, 60, 24, 24, 34, 44, 40])
        f.fill(trim, lamp, 0, 4); f.fill(bright, shrink(lamp, 6), 0, 7); f.fill(0x1f2226, shrink(lamp, 12), 0, 9)
        bowl(f, M, s * 696, 650, 50, true); bowl(f, M, s * 552, 640, 37, false); f.fill(signal[i], P([[778, 718], [812, 722], [806, 632], [780, 622]]), 8, 12); f.fill(coverGlass, shrink(lamp, 3), 0, 21)
        const tip = [[-L, 582], [-2010, 566], [-1900, 584], [-1690, 708], [-1690, 740], [-1780, 748], [-L, 716]]; corner(g, i, -1, tip, [[trim, 0, 4], [bright, 8, 6], ...(low ? [] : [[coverGlass, 4, 11]])])
        f.hole(P([[478, 408], [726, 416], [742, 396], [704, 326], [516, 308]]), 18, { depth: 56, lip: 7, grill: 24 })
        // tail lamp with a wavy lower light bar
        const lens = round(P([[326, 734], [384, 852], [500, 884], [640, 886], [800, 850], [800, 732]]), [10, 24, 50, 50, 10, 10]); r.fill(trim, lens, 0, 4); r.fill(tail, shrink(lens, 7), 0, 7)
        r.fill(bright, P([[356, 742], [372, 778], [600, 778], [600, 742]]), 8, 9); r.fill(reverse, P([[364, 748], [376, 772], [480, 772], [480, 748]]), 5, 11); r.fill(signal[i], P([[486, 748], [486, 772], [594, 772], [594, 748]]), 5, 11)
        for (const x of [468, 562, 672]) { r.circle(metal, s * x, 824, 38, 32, 10); r.circle(stop, s * x, 824, 33, 27, 12) } r.fill(coverGlass, shrink(lens, 4), 0, 17)
        const back = [[L, 728], [1940, 736], [1948, 812], [2040, 900], [2092, 916], [L, 880]]; corner(g, i, 1, back, [[trim, 0, 4], [tail, 8, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        r.fill(reflector, P([[660, 440], [780, 446], [780, 420], [660, 414]]), 6, 5)
        if (!low) { skirt(g, i, s, paint, -1000, 972, 168, 262, 17, 60); sideTools(i, b).mark(enamel, 868, 330, 186, 56, 18, s === 1); 
          for (const q of [1, 0]) lid.patch(paint, 14, 12, (u, v) => { const y = lerp(1050 - 30 * u, 1226 + 16 * u, v), a = 1846 + 206 * smooth(v * 1.02), c = 2092 + 140 * v; return [s * (q ? 646 - 60 * v + 12 * sin(PI * u) * (1 - v) : 620 - 52 * v - 6 * sin(PI * u)), y, lerp(a, c, u)] }, null, q ? s > 0 : s < 0) } }
      blade(lid, paint, trim, (t, v) => [t * 588, 1236 + 5 * sin(PI * v) - 26 * t * t + 12 * v, 2050 + 184 * v - 14 * t * t], (t, v) => 8 + 14 * sin(PI * smooth(v)))
      lid.pod(stop, 0, 1078, 2040, 130, 14, 12, .4)
      r.fill(trim, reflect([[0, 390], [470, 388], [560, 350], [628, 250], [0, 246]]), 16, 4); r.line(trim, [[-780, 566], [780, 566]], 5, 3)
      if (!low) { for (let k = -3; k < 4; k++) r.fill(trim, rect(k * 88, 300, 9, 96), 2, 10); aitch(gate, M, 0, 902, 68, 9, 0xa4151a); gate.mark(enamel, 440, 950, 150, 48, 8); gate.mark(enamel, -440, 950, 130, 36, 8) }
    },
    engine(b) { inline(b, { x: 40, y: 748, z: -1500, n: 4, pitch: 96, across: true, cover: 0xb3222a, lid: 0xb9bec4 }); b.radiator(-1960, 640, 740); b.airbox(-430, 710, -1420, 118, 150); b.tube(0x24272a, 42, [[-350, 710, -1420], [-250, 730, -1530], [-190, 710, -1590]]); b.battery(440, 740, -1250); b.tank(500, 716, -1580, 62, 62, 0xd8d6c8); b.tank(300, 810, -1220, 46, 50, 0x2a2d30); b.pod(0xb9bec4, 10, 656, -1690, 210, 62, 70, .4) } },
}
