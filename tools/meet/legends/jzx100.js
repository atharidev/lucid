// Toyota Chaser Tourer V JZX100, 1998. Sizes from Toyota's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { skirt, blade, bowl, corner, rings, plate } from './kit.js'
const { sin, PI } = Math
const shape = form({ L: 4715, base: 2730, over: 880,
  top: [[-2270, 716], [-2180, 748], [-2000, 792], [-1750, 834], [-1480, 868], [-1200, 896], [-980, 914], [-400, 926], [200, 936], [800, 952], [1300, 972], [1600, 980], [1900, 978], [2150, 964], [2260, 944]],
  side: [[-2270, 692], [-2050, 752], [-1750, 800], [-1480, 826], [-1000, 852], [-400, 866], [200, 880], [800, 896], [1250, 910], [1700, 912], [2050, 902], [2260, 872]],
  plan: [[-2357, 716], [-2220, 792], [-1950, 846], [-1480, 874], [-1000, 864], [-200, 860], [700, 862], [1250, 874], [1700, 860], [2050, 820], [2357, 736]],
  sill: [[-2357, 206], [-1920, 192], [-1000, 186], [820, 190], [1640, 236], [2357, 292]],
  nose: [[190, -2280], [240, -2338], [330, -2350], [450, -2357], [540, -2346], [590, -2316], [680, -2296], [715, -2250]],
  tail: [[270, 2268], [330, 2326], [440, 2355], [540, 2357], [620, 2336], [690, 2296], [800, 2284], [910, 2270], [944, 2236]], bend: [[54, 92, 66], [36, 66, 58]] })
