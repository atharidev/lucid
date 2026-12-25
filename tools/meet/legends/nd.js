// Mazda Roadster ND, 2015. Sizes from Mazda's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth, seq } from '@apex/bodies/tooling.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { skirt, corner, ledge } from './kit.js'
const { sin, cos, PI } = Math
const shape = form({ L: 3915, base: 2310, over: 780,
  top: [[-1880, 616], [-1780, 676], [-1600, 744], [-1400, 794], [-1180, 836], [-900, 866], [-600, 886], [-100, 890], [400, 892], [900, 906], [1200, 912], [1500, 896], [1700, 872], [1850, 838]],
  side: [[-1880, 566], [-1700, 680], [-1450, 772], [-1180, 818], [-850, 806], [-400, 788], [100, 784], [500, 806], [850, 842], [1130, 856], [1450, 838], [1700, 798], [1850, 758]],
  plan: [[-1957, 560], [-1850, 688], [-1650, 792], [-1400, 850], [-1177, 867], [-750, 842], [-200, 820], [400, 830], [850, 858], [1133, 867], [1450, 836], [1700, 768], [1957, 628]],
  sill: [[-1957, 212], [-1560, 190], [-800, 180], [740, 182], [1450, 232], [1957, 310]],
  nose: [[190, -1870], [250, -1930], [340, -1950], [430, -1957], [510, -1940], [570, -1900], [620, -1840], [660, -1760]],
  tail: [[286, 1850], [350, 1918], [440, 1952], [530, 1957], [620, 1936], [700, 1910], [780, 1890], [830, 1850]], bend: [[92, 146, 96], [70, 118, 88]] })
