// Toyota GR Supra RZ A90, 2023 with the six-speed manual. Sizes from Toyota's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper, corner as round_ } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { skirt, blade, bowl, corner } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 4380, base: 2470, over: 960,
  top: [[-2080, 744], [-2000, 780], [-1800, 840], [-1500, 892], [-1230, 924], [-900, 942], [-640, 948], [-200, 956], [300, 974], [800, 1008], [1240, 1044], [1600, 1062], [1850, 1060], [2020, 1050], [2090, 1030]],
  side: [[-2080, 716], [-1900, 748], [-1750, 790], [-1560, 856], [-1230, 906], [-800, 896], [-300, 880], [200, 892], [700, 936], [1240, 984], [1600, 972], [1900, 934], [2090, 890]],
  plan: [[-2190, 660], [-2000, 810], [-1700, 898], [-1230, 926], [-750, 900], [-150, 868], [350, 876], [800, 910], [1240, 932], [1600, 908], [1900, 850], [2190, 726]],
  sill: [[-2190, 166], [-1640, 158], [-800, 148], [760, 156], [1560, 214], [1740, 240], [2190, 290]],
  nose: [[140, -2090], [178, -2160], [220, -2172], [330, -2160], [430, -2184], [540, -2190], [640, -2170], [700, -2120], [760, -2050], [820, -1990]],
  tail: [[262, 2060], [330, 2130], [440, 2176], [540, 2190], [640, 2170], [720, 2120], [820, 2090], [920, 2098], [1010, 2120], [1050, 2090]], bend: [[80, 110, 50], [66, 110, 74]] })
