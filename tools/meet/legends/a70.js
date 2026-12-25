// Toyota Supra 2.5 GT Twin Turbo R JZA70, 1990. Sizes from Toyota's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { retractable } from '@apex/bodies/lamp-wells.js'
import { form } from './form.js'
import { skirt, blade, corner, ledge, rings } from './kit.js'
const { sin, PI, abs } = Math
const headlamps = retractable({ start: -2110, rear: -1720, inner: z => 402 - 16 * smooth((z + 2110) / 390), outer: z => 716 + 14 * smooth((z + 2110) / 620) + 6 * smooth((z + 1500) / 560), end: 736, fillet: 20, axisY: -12, axisZ: -40, angle: .78, pad: [14, 12, 6, 6], box: [556, 250, 170, 240, 490],
  optic(view, { M, low }) { for (const [m, w, h, r, d] of [[0x17171b, 256, 164, 16, 3], [0x070808, 234, 138, 14, 6], [M.metal, 222, 132, 22, 9], [M.bright, 212, 122, 18, 11], [M.head, 204, 114, 16, 13]]) view.fill(m, rect(0, 0, w, h), r, d); if (!low) { for (let j = -17; j <= 17; j++) view.line(M.metal, [[5.6 * j, -53], [5.6 * j, 53]], 2, 15); view.fill(M.coverGlass, rect(0, 0, 208, 120), 16, 16) } } })
const shape = form({ L: 4620, base: 2595, over: 985,
  top: [[-2220, 636], [-2120, 680], [-1900, 742], [-1650, 794], [-1325, 850], [-1000, 886], [-780, 904], [-300, 918], [200, 932], [700, 946], [1270, 962], [1700, 966], [1950, 960], [2120, 944], [2230, 918]],
  side: [[-2220, 592], [-1950, 692], [-1650, 754], [-1325, 800], [-900, 832], [-300, 856], [300, 876], [900, 896], [1270, 904], [1700, 902], [2000, 888], [2230, 850]],
  plan: [[-2310, 706], [-2130, 794], [-1800, 846], [-1325, 872], [-850, 858], [-200, 852], [500, 858], [1270, 872], [1700, 860], [2050, 820], [2310, 756]],
  sill: [[-2310, 200], [-1720, 192], [-900, 190], [860, 192], [1650, 232], [1830, 258], [2310, 296]],
  nose: [[186, -2230], [236, -2280], [330, -2292], [440, -2306], [500, -2310], [548, -2296], [590, -2262], [640, -2180], [680, -2080]],
  tail: [[268, 2210], [330, 2260], [430, 2298], [530, 2310], [596, 2300], [640, 2264], [740, 2256], [850, 2246], [920, 2230], [944, 2190]], bend: [[60, 100, 68], [36, 66, 58]] })
