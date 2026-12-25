// Honda Civic Type R FK8, 2020. Sizes from Honda's published figures; outline measured from side, front and rear photographs scaled on the 2700 mm wheelbase.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { aitch, skirt, blade, corner, ledge } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 4557, base: 2700, over: 905,
  top: [[-2226, 700], [-2150, 766], [-2000, 828], [-1800, 876], [-1500, 924], [-1250, 950], [-1100, 956], [-350, 954], [0, 962], [600, 986], [1100, 1016], [1500, 1050], [1800, 1062], [1990, 1040], [2130, 1010]],
  side: [[-2226, 694], [-2050, 756], [-1800, 806], [-1373, 860], [-900, 892], [-400, 910], [0, 922], [600, 942], [1100, 958], [1500, 968], [1850, 966], [2130, 930]],
  plan: [[-2278, 778], [-2120, 852], [-1900, 906], [-1373, 938], [-900, 902], [0, 896], [800, 902], [1327, 939], [1800, 904], [2050, 852], [2278, 776]],
  sill: [[-2278, 196], [-1760, 184], [-960, 170], [960, 178], [1780, 214], [2040, 226], [2278, 246]],
  nose: [[192, -2232], [220, -2278], [240, -2270], [300, -2246], [400, -2256], [500, -2270], [560, -2262], [640, -2246], [700, -2226], [770, -2140]],
  tail: [[230, 2180], [300, 2230], [400, 2270], [500, 2278], [600, 2264], [680, 2206], [760, 2166], [900, 2140], [980, 2142], [1010, 2128]], bend: [[52, 86, 70], [40, 74, 66]] })
