// Toyota GR Corolla RZ, 2023. Sizes from Toyota's published figures; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { skirt, blade, corner, ledge, rings } from './kit.js'
const { sin, PI } = Math
const shape = form({ L: 4410, base: 2640, over: 930,
  top: [[-2140, 760], [-2050, 822], [-1900, 874], [-1650, 918], [-1400, 948], [-1180, 976], [-980, 990], [-300, 1000], [400, 1016], [1000, 1040], [1500, 1064], [1800, 1070], [1980, 1050], [2100, 1010]],
  side: [[-2140, 734], [-1980, 806], [-1700, 866], [-1275, 902], [-800, 916], [-200, 932], [500, 954], [1000, 974], [1365, 988], [1700, 986], [1950, 962], [2100, 926]],
  plan: [[-2205, 720], [-2060, 820], [-1850, 888], [-1500, 922], [-1275, 925], [-850, 896], [0, 884], [800, 896], [1100, 918], [1365, 925], [1750, 894], [2000, 842], [2205, 752]],
  sill: [[-2205, 200], [-1720, 190], [-860, 178], [940, 184], [1760, 226], [2205, 280]],
  nose: [[190, -2140], [250, -2190], [340, -2202], [460, -2205], [560, -2200], [650, -2180], [720, -2150], [790, -2080]],
  tail: [[270, 2130], [340, 2182], [440, 2205], [540, 2200], [640, 2170], [740, 2130], [880, 2110], [980, 2090], [1020, 2060]], bend: [[62, 100, 74], [44, 80, 68]] })
