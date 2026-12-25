// Honda Civic Type R EP3, 2004 Japanese car. Sizes and outline from Honda's own specification sheet and dimension drawings.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth, seq, blend } from '@apex/bodies/tooling.js'
import { wrap, wiper, jewel, grate } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { corner } from './kit.js'
const { sin, cos, PI } = Math
const shape = form({ L: 4135, base: 2570, over: 817,
  top: [[-1960, 640], [-1912, 664], [-1850, 730], [-1770, 772], [-1650, 812], [-1500, 855], [-1350, 896], [-1240, 926], [-1100, 944], [-800, 936], [-350, 942], [0, 956], [500, 990], [1000, 1062], [1400, 1112], [1700, 1080], [1900, 1016], [1990, 985]],
  side: [[-1960, 640], [-1850, 700], [-1700, 742], [-1500, 790], [-1250, 836], [-1000, 862], [-700, 872], [-350, 880], [0, 892], [500, 916], [1000, 934], [1500, 946], [1850, 952], [1990, 946]],
  plan: [[-2067, 742], [-1900, 806], [-1700, 836], [-1450, 847], [-1100, 846], [-800, 838], [0, 838], [700, 842], [1100, 847], [1400, 846], [1650, 832], [1850, 806], [2067, 752]],
  sill: [[-2067, 140], [-1700, 128], [-1500, 150], [-880, 186], [950, 188], [1200, 200], [1680, 228], [1850, 252], [2067, 292]],
  nose: [[128, -2005], [160, -2022], [205, -2046], [262, -2022], [300, -2030], [365, -2054], [480, -2067], [512, -2060], [552, -1998], [600, -1950], [655, -1914], [720, -1866], [790, -1790]],
  tail: [[230, 1990], [300, 2012], [345, 2052], [450, 2055], [560, 2067], [600, 2046], [648, 2006], [690, 1996], [900, 1998], [985, 1985], [1050, 1955]], bend: [[42, 74, 62], [28, 62, 60]] })
