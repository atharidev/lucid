// Nissan Skyline 2000 GT-R KPGC10, 1971. Sizes from Nissan's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { blade, bowl, corner } from './kit.js'
const { sin, cos, PI, abs, max } = Math
const shape = form({ L: 4330, base: 2570, over: 690,
  top: [[-2110, 772], [-2050, 794], [-1800, 830], [-1475, 868], [-1100, 896], [-760, 914], [-300, 920], [200, 926], [700, 934], [1095, 938], [1500, 930], [1800, 912], [2000, 892], [2110, 870]],
  side: [[-2110, 730], [-1800, 776], [-1475, 804], [-1000, 830], [-500, 844], [0, 850], [600, 862], [1095, 866], [1500, 850], [1900, 818], [2110, 792]],
  plan: [[-2165, 726], [-2060, 758], [-1800, 782], [-1475, 794], [-1000, 800], [0, 805], [800, 805], [1095, 802], [1500, 790], [1900, 762], [2165, 716]],
  sill: [[-2165, 330], [-1850, 280], [-1050, 236], [660, 236], [1500, 282], [1800, 316], [2165, 372]],
  nose: [[330, -2120], [380, -2140], [470, -2150], [530, -2150], [560, -2120], [680, -2136], [760, -2165], [785, -2140]],
  tail: [[372, 2100], [430, 2136], [520, 2150], [590, 2126], [700, 2140], [790, 2160], [850, 2165], [876, 2120]], bend: [[20, 36, 34], [18, 34, 34]] })