export default {
  like: 9, eye: [.350, 1.030, .260],
  data: { make: 'Mazda', name: 'Roadster ND', year: 2015, drive: 'RWD', cc: 1496, mass: 1010, tank: 40,
    meta: ['JP', 'Roadster', 'Light, open, eager', '#a59d8e', 'P5-VP', 'I4', 'NA', 'front', 'RHD', 'double wishbone / multilink', 'Torsen'],
    dimensions: [3915, 1735, 1235, 2310, 1495, 1505], tires: [[195, 50, 16], [205, 45, 17]], wheels: [34, [36, 34], [7, 7.5], 17, 205, 215, 17, 17], brakes: [[258, 22], [255, 10]],
    geom: [.520, .435, .130, 1.16, .54, .88], rc: [800, 7600, 0, 0, 0], shaft: [[5.087, 2.991, 2.035, 1.594, 1.286, 1], 2.866, 4.696, .19],
    dyno: [[800, 104], [1800, 130], [2800, 146], [3800, 158], [4800, 164], [5600, 160], [6400, 154], [7000, 146], [7400, 134], [7600, 122]],
    setup: [37, 14.6, -1.2, -1.6, 6, 26, 30, 1700, 2500, 14, 9, 47, 18, 62, 92, 5, 38, 1, .90], response: [.12, .28, .058, 2900, .05], tuning: [106, 122, 118], options: { gripX: .99 }, engine: 'SKYACTIV-G · 1.5 I4' },
  body: { ...shape, crease: true, roll: 12,
    section: [[0, 60], [.08, 30], [.17, 14], [.30, 5], [.44, 0], [.57, 0], [.70, 5], [.82, 17], [.92, 34], [1, 58]],
    sculpt: (z, y) => -12 * bell((y - 440) / 120) * smooth((z + 850) / 300) * smooth((780 - z) / 300), crown: (x, z, r) => z < -640 ? -8 * bell(x / 260) * (1 - r ** 8) : 0,
    hood: [-1820, 560, 640], boot: [1880, 480, 540],
    doors: [-450, 600], threshold: z => 86 * smooth((z + 620) / 120) * smooth((820 - z) / 160), doorAngle: 1.02, cut: (j, v) => j ? -60 * (1 - v) ** 1.8 : 40 * (1 - v) ** 3,
    glass: { open: true, riser: 44, foot: [-570, 680, 160], header: [40, 566, 1212, 92, 26], heel: [960, 640, -100], a: .064, vent: 120, windBow: 9, frontRise: 1, frontCurve: 9 },
    mirrors: [-300, 890, 40, 90, 60, 70, .6, -44], blackMirrors: true, handles: [[470, 724, 1.02]], cap: [1, 1300, 760, 86, 86, .8], indicator: [-820, 660, 46, 14], plates: [[0, 376, 8], [0, 462, 10]], exhaust: [[420, 246, 42, 1920], [510, 246, 42, 1920]],
    badge: 'ROADSTER', emblem: '#d9dce0', keepWing: true, optics: [560, 600, 570, 620, 130, 50],
    detail(g) {
      const { M, front: f, rear: r, hull: b, low, L, top, flank, lid } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // wide smiling mouth
      f.hole(reflect([[0, 462], [330, 456], [440, 410], [380, 320], [220, 282], [0, 276]]), 30, { depth: 96, lip: 9, base: 0x101113 }); if (!low) for (let j = 0; j < 7; j++) { const y = 300 + j * 23, w = 330 + 70 * sin(j / 6 * PI); f.line(0x34383c, [[-w, y], [w, y]], 5, -60) }
      if (!low) { f.ring(metal, 0, 560, 42, 34, 6, 6); f.line(metal, [[-34, 574], [-12, 566], [0, 548], [12, 566], [34, 574]], 6, 8) } f.fill(trim, reflect([[0, 258], [440, 262], [640, 292], [620, 226], [0, 194]]), 12, 14)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[430, 538], [520, 588], [700, 622], [690, 566], [560, 528]]), [8, 30, 14, 14, 30]); f.fill(0x0c0d0f, lamp, 0, 3); for (const [x, y] of [[520, 556], [590, 572], [648, 588]]) { f.circle(metal, s * x, y, 26, 20, 6); f.circle(head, s * x, y, 19, 14, 8) } f.line(bright, P([[446, 540], [560, 534], [682, 570]]), 6, 9); f.fill(coverGlass, shrink(lamp, 3), 0, 14)
        f.fill(0x101113, P([[500, 400], [640, 440], [660, 400], [560, 340]]), 16, 4); f.fill(signal[i], P([[540, 396], [630, 422], [636, 406], [556, 372]]), 6, 8); corner(g, i, -1, [[-1720, 470], [-1640, 470], [-1640, 434], [-1720, 434]], [[trim, 0, 3], [signal[i], 5, 6]])
        // round lamp with a wedge running into the wing
        const wedge = round(P([[430, 616], [440, 690], [540, 706], [690, 700], [700, 650], [560, 604]]), [24, 26, 40, 8, 8, 40]); r.fill(trim, wedge, 0, 3); r.fill(0x2a090b, shrink(wedge, 6), 0, 6); r.circle(tail, s * 498, 656, 42, 42, 9); r.circle(0x3a0a0d, s * 498, 656, 28, 28, 11); r.circle(stop, s * 498, 656, 20, 20, 13); r.fill(signal[i], P([[556, 660], [556, 692], [684, 690], [688, 664]]), 6, 9); r.fill(reverse, P([[556, 626], [556, 652], [676, 656], [600, 626]]), 6, 9); r.fill(coverGlass, shrink(wedge, 4), 0, 16)
        r.fill(0x141518, P([[500, 350], [660, 390], [660, 360], [540, 316]]), 10, 5); if (!low) { skirt(g, i, s, 0x17181b, -800, 760, 150, 222, 14, 20); b.tube(trim, 26, seq(14, t => { const a = t * PI; return [s * (345 + 150 * cos(a)), 900 + 128 * sin(a) ** .7, 690] }), 14, 28) } }
      // folded roof behind the seats
      b.patch(0x1b1c1f, 30, 10, (u, v) => { const x = 2 * u - 1; return [x * lerp(600, 560, v), 884 + 40 * sin(PI * v) ** .6 * (1 - x ** 8), lerp(716, 940, v) - 40 * x * x] }, null, true)
      if (!low) { r.ring(metal, 0, 734, 40, 32, 6, 6); r.line(metal, [[-32, 747], [-11, 740], [0, 723], [11, 740], [32, 747]], 5, 8); r.mark(enamel, -300, 720, 170, 30, 8) } r.fill(trim, reflect([[0, 336], [360, 334], [420, 296], [410, 262], [0, 258]]), 12, 4)
      b.patch(paint, 40, 6, (u, v) => { const t = 2 * u - 1, z = 1840 - 90 * t * t, p = top(t * 560, z - 40 + 60 * v, 0); return [p[0], p[1] + 16 * smooth(v), p[2]] }, null, true)
      ledge(b, trim, -540, -240, 884, 796, 640, 630, 140)
    },
    engine(b) { inline(b, { x: 0, y: 730, z: -1080, n: 4, pitch: 88, cover: 0x1b1c1f, lid: 0x2c2e33, code: 'SKYACTIV', flow: 1 }); b.radiator(-1640, 560, 600); b.airbox(-360, 660, -1420, 110, 120); b.tube(0x1d1f23, 36, [[-260, 660, -1400], [0, 690, -1400], [190, 680, -1260]]); b.battery(390, 660, -1360); b.tank(410, 730, -820, 50, 54, 0xd8d6c8); b.tank(-400, 720, -820, 50, 50, 0x2a2d30); b.tube(0xc4c8cc, 14, [[-500, 770, -900], [0, 806, -740], [500, 770, -900]]) } },
}
