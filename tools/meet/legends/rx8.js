// Mazda RX-8 SE3P, 2003. Sizes from Mazda's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth, seq } from '@apex/bodies/tooling.js'
import { form } from './form.js'
import { skirt, blade, bowl, corner, ledge } from './kit.js'
const { sin, PI } = Math
const shape = form({ L: 4435, base: 2700, over: 850,
  top: [[-2130, 654], [-2020, 706], [-1850, 758], [-1600, 808], [-1367, 846], [-1100, 886], [-900, 908], [-300, 920], [300, 934], [900, 958], [1400, 984], [1700, 992], [1950, 982], [2110, 954]],
  side: [[-2130, 610], [-1950, 706], [-1700, 786], [-1367, 832], [-1000, 838], [-500, 836], [100, 842], [700, 872], [1200, 898], [1550, 900], [1900, 882], [2110, 846]],
  plan: [[-2217, 640], [-2100, 750], [-1880, 838], [-1600, 876], [-1367, 885], [-900, 858], [-200, 846], [600, 852], [1000, 872], [1333, 885], [1700, 860], [1950, 806], [2217, 690]],
  sill: [[-2217, 210], [-1780, 196], [-940, 186], [900, 188], [1680, 236], [2217, 304]],
  nose: [[190, -2140], [250, -2194], [340, -2210], [450, -2217], [540, -2204], [600, -2170], [650, -2120], [700, -2020]],
  tail: [[290, 2120], [350, 2180], [450, 2212], [550, 2217], [640, 2200], [720, 2166], [820, 2146], [910, 2120], [950, 2060]], bend: [[76, 122, 82], [54, 96, 76]] })
