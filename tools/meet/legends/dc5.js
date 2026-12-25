// Honda Integra Type R DC5, 2005. Sizes and outline from Honda's specification sheet and dimension drawings.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { aitch, skirt, blade, bowl, corner, ledge } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 4385, base: 2570, over: 908,
  top: [[-2040, 640], [-1990, 690], [-1900, 745], [-1750, 805], [-1600, 850], [-1400, 893], [-1200, 925], [-1080, 942], [-800, 938], [-350, 944], [0, 954], [600, 984], [1000, 1010], [1400, 1030], [1700, 1030], [1900, 1016], [2085, 1004]],
  side: [[-2040, 632], [-1850, 712], [-1600, 778], [-1285, 832], [-900, 860], [-400, 884], [0, 900], [600, 934], [1100, 956], [1500, 964], [1900, 958], [2085, 934]],
  plan: [[-2192, 742], [-2000, 814], [-1700, 850], [-1285, 862], [-800, 853], [0, 852], [800, 856], [1300, 862], [1700, 846], [2000, 802], [2192, 744]],
  sill: [[-2192, 192], [-1660, 188], [-880, 192], [920, 192], [1650, 252], [1750, 262], [2100, 308], [2192, 318]],
  nose: [[186, -2070], [215, -2140], [250, -2170], [300, -2146], [400, -2164], [480, -2192], [510, -2182], [560, -2110], [610, -2050], [660, -2012], [745, -1900]],
  tail: [[300, 2126], [330, 2162], [400, 2172], [455, 2184], [510, 2192], [670, 2190], [705, 2160], [745, 2088], [880, 2074], [960, 2084], [1006, 2080]], bend: [[44, 78, 64], [34, 66, 62]] })