export default {
  like: 1, eye: [.365, 1.100, .060],
  data: { make: 'Honda', name: 'Civic Type R FK8', year: 2020, drive: 'FWD', cc: 1995, mass: 1390, tank: 46,
    meta: ['JP', 'Hot hatch', 'Loud looks, calm chassis', '#f1efe6', 'K20C', 'I4', 'Turbo', 'front', 'RHD', 'dual-axis strut / multi-link', 'helical'],
    dimensions: [4557, 1877, 1434, 2700, 1600, 1595], tires: [[245, 30, 20], [245, 30, 20]], wheels: [34, [60, 60], [8.5, 8.5], 20, 235, 275, 19, 19], brakes: [[350, 32], [305, 11]],
    geom: [.620, .490, .150, 1.66, .70, .915], rc: [820, 7000, 1.55, 3000, .27], shaft: [[3.625, 2.115, 1.529, 1.125, .911, .734], 4.111, 3.757, .16],
    dyno: [[820, 124], [1500, 226], [2000, 330], [2500, 400], [3500, 400], [4500, 400], [5200, 384], [6000, 362], [6500, 345], [7000, 302]],
    setup: [41.0, 18.0, -1.30, -1.40, 3.2, 35, 46, 2500, 3550, 19, 20, 43, 6, 74, 98, 3, 38, 1, .96], response: [.17, .24, .050, 2900, .047], tuning: [104, 114, 108, 1.73, 1.98, 1.86], options: { gripX: 1.13 }, engine: 'K20C · 2.0 I4 VTEC Turbo' },
  body: { ...shape,
    section: [[0, 34], [.07, 14], [.14, 8], [.24, 9], [.42, 4], [.60, 0], [.76, 0], [.86, 6], [.93, 14], [1, 30]],
    sculpt: (z, y) => 7 * bell((y - lerp(380, 460, smooth((z + 600) / 1400))) / 50) * smooth((z + 800) / 400) * smooth((960 - z) / 300) - 4 * bell((y - 846) / 16) * smooth((z + 1600) / 300),
    crown: (x, z, r) => z < -1000 ? 16 * bell((x - lerp(620, 430, smooth((-z - 1200) / 900))) / 60) * (1 - r ** 8) : 0,
    hood: [-2180, 420, 760], boot: [2278, 600, 680], hatch: true, gate: [560, 600],
    doors: [-918, 206, 1290], threshold: z => 76 * smooth((z + 960) / 120) * smooth((1000 - z) / 260), cut: (j, v) => j === 0 ? 30 * (1 - v) ** 5 - 14 * sin(PI * v) + 60 * v ** 6 : j === 1 ? 6 * (1 - v) ** 4 - 5 * sin(PI * v) : -500 * (1 - v) ** 1.2,
    glass: { foot: [-1090, 752, 230], header: [-332, 594, 1344, 78, 34], roof: [[0, 618, 1414, 44, 32], [350, 624, 1431, 6, 30], [850, 612, 1406, -20, 30]], back: [1236, 574, 1346, -56, 28], heel: [1806, 648, -100],
      post: 46, sail: 226, kick: 250, cRound: 26, belly: -30, divider: 250, rake: 96, b: 60, a: .056, c: .08, top: .925 },
    mirrors: [-570, 1000, 56, 102, 62, 74, .55, -44], handles: [[62, 826, 1.1, 2], [966, 850, 1.1, 2]], cap: [-1, 1416, 850, 96, 88, .4], plates: [[0, 430, 8], [0, 740, 40, 1, true]], exhaust: [[0, 232, 46, 2226], [-126, 238, 54, 2226], [126, 238, 54, 2226]],
    badge: 'TYPE R', emblem: '#ce2522', keepWing: true, blackMirrors: true, optics: [680, 680, 690, 850, 90, 56],
    detail(g) {
      const { M, front: f, rear: r, hull: b, hood, top, gate, lid, low, L, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M, black = coverGlass, red = 0xb8151c
      // black face: upper bar running into the lamps, mesh below it, deep mouth, sharp pockets with strakes
      f.hole(reflect([[0, 664], [430, 668], [456, 620], [380, 548], [0, 534]]), 10, { depth: 50, lip: 6, grill: -18 }); f.fill(trim, reflect([[0, 724], [420, 726], [440, 672], [0, 668]]), 6, 8)
      f.hole(reflect([[0, 378], [318, 378], [420, 268], [0, 262]]), 12, { depth: 90, lip: 8, grill: 20 }); f.fill(trim, reflect([[0, 244], [880, 262], [880, 206], [0, 198]]), 6, 6); f.line(red, [[-880, 262], [-400, 250], [400, 250], [880, 262]], 6, 12)
      if (!low) { aitch(f, M, 0, 618, 90, 16, 0xa4151a); f.mark(enamel, 300, 606, 84, 32, 8, true) }
      // bonnet scoop
      hood.patch(trim, 10, 6, (u, v) => { const w = lerp(120, 176, v), q = top(lerp(-w, w, u), lerp(-1580, -1440, v), 4 + 3 * sin(PI * v)); return q }, null, true); hood.patch(paint, 10, 5, (u, v) => { const w = lerp(186, 130, v), q = top(lerp(-w, w, u), lerp(-1470, -1360, v), 26 * sin(PI * Math.min(1, .35 + v * .65))); return q }, null, true)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[440, 644], [456, 724], [640, 752], [812, 784], [812, 690], [660, 640], [540, 622]]), [14, 10, 60, 8, 14, 40, 30])
        f.fill(trim, lamp, 0, 4); f.fill(0x1b1e22, shrink(lamp, 5), 0, 7); f.fill(bright, P([[470, 640], [540, 632], [660, 650], [812, 700], [812, 690], [660, 640], [540, 622], [462, 632]]), 2, 13)
        for (let k = 0; k < 6; k++) f.fill(k < 4 ? head : bright, P([[484 + k * 50, 652 + k * 8], [524 + k * 50, 654 + k * 8], [524 + k * 50, 690 + k * 9], [484 + k * 50, 688 + k * 9]]), 5, 12)
        f.fill(coverGlass, shrink(lamp, 3), 0, 21); corner(g, i, -1, [[-L, 690], [-2060, 704], [-1880, 756], [-1800, 806], [-1900, 806], [-L, 776]], [[trim, 0, 4], [bright, 8, 6], ...(low ? [] : [[coverGlass, 4, 11]])], 10)
        f.hole(P([[470, 470], [778, 500], [798, 470], [758, 318], [560, 306], [400, 400]]), 12, { depth: 52, lip: 7, grill: 22 }); f.circle(metal, s * 690, 392, 46, 46, -8); f.circle(head, s * 690, 392, 32, 32, -4)
        for (let k = 0; k < 3; k++) f.fill(trim, P([[812 - k * 4, 476 - k * 56], [858 - k * 4, 470 - k * 56], [856 - k * 4, 436 - k * 56], [806 - k * 4, 442 - k * 56]]), 6, 6)
        corner(g, i, -1, [[-1880, 668], [-1700, 690], [-1700, 664], [-1880, 640]], [[signal[i], 0, 5]], 4)
        // lamps like a bracket, joined by the black bar
        const lens = round(P([[430, 960], [830, 968], [830, 716], [650, 700], [560, 760], [600, 876]]), [8, 8, 10, 20, 40, 30]); r.fill(trim, lens, 0, 4); r.fill(tail, P([[560, 948], [830, 952], [830, 890], [640, 886]]), 8, 8); r.fill(tail, P([[612, 860], [660, 868], [650, 772], [680, 730], [830, 744], [830, 722], [656, 708], [592, 770]]), 8, 9); r.fill(stop, P([[600, 836], [628, 836], [622, 780], [662, 730], [820, 742], [820, 734], [656, 718], [604, 776]]), 4, 12); r.fill(reverse, P([[676, 800], [686, 862], [800, 864], [800, 800]]), 8, 10); r.fill(signal[i], P([[676, 760], [676, 790], [800, 790], [800, 764]]), 6, 10); r.fill(coverGlass, shrink(lens, 3), 0, 17)
        corner(g, i, 1, [[L, 720], [2090, 720], [1960, 760], [1700, 936], [1730, 952], [2000, 970], [L, 966]], [[trim, 0, 4], ...(low ? [] : [[coverGlass, 4, 11]])], 14); corner(g, i, 1, [[L, 736], [2070, 736], [1970, 780], [2000, 800], [2080, 768], [L, 762]], [[tail, 0, 8]], 14); corner(g, i, 1, [[L, 890], [2020, 890], [1960, 930], [L, 944]], [[tail, 0, 8]], 14)
        r.hole(P([[486, 340], [500, 452], [690, 504], [780, 500], [790, 340]]), 14, { depth: 46, lip: 8, grill: 22 }); r.fill(reflector, P([[786, 470], [798, 470], [804, 372], [792, 372]]), 2, 6)
        corner(g, i, 1, [[1990, 470], [2030, 470], [1976, 310], [1946, 310]], [[trim, 0, 5]], 4)
        if (!low) { skirt(g, i, s, trim, -960, 954, 156, 226, 28, 90); skirt(g, i, s, red, -960, 954, 226, 233, 24, 90, 90); b.patch(trim, 5, 8, (u, v) => g.flank(s, lerp(-1012, -944, u) - 30 * v * (1 - u), 400 + 380 * v, 5), null, s > 0); sideTools(i, b)
          
          for (const q of [1, 0]) lid.patch(paint, 14, 12, (u, v) => { const y = lerp(1054 - 60 * u, 1206 + 34 * u, v), a = 1730 + 220 * smooth(v), c = 2120 + 66 * v; return [s * (q ? 742 - 34 * v + 12 * sin(PI * u) * (1 - v) : 708 - 24 * v - 7 * sin(PI * u)), y, lerp(a, c, u)] }, null, q ? s > 0 : s < 0) } }
      gate.fill(trim, reflect([[0, 984], [440, 980], [470, 910], [360, 880], [0, 872]]), 6, 5); gate.fill(coverGlass, reflect([[0, 978], [430, 974], [456, 914], [354, 886], [0, 878]]), 6, 9)
      blade(lid, trim, trim, (t, v) => [t * 706, 1222 + 7 * sin(PI * v) + 14 * v - 20 * t * t + 14 * t ** 4, 1976 + 214 * v - 40 * (1 - t * t)], (t, v) => 8 + 16 * sin(PI * smooth(v)))
      lid.pod(stop, 0, 1018, 2070, 110, 7, 8, .4); r.fill(trim, reflect([[0, 330], [420, 326], [480, 278], [850, 296], [850, 230], [0, 214]]), 10, 5); r.line(red, [[-850, 298], [-480, 282], [-420, 330], [420, 330], [480, 282], [850, 298]], 6, 11)
      ledge(b, trim, -1062, -580, 944, 872, 726, 700, 214)
      if (!low) { aitch(gate, M, 0, 846, 88, 13, 0xa4151a); gate.mark(enamel, 440, 806, 110, 50, 8); gate.mark(enamel, -440, 806, 130, 36, 8); wiper(g, 0, .10, .5, .16)
        for (let k = -4; k < 5; k++) if (k) lid.pod(paint, k * 104, 1372 - k * k * 1.6, 1196, 5, 12, 40, .3); b.patch(paint, 6, 8, (u, v) => [lerp(-26, 26, u) * (1 - v * .7), 1398 + 54 * v, lerp(900, 1060, v)], null, true) }
    },
    engine(b) { inline(b, { x: 40, y: 760, z: -1510, n: 4, pitch: 96, across: true, cover: 0xb3222a, lid: 0xb9bec4 }); b.radiator(-1990, 640, 780); b.airbox(-450, 724, -1430, 128, 160); b.tube(0x24272a, 44, [[-360, 724, -1430], [-250, 744, -1570], [-60, 704, -1670]]); b.battery(470, 752, -1250); b.tank(520, 730, -1610, 62, 62, 0xd8d6c8); b.tank(320, 822, -1230, 46, 50, 0x2a2d30); b.pod(0x8d9095, 70, 644, -1690, 120, 84, 84, .5) } },
}