export default {
  like: 12, eye: [.330, 1.070, .070],
  data: { make: 'Nissan', name: 'Skyline 2000 GT-R KPGC10', year: 1971, drive: 'RWD', cc: 1989, mass: 1100, tank: 100,
    meta: ['JP', 'Classic coupe', 'Free-breathing straight six', '#a9aca8', 'S20', 'I6', 'NA', 'front', 'RHD', 'strut / semi-trailing arm', 'plate'],
    dimensions: [4330, 1610, 1370, 2570, 1370, 1365], tires: [[195, 60, 15], [225, 50, 15]], wheels: [34, [4, -14], [7.5, 9], 15, 205, 230, 15, 15], brakes: [[270, 20], [240, 0]],
    geom: [.555, .480, .17, 1.62, .56, .90], rc: [850, 7600, 0, 0, 0], shaft: [[2.957, 1.858, 1.311, 1, .852], 4.444, 2.922, .27],
    dyno: [[850, 104], [1800, 132], [2800, 150], [3800, 163], [4800, 173], [5600, 177], [6400, 171], [7000, 161], [7300, 150], [7600, 132]],
    setup: [34, 16.5, -.9, -1.0, 5.2, 26, 30, 1850, 2700, 14, 9, 46, 17, 62, 93, 4, 36, 1, .87], response: [.15, .28, .064, 3000, .052], tuning: [107, 126, 118], options: { gripX: .97 }, engine: 'S20 · 2.0 I6 24-valve' },
  body: { ...shape, crease: true, roll: 5,
    section: [[0, 34], [.10, 14], [.20, 6], [.34, 3], [.48, 1], [.62, 0], [.74, 0], [.86, 5], [.94, 12], [1, 24]],
    // the line that starts over the front wheel and rises behind the door
    sculpt: (z, y) => 6 * bell((y - lerp(700, 716, (z + 2165) / 4330)) / 12) * smooth((z + 1900) / 300) * smooth((560 - z) / 160) - 12 * bell((y - 690) / 60) * smooth((z - 520) / 160) * smooth((2050 - z) / 300),
    crown: (x, z, r) => z < -760 ? 12 * bell((x - 330) / 40) * (1 - r ** 8) : 0,
    hood: [-2090, 640, 660], boot: [2165, 600, 640], gate: [610, 620],
    doors: [-690, 500], threshold: z => 60 * smooth((z + 830) / 120) * smooth((840 - z) / 220), cut: (j, v) => j ? -10 * (1 - v) ** 4 : 20 * (1 - v) ** 4,
    glass: { foot: [-770, 664, 130], header: [-240, 568, 1286, 50, 28], roof: [[60, 588, 1350, 34, 26], [420, 590, 1366, 0, 26], [660, 580, 1354, -18, 26]], back: [860, 562, 1316, -50, 28], heel: [1390, 610, -90],
      post: 40, sail: 270, kick: -90, cRound: 30, rake: 14, b: 26, a: .040, c: .06, top: .94, frameless: false },
    mirrors: [-1290, 948, 60, 40, 44, 50, .5, -30], blackMirrors: true, handles: [[380, 756, 1]], cap: [-1, 1560, 740, 70, 70, .5], indicator: [-1720, 640, 40, 20], plates: [[0, 420, 14], [0, 470, 16]], exhaust: [[-420, 270, 44, 2130]],
    badge: 'GT-R', emblem: '#b5161c', keepWing: true, optics: [560, 660, 700, 780, 84, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, gate, low, L, axles, flank, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // full-width dark face with four round lamps, a bright frame round it, the GT-R letters in the mesh
      f.fill(metal, reflect([[0, 768], [716, 764], [726, 740], [720, 584], [0, 578]]), 12, 3); f.fill(0x0d0e10, reflect([[0, 758], [706, 754], [714, 736], [708, 594], [0, 588]]), 10, 6)
      f.hole(reflect([[0, 748], [364, 746], [364, 604], [0, 600]]), 6, { depth: 34, lip: 4, grill: 12 }); f.line(metal, [[-364, 676], [364, 676]], 5, 6); if (!low) f.mark(enamel, 210, 700, 130, 46, 10, true)
      for (const [o, y, h] of [[f, 500, 66], [r, 552, 70]]) { o.fill(metal, reflect([[0, y + h / 2], [716, y + h / 2 - 2], [730, y], [716, y - h / 2], [0, y - h / 2]]), 14, 26); o.line(0x9a9da2, [[-700, y - 6], [700, y - 6]], 3, 30) }
      f.hole(reflect([[0, 450], [420, 448], [400, 372], [0, 366]]), 10, { depth: 60, lip: 6, base: 0x141518 }); if (!low) for (let j = 0; j < 4; j++) f.line(0x83878c, [[-390, 378 + j * 18], [390, 378 + j * 18]], 7, -46); f.fill(trim, reflect([[0, 346], [560, 356], [690, 384], [684, 330], [0, 296]]), 12, 18)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        for (const x of [452, 612]) { f.circle(metal, s * x, 672, 73, 73, 9); f.circle(bright, s * x, 672, 64, 64, 12); f.circle(head, s * x, 672, 34, 34, 14); if (!low) for (let k = -4; k < 5; k++) { const h = 58 * (1 - (k / 5) ** 2) ** .5; f.line(metal, [[s * x + k * 12, 672 - h], [s * x + k * 12, 672 + h]], 1.6, 16) } f.circle(coverGlass, s * x, 672, 66, 66, 19) }
        f.fill(signal[i], P([[500, 448], [500, 412], [646, 414], [646, 446]]), 8, 9)
        corner(g, i, -1, [[-2150, 536], [-1980, 530], [-1980, 470], [-2150, 466]], [[metal, 0, 26]]); corner(g, i, 1, [[2150, 588], [1880, 578], [1880, 520], [2150, 516]], [[metal, 0, 26]])
        // twin tail lamps on a dark panel
        const lens = round(P([[318, 646], [318, 762], [690, 764], [690, 644]]), [8, 8, 8, 8]); r.fill(metal, lens, 0, 5); r.fill(0x141518, shrink(lens, 7), 0, 7); r.fill(tail, P([[520, 656], [520, 752], [680, 752], [680, 656]]), 7, 10); r.fill(stop, P([[404, 656], [404, 752], [512, 752], [512, 656]]), 7, 10); r.fill(signal[i], P([[328, 706], [328, 752], [396, 752], [396, 706]]), 6, 10); r.fill(reverse, P([[328, 656], [328, 698], [396, 698], [396, 656]]), 6, 10); r.fill(coverGlass, shrink(lens, 6), 0, 16)
        // riveted black flares over the rear wheels, narrow lips at the front
        for (const [j, z] of axles.entries()) { const w = j ? 66 : 24, R = j ? 332 : 322; b.patch(j ? trim : paint, 40, 6, (u, v) => { const q = lerp(-.02, 1.02, u) * PI, o = R + (j ? 74 : 26) * v, y = 306 + o * sin(q), p = flank(s, z + o * cos(q), max(250, y), 0); return [p[0] + s * w * (1 - v) ** .7, y, z + o * cos(q)] }, null, s > 0); if (j && !low) for (let k = 0; k < 11; k++) { const q = lerp(.08, .92, k / 10) * PI, p = flank(s, z + 392 * cos(q), 306 + 392 * sin(q), 9); b.pod(metal, p[0], p[1], p[2], 5, 7, 7, .9) } }
        if (!low) { sideTools(i, b).mark(enamel, -960, 600, 130, 44, 9, s === 1); sideTools(i, b).line(metal, [[-1040, 262], [640, 262]], 9, 8); } }
      blade(lid, paint, trim, (t, v) => [t * 676, 912 + 60 * smooth(v) - 10 * t * t, 1960 + 186 * v - 12 * t * t], (t, v) => 14 + 24 * smooth(v))
      r.fill(0x141518, rect(0, 704, 616, 108), 6, 6); if (!low) { gate.mark(enamel, 0, 700, 130, 46, 10); gate.circle(0xb5161c, 0, 826, 13, 13, 7) }
    },
    engine(b) {
      // S20: 24 valves under two slim covers, three twin-choke carburettors with open trumpets
      inline(b, { x: 0, y: 770, z: -1330, n: 6, pitch: 82, cover: 0xb4b8bc, lid: 0x24262a, code: 'NISSAN', cables: true, flow: 1 }); for (let k = 0; k < 6; k++) { const z = -1330 + (k - 2.5) * 82; b.tube(0xd6d8da, 22, [[196, 700, z], [270, 712, z], [330, 722, z]]); b.cap(0xe6e7e8, 340, 722, z, 30, 10) } for (let k = 0; k < 3; k++) b.box(0x8f9498, 262, 706, -1330 + (k - 1) * 164, 60, 70, 120)
      for (let k = 0; k < 6; k++) b.tube(0x9a8f80, 17, [[-150, 660, -1330 + (k - 2.5) * 82], [-230, 640, -1330 + (k - 2.5) * 82], [-250, 520, -1330 + (k - 2.5) * 44]])
      b.radiator(-1960, 640, 520); b.battery(-420, 690, -1700); b.tank(430, 740, -960, 48, 60, 0xd8d6c8); b.tank(-420, 740, -940, 52, 54, 0x2a2d30); b.tube(0xc4c8cc, 14, [[-540, 800, -1420], [0, 850, -1180], [540, 800, -1420]])
    } },
}