export default {
  like: 0, eye: [.365, 1.080, -.060],
  data: { make: 'Mazda', name: 'RX-8 Type S', year: 2003, drive: 'RWD', cc: 1308, mass: 1310, tank: 60,
    meta: ['JP', 'Four-seat rotary', 'Spins to nine and never tires', '#9c1420', '13B-MSP', 'R2', 'NA', 'front', 'RHD', 'double wishbone / multilink', 'Torsen'],
    dimensions: [4435, 1770, 1340, 2700, 1500, 1505], tires: [[225, 45, 18], [225, 45, 18]], wheels: [40, [32, 32], [8.5, 8.5], 18, 235, 245, 18, 18], brakes: [[323, 24], [302, 18]],
    geom: [.500, .450, .200, 1.95, .60, .86], rc: [900, 9200, 0, 0, 0], shaft: [[3.760, 2.269, 1.645, 1.187, 1, .843], 4.444, 3.564, .18],
    dyno: [[900, 120], [2000, 160], [3000, 190], [4000, 212], [5000, 226], [5700, 232], [6800, 228], [7800, 218], [8500, 204], [9000, 184], [9200, 160]],
    setup: [38, 14.6, -1.3, -1.5, 6, 32, 36, 2150, 3100, 16, 11, 47, 19, 65, 96, 5, 40, 1, .92], response: [.09, .26, .050, 3300, .05], tuning: [106, 122, 118], options: { gripX: 1.01 }, engine: '13B-MSP RENESIS · 1.3 Rotary' },
  body: { ...shape, crease: true, roll: 9, rearHinged: true,
    section: [[0, 48], [.08, 22], [.16, 10], [.29, 4], [.43, 0], [.57, 0], [.71, 4], [.83, 14], [.92, 27], [1, 46]],
    sculpt: (z, y) => -13 * bell((y - 430) / 120) * smooth((z + 950) / 300) * smooth((900 - z) / 300) - 26 * bell((z + 930 + (y - 500) * .28) / 34) * bell((y - 560) / 130), crown: (x, z, r) => z < -900 ? (-9 * bell(x / 240) + 8 * bell((x - 480) / 90)) * (1 - r ** 8) : 0,
    hood: [-2060, 560, 660], boot: [2150, 560, 640],
    doors: [-720, 330, 850], threshold: z => 98 * smooth((z + 840) / 110) * smooth((840 - z) / 170), cut: (j, v) => j === 0 ? 40 * (1 - v) ** 4 : j === 1 ? 10 * v : -60 * (1 - v) ** 2,
    glass: { foot: [-960, 736, 200], header: [-250, 578, 1262, 76, 32], roof: [[80, 598, 1324, 40, 30], [380, 602, 1334, 2, 30], [700, 588, 1308, -26, 30]], back: [890, 560, 1262, -60, 30], heel: [1440, 620, -120],
      post: 48, sail: 240, kick: -50, cRound: 110, divider: 74, rake: 44, b: 44, a: .056, c: .08, top: .922, frameless: false },
    mirrors: [-520, 938, 42, 92, 64, 76, .5, -50], handles: [[226, 748, 1.02]], cap: [-1, 1500, 800, 88, 88, .6], indicator: [-1130, 742, 50, 16], plates: [[0, 400, 8], [0, 470, 10]], exhaust: [[-520, 254, 50, 2170], [520, 254, 50, 2170]],
    badge: 'RX-8', emblem: '#d9dce0', keepWing: true, optics: [580, 610, 600, 680, 110, 66],
    detail(g) {
      const { M, front: f, rear: r, hull: b, hood, top, lid, low, L } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      const badge = (q, x, y, k) => { q.ring(metal, x, y, 46 * k, 36 * k, 6, 6); q.line(metal, [[x - 37 * k, y + 14 * k], [x - 13 * k, y + 6 * k], [x, y - 13 * k], [x + 13 * k, y + 6 * k], [x + 37 * k, y + 14 * k]], 6, 8) }
      // mouth like a rotor side, with fog lamps in pockets
      f.hole(reflect([[0, 486], [300, 480], [390, 400], [330, 270], [0, 254]]), 26, { depth: 100, lip: 9, base: 0x101113, grill: 16 }); if (!low) badge(f, 0, 580, .95)
      f.fill(trim, reflect([[0, 244], [560, 252], [760, 286], [750, 224], [0, 190]]), 12, 16)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[430, 590], [470, 634], [620, 664], [740, 668], [748, 620], [660, 574], [520, 556]]), [20, 26, 40, 10, 10, 40, 30]); f.fill(trim, lamp, 0, 3); f.fill(0x3b3f43, shrink(lamp, 6), 0, 6); bowl(f, M, s * 626, 616, 34, true, 8); bowl(f, M, s * 534, 600, 28, false, 8); f.fill(coverGlass, shrink(lamp, 3), 0, 18)
        corner(g, i, -1, [[-L, 606], [-1980, 634], [-1910, 672], [-1960, 684], [-L, 662]], [[trim, 0, 4], [signal[i], 7, 7]])
        f.hole(P([[500, 440], [650, 430], [640, 336], [520, 330]]), 24, { depth: 46, lip: 7, base: 0x121316 }); f.circle(metal, s * 580, 386, 40, 40, -8); f.circle(bright, s * 580, 386, 33, 33, -5); f.circle(coverGlass, s * 580, 386, 38, 38, 0)
        // clear tail lamp with big round lights inside
        const lens = round(P([[400, 690], [390, 776], [500, 820], [700, 812], [716, 720], [560, 668]]), [30, 34, 40, 14, 14, 50]); r.fill(trim, lens, 0, 3); r.fill(0x8b8f94, shrink(lens, 7), 0, 6); r.circle(tail, s * 610, 748, 58, 54, 9); r.circle(0x3a0a0d, s * 610, 748, 38, 36, 11); r.circle(stop, s * 610, 748, 30, 28, 13); r.circle(signal[i], s * 500, 772, 28, 26, 10); r.circle(reverse, s * 474, 714, 28, 26, 10); r.fill(coverGlass, shrink(lens, 4), 0, 17)
        corner(g, i, 1, [[L, 722], [1990, 744], [1950, 786], [2020, 812], [L, 806]], [[trim, 0, 4], [tail, 8, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        if (!low) { skirt(g, i, s, paint, -960, 900, 162, 262, 20, 30); b.patch(trim, 4, 8, (u, v) => g.flank(s, lerp(-950, -905, u) - 80 * (v - .5), 460 + 220 * v, 3), null, s > 0) } }
      // the small rotor-shaped rise in the bonnet
      hood.patch(paint, 22, 10, (u, v) => { const x = 2 * u - 1; return top(x * lerp(150, 250, v), lerp(-1880, -1050, v), 15 * (1 - x ** 6) * sin(PI * v) ** .6 + 1.5) }, null, true)
      r.fill(trim, reflect([[0, 366], [330, 362], [400, 320], [640, 330], [640, 266], [0, 252]]), 16, 5); if (!low) { badge(r, 0, 756, .9); r.mark(enamel, 230, 740, 130, 34, 8) } r.line(trim, [[-740, 640], [740, 640]], 4, 3)
      blade(lid, paint, trim, (t, v) => [t * 640, 976 + 12 * sin(PI * v) + 40 * v - 8 * t * t, 2000 + 140 * v - 46 * t * t], (t, v) => 8 + 13 * sin(PI * smooth(v))); lid.pod(stop, 0, 1000, 2120, 90, 8, 8, .4)
      ledge(b, trim, -930, -600, 912, 826, 700, 680, 180)
    },
    engine(b) {
      // Renesis: two flat rotor housings low in the car, wide plastic intake on top
      b.pod(0x54585c, 0, 480, -1240, 180, 130, 210, .4); for (let j = 0; j < 3; j++) b.box(0x9a9ea2, 0, 500, -1350 + 100 * j, 330, 220, 22); b.pod(0x1b1d20, 20, 720, -1260, 230, 44, 190, .4); b.box(0x2c2f33, 20, 766, -1260, 330, 8, 260); b.label(-60, 776, -1230, 'RENESIS', 13, 0xd9dcdf); for (let j = 0; j < 3; j++) b.tube(0xb1b5b9, 24, [[190, 700, -1370 + 100 * j], [280, 640, -1370 + 100 * j], [260, 540, -1370 + 100 * j]])
      b.tube(0x1d1f23, 42, [[-120, 720, -1420], [-260, 700, -1560], [-380, 690, -1620]]); b.airbox(-420, 720, -1640, 110, 120); b.radiator(-1880, 560, 700); b.battery(420, 690, -1600); b.tank(450, 780, -1080, 54, 56, 0xd8d6c8); b.tank(-450, 760, -1100, 50, 50, 0x2a2d30); b.tube(0xc4c8cc, 15, [[-560, 824, -1160], [0, 872, -1010], [560, 824, -1160]])
    } },
}
