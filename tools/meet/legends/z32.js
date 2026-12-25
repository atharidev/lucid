// Nissan Fairlady Z 300ZX Twin Turbo Z32, 1989. Sizes from Nissan's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wiper } from '@apex/bodies/fixtures.js'
import { form } from './form.js'
import { skirt, blade, corner, ledge } from './kit.js'
const { sin, PI } = Math
const shape = form({ L: 4310, base: 2450, over: 940,
  top: [[-2060, 604], [-1950, 662], [-1750, 722], [-1500, 776], [-1215, 822], [-950, 854], [-760, 872], [-300, 886], [300, 902], [900, 920], [1400, 934], [1700, 938], [1900, 930], [2040, 908]],
  side: [[-2060, 548], [-1900, 640], [-1600, 724], [-1215, 778], [-800, 798], [-300, 810], [300, 824], [900, 846], [1235, 862], [1600, 868], [1900, 858], [2040, 832]],
  plan: [[-2155, 640], [-2050, 740], [-1850, 824], [-1600, 868], [-1215, 892], [-700, 884], [0, 880], [700, 886], [1235, 895], [1600, 878], [1900, 838], [2155, 742]],
  sill: [[-2155, 200], [-1650, 186], [-800, 184], [800, 186], [1550, 224], [2155, 300]],
  nose: [[180, -2076], [240, -2122], [330, -2142], [440, -2155], [520, -2150], [570, -2122], [620, -2050], [670, -1930]],
  tail: [[280, 2060], [340, 2110], [440, 2150], [540, 2155], [620, 2136], [720, 2110], [820, 2086], [880, 2062], [915, 2010]], bend: [[76, 124, 84], [44, 84, 72]] })