export default {
  like: 13, eye: [.350, 1.118, .175],
  data: { make: 'Honda', name: 'Civic Type R EP3', year: 2004, drive: 'FWD', cc: 1998, mass: 1190, tank: 50,
    meta: ['JP', 'Hot hatch', 'Broad K20A torque', '#e9e6da', 'K20A', 'I4', 'NA', 'front', 'RHD', 'strut / wishbone', 'helical'],
    dimensions: [4135, 1695, 1430, 2570, 1470, 1470], tires: [[205, 45, 17], [205, 45, 17]], wheels: [36, [45, 45], [7, 7], 18, 195, 225, 17, 17], brakes: [[300, 25], [260, 9]],
    geom: [.625, .50, .150, 1.55, .67, .915], rc: [850, 8400, 0, 0, 0], shaft: [[3.266, 2.130, 1.517, 1.212, .972, .780], 4.764, 3.583, .18],
    dyno: [[850, 104], [2000, 152], [3000, 176], [4000, 187], [5000, 190], [5600, 188], [6000, 197], [7000, 202], [7500, 197], [8000, 188.6], [8400, 171]],
    setup: [34.6, 14.6, -.80, -1.10, 3.4, 32, 43, 2200, 3250, 17, 18, 41, 6, 72, 97, 3, 38, 1, .94], response: [.20, .25, .050, 2900, .047], tuning: [106, 137, 121], options: { gripX: 1.06, highCam: 5800 }, engine: 'K20A · 2.0 I4 i-VTEC' },
  body: { ...shape,
    section: [[0, 34], [.07, 16], [.14, 9], [.24, 9], [.42, 3], [.60, 0], [.76, 0], [.86, 6], [.93, 14], [1, 27]],
    sculpt: (z, y, t) => -4 * bell((t - .90) / .022) * smooth((z + 1300) / 300) - 3 * bell((y - 535) / 14) * (z > 1500 ? 1 : 0),
    crown: (x, z, r) => z < -760 ? 9 * bell((x - lerp(690, 300, smooth((-z - 1000) / 1000))) / 46) * (1 - r ** 8) : 0,
    hood: [-2020, 330, 690], boot: [2067, 560, 640], hatch: true, gate: [652, 556],
    doors: [-802, 508], threshold: z => 78 * smooth((z + 890) / 120) * smooth((960 - z) / 260), cut: (j, v) => j ? 34 * sin(PI * v) - 52 * (1 - v) ** 4 : 48 * (1 - v) ** 5 - 42 * sin(PI * v),
    glass: { foot: [-1062, 706, 150], header: [-246, 556, 1352, 44, 34], roof: [[140, 592, 1426, 34, 30], [500, 604, 1436, 0, 28], [980, 598, 1420, -14, 28]], back: [1486, 566, 1333, -46, 28], heel: [1932, 640, -96],
      post: 40, sail: 372, kick: -225, cRound: 16, rake: 26, b: 31, a: .05, c: .07, top: .93, windBow: 16 },
    mirrors: [-590, 985, 60, 92, 62, 66, .5, -36], handles: [[312, 806, 1.05]], cap: [-1, 1556, 796, 80, 80, .5], indicator: [-930, 612, 34, 14], plates: [[0, 446, 8], [0, 768, -26, 1, true]], exhaust: [[428, 226, 38, 2012], [518, 226, 38, 2012]],
    badge: 'TYPE R', emblem: '#ce2522', keepWing: true, optics: [650, 640, 690, 800, 80, 80],
    detail(g) {
      const { M, front: f, rear: r, hull: b, gate, lid, low, flank, L, doors, sideTools, top } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // the smile between the lamps, closed by the leading edge of the bonnet
      f.hole(reflect([[0, 648], [330, 648], [392, 640], [338, 566], [180, 536], [0, 530]]), 12, { depth: 46, lip: 7, grill: -16 })
      f.line(trim, [[-400, 655], [400, 655]], 4, 3)
      f.hole(reflect([[0, 352], [366, 352], [380, 300], [340, 256], [0, 250]]), 16, { depth: 80, lip: 9, grill: 20 })
      f.line(trim, [[-846, 536], [846, 536]], 3, 3)
      if (!low) { f.line(paint, [[-838, 372], [838, 372]], 9, 7); f.fill(metal, rect(0, 594, 66, 54), 10, 12); f.fill(0xa4151a, rect(0, 594, 57, 46), 9, 15); for (const k of sides) f.line(metal, [[k * 18, 611], [k * 12, 577]], 6, 17); f.line(metal, [[-15, 593], [15, 593]], 6, 17); f.mark(enamel, -214, 594, 116, 40, 6, true) }
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // big drops of glass that climb on to the wings
        const lamp = round(P([[414, 572], [500, 690], [560, 742], [640, 762], [738, 752], [770, 690], [786, 566], [700, 549], [440, 549]]), [14, 34, 34, 40, 26, 40, 20, 40, 14])
        f.fill(trim, lamp, 0, 4); f.fill(bright, shrink(lamp, 6), 0, 7); f.fill(0x1b1e22, shrink(lamp, 13), 0, 9)
        for (const [x, y, R, on] of [[524, 612, 44, 1], [628, 646, 33, 0]]) { f.circle(metal, s * x, y, R + 8, R + 8, 11); f.circle(trim, s * x, y, R, R, 13); f.circle(on ? head : bright, s * x, y, R * .74, R * .74, 15); f.circle(coverGlass, s * x, y, R * .8, R * .8, 17) }
        f.fill(signal[i], P([[700, 720], [742, 722], [752, 640], [716, 628]]), 10, 12); f.fill(metal, P([[640, 566], [742, 574], [716, 612], [664, 604]]), 8, 12)
        f.fill(coverGlass, shrink(lamp, 3), 0, 21)
        const tip = [[-L, 556], [-1800, 558], [-1766, 580], [-1630, 744], [-1700, 752], [-L, 742]]; corner(g, i, -1, tip, [[trim, 0, 4], [bright, 8, 6], ...(low ? [] : [[coverGlass, 4, 11]])])
        // round recesses beside the lower mouth
        f.hole(seq(20, t => [s * 448 + 62 * cos(t * 2 * PI) * s, 312 + 38 * sin(t * 2 * PI)]).slice(0, -1), 0, { depth: 40, lip: 6 })
        // tail lamps: a leaning wedge, red above, clear and amber steps below
        const lens = round(P([[700, 936], [566, 700], [580, 680], [800, 684], [812, 930]]), [14, 26, 12, 14, 16]); r.fill(trim, lens, 0, 4); r.fill(tail, shrink(lens, 7), 0, 7)
        r.fill(bright, P([[626, 786], [660, 846], [796, 842], [792, 786]]), 8, 9); r.fill(reverse, P([[632, 792], [646, 818], [790, 818], [788, 792]]), 6, 11); r.fill(signal[i], P([[650, 822], [662, 842], [790, 840], [790, 822]]), 6, 11)
        r.circle(stop, s * 724, 884, 40, 30, 11); r.fill(coverGlass, shrink(lens, 4), 0, 16)
        const back = [[L, 684], [1914, 690], [1772, 682], [1736, 780], [1694, 908], [1712, 930], [L, 930]]; wrap(g, i, 1, back, trim, 4, 14); wrap(g, i, 1, shrink(back, 8), tail, 7, 14); if (!low) { const v = sideTools(i, b); for (const [y, z0] of [[886, 1778], [820, 1766], [754, 1776], [712, 1790]]) v.fill(y === 820 ? reverse : y === 754 ? signal[i] : stop, [[z0, y - 22], [1880, y - 20], [1880, y + 20], [z0, y + 22]], 14, 11); wrap(g, i, 1, shrink(back, 5), coverGlass, 13, 14) }
        r.fill(reflector, P([[640, 420], [770, 424], [770, 398], [640, 394]]), 6, 5)
        if (!low) {
          // the step of the sills sweeping up into the rear arch, with the red letters on it
          b.patch(paint, 40, 6, (u, v) => { const z = lerp(-880, 948, u), k = smooth((z - 470) / 240); return flank(s, z, 186 + (52 + 196 * k) * v, 10 + 10 * sin(PI * v) ** .6 * (1 - k * .4)) }, null, s > 0)
          sideTools(i, b).mark(enamel, 806, 356, 208, 62, 24, s === 1); doors[i][0] && sideTools(i, doors[i][0]).line(trim, [[-780, 306], [476, 306]], 4, 4)
          b.tube(trim, 5, [[s * 575, 1398, -40], [s * 590, 1408, 400], [s * 584, 1392, 960], [s * 566, 1340, 1440]], 6, 22)
        } }
      // the spoiler over the glass, open under its middle
      const span = 566, fin = (t, v, d = 0) => [t * (span + 10 * v), 1341 - 16 * t * t - 10 * v * v + d, 1478 + 292 * v - 62 * t * t]
      lid.patch(paint, 30, 8, (u, v) => fin(u * 2 - 1, v), null, true); lid.patch(paint, 30, 3, (u, v) => fin(u * 2 - 1, 1, -(10 + 26 * Math.abs(u * 2 - 1) ** 2.4) * v)); lid.patch(trim, 30, 6, (u, v) => { const t = u * 2 - 1; return fin(t, v, -(4 + (6 + 26 * Math.abs(t) ** 2.4) * smooth(v * 1.4))) })
      for (const s of sides) lid.patch(paint, 6, 5, (u, v) => { const q = fin(s, u); q[1] -= v * (14 + 84 * smooth((u - .15) / .6) * (1 - u * .35)); q[2] += v * 24 * u; return q })
      lid.pod(stop, 0, 1312, 1758, 92, 7, 6, .4)
      r.line(trim, [[-812, 640], [812, 640]], 5, 3); r.line(trim, [[-820, 420], [820, 420]], 3, 3); r.fill(trim, reflect([[0, 336], [330, 336], [420, 318], [610, 316], [610, 240], [0, 240]]), 14, 4)
      if (!low) { gate.fill(paint, rect(0, 868, 480, 44), 14, 13); gate.line(trim, [[-226, 846], [226, 846]], 6, 12); gate.fill(metal, rect(0, 918, 62, 46), 9, 9); gate.fill(0xa4151a, rect(0, 918, 54, 39), 8, 12); for (const k of sides) gate.line(metal, [[k * 17, 932], [k * 11, 904]], 5, 14); gate.line(metal, [[-14, 918], [14, 918]], 5, 14); gate.mark(enamel, 430, 716, 150, 48, 8); wiper(g, 0, .15, .62, .17); b.tube(trim, 5, [[0, 1400, 1212], [0, 1552, 1372]], 6, 2); b.pod(trim, 0, 1404, 1206, 24, 10, 36, .6) }
    },
    engine(b) { inline(b, { x: 40, y: 742, z: -1410, n: 4, pitch: 96, across: true, cover: 0xb3222a, lid: 0xb9bec4 }); b.radiator(-1800, 640, 760); b.airbox(-430, 700, -1330, 118, 150); b.tube(0x24272a, 42, [[-350, 700, -1330], [-250, 720, -1440], [-190, 700, -1500]]); b.battery(440, 730, -1160); b.tank(500, 710, -1480, 62, 62, 0xd8d6c8); b.tank(300, 800, -1130, 46, 50, 0x2a2d30); b.pod(0xb9bec4, 10, 650, -1580, 210, 60, 70, .4) } },
}
