// Honda Civic Type R FL5, 2023. Sizes and outline from Honda's specification sheet and its drawing.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { aitch, skirt, blade, corner, ledge } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 4595, base: 2735, over: 935,
  top: [[-2256, 690], [-2200, 742], [-2100, 792], [-1950, 838], [-1700, 886], [-1400, 924], [-1200, 938], [-1080, 942], [-350, 944], [0, 950], [600, 968], [1100, 1000], [1500, 1050], [1800, 1088], [1960, 1076], [2160, 1012]],
  side: [[-2256, 684], [-2100, 742], [-1900, 786], [-1700, 818], [-1360, 856], [-900, 884], [-400, 898], [0, 906], [600, 920], [1100, 938], [1500, 968], [1850, 972], [2160, 930]],
  plan: [[-2297, 772], [-2150, 852], [-1900, 914], [-1360, 943], [-900, 908], [0, 902], [800, 908], [1375, 945], [1800, 914], [2050, 860], [2297, 772]],
  sill: [[-2297, 194], [-1750, 180], [-960, 164], [960, 172], [1800, 206], [2050, 210], [2297, 232]],
  nose: [[190, -2262], [215, -2290], [300, -2286], [400, -2290], [500, -2297], [540, -2280], [600, -2272], [690, -2256], [752, -2180]],
  tail: [[215, 2196], [300, 2246], [380, 2284], [480, 2292], [580, 2297], [640, 2256], [740, 2186], [880, 2162], [980, 2172], [1012, 2156]], bend: [[52, 86, 70], [40, 74, 66]] })
