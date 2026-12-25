// Suzuki Cappuccino EA11R, 1991. Sizes from Suzuki's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { skirt, blade, bowl, corner, ledge } from './kit.js'
const { sin, PI } = Math
const shape = form({ L: 3295, base: 2060, over: 590,
  top: [[-1580, 610], [-1500, 668], [-1350, 724], [-1200, 756], [-1000, 786], [-700, 818], [-420, 846], [0, 856], [400, 862], [800, 866], [1050, 862], [1280, 840], [1450, 806], [1560, 762]],
  side: [[-1580, 566], [-1450, 652], [-1250, 724], [-1057, 750], [-700, 762], [-200, 774], [400, 796], [800, 814], [1003, 816], [1250, 796], [1450, 748], [1560, 700]],
  plan: [[-1647, 500], [-1550, 602], [-1380, 670], [-1057, 697], [-600, 686], [0, 682], [600, 690], [1003, 697], [1300, 672], [1500, 604], [1647, 510]],
  sill: [[-1647, 210], [-1380, 200], [-720, 186], [660, 188], [1300, 232], [1647, 300]],
  nose: [[196, -1580], [250, -1628], [340, -1644], [430, -1647], [510, -1636], [570, -1606], [620, -1550], [660, -1460]],
  tail: [[280, 1560], [350, 1620], [440, 1647], [530, 1644], [610, 1626], [690, 1590], [740, 1558], [764, 1510]], bend: [[72, 116, 78], [60, 100, 78]] })