export default {
  like: 1, eye: [.370, 1.165, -.030],
  data: { make: 'Toyota', name: 'GR Corolla RZ', year: 2023, drive: 'AWD', cc: 1618, mass: 1470, tank: 50,
    meta: ['JP', 'Rally-bred hatch', 'Three pipes, three cylinders, no manners', '#c9ccd0', 'G16E-GTS', 'I3', 'turbo', 'front', 'RHD', 'strut / double wishbone', 'Torsen'],
    dimensions: [4410, 1850, 1480, 2640, 1590, 1620], tires: [[235, 40, 18], [235, 40, 18]], wheels: [34, [30, 30], [8.5, 8.5], 18, 245, 245, 18, 18], brakes: [[356, 28], [297, 18]],
    geom: [.590, .500, .210, 1.90, .72, .88], rc: [850, 7200, 1.7, 3000, .24], shaft: [[3.538, 2.238, 1.535, 1.162, 1.081, .902], 3.941, 3.831, .22],
    dyno: [[850, 130], [1500, 210], [2200, 318], [3000, 394], [3250, 402], [4600, 402], [5500, 384], [6200, 356], [6700, 322], [7200, 276]],
    setup: [38, 14.4, -1.2, -1.1, 5, 36, 44, 2500, 3700, 20, 14, 41, 15, 72, 102, 14, 36, 1, .90], response: [.10, .29, .066, 2900, .05], tuning: [104, 113, 108, 1.32, 1.68, 1.59], options: { gripY: 1.0, center: [.5, .45, .55, 1.4] }, engine: 'G16E-GTS · 1.6 I3 Turbo' },
  body: { ...shape, crease: true, roll: 7,
    section: [[0, 40], [.07, 17], [.15, 8], [.27, 5], [.43, 1], [.60, 0], [.74, 0], [.85, 8], [.93, 17], [1, 34]],
    sculpt: (z, y) => -12 * bell((y - 470) / 90) * smooth((z + 900) / 260) * smooth((960 - z) / 260) + 5 * bell((y - lerp(690, 760, (z + 900) / 1900)) / 34) - 30 * bell((z + 858 + (y - 600) * .24) / 32) * bell((y - 650) / 110),
    crown: (x, z, r) => z < -950 ? 11 * bell((x - lerp(560, 380, smooth((-z - 1150) / 900))) / 60) * (1 - r ** 8) : 0,
    hood: [-2090, 560, 710], boot: [2200, 600, 680], hatch: true, gate: [590, 610],
    doors: [-800, 260, 1110], threshold: z => 84 * smooth((z + 900) / 120) * smooth((960 - z) / 220), cut: (j, v) => j === 0 ? 34 * (1 - v) ** 5 : j === 1 ? 10 * v : -330 * (1 - v) ** 1.1,
    glass: { foot: [-1010, 744, 220], header: [-290, 588, 1386, 78, 34], roof: [[60, 612, 1460, 44, 32], [420, 618, 1478, 6, 30], [1080, 602, 1448, -26, 30]], back: [1500, 568, 1376, -54, 28], heel: [1950, 640, -70],
      post: 46, sail: 290, kick: 60, cRound: 40, divider: 60, rake: 90, b: 60, a: .056, c: .08, top: .925, carbon: true },
    mirrors: [-520, 1040, 56, 100, 64, 76, .55, -46], blackMirrors: true, handles: [[130, 842, 1.05], [930, 866, 1.05]], cap: [1, 1520, 880, 92, 88, .4], plates: [[0, 470, 8], [0, 436, 10]], exhaust: [[0, 262, 56, 2170], [-470, 258, 52, 2160], [470, 258, 52, 2160]],
    badge: 'GR', emblem: '#d9dce0', keepWing: true, optics: [640, 720, 720, 830, 100, 56],
    detail(g) {
      const { M, front: f, rear: r, hull: b, hood, top, gate, lid, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // tall square mouth with fine mesh, a black upper band and a pocket at each side
      f.fill(trim, reflect([[0, 742], [420, 742], [450, 708], [0, 690]]), 8, 5); f.hole(reflect([[0, 668], [400, 664], [470, 420], [440, 276], [0, 264]]), 14, { depth: 90, lip: 9, grill: 18 }); f.line(trim, reflect([[0, 560], [440, 556]]), 12, 6)
      if (!low) { rings(f, metal, 0, 716, 92, 9); f.mark(enamel, 330, 616, 74, 34, 6) } f.fill(trim, reflect([[0, 250], [600, 256], [840, 290], [830, 226], [0, 192]]), 12, 16)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[452, 716], [470, 752], [650, 780], [790, 796], [780, 706], [700, 668], [600, 700]]), [6, 8, 30, 10, 20, 20, 30]); f.fill(trim, lamp, 0, 3); f.fill(0x1b1e22, shrink(lamp, 5), 0, 6); f.line(bright, P([[470, 726], [610, 712], [694, 682], [760, 712], [770, 780]]), 12, 12); for (let k = 0; k < 3; k++) f.circle(head, s * (596 + 56 * k), 738 + 8 * k, 20, 18, 11); f.fill(coverGlass, shrink(lamp, 3), 0, 18)
        corner(g, i, -1, [[-L, 712], [-1960, 756], [-1800, 830], [-1860, 836], [-L, 796]], [[trim, 0, 4], [bright, 9, 6], ...(low ? [] : [[coverGlass, 4, 11]])], 10)
        f.hole(P([[520, 560], [760, 600], [772, 560], [740, 330], [560, 320]]), 14, { depth: 56, lip: 8, grill: 22 }); f.line(trim, P([[500, 590], [520, 300], [770, 306]]), 16, 7); f.fill(signal[i], P([[566, 350], [566, 330], [730, 336], [734, 356]]), 4, 6)
        // slim lamps drawn out over the tailgate, joined by a black line
        const lens = round(P([[470, 846], [600, 880], [790, 884], [790, 770], [700, 762], [620, 826]]), [6, 40, 8, 8, 20, 20]); r.fill(trim, lens, 0, 4); r.fill(tail, P([[500, 850], [606, 870], [780, 874], [780, 852], [612, 850]]), 6, 9); r.fill(stop, P([[660, 838], [780, 840], [780, 818], [676, 816]]), 5, 10); r.fill(signal[i], P([[690, 806], [780, 808], [780, 792], [700, 790]]), 4, 10); r.fill(reverse, P([[706, 780], [780, 782], [780, 772], [710, 770]]), 3, 10); r.fill(coverGlass, shrink(lens, 3), 0, 16)
        corner(g, i, 1, [[L, 774], [1980, 796], [1880, 868], [1960, 888], [L, 884]], [[trim, 0, 4], [tail, 9, 7], ...(low ? [] : [[coverGlass, 4, 11]])], 10)
        r.hole(P([[590, 500], [740, 560], [770, 540], [760, 380], [620, 370]]), 14, { depth: 46, lip: 8, grill: 22 })
        if (!low) { skirt(g, i, s, trim, -880, 960, 156, 236, 24, 60); b.patch(trim, 4, 8, (u, v) => g.flank(s, lerp(-880, -832, u) - 70 * (v - .5), 560 + 200 * v, 3), null, s > 0)
          hood.patch(0x0e0f11, 6, 4, (u, v) => top(s * lerp(300, 440, u), lerp(-1500, -1440, v) + 24 * u, 4), null, s > 0); hood.patch(trim, 6, 2, (u, v) => top(s * lerp(296, 444, u), lerp(-1510, -1494, v) + 24 * u, 11), null, s > 0) } }
      r.fill(trim, reflect([[0, 520], [560, 520], [620, 360], [800, 350], [800, 262], [0, 236]]), 14, 5); r.line(0x55595e, reflect([[0, 344], [560, 344]]), 5, 9)
      if (!low) { rings(gate, metal, 0, 832, 84, 7); gate.mark(enamel, 380, 706, 170, 32, 8); gate.mark(enamel, -400, 706, 120, 32, 8); wiper(g, 0, .10, .5, .16) }
      blade(lid, trim, trim, (t, v) => [t * 600, 1386 - 14 * v - 24 * t * t + 6 * sin(PI * v), 1500 + 230 * v - 40 * t * t], (t, v) => 8 + 12 * sin(PI * smooth(v))); lid.pod(stop, 0, 1356, 1708, 120, 8, 8, .4)
      ledge(b, trim, -986, -640, 986, 900, 710, 690, 200)
    },
    engine(b) {
      inline(b, { x: 60, y: 850, z: -1420, n: 3, pitch: 96, across: true, cover: 0x1b1c1f, lid: 0x2c2e33, code: 'GR' }); b.pod(0x6b5f55, 60, 700, -1650, 90, 66, 66, .4); b.radiator(-1920, 660, 780); b.airbox(-460, 800, -1500, 116, 130); b.tube(0x24272a, 38, [[-360, 790, -1490], [-200, 740, -1660], [0, 710, -1680]]); b.battery(450, 800, -1560)
      b.tank(510, 870, -1150, 56, 56, 0xd8d6c8); b.tank(-500, 860, -1180, 54, 54, 0x2a2d30); b.tube(0xc4c8cc, 16, [[-580, 900, -1230], [0, 954, -1080], [580, 900, -1230]])
    } },
}