export default {
  like: 2, eye: [.365, 1.085, -.100],
  data: { make: 'Toyota', name: 'Chaser Tourer V JZX100', year: 1998, drive: 'RWD', cc: 2491, mass: 1480, tank: 70,
    meta: ['JP', 'Sports saloon', 'Four doors that love to slide', '#a9a6b6', '1JZ-GTE', 'I6', 'turbo', 'front', 'RHD', 'double wishbone', 'helical'],
    dimensions: [4715, 1755, 1400, 2730, 1500, 1500], tires: [[225, 45, 17], [235, 45, 17]], wheels: [38, [34, 30], [8, 9], 18, 225, 255, 18, 18], brakes: [[296, 32], [307, 22]],
    geom: [.550, .486, .218, 2.25, .62, .82], rc: [750, 7400, 1.0, 2600, .22], shaft: [[3.251, 1.955, 1.310, 1, .753], 3.909, 3.180, .24],
    dyno: [[750, 170], [1400, 262], [1900, 362], [2400, 404], [3200, 406], [4200, 400], [5200, 382], [6000, 352], [6500, 318], [7000, 272], [7400, 230]],
    setup: [42, 14.6, -2.2, -1.3, 6, 34, 34, 2300, 3300, 15, 11, 48, 21, 64, 97, 5, 42, 1, .93], response: [.11, .30, .064, 3000, .05], tuning: [106, 124, 118], options: { gripX: .99 }, engine: '1JZ-GTE VVT-i · 2.5 I6 Turbo' },
  body: { ...shape, crease: true, roll: 7,
    section: [[0, 34], [.07, 15], [.14, 8], [.26, 5], [.44, 2], [.62, 0], [.76, 0], [.86, 6], [.93, 14], [1, 30]],
    sculpt: (z, y) => 3 * bell((y - lerp(640, 660, (z + 2357) / 4715)) / 10), crown: (x, z, r) => z < -960 ? 10 * bell((x - lerp(540, 330, smooth((-z - 1300) / 900))) / 50) * (1 - r ** 8) : 0,
    hood: [-2230, 560, 700], boot: [2330, 580, 660], gate: [610, 540],
    doors: [-790, 170, 1030], threshold: z => 104 * smooth((z + 900) / 110) * smooth((900 - z) / 200), cut: (j, v) => j === 0 ? 36 * (1 - v) ** 5 : j === 1 ? 14 * v : -330 * (1 - v) ** .95 + 16 * sin(PI * v),
    glass: { foot: [-1090, 724, 180], header: [-430, 588, 1326, 72, 32], roof: [[-120, 606, 1374, 38, 30], [260, 610, 1387, 2, 30], [600, 598, 1366, -22, 30]], back: [840, 576, 1326, -56, 30], heel: [1500, 648, -110],
      post: 46, sail: 250, kick: -60, cRound: 150, divider: 60, rake: 60, b: 44, a: .052, c: .08, top: .925, frameless: true },
    mirrors: [-640, 948, 44, 94, 64, 76, .5, -52], handles: [[20, 776, 1.02], [880, 792, 1.02]], cap: [-1, 1520, 800, 84, 80, .5], indicator: [-1060, 690, 40, 18], plates: [[0, 390, 8], [0, 758, 10, 1, true]], exhaust: [[-520, 240, 56, 2320]],
    badge: 'TOURER V', emblem: '#d9dce0', keepWing: true, optics: [500, 680, 700, 760, 90, 74],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, gate, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.hole(reflect([[0, 690], [300, 686], [322, 652], [286, 604], [0, 600]]), 14, { depth: 46, lip: 7, base: 0x101113 }); f.line(paint, [[-296, 646], [296, 646]], 12, 0); if (!low) { rings(f, metal, 0, 646, 74, 9); for (let j = 0; j < 4; j++) f.line(0x4a4e54, [[-284, 614 + 20 * j], [284, 614 + 20 * j]], 4, -30) }
      f.hole(reflect([[0, 424], [420, 420], [390, 280], [0, 272]]), 14, { depth: 96, lip: 8, base: 0x3d4144 }); if (!low) for (let j = 0; j < 7; j++) f.line(j % 2 ? 0x8a8f95 : 0x5a5e64, [[-392, 290 + j * 20], [392, 290 + j * 20]], 8, -76)
      f.fill(trim, reflect([[0, 262], [560, 266], [740, 290], [730, 232], [0, 196]]), 12, 18); f.line(trim, [[-800, 520], [800, 520]], 3, 3)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[362, 600], [382, 686], [600, 698], [700, 690], [700, 594], [560, 588]]), [10, 14, 60, 6, 6, 60]); f.fill(trim, lamp, 0, 3); f.fill(0x4a4e52, shrink(lamp, 7), 0, 6); bowl(f, M, s * 456, 642, 36, false, 8); bowl(f, M, s * 590, 642, 40, true, 8); f.fill(coverGlass, shrink(lamp, 4), 0, 19)
        f.fill(signal[i], P([[706, 594], [706, 690], [800, 676], [800, 598]]), 6, 8); corner(g, i, -1, [[-L, 594], [-2130, 604], [-2090, 660], [-L, 682]], [[trim, 0, 3], [signal[i], 6, 7]])
        f.hole(P([[480, 416], [700, 410], [680, 300], [470, 296]]), 16, { depth: 50, lip: 7, base: 0x141518 }); f.circle(metal, s * 580, 354, 46, 46, -8); f.circle(bright, s * 580, 354, 40, 40, -5); f.circle(coverGlass, s * 580, 354, 44, 44, 0)
        // tall lamps with three bands
        const lens = round(P([[404, 706], [424, 866], [620, 880], [800, 872], [800, 700], [600, 696]]), [14, 24, 60, 6, 6, 60]); r.fill(trim, lens, 0, 4); r.fill(0x3a0c0e, shrink(lens, 7), 0, 7); r.fill(stop, P([[440, 806], [446, 852], [792, 862], [792, 806]]), 10, 10); r.fill(tail, P([[560, 716], [560, 794], [792, 794], [792, 712]]), 8, 10); r.fill(reverse, P([[430, 722], [434, 760], [548, 760], [548, 722]]), 6, 10); r.fill(signal[i], P([[434, 766], [436, 796], [548, 796], [548, 766]]), 6, 10); r.fill(coverGlass, shrink(lens, 5), 0, 16)
        corner(g, i, 1, [[L, 700], [2100, 716], [2070, 800], [2130, 862], [L, 870]], [[trim, 0, 4], [tail, 9, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        if (!low) { skirt(g, i, s, paint, -1130, 880, 166, 268, 22, 34); plate(lid, paint, s, v => [690 - 30 * (1 - v), lerp(964, 1120, v), lerp(1890, 2010, v), lerp(2130, 2230, v) + 14 * sin(PI * v)], 34); sideTools(i, b).line(trim, [[-1150, 470], [-800, 470]], 4, 3) } }
      r.line(trim, reflect([[0, 586], [800, 586]]), 4, 3); r.fill(trim, reflect([[0, 330], [420, 326], [470, 286], [460, 252], [0, 246]]), 12, 5)
      blade(lid, paint, trim, (t, v) => [t * 676, 1092 + 12 * sin(PI * v) + 22 * v, 2028 + 176 * v], (t, v) => 9 + 16 * sin(PI * smooth(v))); lid.pod(stop, 0, 988, 2150, 120, 9, 10, .4); if (!low) { rings(gate, metal, 0, 888, 78, 6); gate.mark(enamel, 270, 880, 170, 34, 8) }
    },
    engine(b) {
      // 1JZ-GTE: long straight six, one big turbo low at the left
      inline(b, { x: 10, y: 800, z: -1500, n: 6, pitch: 90, cover: 0x2a2c30, lid: 0x4a4d52, code: 'TOYOTA', flow: 1 }); b.pod(0x8d8478, 250, 690, -1430, 76, 70, 70, .4); b.pod(0x5a5046, 226, 700, -1330, 52, 36, 120, .3); b.tube(0xb9bec4, 34, [[250, 700, -1500], [270, 660, -1700], [300, 520, -1900]]); b.tube(0xb9bec4, 34, [[-300, 520, -1900], [-290, 700, -1780], [-220, 760, -1640]])
      b.airbox(440, 760, -1780, 110, 140); b.tube(0x1d1f23, 40, [[340, 760, -1760], [300, 740, -1600], [260, 710, -1470]]); b.radiator(-2060, 620, 680); b.battery(-460, 760, -1760); b.tank(460, 820, -1240, 56, 60, 0xd8d6c8); b.tank(-450, 800, -1240, 56, 60, 0x2a2d30); b.tube(0xc4c8cc, 15, [[-560, 850, -1360], [0, 900, -1200], [560, 850, -1360]])
    } },
}
