// Toyota Celica GT-Four ST205, 1994. Sizes from Toyota's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { skirt, blade, bowl, corner, ledge, rings, plate } from './kit.js'
const { sin, PI } = Math
const shape = form({ L: 4420, base: 2535, over: 970,
  top: [[-2130, 652], [-2030, 700], [-1850, 758], [-1550, 822], [-1240, 874], [-1000, 904], [-840, 918], [-300, 930], [300, 944], [900, 964], [1400, 978], [1700, 978], [1950, 962], [2110, 930]],
  side: [[-2130, 604], [-1950, 694], [-1650, 772], [-1240, 826], [-800, 844], [-200, 858], [400, 876], [900, 898], [1295, 908], [1650, 906], [1950, 882], [2110, 846]],
  plan: [[-2210, 640], [-2100, 744], [-1880, 824], [-1600, 862], [-1240, 875], [-700, 862], [0, 858], [700, 864], [1295, 875], [1650, 854], [1950, 806], [2210, 708]],
  sill: [[-2210, 214], [-1680, 196], [-820, 188], [880, 190], [1620, 240], [2210, 312]],
  nose: [[196, -2130], [250, -2184], [350, -2202], [460, -2210], [540, -2196], [600, -2160], [650, -2110], [690, -2020]],
  tail: [[290, 2110], [350, 2172], [450, 2206], [540, 2210], [620, 2190], [690, 2156], [790, 2140], [880, 2116], [925, 2060]], bend: [[72, 118, 80], [48, 88, 72]] })