export default {
  like: 1, eye: [.365, 1.074, .040],
  data: { make: 'Honda', name: 'Civic Type R FL5', year: 2023, drive: 'FWD', cc: 1995, mass: 1430, tank: 47,
    meta: ['JP', 'Hot hatch', 'Fast and planted', '#eceae3', 'K20C', 'I4', 'Turbo', 'front', 'RHD', 'dual-axis strut / multi-link', 'helical'],
    dimensions: [4595, 1890, 1405, 2735, 1625, 1615], tires: [[265, 30, 19], [265, 30, 19]], wheels: [36, [60, 60], [9.5, 9.5], 20, 245, 285, 19, 19], brakes: [[350, 32], [305, 11]],
    geom: [.615, .485, .150, 1.72, .70, .915], rc: [820, 7000, 1.6, 2900, .26], shaft: [[3.625, 2.115, 1.529, 1.125, .911, .734], 3.842, 3.757, .16],
    dyno: [[820, 128], [1500, 236], [2000, 346], [2600, 420], [3300, 420], [4000, 420], [4800, 411], [5600, 388], [6500, 357], [7000, 312]],
    setup: [42.0, 18.5, -1.35, -1.45, 3.2, 35, 46, 2550, 3600, 19, 20, 43, 6, 74, 98, 3, 38, 1, .96], response: [.17, .24, .050, 2900, .047], tuning: [104, 114, 108, 1.73, 1.98, 1.86], options: { gripX: 1.15 }, engine: 'K20C · 2.0 I4 VTEC Turbo' },
  body: { ...shape,
    section: [[0, 34], [.07, 14], [.14, 8], [.24, 9], [.42, 4], [.60, 0], [.76, 0], [.86, 6], [.93, 14], [1, 30]],
    sculpt: (z, y) => -5 * bell((y - lerp(836, 872, smooth((z + 1500) / 2500))) / 14) * smooth((z + 1800) / 300) + 6 * bell((y - 330) / 60) * smooth((z + 700) / 400) * smooth((900 - z) / 300),
    crown: (x, z, r) => z < -1000 ? 10 * bell((x - lerp(640, 440, smooth((-z - 1200) / 900))) / 50) * (1 - r ** 8) : 0,
    hood: [-2214, 380, 760], boot: [2297, 600, 690], hatch: true, gate: [560, 620],
    doors: [-890, 222, 1258], threshold: z => 74 * smooth((z + 960) / 120) * smooth((1010 - z) / 260), cut: (j, v) => j === 0 ? 36 * (1 - v) ** 5 - 16 * sin(PI * v) + 26 * v ** 6 : j === 1 ? 10 * (1 - v) ** 4 - 6 * sin(PI * v) + 10 * v ** 6 : -440 * (1 - v) ** 1.25,
    glass: { foot: [-1080, 762, 230], header: [-384, 596, 1310, 80, 34], roof: [[0, 622, 1384, 44, 32], [400, 628, 1396, 6, 30], [820, 616, 1374, -20, 30]], back: [1160, 580, 1318, -60, 28], heel: [1966, 664, -116],
      post: 46, sail: 192, kick: -130, cRound: 440, belly: 34, divider: 210, rake: 96, b: 60, a: .056, c: .08, top: .925 },
    mirrors: [-575, 976, 62, 104, 62, 74, .55, -44], handles: [[50, 800, 1.1, 2], [1000, 806, 1.1, 2]], cap: [-1, 1442, 870, 100, 80, .4], plates: [[0, 420, 8], [0, 650, 34, 1, true]], exhaust: [[0, 232, 62, 2246], [-134, 240, 44, 2246], [134, 240, 44, 2246]],
    badge: 'TYPE R', emblem: '#ce2522', keepWing: true, blackMirrors: true, optics: [680, 660, 700, 850, 90, 60],
    detail(g) {
      const { M, front: f, rear: r, hull: b, hood, top, gate, lid, low, L, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // one black opening between the lamps, a wide mouth with its frame, upright blades at the corners
      f.hole(reflect([[0, 680], [396, 684], [420, 640], [470, 566], [330, 528], [0, 520]]), 14, { depth: 54, lip: 7, grill: -18 })
      f.hole(reflect([[0, 484], [470, 484], [506, 462], [616, 268], [0, 262]]), 12, { depth: 90, lip: 11, grill: 22 }); f.fill(trim, reflect([[0, 232], [860, 224], [860, 196], [0, 194]]), 6, 4)
      if (!low) { aitch(f, M, 0, 626, 92, 16, 0xa4151a); f.mark(enamel, 300, 600, 90, 34, 8, true) }
      hood.patch(trim, 16, 3, (u, v) => { const x = lerp(-310, 310, u), q = top(x, -1880 + 66 * v + 30 * (x / 310) ** 2, 9); return q }, null, true)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[398, 640], [452, 696], [640, 728], [800, 764], [800, 610], [640, 594], [490, 578]]), [18, 20, 60, 10, 10, 60, 26])
        f.fill(trim, lamp, 0, 4); f.fill(0x1b1e22, shrink(lamp, 6), 0, 7); f.fill(bright, P([[486, 594], [640, 610], [800, 626], [800, 612], [640, 596], [492, 582]]), 2, 11)
        for (let k = 0; k < 4; k++) f.fill(k < 2 ? head : bright, P([[486 + k * 74, 628 + k * 5], [548 + k * 74, 632 + k * 5], [548 + k * 74, 680 + k * 9], [486 + k * 74, 672 + k * 9]]), 7, 12)
        f.fill(coverGlass, shrink(lamp, 3), 0, 21)
        corner(g, i, -1, [[-L, 612], [-2100, 616], [-1830, 634], [-1690, 712], [-1770, 760], [-2020, 758], [-L, 740]], [[trim, 0, 4], [0x1b1e22, 7, 6], ...(low ? [] : [[coverGlass, 4, 11]])], 10); corner(g, i, -1, [[-L, 742], [-2020, 754], [-1790, 754], [-1720, 722], [-1790, 736], [-2020, 738], [-L, 726]], [[bright, 0, 13]], 10)
        f.hole(P([[806, 508], [846, 500], [866, 330], [856, 250], [800, 250]]), 10, { depth: 40, lip: 5 }); f.fill(0xe0a712, P([[812, 380], [824, 380], [824, 280], [812, 280]]), 2, 5)
        const lens = round(P([[486, 868], [500, 900], [830, 908], [830, 780], [560, 786]]), [12, 14, 8, 8, 34]); r.fill(trim, lens, 0, 4); r.fill(tail, shrink(lens, 6), 0, 7); r.fill(bright, P([[560, 800], [540, 848], [740, 852], [740, 800]]), 12, 10); r.fill(reverse, P([[572, 806], [562, 824], [730, 826], [730, 806]]), 5, 12); r.fill(signal[i], P([[558, 830], [552, 844], [730, 846], [730, 830]]), 4, 12); r.fill(stop, P([[520, 880], [520, 892], [830, 898], [830, 884]]), 3, 13); r.fill(coverGlass, shrink(lens, 3), 0, 17)
        corner(g, i, 1, [[L, 780], [2060, 780], [1800, 786], [1650, 866], [1720, 888], [1980, 912], [L, 912]], [[trim, 0, 4], [tail, 7, 7], ...(low ? [] : [[coverGlass, 4, 11]])], 12)
        corner(g, i, 1, [[2098, 330], [2020, 340], [1998, 420], [2062, 600], [2098, 596]], [[trim, 0, 5]], 8); corner(g, i, 1, [[2090, 380], [2050, 384], [2060, 450], [2090, 450]], [[reflector, 0, 9]], 4)
        if (!low) { skirt(g, i, s, trim, -960, 962, 148, 200, 26, 30); skirt(g, i, s, paint, -950, 962, 198, 262, 12, 60); 
          b.fill; const z0 = -1010; b.patch(trim, 6, 6, (u, v) => g.flank(s, z0 + 60 * u, 470 + 190 * v, 5), null, s > 0)
          lid.tube(trim, 13, [[s * 440, 1070, 1960], [s * 440, 1120, 1990], [s * 440, 1190, 2050]], 6, 10); lid.tube(trim, 11, [[s * 440, 1050, 2070], [s * 440, 1190, 2096]], 6, 6) } }
      // the light bar across the hatch
      gate.fill(tail, rect(0, 884, 1010, 30), 4, 8); gate.line(stop, [[-490, 890], [490, 890]], 6, 11); gate.fill(trim, rect(0, 912, 1200, 18), 4, 9)
      blade(lid, trim, trim, (t, v) => [t * 742, 1196 + 8 * sin(PI * v) + 30 * v - 26 * smooth((abs(t) - .8) / .2), 1984 + 224 * v - 70 * t * t], (t, v) => 7 + 15 * sin(PI * smooth(v)))
      lid.pod(stop, 0, 1078, 2010, 100, 7, 8, .4)
      r.fill(trim, reflect([[0, 336], [560, 334], [640, 262], [850, 250], [850, 210], [0, 210]]), 12, 5); ledge(b, trim, -1052, -590, 930, 858, 736, 700, 214)
      if (!low) { for (let k = -3; k < 4; k++) if (abs(k) > 1) r.fill(trim, rect(k * 104, 268, 9, 100), 2, 14); aitch(gate, M, 0, 826, 92, 13, 0xa4151a); gate.mark(enamel, 430, 730, 150, 50, 8); gate.mark(enamel, -450, 730, 140, 38, 8); wiper(g, 0, .10, .55, .16); b.patch(trim, 6, 8, (u, v) => [lerp(-22, 22, u) * (1 - v * .7), 1376 + 46 * v, lerp(970, 1130, v) + 60 * (u - .5) * 0 - 20 * (1 - v)], null, true) }
    },
    engine(b) { inline(b, { x: 40, y: 756, z: -1500, n: 4, pitch: 96, across: true, cover: 0xb3222a, lid: 0xb9bec4 }); b.radiator(-2010, 640, 780); b.airbox(-450, 720, -1420, 128, 160); b.tube(0x24272a, 44, [[-360, 720, -1420], [-250, 740, -1560], [-60, 700, -1660]]); b.battery(470, 748, -1240); b.tank(520, 726, -1600, 62, 62, 0xd8d6c8); b.tank(320, 818, -1220, 46, 50, 0x2a2d30); b.pod(0x8d9095, 70, 640, -1690, 120, 84, 84, .5) } },
}
