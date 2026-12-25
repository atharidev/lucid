// Honda Beat PP1, 1991. Sizes from Honda's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth, seq } from '@apex/bodies/tooling.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { aitch, blade, corner, ledge } from './kit.js'
const { sin, cos, PI } = Math
const shape = form({ L: 3295, base: 2280, over: 585,
  top: [[-1580, 586], [-1500, 634], [-1350, 690], [-1200, 730], [-1000, 772], [-800, 806], [-640, 824], [-200, 834], [300, 846], [700, 862], [1000, 862], [1250, 846], [1450, 824], [1560, 800]],
  side: [[-1580, 556], [-1450, 618], [-1250, 684], [-1062, 724], [-800, 748], [-300, 764], [300, 784], [800, 802], [1218, 804], [1400, 788], [1560, 754]],
  plan: [[-1647, 560], [-1540, 632], [-1350, 680], [-1062, 697], [-600, 690], [0, 686], [700, 692], [1218, 697], [1420, 680], [1647, 600]],
  sill: [[-1647, 214], [-1380, 206], [-720, 192], [880, 196], [1450, 252], [1647, 296]],
  nose: [[196, -1580], [250, -1628], [340, -1642], [440, -1647], [510, -1636], [560, -1604], [610, -1540], [650, -1440]],
  tail: [[276, 1560], [340, 1616], [440, 1644], [530, 1647], [620, 1628], [700, 1604], [770, 1586], [802, 1540]], bend: [[52, 88, 60], [36, 66, 54]] })
