// Autozam AZ-1, 1992. Sizes from Mazda's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { skirt, blade, bowl, corner, ledge, plate } from './kit.js'
const { sin, PI } = Math
const shape = form({ L: 3295, base: 2235, over: 600,
  top: [[-1580, 560], [-1500, 604], [-1350, 660], [-1200, 700], [-1000, 744], [-800, 780], [-620, 804], [-200, 820], [300, 840], [700, 862], [1000, 872], [1250, 868], [1450, 854], [1560, 830]],
  side: [[-1580, 530], [-1450, 612], [-1250, 676], [-1047, 712], [-750, 732], [-200, 754], [300, 780], [800, 804], [1188, 812], [1400, 800], [1560, 772]],
  plan: [[-1647, 530], [-1540, 612], [-1350, 672], [-1047, 697], [-600, 686], [0, 680], [700, 690], [1188, 697], [1420, 678], [1647, 606]],
  sill: [[-1647, 210], [-1370, 200], [-710, 186], [850, 190], [1450, 244], [1647, 290]],
  nose: [[196, -1580], [250, -1630], [340, -1644], [440, -1647], [500, -1630], [550, -1590], [600, -1510], [640, -1410]],
  tail: [[270, 1560], [340, 1618], [440, 1646], [530, 1647], [620, 1630], [700, 1610], [790, 1590], [832, 1540]], bend: [[56, 94, 64], [38, 70, 56]] })
