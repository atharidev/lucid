// Toyota 2000GT MF10, 1967. Sizes from Toyota's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { retractable } from '@apex/bodies/lamp-wells.js'
import { form } from './form.js'
import { corner, ledge, bar } from './kit.js'
const { sin, cos, PI } = Math
const headlamps = retractable({ start: -1880, rear: -1640, inner: z => 408 + 10 * smooth((z + 1880) / 240), outer: z => 636 + 12 * smooth((z + 1880) / 500), end: 690, fillet: 40, axisY: -12, axisZ: -40, angle: .82, pad: [12, 10, 6, 6], box: [526, 200, 150, 200, 440],
  optic(view, { M, low }) { for (const [m, w, h, r, d] of [[0x17171b, 196, 156, 40, 3], [0x070808, 178, 138, 36, 6]]) view.fill(m, rect(0, 0, w, h), r, d); view.circle(M.metal, 0, 0, 66, 66, 9); view.circle(M.bright, 0, 0, 60, 60, 11); view.circle(M.head, 0, 0, 48, 48, 13); if (!low) view.circle(M.coverGlass, 0, 0, 61, 61, 16) } })
const shape = form({ L: 4175, base: 2330, over: 880,
  top: [[-2000, 590], [-1880, 640], [-1650, 696], [-1400, 738], [-1207, 764], [-900, 792], [-600, 812], [-400, 822], [100, 836], [600, 858], [1100, 878], [1450, 872], [1700, 842], [1900, 800], [2000, 766]],
  side: [[-2000, 556], [-1850, 624], [-1600, 684], [-1400, 712], [-1207, 726], [-900, 724], [-400, 712], [100, 716], [600, 752], [900, 786], [1123, 800], [1400, 788], [1700, 742], [2000, 676]],
  plan: [[-2087, 540], [-2000, 632], [-1800, 718], [-1500, 776], [-1207, 796], [-700, 782], [-200, 770], [300, 776], [800, 794], [1123, 800], [1450, 780], [1800, 712], [2087, 584]],
  sill: [[-2087, 330], [-1700, 236], [-900, 186], [750, 186], [1400, 250], [1750, 330], [2087, 412]],
  nose: [[312, -1990], [380, -2052], [450, -2084], [510, -2087], [560, -2070], [600, -2020], [640, -1930]],
  tail: [[400, 1990], [460, 2056], [530, 2085], [590, 2087], [660, 2070], [730, 2030], [780, 1960]], bend: [[76, 120, 80], [70, 116, 82]] })