export default {
  like: 9, eye: [.300, 1.000, .350],
  data: { make: 'Suzuki', name: 'Cappuccino EA11R', year: 1991, drive: 'RWD', cc: 657, mass: 700, tank: 30,
    meta: ['JP', 'Kei sports car', 'Long nose, small turbo, big grin', '#b8121c', 'F6A', 'I3', 'turbo', 'front', 'RHD', 'double wishbone', 'helical'],
    dimensions: [3295, 1395, 1185, 2060, 1210, 1195], tires: [[165, 65, 14], [165, 65, 14]], wheels: [32, [24, 24], [6, 6], 15, 175, 175, 15, 15], brakes: [[250, 20], [240, 12]],
    geom: [.510, .420, .080, .66, .50, .87], rc: [950, 9000, .9, 3600, .20], shaft: [[3.818, 2.277, 1.521, 1, .795], 5.125, 3.500, .19],
    dyno: [[950, 48], [2000, 68], [3000, 98], [3800, 118], [4800, 122], [5800, 118], [6800, 110], [7800, 98], [8500, 84], [9000, 70]],
    setup: [38, 14.6, -1.3, -1.5, 6, 24, 27, 1300, 1900, 12, 9, 47, 19, 62, 92, 5, 38, 1, .92], response: [.10, .27, .052, 2700, .05], tuning: [106, 122, 118], options: { gripX: .97 }, engine: 'F6A · 0.66 I3 Turbo' },
  body: { ...shape, roll: 11,
    section: [[0, 54], [.08, 26], [.17, 12], [.30, 4], [.44, 0], [.57, 0], [.70, 4], [.83, 15], [.92, 30], [1, 52]],
    sculpt: (z, y) => -5 * bell((y - 420) / 80) * smooth((z + 700) / 200) * smooth((640 - z) / 200),
    hood: [-1500, 440, 580], boot: [1540, 450, 540], doors: [-300, 560], threshold: z => 80 * smooth((z + 440) / 110) * smooth((690 - z) / 140), cut: (j, v) => j ? -20 * (1 - v) ** 2 : 30 * (1 - v) ** 4,
    glass: { foot: [-440, 586, 140], header: [140, 484, 1118, 66, 26], roof: [[330, 500, 1172, 32, 24], [530, 502, 1182, -2, 24]], back: [720, 484, 1138, -40, 28], heel: [1000, 540, -80],
      post: 44, sail: 90, kick: -30, cRound: 60, rake: 30, b: 36, a: .062, c: .09, top: .915, frameless: true, carbon: true },
    mirrors: [-150, 868, 34, 80, 56, 66, .6, -40], handles: [[440, 704, .92]], cap: [-1, 1080, 726, 72, 72, 1], indicator: [-640, 680, 34, 20], plates: [[0, 356, 8], [0, 350, 10]], exhaust: [[-280, 230, 44, 1610]],
    badge: 'CAPPUCCINO', emblem: '#d9dce0', keepWing: true, optics: [420, 560, 540, 600, 90, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.hole(reflect([[0, 416], [280, 412], [310, 356], [270, 290], [0, 284]]), 20, { depth: 70, lip: 8, base: 0x101113, grill: 16 }); f.hole(reflect([[0, 572], [90, 568], [84, 540], [0, 536]]), 12, { depth: 30, lip: 5, base: 0x0c0d0e }); f.fill(trim, reflect([[0, 250], [380, 256], [520, 284], [510, 226], [0, 198]]), 10, 12)
      if (!low) f.line(metal, [[24, 616], [-20, 604], [20, 594], [-24, 582]], 7, 6)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // soft oval lamps
        const lamp = round(P([[286, 512], [280, 586], [400, 632], [520, 612], [540, 540], [430, 500]]), [34, 40, 50, 34, 30, 50]); f.fill(trim, lamp, 0, 3); f.fill(metal, shrink(lamp, 6), 0, 6); bowl(f, M, s * 402, 564, 42, true, 8); f.fill(coverGlass, shrink(lamp, 3), 0, 18)
        f.fill(trim, P([[360, 412], [360, 448], [500, 446], [500, 412]]), 10, 3); f.fill(signal[i], P([[367, 418], [367, 442], [494, 440], [494, 418]]), 8, 6)
        const lens = round(P([[300, 560], [310, 660], [420, 690], [540, 660], [550, 570], [430, 530]]), [40, 44, 50, 34, 30, 50]); r.fill(trim, lens, 0, 3); r.fill(0x3a0c0e, shrink(lens, 6), 0, 6); r.fill(tail, P([[326, 616], [336, 652], [420, 674], [528, 648], [536, 616]]), 20, 9); r.fill(stop, P([[322, 568], [322, 606], [424, 606], [424, 544]]), 16, 9); r.fill(signal[i], P([[434, 544], [434, 606], [538, 606], [534, 578]]), 14, 9); r.fill(coverGlass, shrink(lens, 4), 0, 16)
        corner(g, i, 1, [[L, 570], [1470, 590], [1450, 640], [1490, 670], [L, 664]], [[trim, 0, 4], [tail, 8, 7], ...(low ? [] : [[coverGlass, 4, 10]])], 10)
        r.hole(P([[200, 392], [410, 396], [420, 340], [200, 330]]), 14, { depth: 40, lip: 6, base: 0x121316 }); r.fill(s < 0 ? tail : reverse, P([[230, 380], [390, 382], [392, 350], [230, 346]]), 8, -14)
        // the three round vents behind the front wheel
        const S = sideTools(i, b); for (const [z, y] of [[-590, 610], [-566, 520]]) S.fill(0x0d0e10, round([[z - 26, y - 24], [z + 26, y - 24], [z + 26, y + 24], [z - 26, y + 24]], 24), 0, 4)
        if (!low) skirt(g, i, s, paint, -700, 640, 160, 240, 16, 24) }
      if (!low) r.mark(enamel, 180, 600, 170, 30, 8); r.line(trim, [[-600, 500], [600, 500]], 4, 3)
      blade(lid, paint, trim, (t, v) => [t * 480, 800 + 14 * sin(PI * v) + 44 * v - 10 * t * t, 1390 + 150 * v - 60 * t * t], (t, v) => 7 + 12 * sin(PI * smooth(v))); lid.pod(stop, 0, 834, 1530, 70, 8, 7, .4)
      ledge(b, trim, -410, -160, 850, 770, 550, 540, 130)
    },
    engine(b) { inline(b, { x: 0, y: 690, z: -960, n: 3, pitch: 80, cover: 0x9a1a1f, lid: 0x24262a, code: 'TWINCAM', flow: 1 }); b.pod(0x6b5f55, 190, 580, -940, 58, 52, 52, .4); b.radiator(-1420, 500, 480); b.box(0xa3a8ad, -240, 690, -1230, 170, 40, 130); for (let k = -4; k < 5; k++) b.box(0x7d8287, -240 + k * 18, 714, -1230, 6, 5, 124); b.tube(0x24272a, 26, [[190, 590, -1010], [80, 620, -1240], [-150, 690, -1230]]); b.battery(300, 630, -700); b.tank(330, 680, -1150, 44, 46, 0xd8d6c8); b.tank(-320, 670, -760, 44, 46, 0x2a2d30); b.tube(0xc4c8cc, 13, [[-420, 736, -800], [0, 778, -600], [420, 736, -800]]) } },
}