export default {
  like: 13, eye: [.350, 1.066, .168],
  data: { make: 'Honda', name: 'Integra Type R DC5', year: 2005, drive: 'FWD', cc: 1998, mass: 1180, tank: 50,
    meta: ['JP', 'Sports coupe', 'Sharp and planted', '#f1efe6', 'K20A', 'I4', 'NA', 'front', 'RHD', 'strut / wishbone', 'helical'],
    dimensions: [4385, 1725, 1385, 2570, 1490, 1490], tires: [[215, 45, 17], [215, 45, 17]], wheels: [36, [45, 45], [7, 7], 18, 205, 235, 17, 17], brakes: [[300, 25], [260, 9]],
    geom: [.625, .475, .150, 1.52, .64, .915], rc: [850, 8400, 0, 0, 0], shaft: [[3.266, 2.130, 1.517, 1.212, .972, .780], 4.764, 3.583, .18],
    dyno: [[850, 106], [2000, 156], [3000, 180], [4000, 191], [5000, 194], [5600, 192], [6000, 201], [7000, 206], [7500, 201], [8000, 193.4], [8400, 175]],
    setup: [35.0, 15.0, -.85, -1.10, 3.3, 33, 44, 2220, 3260, 17, 18, 41, 6, 72, 97, 3, 38, 1, .94], response: [.20, .25, .050, 2900, .047], tuning: [106, 137, 121], options: { gripX: 1.07, highCam: 5800 }, engine: 'K20A · 2.0 I4 i-VTEC' },
  body: { ...shape,
    section: [[0, 36], [.07, 16], [.14, 9], [.24, 9], [.42, 3], [.60, 0], [.76, 0], [.86, 6], [.93, 14], [1, 28]],
    sculpt: (z, y) => -4 * bell((y - lerp(722, 832, smooth((z + 1100) / 2900))) / 15) * smooth((z + 1200) / 260),
    crown: (x, z, r) => z < -760 ? 10 * bell((x - lerp(600, 350, smooth((-z - 1050) / 900))) / 46) * (1 - r ** 8) : 0,
    hood: [-2024, 330, 640], boot: [2192, 560, 630], hatch: true, gate: [742, 560],
    doors: [-850, 510], threshold: z => 78 * smooth((z + 890) / 120) * smooth((960 - z) / 260), cut: (j, v) => j ? 26 * sin(PI * v) - 46 * (1 - v) ** 4 : 40 * (1 - v) ** 5 - 30 * sin(PI * v) + 46 * v ** 6,
    glass: { foot: [-985, 716, 180], header: [-240, 566, 1318, 62, 34], roof: [[0, 596, 1374, 40, 30], [250, 602, 1387, 6, 28], [600, 596, 1366, -20, 28]], back: [880, 570, 1320, -60, 28], heel: [1702, 630, -100],
      post: 42, sail: 180, kick: 0, cRound: 570, belly: 70, rake: 56, b: 44, a: .056, c: .08, top: .925 },
    mirrors: [-556, 984, 46, 94, 64, 68, .55, -44], handles: [[302, 798, 1.05]], cap: [-1, 1556, 806, 88, 84, .5], indicator: [-930, 694, 26, 16], plates: [[0, 404, 8], [0, 610, 8]], exhaust: [[420, 238, 46, 2130]],
    badge: 'TYPE R', emblem: '#ce2522', keepWing: true, optics: [664, 660, 700, 812, 78, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, gate, lid, low, L, doors, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // the thin smile under the bonnet, wide mouth below with an outer pocket on each side
      f.hole(reflect([[0, 652], [322, 652], [290, 600], [180, 562], [0, 548]]), 12, { depth: 44, lip: 7, grill: -14 })
      f.hole(reflect([[0, 412], [380, 412], [396, 392], [370, 302], [0, 296]]), 10, { depth: 80, lip: 8, grill: 20 })
      f.line(trim, [[-850, 500], [-420, 478], [420, 478], [850, 500]], 3, 3)
      if (!low) { aitch(f, M, 0, 606, 74, 12, 0xa4151a); f.mark(enamel, 206, 610, 110, 38, 6, true) }
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[374, 572], [430, 640], [560, 722], [690, 768], [752, 744], [784, 612], [640, 590]]), [12, 40, 50, 40, 30, 22, 60])
        f.fill(trim, lamp, 0, 4); f.fill(bright, shrink(lamp, 6), 0, 7); f.fill(0x24272b, shrink(lamp, 13), 0, 9)
        bowl(f, M, s * 672, 668, 55, true); bowl(f, M, s * 548, 640, 41, false); bowl(f, M, s * 458, 618, 24, false)
        f.fill(signal[i], P([[728, 716], [748, 708], [768, 634], [750, 628]]), 6, 12); f.fill(coverGlass, shrink(lamp, 3), 0, 21)
        const tip = [[-L, 604], [-1840, 612], [-1790, 624], [-1642, 748], [-1690, 766], [-L, 740]]; corner(g, i, -1, tip, [[trim, 0, 4], [bright, 8, 6], ...(low ? [] : [[coverGlass, 4, 11]])])
        f.hole(P([[450, 412], [620, 414], [700, 352], [716, 304], [452, 300]]), 18, { depth: 54, lip: 7, grill: 24 }); f.fill(paint, P([[398, 418], [440, 418], [430, 296], [386, 296]]), 8, 5)
        // tail lamp: two round lights in a red leaf, a clear step below the inner one
        const lens = round(P([[384, 760], [420, 850], [520, 884], [800, 884], [800, 748], [450, 742]]), [14, 34, 40, 10, 10, 24]); r.fill(trim, lens, 0, 4); r.fill(tail, shrink(lens, 7), 0, 7)
        for (const [x, R, m] of [[668, 52, stop], [548, 45, tail]]) { r.circle(metal, s * x, 812, R + 5, R + 5, 10); r.circle(m, s * x, 812, R, R, 12); r.circle(bright, s * x, 812, R * .36, R * .36, 14) }
        r.circle(reverse, s * 464, 806, 30, 30, 11); r.fill(signal[i], P([[738, 858], [800, 858], [800, 770], [738, 770]]), 10, 11); r.fill(coverGlass, shrink(lens, 4), 0, 17)
        const back = [[L, 744], [1960, 748], [1858, 772], [1900, 850], [1944, 882], [L, 884]]; corner(g, i, 1, back, [[trim, 0, 4], [tail, 8, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        r.fill(reflector, P([[640, 440], [772, 444], [772, 420], [640, 416]]), 6, 5)
        if (!low) { skirt(g, i, s, paint, -884, 922, 186, 266, 15, 70); sideTools(i, b).mark(enamel, 820, 372, 186, 56, 16, s === 1); 
          // plates that carry the wing: broad at the glass, leaning back
          lid.patch(paint, 14, 12, (u, v) => { const y = lerp(1006 - 6 * u, 1244, v), a = 1712 + 226 * smooth(v * 1.05) , c = 1996 + 64 * v; return [s * (622 - 16 * v + 9 * sin(PI * u) * (1 - v * .5)), y, lerp(a, c, u)] }, null, s > 0)
          lid.patch(paint, 14, 12, (u, v) => { const y = lerp(1006 - 6 * u, 1244, v), a = 1712 + 226 * smooth(v * 1.05), c = 1996 + 64 * v; return [s * (596 - 10 * v - 6 * sin(PI * u)), y, lerp(a, c, u)] }, null, s < 0)
        } }
      ledge(b, trim, -960, -470, 934, 846, 690, 660, 170)
      blade(lid, paint, trim, (t, v) => [t * 612, 1258 + 6 * sin(PI * v) - 14 * t * t + 4 * v, 1926 + 134 * v - 10 * t * t], (t, v) => 8 + 12 * sin(PI * smooth(v)))
      lid.pod(stop, 0, 1040, 1990, 120, 8, 8, .4)
      r.line(trim, [[-840, 690], [840, 690]], 5, 3); r.line(trim, [[-820, 446], [820, 446]], 4, 3); r.fill(trim, reflect([[0, 336], [560, 338], [620, 300], [620, 268], [0, 262]]), 12, 4)
      if (!low) { aitch(gate, M, 0, 868, 66, 9, 0xa4151a); gate.mark(enamel, 372, 930, 150, 48, 8); gate.mark(enamel, -380, 930, 150, 34, 8); wiper(g, 0, .12, .55, .16) }
    },
    engine(b) { inline(b, { x: 40, y: 748, z: -1420, n: 4, pitch: 96, across: true, cover: 0xb3222a, lid: 0xb9bec4 }); b.radiator(-1880, 620, 720); b.airbox(-430, 710, -1340, 118, 150); b.tube(0x24272a, 42, [[-350, 710, -1340], [-250, 730, -1450], [-190, 710, -1510]]); b.battery(440, 740, -1170); b.tank(500, 716, -1500, 62, 62, 0xd8d6c8); b.tank(300, 810, -1140, 46, 50, 0x2a2d30); b.pod(0xb9bec4, 10, 656, -1610, 210, 62, 70, .4) } },
}