export default {
  like: 12, eye: [.320, .932, .420],
  data: { make: 'Toyota', name: '2000GT', year: 1967, drive: 'RWD', cc: 1988, mass: 1120, tank: 60,
    meta: ['JP', 'Classic coupe', 'Hand-built grand tourer', '#e9e8e1', '3M', 'I6', 'NA', 'front', 'RHD', 'double wishbone', 'plate'],
    dimensions: [4175, 1600, 1160, 2330, 1300, 1300], tires: [[185, 65, 15], [195, 65, 15]], wheels: [32, [14, 10], [5.5, 6], 15, 170, 180, 15, 15], brakes: [[280, 13], [267, 13]],
    geom: [.480, .440, .165, 1.38, .52, .90], rc: [800, 7200, 0, 0, 0], shaft: [[3.143, 1.636, 1.179, 1, .844], 4.375, 3.238, .27],
    dyno: [[800, 104], [1800, 134], [2800, 158], [3800, 174], [5000, 182], [5800, 178], [6400, 168], [6800, 156], [7200, 136]],
    setup: [34, 17, -.6, -.6, 5, 22, 24, 1600, 2300, 13, 8, 47, 18, 62, 92, 4, 35, 1, .86], response: [.15, .28, .064, 3000, .052], tuning: [107, 126, 118], options: { gripX: .95 }, engine: '3M · 2.0 I6 twin cam' },
  body: { ...shape, ...headlamps.params, crease: true, roll: 12,
    section: [[0, 62], [.08, 32], [.17, 15], [.30, 5], [.44, 1], [.56, 0], [.70, 5], [.83, 20], [.92, 36], [1, 60]],
    sculpt: () => 0, crown: (x, z, r) => z < -500 ? 16 * bell(x / 230) * smooth((z + 1950) / 500) * (1 - r ** 8) : 0,
    boot: [2087, 500, 560], hatch: true, gate: [520, 600],
    doors: [-290, 700], threshold: z => 66 * smooth((z + 450) / 120) * smooth((860 - z) / 200), cut: (j, v) => j ? 40 * v - 20 * (1 - v) ** 4 : 30 * (1 - v) ** 4,
    glass: { foot: [-470, 640, 210], header: [90, 520, 1100, 70, 30], roof: [[280, 536, 1148, 36, 26], [470, 530, 1158, -4, 26]], back: [700, 510, 1130, -40, 32], heel: [1470, 500, -110],
      post: 38, sail: 350, kick: -10, cRound: 110, rake: 24, b: 44, a: .070, c: .08, top: .90, frameless: false },
    mirrors: [-1140, 868, 60, 36, 40, 44, .5, -30], handles: [[600, 660, 1]], cap: [-1, 1500, 726, 74, 74, .4], indicator: [-1900, 500, 36, 20], plates: [[0, 360, 10], [0, 560, 14]], exhaust: [[-70, 262, 34, 2080], [70, 262, 34, 2080]],
    badge: '2000GT', emblem: '#b5161c', keepWing: true, optics: [500, 620, 470, 550, 90, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, gate, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, enamel, bright, signal, coverGlass, stop } = M
      headlamps.hardware(g)
      // wide mouth with one bar and the three-cornered shield
      for (const s of sides) f.line(metal, mirror([[0, 546], [316, 546], [316, 418], [256, 398], [0, 392]], s), 9, 5); f.hole(reflect([[0, 538], [308, 538], [308, 426], [254, 408], [0, 402]]), 12, { depth: 70, lip: 5, base: 0x0e0f11 }); f.line(metal, [[-300, 486], [300, 486]], 9, -12); f.line(metal, [[-60, 508], [0, 456], [60, 508]], 7, -8); if (!low) for (let k = 0; k < 4; k++) f.line(0x3e4247, [[-290, 426 + k * 30], [290, 426 + k * 30]], 5, -40)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // large driving lamp under glass beside the mouth
        const cover = round(P([[330, 410], [330, 556], [440, 562], [520, 540], [540, 470], [500, 414], [420, 402]]), 40); f.fill(metal, cover, 0, 4); f.fill(0x15161a, shrink(cover, 8), 0, 6); f.circle(metal, s * 432, 482, 64, 64, 8); f.circle(bright, s * 432, 482, 57, 57, 10); if (!low) for (let k = -3; k < 4; k++) { const h = 52 * (1 - (k / 4) ** 2) ** .5; f.line(metal, [[s * 432 + k * 14, 482 - h], [s * 432 + k * 14, 482 + h]], 1.6, 13) } f.fill(coverGlass, shrink(cover, 6), 0, 17)
        corner(g, i, -1, [[-2010, 500], [-1690, 512], [-1690, 448], [-2010, 430]], [[metal, 0, 12], [signal[i], 16, 16]])
        // two round lamps in one bright plate, short upright bumpers beside the number
        const plate = round(P([[232, 500], [232, 660], [540, 654], [540, 506]]), 40); r.fill(0x8d9196, plate, 0, 6); r.fill(metal, shrink(plate, 7), 0, 9); for (const [x, m] of [[314, reverse], [460, stop]]) { r.circle(metal, s * x, 580, 64, 64, 12); r.circle(m, s * x, 580, 56, 56, 14); r.circle(m === stop ? tail : bright, s * x, 580, 24, 24, 17) } r.circle(coverGlass, s * 460, 580, 57, 57, 19)
        r.fill(metal, round(P([[176, 470], [176, 668], [222, 668], [222, 470]]), 14), 0, 44); corner(g, i, 1, [[1860, 560], [1720, 560], [1720, 520], [1860, 520]], [[metal, 0, 6], [signal[i], 7, 10]])
        if (!low) { const S = sideTools(i, b); S.line(trim, [[-820, 640], [-440, 640], [-440, 330], [-820, 330], [-820, 640]], 3, 2.5); S.fill(metal, [[-640, 596], [-600, 596], [-620, 566]], 2, 6); const p = g.flank(s, 1200, 768, 5); b.pod(metal, p[0], p[1], p[2], 8, 26, 44, .8) } }
      r.fill(0x121315, rect(0, 566, 336, 180), 8, 4); if (!low) { gate.mark(enamel, 270, 724, 150, 30, 8); gate.circle(metal, 0, 690, 15, 15, 6) }
      ledge(b, trim, -440, -120, 812, 722, 600, 590, 180)
    },
    engine(b) {
      // 3M: Yamaha's twin-cam head on the straight six, three twin carburettors
      inline(b, { x: 0, y: 660, z: -930, n: 6, pitch: 84, cover: 0x2a2c30, lid: 0xb9bcbe, code: 'TOYOTA', cables: true, flow: 1 }); for (let k = 0; k < 6; k++) { const z = -930 + (k - 2.5) * 84; b.tube(0xd6d8da, 20, [[170, 600, z], [240, 612, z], [286, 620, z]]); b.tube(0xb4b7ba, 18, [[-140, 566, z], [-220, 548, z], [-240, 430, -930 + (k - 2.5) * 42]]) } for (let k = 0; k < 3; k++) b.box(0x8f9498, 236, 606, -930 + (k - 1) * 168, 56, 64, 120)
      b.box(0x1d1f22, 318, 624, -930, 60, 90, 520); b.radiator(-1640, 520, 460); b.battery(-400, 540, -760); b.tank(390, 610, -680, 44, 52, 0xd8d6c8); b.tank(-390, 600, -1300, 46, 50, 0x2a2d30)
    } },
}