export default {
  like: 1, eye: [.300, .985, .160],
  data: { make: 'Autozam', name: 'AZ-1', year: 1992, drive: 'RWD', cc: 657, mass: 720, tank: 30,
    meta: ['JP', 'Kei supercar', 'Gullwings in lunchbox size', '#1c4fa0', 'F6A', 'I3', 'turbo', 'mid', 'RHD', 'strut / strut', 'helical'],
    dimensions: [3295, 1395, 1150, 2235, 1200, 1195], tires: [[155, 65, 13], [155, 65, 13]], wheels: [30, [24, 24], [5.5, 6], 14, 165, 175, 14, 14], brakes: [[240, 18], [232, 10]],
    geom: [.440, .410, .085, .68, .50, .86], rc: [950, 9200, .9, 3600, .20], shaft: [[3.818, 2.277, 1.521, 1.030, .864], 5.390, 3.583, .19],
    dyno: [[950, 48], [2000, 68], [3000, 98], [3800, 118], [4800, 122], [5800, 119], [6800, 111], [7800, 100], [8600, 85], [9200, 68]],
    setup: [36, 13.4, -1.3, -1.6, 6, 26, 32, 1300, 1950, 13, 8, 42, 18, 62, 92, 5, 36, 1, .93], response: [.09, .26, .050, 2700, .05], tuning: [106, 122, 118], options: { gripX: .98 }, engine: 'F6A · 0.66 I3 Turbo' },
  body: { ...shape, roll: 8, hinge: { origin: [330, 1118, 60], toward: [330, 1118, 700], angle: 1.22 },
    section: [[0, 40], [.08, 17], [.16, 8], [.29, 3], [.43, 0], [.57, 0], [.71, 3], [.84, 11], [.93, 21], [1, 38]],
    boot: [1560, 480, 540], bulkhead: 540, noTowers: true, bayLabels: ['Front service', 'Engine'],
    hood: [-1480, 460, 560], doors: [-520, 520], threshold: z => 120 * smooth((z + 660) / 100) * smooth((700 - z) / 130), cut: (j, v) => j ? 20 * v : 40 * (1 - v) ** 3,
    glass: { foot: [-640, 584, 170], header: [-60, 478, 1090, 70, 28], roof: [[140, 496, 1140, 30, 24], [360, 498, 1149, -4, 24]], back: [600, 480, 1108, -40, 28], heel: [1000, 540, -70],
      post: 42, sail: 180, kick: -30, cRound: 60, rake: 32, b: 34, a: .062, c: .09, top: .915, frameless: true, carbon: true },
    mirrors: [-430, 840, 34, 78, 56, 64, 1, -40], handles: [[400, 640, .9]], cap: [1, 1180, 720, 70, 70, 1], indicator: [-700, 604, 32, 32], plates: [[0, 370, 8], [0, 432, 10]], exhaust: [[-240, 226, 44, 1610]],
    badge: 'AZ-1', emblem: '#d9dce0', keepWing: true, optics: [440, 560, 540, 600, 80, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, hood, top, lid, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.hole(reflect([[0, 384], [330, 380], [370, 330], [330, 282], [0, 276]]), 16, { depth: 70, lip: 7, base: 0x101113, grill: 18 }); f.fill(trim, reflect([[0, 250], [400, 254], [560, 280], [550, 224], [0, 196]]), 10, 12); f.line(trim, [[-600, 474], [600, 474]], 5, 3)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // round lamps lying back in the nose, amber lamps in the bumper
        f.circle(trim, s * 430, 556, 76, 62, 3); f.circle(metal, s * 430, 556, 68, 55, 6); bowl(f, M, s * 430, 556, 46, true, 8); f.circle(coverGlass, s * 430, 556, 71, 58, 18)
        f.fill(trim, P([[380, 408], [380, 452], [560, 450], [560, 406]]), 6, 3); f.fill(signal[i], P([[388, 414], [388, 446], [554, 444], [554, 412]]), 5, 6)
        // two round lamps a side
        for (const [x, c] of [[470, tail], [346, signal[i]]]) { r.circle(trim, s * x, 664, 60, 60, 3); r.circle(metal, s * x, 664, 54, 54, 6); r.circle(c, s * x, 664, 48, 48, 8); r.circle(c === tail ? stop : reverse, s * x, 664, 24, 24, 10); r.circle(coverGlass, s * x, 664, 54, 54, 14) }
        const S = sideTools(i, b); for (let k = 0; k < 5; k++) S.fill(0x0d0e10, round([[650, 566 + 36 * k], [752, 572 + 36 * k], [752, 590 + 36 * k], [650, 584 + 36 * k]], 7), 0, 4)
        if (!low) { skirt(g, i, s, 0x7e8286, -690, 790, 162, 250, 18, 26); plate(lid, paint, s, v => [590 - 26 * (1 - v), lerp(842, 936, v), lerp(1290, 1430, v), lerp(1540, 1590, v) + 10 * sin(PI * v)], 28) } }
      // small scoop in the bonnet
      const lift = (u, v) => { const x = 2 * u - 1; return top(x * lerp(130, 110, v), -1010 + 200 * v + 14 * x * x, 24 * (1 - v) ** .8 * (1 - x ** 8) + 3) }; hood.patch(paint, 18, 8, lift, null, true); hood.patch(0x0d0e10, 18, 3, (u, v) => { const a = lift(u, 0), q = top((2 * u - 1) * 130, -1006 + 14 * (2 * u - 1) ** 2, 1); return a.map((n, k) => lerp(n, q[k], v)) })
      r.hole(reflect([[0, 500], [430, 496], [430, 384], [0, 380]]), 14, { depth: 50, lip: 7, base: 0x101113, grill: 24 }); r.line(trim, [[-620, 566], [620, 566]], 5, 3); if (!low) r.mark(enamel, 0, 690, 120, 34, 8)
      blade(lid, paint, trim, (t, v) => [t * 572, 916 + 10 * sin(PI * v) + 18 * v, 1420 + 160 * v], (t, v) => 8 + 13 * sin(PI * smooth(v))); lid.pod(stop, 0, 868, 1540, 74, 8, 7, .4)
      ledge(b, trim, -610, -380, 802, 726, 550, 540, 150)
    },
    frontBay(b) { b.radiator(-1470, 460, 480); b.pod(0x17191b, 0, 450, -1090, 220, 52, 190, .8); b.battery(300, 540, -880); b.tank(-320, 580, -880, 44, 46, 0xd8d6c8) },
    engine(b) {
      inline(b, { x: 40, y: 700, z: 1040, n: 3, pitch: 80, across: true, cover: 0x9a1a1f, lid: 0x24262a, code: 'TWINCAM' }); b.pod(0x6b5f55, 40, 570, 1230, 60, 52, 52, .4); b.box(0xa3a8ad, -330, 700, 1090, 130, 40, 190); for (let k = -4; k < 5; k++) b.box(0x7d8287, -330, 724, 1090 + k * 20, 124, 5, 6); b.tube(0x24272a, 26, [[40, 590, 1270], [-180, 640, 1300], [-330, 690, 1180]])
      b.airbox(340, 690, 1080, 76, 100); b.tank(350, 720, 1320, 42, 44, 0x2a2d30)
    } },
}