export default {
  like: 4, eye: [.365, 1.010, .150],
  data: { make: 'Nissan', name: 'Fairlady Z Z32 Twin Turbo', year: 1989, drive: 'RWD', cc: 2960, mass: 1510, tank: 72,
    meta: ['JP', 'Coupe', 'Wide and low twin-turbo V6', '#7a0f18', 'VG30DETT', 'V6', 'turbo', 'front', 'RHD', 'multilink / multilink', 'viscous'],
    dimensions: [4310, 1790, 1250, 2450, 1500, 1540], tires: [[235, 45, 17], [255, 40, 17]], wheels: [38, [30, 24], [8.5, 9.5], 17, 235, 255, 17, 17], brakes: [[280, 30], [297, 18]],
    geom: [.550, .462, .215, 2.05, .62, .82], rc: [750, 7200, .82, 3000, .24], shaft: [[3.214, 1.925, 1.302, 1, .752], 3.692, 3.369, .23],
    dyno: [[750, 170], [1500, 246], [2200, 330], [2800, 384], [3600, 400], [4800, 394], [5600, 372], [6400, 338], [6800, 306], [7200, 256]],
    setup: [38, 15.8, -1.1, -1.2, 6, 34, 36, 2320, 3300, 16, 11, 48, 20, 66, 98, 5, 38, 1, .93], response: [.11, .30, .064, 3100, .05], tuning: [106, 124, 118], options: { gripX: 1.01 }, engine: 'VG30DETT · 3.0 V6 Twin Turbo' },
  body: { ...shape, crease: true, roll: 10,
    section: [[0, 44], [.08, 20], [.17, 9], [.30, 3], [.44, 0], [.58, 0], [.72, 3], [.85, 11], [.93, 20], [1, 38]],
    sculpt: (z, y) => -6 * bell((y - 440) / 130) * smooth((z + 900) / 300) * smooth((900 - z) / 300),
    crown: (x, z, r) => z < -760 ? 8 * bell((x - 470) / 60) * (1 - r ** 8) : 0,
    hood: [-1960, 700, 720], boot: [2155, 620, 680], hatch: true, gate: [690, 660],
    doors: [-640, 640], threshold: z => 86 * smooth((z + 800) / 120) * smooth((940 - z) / 220), cut: (j, v) => j ? 46 * v - 30 * (1 - v) ** 4 : 34 * (1 - v) ** 4,
    glass: { foot: [-840, 716, 200], header: [-70, 560, 1186, 66, 30], roof: [[190, 590, 1240, 30, 26], [400, 586, 1246, -4, 26]], back: [640, 566, 1222, -40, 30], heel: [1690, 640, -110],
      post: 44, sail: 470, kick: -30, cRound: 90, rake: 26, b: 34, a: .060, c: .08, top: .93, frameless: true },
    mirrors: [-450, 906, 34, 88, 62, 72, .5, -44], handles: [[520, 730, 1.02]], cap: [-1, 1420, 720, 92, 92, .3], indicator: [-900, 600, 44, 20], plates: [[0, 356, 8], [0, 500, 10]], exhaust: [[-610, 252, 40, 2110], [-520, 252, 40, 2110], [610, 252, 40, 2110], [520, 252, 40, 2110]],
    badge: 'FAIRLADY Z', emblem: '#d9dce0', keepWing: true, optics: [470, 640, 610, 690, 100, 60],
    detail(g) {
      const { M, front: f, rear: r, hull: b, bonnet, lid, gate, low, L } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.hole(reflect([[0, 522], [410, 516], [410, 462], [0, 456]]), 8, { depth: 56, lip: 6, base: 0x111214 }); if (!low) f.line(0x4a4e54, [[-400, 488], [400, 488]], 9, -36)
      f.hole(reflect([[0, 400], [480, 394], [560, 352], [520, 300], [0, 290]]), 14, { depth: 90, lip: 7, base: 0x101113 }); if (!low) for (let j = 0; j < 5; j++) f.line(j % 2 ? 0x83878c : 0x5a5e64, [[-460, 306 + j * 18], [460, 306 + j * 18]], 7, -70)
      f.line(trim, [[-800, 432], [800, 432]], 3, 3); f.circle(metal, 0, 578, 23, 23, 5); f.circle(0x14161a, 0, 578, 18, 18, 7); f.fill(trim, reflect([[0, 244], [640, 252], [780, 272], [770, 218], [0, 186]]), 12, 18)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // wedge lamps lying in the bonnet line
        const lens = round(P([[392, 578], [372, 652], [560, 684], [764, 654], [756, 584], [600, 560]]), [8, 14, 60, 18, 18, 50]); f.fill(trim, lens, 0, 3); f.fill(0x55595e, shrink(lens, 7), 0, 5); for (const x of [478, 632]) { f.fill(metal, round(P([[x - 66, 578], [x - 66, 650], [x + 66, 654], [x + 66, 580]]), 14), 0, 8); f.fill(bright, round(P([[x - 57, 585], [x - 57, 643], [x + 57, 646], [x + 57, 587]]), 12), 0, 10); f.circle(head, s * x, 616, 30, 25, 12) } f.fill(coverGlass, shrink(lens, 5), 0, 17)
        f.fill(trim, P([[436, 456], [436, 520], [748, 514], [744, 454]]), 8, 4); f.fill(bright, P([[446, 463], [446, 512], [560, 510], [560, 462]]), 6, 8); f.fill(signal[i], P([[572, 462], [572, 510], [738, 507], [735, 461]]), 6, 8); f.fill(coverGlass, P([[442, 459], [442, 517], [743, 511], [740, 457]]), 7, 13)
        corner(g, i, -1, [[-L, 514], [-1960, 508], [-1960, 458], [-L, 454]], [[trim, 0, 4], [signal[i], 7, 8]])
        const back = round(P([[196, 656], [196, 806], [748, 806], [770, 784], [770, 662]]), [4, 4, 20, 20, 14]); r.fill(0x0d0e10, back, 0, 5); for (const [y, m] of [[770, tail], [732, stop], [694, signal[i]]]) { r.fill(m, P([[352, y - 13], [352, y + 13], [752, y + 13], [752, y - 13]]), 7, 9) } r.fill(reverse, P([[212, 684], [212, 706], [336, 706], [336, 684]]), 8, 9); r.fill(coverGlass, shrink(back, 5), 0, 15)
        corner(g, i, 1, [[L, 664], [2040, 676], [2040, 786], [L, 802]], [[0x0d0e10, 0, 5], [tail, 16, 8]]); corner(g, i, 1, [[2010, 540], [1900, 540], [1900, 506], [2010, 506]], [[trim, 0, 4], [tail, 5, 8]])
        r.line(trim, P([[0, 566], [810, 566]]), 4, 3); if (!low) skirt(g, i, s, paint, -840, 850, 170, 264, 16, 24) }
      r.fill(0x0d0e10, rect(0, 731, 420, 150), 4, 5); if (!low) gate.mark(enamel, 0, 736, 260, 40, 12); r.fill(trim, reflect([[0, 326], [420, 326], [470, 296], [460, 266], [0, 262]]), 12, 4)
      blade(lid, paint, trim, (t, v) => [t * 690, 962 + 40 * smooth(v) - 22 * t * t, 1800 + 230 * v - 46 * t * t], (t, v) => 24 + 14 * sin(PI * v)); lid.pod(stop, 0, 990, 2032, 84, 11, 8, .4)
      ledge(b, trim, -820, -470, 868, 778, 690, 670, 180); if (!low) wiper(g, .1, .12, .5, .16)
    },
    engine(b) {
      // VG30DETT: crossed intake pipes over two banks, a turbo low at each side
      b.pod(0x54585c, 0, 480, -1180, 240, 170, 260, .35); for (const s of sides) { b.pod(0xa9adb1, s * 236, 640, -1180, 92, 58, 262, .3); b.pod(0x2a2d31, s * 246, 684, -1180, 52, 20, 236, .3); for (let k = 0; k < 3; k++) { const z = -1180 + (k - 1) * 150; b.tube(0xc2c6ca, 26, [[s * 176, 650, z], [s * 110, 716, z], [0, 738, z], [-s * 60, 744, z]]) } b.tube(0xc2c6ca, 34, [[s * 90, 746, -1400], [s * 96, 760, -1180], [s * 90, 746, -960]]); b.pod(0x8d8478, s * 330, 500, -1060, 64, 66, 70, .4); b.tube(0xb9bec4, 30, [[s * 110, 740, -1420], [s * 180, 690, -1560], [s * 420, 560, -1680]]) }
      b.radiator(-1800, 590, 640); b.airbox(-470, 630, -1540, 110, 120); b.battery(450, 640, -980); b.tank(470, 690, -1340, 50, 58, 0xd8d6c8); b.tank(-470, 690, -940, 54, 52, 0x2a2d30); b.tube(0xb9bcbf, 15, [[-560, 756, -1120], [-250, 796, -930], [250, 796, -930], [560, 756, -1120]])
    } },
}