export default {
  like: 11, eye: [.360, 1.040, .030],
  data: { make: 'Toyota', name: 'Celica GT-Four ST205', year: 1994, drive: 'AWD', cc: 1998, mass: 1390, tank: 68,
    meta: ['JP', 'Rally coupe', 'Four round eyes, four driven wheels', '#b4141c', '3S-GTE', 'I4', 'turbo', 'front', 'RHD', 'strut / strut', 'viscous'],
    dimensions: [4420, 1750, 1305, 2535, 1510, 1490], tires: [[215, 50, 16], [215, 50, 16]], wheels: [36, [38, 38], [8, 8], 17, 235, 235, 17, 17], brakes: [[315, 32], [307, 20]],
    geom: [.600, .470, .188, 1.48, .74, .86], rc: [800, 7400, 1.15, 3000, .24], shaft: [[3.384, 1.913, 1.258, .918, .732], 4.285, 3.583, .24],
    dyno: [[800, 118], [1500, 166], [2200, 244], [2800, 326], [3400, 362], [4200, 356], [5000, 340], [5800, 316], [6400, 286], [7000, 244], [7400, 206]],
    setup: [33, 13.4, -1.2, -1.1, 5, 32, 42, 2380, 3700, 20, 12, 38, 15, 70, 102, 16, 35, 1, .89], response: [.10, .31, .072, 2800, .05], tuning: [104, 113, 108, 1.32, 1.68, 1.59], options: { gripY: .98, center: [.5, .45, .55, 1.4] }, engine: '3S-GTE · 2.0 I4 Turbo' },
  body: { ...shape, roll: 9,
    section: [[0, 46], [.08, 22], [.16, 10], [.29, 4], [.43, 0], [.57, 0], [.71, 3], [.84, 12], [.93, 24], [1, 44]],
    sculpt: (z, y) => -7 * bell((y - 420) / 110) * smooth((z + 900) / 300) * smooth((900 - z) / 300), crown: (x, z, r) => z < -820 ? 12 * bell((x - lerp(560, 320, smooth((-z - 1100) / 1000))) / 54) * (1 - r ** 8) : 0,
    hood: [-2050, 600, 700], boot: [2210, 600, 680], hatch: true, gate: [676, 640],
    doors: [-680, 600], threshold: z => 92 * smooth((z + 830) / 120) * smooth((900 - z) / 220), cut: (j, v) => j ? 44 * v - 26 * (1 - v) ** 4 : 36 * (1 - v) ** 4,
    glass: { foot: [-920, 722, 200], header: [-190, 572, 1234, 74, 32], roof: [[90, 600, 1286, 38, 30], [360, 602, 1301, 0, 30]], back: [640, 578, 1272, -40, 32], heel: [1560, 636, -120],
      post: 50, sail: 380, kick: -50, cRound: 130, rake: 36, b: 38, a: .058, c: .08, top: .922, frameless: true },
    mirrors: [-520, 950, 38, 92, 64, 76, .5, -48], handles: [[480, 768, 1.02]], cap: [-1, 1480, 776, 88, 88, .3], indicator: [-900, 640, 42, 20], plates: [[0, 372, 8], [0, 744, 10, 1, true]], exhaust: [[540, 246, 54, 2170]],
    badge: 'GT-FOUR', emblem: '#d9dce0', keepWing: true, optics: [620, 660, 650, 730, 84, 78],
    detail(g) {
      const { M, front: f, rear: r, hull: b, bonnet, hood, top, lid, gate, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.hole(reflect([[0, 588], [230, 584], [250, 552], [216, 500], [0, 494]]), 16, { depth: 60, lip: 7, base: 0x101113, grill: 12 }); if (!low) rings(f, metal, 0, 634, 72, 6)
      f.hole(reflect([[0, 398], [470, 392], [520, 340], [470, 278], [0, 268]]), 16, { depth: 90, lip: 8, base: 0x101113 }); if (!low) for (let j = 0; j < 5; j++) f.line(j % 2 ? 0x83878c : 0x5a5e64, [[-440, 292 + j * 22], [440, 292 + j * 22]], 7, -74)
      f.fill(trim, reflect([[0, 258], [560, 264], [760, 292], [748, 230], [0, 196]]), 12, 16)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // the four round eyes
        for (const [x, y, w, h, on] of [[358, 594, 60, 54, false], [592, 604, 88, 72, true]]) { f.circle(trim, s * x, y, w + 9, h + 9, 3); f.circle(metal, s * x, y, w + 2, h + 2, 6); f.circle(bright, s * x, y, w - 6, h - 6, 8); f.circle(on ? head : metal, s * x, y, w * .52, h * .54, 10); f.circle(coverGlass, s * x, y, w + 4, h + 4, 15) }
        f.circle(metal, s * 420, 332, 42, 42, -10); f.circle(bright, s * 420, 332, 36, 36, -7); f.circle(coverGlass, s * 420, 332, 40, 40, -2); f.fill(signal[i], P([[590, 432], [590, 398], [748, 402], [752, 434]]), 8, 7)
        corner(g, i, -1, [[-2080, 480], [-1960, 480], [-1960, 446], [-2080, 446]], [[trim, 0, 3], [signal[i], 5, 7]])
        const lens = round(P([[286, 690], [286, 816], [520, 826], [752, 808], [752, 700], [560, 684]]), [8, 8, 60, 6, 6, 60]); r.fill(trim, lens, 0, 3); r.fill(0x3a0c0e, shrink(lens, 7), 0, 6); r.fill(stop, P([[444, 702], [444, 806], [596, 808], [596, 700]]), 8, 9); r.fill(tail, P([[298, 702], [298, 806], [364, 806], [364, 702]]), 6, 9); r.fill(reverse, P([[372, 702], [372, 806], [436, 806], [436, 702]]), 6, 9); r.fill(signal[i], P([[604, 704], [604, 806], [744, 798], [744, 710]]), 8, 9); r.fill(coverGlass, shrink(lens, 5), 0, 15)
        corner(g, i, 1, [[L, 700], [2000, 716], [1960, 770], [2010, 800], [L, 806]], [[trim, 0, 4], [signal[i], 8, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        if (!low) { skirt(g, i, s, paint, -860, 890, 168, 266, 20, 30); plate(lid, paint, s, v => [716 - 26 * (1 - v), lerp(938, 1146, v), lerp(1700, 1880, v), lerp(2040, 2150, v) + 18 * sin(PI * v)], 40, 18); sideTools(i, lid); for (const k of [0, 1]) bonnet.fill(0x121315, mirror(round([[430, -1230 + 0], [560, -1200], [560, -1160], [430, -1186]], 14), s), 0, 3) } }
      // long intake in the middle of the bonnet
      const lift = (u, v) => { const x = 2 * u - 1; return top(x * lerp(210, 190, v), -1560 + 330 * v + 20 * x * x, 26 * (1 - v) ** .8 * (1 - x ** 8) + 3) }; hood.patch(paint, 22, 10, lift, null, true); hood.patch(0x0d0e10, 22, 4, (u, v) => { const a = lift(u, 0), q = top((2 * u - 1) * 210, -1556 + 20 * (2 * u - 1) ** 2, 1); return a.map((n, k) => lerp(n, q[k], v)) })
      r.fill(0x121315, rect(0, 750, 540, 126), 8, 4); r.line(trim, [[-780, 600], [780, 600]], 4, 3); r.fill(trim, reflect([[0, 346], [420, 342], [470, 302], [460, 268], [0, 262]]), 12, 4); if (!low) { rings(gate, metal, 0, 856, 74, 6); gate.mark(enamel, 330, 862, 160, 34, 8) }
      blade(lid, paint, trim, (t, v) => [t * 700, 1106 + 34 * (1 - t ** 4) + 24 * v, 1896 + 196 * v], (t, v) => 10 + 18 * sin(PI * smooth(v))); lid.pod(stop, 0, 962, 2040, 84, 9, 9, .4)
      ledge(b, trim, -900, -560, 914, 824, 690, 670, 180); if (!low) wiper(g, .1, .12, .5, .16)
    },
    engine(b) {
      // 3S-GTE across the bay, water-cooled intercooler lying on top
      inline(b, { x: 60, y: 780, z: -1390, n: 4, pitch: 98, across: true, cover: 0xa52823, lid: 0x24232a, code: 'TOYOTA' }); b.box(0xa3a8ad, -60, 852, -1420, 330, 44, 170); for (let k = -8; k < 9; k++) b.box(0x7d8287, -60 + k * 19, 878, -1420, 6, 5, 160)
      b.pod(0x6b5f55, 60, 640, -1620, 96, 70, 70, .4); b.radiator(-1880, 600, 760); b.airbox(-460, 730, -1500, 110, 130); b.tube(0x24272a, 38, [[-360, 720, -1480], [-200, 680, -1640], [0, 650, -1660]]); b.battery(450, 740, -1560); b.tank(500, 800, -1120, 54, 56, 0xd8d6c8); b.tank(-500, 790, -1160, 54, 54, 0x2a2d30); b.tube(0xc4c8cc, 16, [[-570, 836, -1180], [0, 892, -1010], [570, 836, -1180]])
    } },
}