export default {
  like: 48, eye: [.360, 1.040, .180],
  data: { make: 'Toyota', name: 'GR Supra RZ A90', year: 2023, drive: 'RWD', cc: 2998, mass: 1520, tank: 52,
    meta: ['JP', 'Sports coupe', 'Short, wide and strong', '#f0b41c', 'B58', 'I6', 'turbo', 'front', 'RHD', 'double joint strut / five link', 'electronic'],
    dimensions: [4380, 1865, 1295, 2470, 1595, 1590], tires: [[255, 35, 19], [275, 35, 19]], wheels: [36, [36, 40], [9, 10], 20, 260, 285, 19, 19], brakes: [[348, 36], [345, 24]],
    geom: [.500, .460, .24, 2.05, .62, 1.00], rc: [700, 7000, 1.1, 1700, .14], shaft: [[4.110, 2.315, 1.542, 1.179, 1, .846], 3.46, 3.727, .19],
    dyno: [[700, 220], [1200, 330], [1800, 500], [3000, 500], [4000, 500], [5000, 500], [5400, 478], [5800, 468], [6200, 420], [6600, 372], [7000, 300]],
    setup: [34, 14.4, -1.5, -1.6, 6.2, 36, 42, 2600, 3900, 19, 14, 40, 14, 76, 104, 8, 38, 1, .96], response: [.14, .28, .052, 1700, .045], tuning: [106, 118, 114, 1.2, 1.4, 1.35], options: { gripX: 1.10, gripY: 1.03 }, engine: 'B58 · 3.0 I6 Turbo' },
  body: { ...shape, roll: 10,
    section: [[0, 40], [.06, 18], [.13, 12], [.24, 16], [.42, 10], [.58, 3], [.72, 0], [.84, 4], [.92, 13], [1, 36]],
    sculpt: (z, y, t, [f, r]) => 34 * bell((z - 40) / 620) * bell((y - lerp(420, 560, smooth((z + 900) / 1800))) / 170) - 22 * (bell((z - f) / 420) + bell((z - r) / 440)) * smooth((t - .56) / .3),
    crown: (x, z, r) => z < -700 ? 16 * bell(x / 190) * smooth((-z - 700) / 260) * smooth((z + 2050) / 400) * (1 - r ** 8) : 0,
    hood: [-2010, 380, 790], boot: [2190, 560, 690], hatch: true, gate: [700, 560],
    doors: [-600, 560], threshold: z => 96 * smooth((z + 740) / 120) * smooth((820 - z) / 220), cut: (j, v) => j ? 60 * v - 30 * (1 - v) ** 4 + 26 * sin(PI * v) : 60 * (1 - v) ** 3 - 26 * sin(PI * v),
    glass: { foot: [-740, 700, 230], header: [0, 536, 1236, 84, 32], roof: [[250, 566, 1278, 44, 30], [520, 570, 1286, 0, 30]], back: [800, 540, 1258, -52, 32], heel: [1660, 560, -130],
      post: 96, sail: 470, kick: 40, cRound: 180, rake: 26, b: 62, a: .062, c: .08, top: .92 },
    mirrors: [-330, 966, 56, 96, 62, 82, .52, -52], blackMirrors: true, handles: [[420, 776, 1.04]], cap: [-1, 1410, 872, 80, 80, .5], indicator: [-1010, 700, 24, 12], plates: [[0, 420, 8], [0, 500, 8]], exhaust: [[-540, 262, 58, 2140], [540, 262, 58, 2140]],
    badge: 'SUPRA', emblem: '#d9dce0', keepWing: true, optics: [600, 660, 720, 800, 96, 78],
    detail(g) {
      const { M, front: f, rear: r, hull: b, bonnet, gate, lid, low, L, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // three mouths: a wide one low in the middle and one under each lamp, joined by the pointed nose
      f.hole(reflect([[0, 446], [330, 470], [420, 440], [386, 236], [0, 220]]), 22, { depth: 100, lip: 10, grill: 18 }); if (!low) 
      f.fill(trim, reflect([[0, 206], [430, 214], [700, 262], [716, 206], [0, 158]]), 14, 14)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // one lens from beside the nose, round the corner and up the wing; it lies on the wing where the nose falls away
        const nose = round_(g, i, -1, b, true), lamp = round([[-290, 568], [-170, 638], [-20, 694], [110, 728], [250, 758], [440, 788], [330, 728], [160, 674], [10, 628], [-150, 574]], [14, 50, 50, 50, 50, 6, 50, 50, 50, 40])
        nose.fill(trim, lamp, 0, 4); nose.fill(0x1d2025, shrink(lamp, 7), 0, 7)
        for (const [x, y] of [[-166, 606], [-80, 640], [6, 672]]) { nose.circle(metal, x, y, 32, 26, 10); nose.circle(head, x, y, 25, 19, 13) } nose.line(head, [[-262, 572], [-150, 584], [10, 640], [160, 688], [330, 740]], 9, 13)
        if (!low) nose.fill(coverGlass, shrink(lamp, 4), 0, 17)
        f.hole(P([[470, 480], [560, 510], [760, 540], [780, 500], [720, 386], [500, 350]]), 20, { depth: 70, lip: 9, base: 0x121316 }); f.fill(signal[i], P([[590, 372], [716, 398], [712, 382], [590, 354]]), 4, 6)
        // thin tail lamp with a hook that runs down to the outlet
        const lens = round(P([[430, 798], [520, 846], [700, 868], [820, 852], [820, 770], [700, 784], [560, 780]]), [12, 40, 40, 6, 6, 40, 50]); r.fill(trim, lens, 0, 4); r.fill(0x32070a, shrink(lens, 6), 0, 7); r.line(tail, P([[470, 806], [560, 836], [700, 850], [806, 838]]), 13, 11); r.line(stop, P([[500, 798], [600, 802], [710, 804], [806, 792]]), 12, 11); r.fill(coverGlass, shrink(lens, 3), 0, 17)
        const back = [[L, 764], [1960, 786], [1820, 832], [1760, 872], [1900, 884], [L, 852]]; corner(g, i, 1, back, [[trim, 0, 4], [tail, 9, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        r.fill(trim, P([[748, 740], [778, 730], [784, 520], [736, 430], [726, 470], [752, 560]]), 8, 5); r.fill(reflector, P([[640, 398], [738, 420], [730, 396], [640, 376]]), 5, 9)
        const side = sideTools(i, b); side.fill(trim, [[-1010, 860], [-880, 866], [-820, 852], [-960, 846]], 6, 5); side.fill(trim, [[690, 420], [830, 760], [850, 740], [750, 420]], 10, 5)
        if (!low) { skirt(g, i, s, trim, -860, 800, 138, 226, 24, 30, 10); bonnet.fill(trim, P([[520, -1240], [640, -1180], [650, -1080], [560, -1130]]), 14, 5) } }
      // ducktail that grows out of the hatch
      lid.patch(paint, 40, 8, (u, v) => { const t = u * 2 - 1, y = 1040 - 60 * t * t; return [t * 690, y + 52 * smooth(v) * (1 - .5 * t ** 4), 1900 + 190 * v - 90 * t * t] }, null, true); lid.patch(trim, 40, 3, (u, v) => { const t = u * 2 - 1, y = 1040 - 60 * t * t; return [t * 690, y + 52 * (1 - .5 * t ** 4) - 60 * v, 2090 - 90 * t * t + 6 * v] })
      lid.pod(stop, 0, 1066, 2092, 120, 6, 8, .4)
      r.fill(trim, reflect([[0, 416], [480, 420], [700, 372], [700, 280], [420, 236], [0, 230]]), 22, 5); r.fill(0x0b0c0e, reflect([[0, 372], [90, 372], [70, 272], [0, 268]]), 10, 12); if (!low) { for (const s of sides) for (const x of [180, 300]) r.fill(trim, rect(s * x, 300, 12, 120), 3, 12); gate.mark(enamel, 0, 776, 240, 60, 7) }
    },
    engine(b) { inline(b, { x: 0, y: 790, z: -1160, n: 6, pitch: 88, cover: 0x1c1e22, lid: 0x24272b, code: '', flow: 1 }); b.pod(0x1a1c20, 0, 800, -1150, 170, 40, 300, .3); b.radiator(-1880, 620, 860); b.pod(0x6b5f55, -250, 700, -1300, 84, 76, 84, .4); b.airbox(-420, 760, -1560, 150, 150); b.tube(0x1d1f23, 46, [[-300, 760, -1500], [-270, 760, -1400], [-250, 720, -1340]]); b.battery(460, 720, -1500); b.tank(500, 780, -1060, 60, 60, 0xd8d6c8); b.tank(-480, 780, -1000, 62, 58, 0x2a2d30); b.tube(0x24272b, 22, [[-600, 850, -1080], [-200, 870, -860], [200, 870, -860], [600, 850, -1080]]); b.tube(0x24272b, 18, [[-560, 850, -1200], [-300, 780, -1760]]); b.tube(0x24272b, 18, [[560, 850, -1200], [300, 780, -1760]]) } },
}