export default {
  like: 7, eye: [.355, 1.030, .100],
  data: { make: 'Toyota', name: 'Supra A70 2.5 Twin Turbo R', year: 1990, drive: 'RWD', cc: 2492, mass: 1510, tank: 70,
    meta: ['JP', 'Grand tourer', 'Long-legged straight six', '#15171b', '1JZ-GTE', 'I6', 'twin turbo', 'front', 'RHD', 'double wishbone', 'helical'],
    dimensions: [4620, 1745, 1300, 2595, 1480, 1490], tires: [[225, 50, 16], [225, 50, 16]], wheels: [35, [32, 28], [8, 8.5], 18, 235, 255, 17, 17], brakes: [[302, 25], [291, 20]],
    geom: [.545, .478, .22, 2.05, .62, .92], rc: [750, 7200, .95, 3200, .24], shaft: [[3.251, 1.955, 1.310, 1, .753], 3.727, 3.180, .25],
    dyno: [[750, 140], [1500, 200], [2200, 272], [2800, 320], [3400, 345], [4200, 360], [4800, 363], [5500, 350], [6200, 317], [6800, 282], [7200, 236]],
    setup: [34, 15.6, -1.3, -1.2, 6.0, 33, 40, 2350, 3600, 17, 12, 43, 18, 70, 101, 6, 38, 1, .93], response: [.11, .32, .064, 3000, .05], tuning: [106, 122, 117, 1.25, 1.5, 1.4], options: { gripX: 1.0 }, engine: '1JZ-GTE · 2.5 I6 Twin Turbo' },
  body: { ...shape, ...headlamps.params, crease: true, roll: 8,
    section: [[0, 34], [.07, 14], [.14, 6], [.28, 3], [.42, 1], [.55, 0], [.70, 1], [.84, 6], [.92, 14], [1, 32]],
    sculpt: (z, y, t, [f, r]) => -8 * (bell((z - f) / 380) + bell((z - r) / 400)) * smooth((t - .6) / .26) + 3 * bell((y - lerp(560, 578, (z + 2310) / 4620)) / 9),
    crown: (x, z, r) => z < -760 ? 8 * bell(x / 300) * smooth((-z - 760) / 200) * (1 - r ** 8) : 0,
    boot: [2310, 640, 690], hatch: true, gate: [664, 680],
    doors: [-700, 690], threshold: z => 88 * smooth((z + 840) / 120) * smooth((1020 - z) / 220), cut: (j, v) => j ? 30 * v - 34 * (1 - v) ** 4 + 14 * sin(PI * v) : 34 * (1 - v) ** 4 - 14 * sin(PI * v),
    glass: { foot: [-860, 726, 190], header: [-150, 574, 1240, 66, 30], roof: [[150, 602, 1286, 38, 28], [470, 604, 1294, -2, 28]], back: [720, 588, 1276, -34, 30], heel: [1830, 660, -90],
      post: 62, sail: 480, kick: -60, cRound: 80, rake: 20, b: 40, a: .056, c: .07, top: .925 },
    mirrors: [-470, 946, 36, 90, 62, 72, .5, -46], handles: [[520, 780, 1.04]], cap: [1, 1620, 770, 84, 80, .4], indicator: [-960, 620, 46, 18], plates: [[0, 440, 6], [0, 730, 8]], exhaust: [[560, 240, 56, 2264]],
    badge: 'SUPRA', emblem: '#d9dce0', keepWing: true, optics: [556, 630, 650, 742, 84, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, gate, low, L, doors, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, enamel, bright, signal, coverGlass, stop, head } = M
      headlamps.hardware(g)
      f.hole(reflect([[0, 580], [180, 576], [420, 560], [420, 528], [0, 524]]), 8, { depth: 40, lip: 5, base: 0x141518 }); f.hole(reflect([[0, 394], [560, 388], [530, 286], [0, 274]]), 14, { depth: 90, lip: 8, base: 0x141518 })
      if (!low) { for (const y of [306, 332, 358]) f.line(metal, [[-520, y], [520, y]], 5, -8); for (let j = 0; j < 5; j++) f.line(0x5a5e64, [[-500, 292 + j * 20], [500, 292 + j * 20]], 8, -70); rings(f, metal, 0, 620, 74, 6); f.mark(enamel, 0, 552, 150, 34, 8, true) }
      f.line(trim, [[-830, 470], [830, 470]], 10, 4)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const l = round(P([[432, 524], [432, 566], [600, 566], [746, 552], [746, 514]]), [5, 5, 20, 8, 8]); f.fill(trim, l, 0, 4); f.fill(signal[i], shrink(l, 6), 0, 8); f.fill(trim, P([[566, 380], [566, 306], [676, 312], [690, 376]]), 10, 4); f.fill(metal, P([[574, 372], [574, 314], [668, 319], [680, 369]]), 8, 7); f.fill(head, P([[590, 362], [590, 324], [658, 328], [666, 360]]), 8, 9); f.fill(coverGlass, P([[574, 372], [574, 314], [668, 319], [680, 369]]), 8, 14)
        corner(g, i, -1, [[-L, 514], [-2060, 516], [-2060, 552], [-L, 556]], [[trim, 0, 4], [signal[i], 6, 8]])
        const lens = round(P([[318, 672], [318, 806], [560, 812], [820, 806], [820, 666], [560, 664]]), [12, 12, 40, 6, 6, 40]); r.fill(trim, lens, 0, 4); r.fill(0x5a090e, shrink(lens, 8), 0, 7); r.fill(tail, P([[480, 744], [480, 798], [812, 796], [812, 742]]), 6, 10); r.fill(signal[i], P([[480, 682], [480, 734], [812, 732], [812, 680]]), 6, 10); r.fill(reverse, P([[334, 686], [334, 734], [470, 734], [470, 684]]), 6, 10); r.fill(stop, P([[334, 746], [334, 792], [470, 796], [470, 746]]), 6, 10); r.fill(coverGlass, shrink(lens, 5), 0, 17)
        const back = [[L, 666], [2150, 676], [2090, 692], [2090, 790], [2150, 808], [L, 806]]; corner(g, i, 1, back, [[trim, 0, 4], [tail, 8, 7], ...(low ? [] : [[coverGlass, 4, 11]])]); r.line(trim, P([[0, 620], [820, 620]]), 24, 4)
        // the rubbing strip that runs round the whole car
        for (const [q, z0, z1] of [[b, -2200, -1760], [b, -900, -706], [doors[i][0], -690, 678], [b, 702, 850], [b, 1700, 2230]]) sideTools(i, q).line(trim, [[z0, 580 + z0 * .008], [z1, 580 + z1 * .008]], 30, 6)
        if (!low) { skirt(g, i, s, paint, -930, 870, 164, 262, 18, 30)
          lid.patch(paint, 8, 10, (u, v) => { const a = lerp(2010, 2080, v), c = lerp(2210, 2250, v); return [s * (700 + 4 * v), lerp(936, 1036, v), lerp(a, c, u)] }, null, s > 0); lid.patch(paint, 8, 10, (u, v) => { const a = lerp(2010, 2080, v), c = lerp(2210, 2250, v); return [s * (650 + 10 * v), lerp(936, 1036, v), lerp(a, c, u)] }, null, s < 0) } }
      r.fill(trim, rect(0, 738, 620, 144), 6, 5); f.fill(trim, reflect([[0, 236], [620, 246], [780, 264], [772, 214], [0, 186]]), 10, 16); r.fill(trim, reflect([[0, 330], [420, 330], [470, 300], [460, 264], [0, 258]]), 12, 4)
      blade(lid, paint, trim, (t, v) => [t * 716, 1028 + 10 * sin(PI * v) + 16 * v - 10 * t * t, 2084 + 170 * v - 30 * t * t], (t, v) => 9 + 16 * sin(PI * smooth(v))); lid.pod(stop, 0, 1022, 2230, 130, 7, 8, .4)
      ledge(b, trim, -830, -470, 900, 812, 690, 668, 170); if (!low) { gate.mark(enamel, -520, 880, 160, 38, 7); wiper(g, 0, .12, .5, .14) }
    },
    engine(b) { inline(b, { x: 10, y: 745, z: -1330, n: 6, pitch: 86, cover: 0x2b2e33, lid: 0x15171a, code: 'TOYOTA', flow: -1 }); b.radiator(-2060, 640, 720); b.pod(0x8d8478, 246, 640, -1430, 66, 62, 66, .4); b.pod(0x8d8478, 246, 640, -1230, 66, 62, 66, .4); b.tube(0xb9bec4, 32, [[250, 640, -1560], [270, 600, -1760], [240, 520, -1900]]); b.tube(0xb9bec4, 34, [[-260, 520, -1900], [-290, 640, -1740], [-250, 670, -1580]]); b.airbox(430, 700, -1640, 120, 150); b.tube(0x1d1f23, 40, [[330, 700, -1640], [300, 700, -1500], [250, 680, -1440]]); b.battery(-450, 700, -1660); b.tank(470, 760, -1040, 58, 58, 0xd8d6c8); b.tank(-460, 740, -1060, 60, 58, 0x2a2d30); b.tube(0xc4c8cc, 15, [[-560, 790, -1210], [0, 830, -1090], [560, 790, -1210]]) } },
}