export default {
  like: 1, eye: [.300, .990, .150],
  data: { make: 'Honda', name: 'Beat PP1', year: 1991, drive: 'RWD', cc: 656, mass: 760, tank: 24,
    meta: ['JP', 'Kei roadster', 'Tiny, open, screaming behind you', '#f0c21c', 'E07A', 'I3', 'NA', 'mid', 'RHD', 'strut / strut', 'open'],
    dimensions: [3295, 1395, 1175, 2280, 1210, 1210], tires: [[155, 65, 13], [165, 60, 14]], wheels: [30, [24, 24], [5.5, 6], 14, 165, 175, 14, 15], brakes: [[240, 18], [232, 10]],
    geom: [.430, .420, .090, .72, .50, .86], rc: [950, 9000, 0, 0, 0], shaft: [[3.500, 2.158, 1.520, 1.170, .941], 5.750, 3.500, .19],
    dyno: [[950, 46], [2000, 58], [3500, 70], [5000, 80], [6500, 86], [7400, 88], [8100, 84], [8500, 78], [9000, 66]],
    setup: [37, 14.2, -1.3, -1.5, 6, 24, 28, 1300, 1900, 12, 8, 45, 18, 60, 90, 5, 36, 1, .92], response: [.09, .26, .050, 2700, .05], tuning: [106, 122, 118], options: { gripX: .97 }, engine: 'E07A MTREC · 0.66 I3' },
  body: { ...shape, roll: 8,
    section: [[0, 40], [.08, 17], [.16, 8], [.29, 3], [.43, 0], [.57, 0], [.71, 3], [.84, 11], [.93, 21], [1, 38]],
    sculpt: (z, y) => -20 * bell((z - 596) / 46) * bell((y - 560) / 130), boot: [1560, 480, 540], bulkhead: 520, noTowers: true, bayLabels: ['Front service', 'Engine'],
    hood: [-1520, 470, 560], doors: [-560, 500], threshold: z => 80 * smooth((z + 700) / 110) * smooth((720 - z) / 150), cut: (j, v) => j ? 30 * v : 34 * (1 - v) ** 4,
    glass: { open: true, riser: 40, foot: [-640, 586, 130], header: [-60, 500, 1126, 80, 24], heel: [800, 540, -70], a: .066, vent: 110, windBow: 9, frontRise: 1, frontCurve: 9 },
    mirrors: [-420, 852, 30, 80, 54, 64, .6, -40], handles: [[380, 700, .92]], cap: [-1, 1000, 716, 74, 74, 1], indicator: [-730, 610, 34, 34], plates: [[0, 366, 8], [0, 424, 10]], exhaust: [[-250, 236, 42, 1610]],
    badge: 'BEAT', emblem: '#d9dce0', keepWing: true, optics: [470, 540, 520, 570, 110, 50],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // two flat slots either side of the plate, long lamps wrapped round the corner
      f.hole(reflect([[0, 424], [420, 418], [420, 306], [0, 302]]), 14, { depth: 60, lip: 7, base: 0x101113 }); f.line(paint, [[-426, 364], [426, 364]], 20, 2); f.fill(trim, reflect([[0, 252], [440, 256], [600, 280], [590, 226], [0, 200]]), 10, 12)
      if (!low) aitch(f, M, 0, 538, 44, 7, 0xd9dce0)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[330, 492], [336, 552], [480, 562], [606, 552], [606, 484], [460, 480]]), [10, 14, 40, 6, 6, 30]); f.fill(trim, lamp, 0, 3); f.fill(metal, shrink(lamp, 6), 0, 6); f.fill(bright, P([[352, 502], [356, 540], [500, 546], [500, 496]]), 8, 9); f.circle(head, s * 430, 522, 30, 20, 11); f.fill(signal[i], P([[514, 494], [514, 550], [600, 542], [600, 492]]), 5, 9); f.fill(coverGlass, shrink(lamp, 4), 0, 15)
        corner(g, i, -1, [[-L, 490], [-1430, 520], [-1400, 556], [-1460, 570], [-L, 552]], [[trim, 0, 4], [bright, 7, 6], ...(low ? [] : [[coverGlass, 4, 10]])], 10)
        const lens = round(P([[300, 622], [300, 716], [440, 726], [600, 716], [606, 622]]), [20, 16, 30, 8, 8]); r.fill(trim, lens, 0, 3); r.fill(0x3a0c0e, shrink(lens, 6), 0, 6); r.fill(tail, P([[314, 672], [316, 706], [590, 706], [592, 672]]), 10, 9); r.fill(stop, P([[314, 634], [314, 664], [400, 664], [400, 634]]), 8, 9); r.fill(signal[i], P([[410, 634], [410, 664], [592, 664], [594, 634]]), 6, 9); r.fill(coverGlass, shrink(lens, 4), 0, 15)
        corner(g, i, 1, [[L, 628], [1500, 638], [1460, 670], [1490, 704], [L, 712]], [[trim, 0, 4], [tail, 8, 7], ...(low ? [] : [[coverGlass, 4, 10]])], 10)
        r.hole(P([[250, 500], [540, 494], [540, 424], [250, 424]]), 12, { depth: 36, lip: 6, base: 0x101113 }); r.line(paint, P([[244, 462], [546, 459]]), 13, 2)
        // intake behind the door
        const S = sideTools(i, b); S.fill(0x0d0e10, [[560, 660], [606, 656], [612, 520], [574, 460]], 8, 4)
        if (!low) { r.fill(reverse, P([[560, 340], [560, 376], [600, 374], [600, 340]]), 5, 6); b.tube(trim, 22, seq(14, t => { const a = t * PI; return [s * (296 + 128 * cos(a)), 850 + 116 * sin(a) ** .7, 590] }), 14, 26) } }
      b.patch(0x1b1c1f, 26, 10, (u, v) => { const x = 2 * u - 1; return [x * lerp(520, 490, v), 840 + 44 * sin(PI * v) ** .6 * (1 - x ** 8), lerp(620, 796, v) - 30 * x * x] }, null, true)
      if (!low) aitch(r, M, 0, 668, 54, 8, 0xc4161c); r.fill(trim, reflect([[0, 318], [400, 316], [500, 290], [490, 262], [0, 258]]), 10, 4)
      blade(lid, paint, trim, (t, v) => [t * 560, 836 + 12 * sin(PI * v) + 36 * v - 8 * t * t, 1430 + 140 * v - 60 * t * t], (t, v) => 8 + 12 * sin(PI * smooth(v))); lid.pod(stop, 0, 862, 1560, 74, 8, 7, .4)
      ledge(b, trim, -610, -380, 830, 752, 550, 540, 130)
    },
    frontBay(b) { b.radiator(-1480, 470, 480); b.pod(0x17191b, 0, 460, -1100, 230, 56, 200, .8); b.battery(300, 560, -900); b.tank(-320, 600, -900, 46, 48, 0xd8d6c8) },
    engine(b) {
      inline(b, { x: 40, y: 700, z: 1060, n: 3, pitch: 80, across: true, cover: 0xb5161c, lid: 0x24262a, code: 'HONDA' }); for (let j = 0; j < 3; j++) { b.tube(0xb9bcbf, 22, [[-40 + 80 * j, 700, 1130], [-40 + 80 * j, 716, 1200], [-40 + 80 * j, 680, 1250]]); b.cap(0x24262a, -40 + 80 * j, 700, 1260, 30, 24) }
      b.airbox(-360, 690, 1120, 80, 110); b.tank(360, 720, 1300, 42, 44, 0x2a2d30); b.tube(0x9a8f80, 24, [[40, 600, 980], [40, 480, 960], [-200, 400, 1200]])
    } },
}
