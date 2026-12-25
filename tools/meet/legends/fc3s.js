// Mazda Savanna RX-7 Infini FC3S, 1990. Sizes from Mazda's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth, blend } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import { retractable } from '@apex/bodies/lamp-wells.js'
import { form } from './form.js'
import { skirt, blade, corner, ledge } from './kit.js'
const { sin, PI, abs } = Math
const headlamps = retractable({ start: -2010, rear: -1650, inner: z => 392 - 16 * smooth((z + 2010) / 360), outer: z => 676 + 16 * smooth((z + 2010) / 620) + 10 * smooth((z + 1450) / 560), end: 706, fillet: 20, axisY: -12, axisZ: -40, angle: .78, pad: [14, 12, 6, 6], box: [524, 236, 170, 230, 480],
  optic(view, { M, low }) { for (const [m, w, h, r, d] of [[0x17171b, 240, 164, 16, 3], [0x070808, 218, 138, 14, 6], [M.metal, 206, 132, 22, 9], [M.bright, 196, 122, 18, 11], [M.head, 188, 114, 16, 13]]) view.fill(m, rect(0, 0, w, h), r, d); if (!low) { for (let j = -16; j <= 16; j++) view.line(M.metal, [[5.4 * j, -53], [5.4 * j, 53]], 2, 15); view.fill(M.coverGlass, rect(0, 0, 192, 120), 16, 16) } } })
const shape = form({ L: 4335, base: 2430, over: 880,
  top: [[-2080, 636], [-1990, 676], [-1800, 736], [-1550, 796], [-1290, 838], [-1000, 872], [-800, 890], [-300, 904], [200, 918], [700, 932], [1200, 944], [1600, 946], [1850, 940], [2000, 926], [2100, 904]],
  side: [[-2080, 592], [-1850, 680], [-1550, 752], [-1288, 792], [-850, 822], [-300, 844], [300, 862], [900, 880], [1142, 886], [1600, 884], [1900, 870], [2100, 836]],
  plan: [[-2167, 690], [-2000, 772], [-1700, 822], [-1288, 845], [-850, 832], [-200, 826], [500, 832], [1142, 845], [1550, 834], [1900, 796], [2167, 736]],
  sill: [[-2167, 196], [-1650, 190], [-860, 188], [780, 190], [1500, 228], [1680, 256], [2167, 296]],
  nose: [[180, -2090], [230, -2140], [330, -2150], [440, -2162], [510, -2167], [570, -2150], [610, -2118], [650, -2050], [690, -1950]],
  tail: [[268, 2070], [330, 2120], [430, 2154], [520, 2167], [590, 2160], [640, 2126], [740, 2116], [840, 2106], [900, 2090], [930, 2050]], bend: [[58, 94, 64], [36, 66, 58]] })
export default {
  like: 4, eye: [.345, 1.012, .110],
  data: { make: 'Mazda', name: 'Savanna RX-7 FC3S', year: 1990, drive: 'RWD', cc: 1308, mass: 1230, tank: 63,
    meta: ['JP', 'Coupe', 'Sweet turning rotary', '#eceae3', '13B-T', 'R2', 'turbo', 'front', 'RHD', 'strut / multilink', 'viscous'],
    dimensions: [4335, 1690, 1270, 2430, 1450, 1440], tires: [[205, 50, 16], [225, 45, 16]], wheels: [36, [34, 24], [8, 8.5], 16, 215, 235, 16, 16], brakes: [[276, 22], [273, 20]],
    geom: [.510, .462, .166, 1.40, .56, .84], rc: [900, 8000, .90, 3400, .24], shaft: [[3.483, 2.015, 1.391, 1, .762], 4.3, 3.288, .22],
    dyno: [[900, 90], [1600, 126], [2300, 178], [2900, 240], [3500, 270], [4500, 266], [5400, 256], [6000, 246], [6500, 236], [7200, 204], [8000, 154]],
    setup: [36, 15.2, -1.3, -1.2, 6.2, 32, 38, 2140, 3240, 16, 11, 45, 19, 66, 98, 5, 38, 1, .93], response: [.11, .30, .062, 3200, .05], tuning: [106, 124, 118, 1.25, 1.5, 1.4], options: { gripX: 1.01 }, engine: '13B-T · 1.3 Twin Rotor' },
  body: { ...shape, ...headlamps.params, crease: true, roll: 8,
    section: [[0, 34], [.07, 14], [.14, 6], [.28, 3], [.42, 1], [.55, 0], [.70, 1], [.84, 6], [.92, 14], [1, 32]],
    sculpt: (z, y, t, [f, r]) => -9 * (bell((z - f) / 360) + bell((z - r) / 380)) * smooth((t - .6) / .26) + 3 * bell((y - lerp(540, 556, (z + 2167) / 4335)) / 9),
    crown: (x, z, r) => z < -720 ? 6 * bell((x - lerp(560, 420, smooth((-z - 900) / 900))) / 50) * (1 - r ** 8) : 0,
    boot: [2167, 600, 640], hatch: true, gate: [664, 650],
    doors: [-690, 540], threshold: z => 86 * smooth((z + 830) / 120) * smooth((880 - z) / 220), cut: (j, v) => j ? 40 * v - 30 * (1 - v) ** 4 + 14 * sin(PI * v) : 34 * (1 - v) ** 4 - 14 * sin(PI * v),
    glass: { foot: [-836, 700, 180], header: [-160, 558, 1210, 66, 30], roof: [[110, 586, 1256, 38, 28], [380, 588, 1264, -2, 28]], back: [600, 574, 1246, -30, 30], heel: [1700, 640, -90],
      post: 52, sail: 480, kick: -30, cRound: 60, rake: 18, b: 34, a: .056, c: .07, top: .925, frameless: true },
    mirrors: [-470, 930, 34, 86, 60, 70, .5, -44], handles: [[420, 756, 1.02]], cap: [-1, 1440, 740, 84, 80, .4], indicator: [-930, 610, 40, 18], plates: [[0, 380, 6], [0, 742, 10]], exhaust: [[-560, 240, 50, 2120], [560, 240, 50, 2120]],
    badge: 'RX-7', emblem: '#d9dce0', keepWing: true, optics: [524, 630, 650, 742, 84, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, bonnet, hood, top, lid, gate, low, L, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, enamel, bright, signal, coverGlass, stop, head } = M
      headlamps.hardware(g)
      f.hole(reflect([[0, 398], [330, 394], [316, 300], [0, 292]]), 12, { depth: 86, lip: 7, base: 0x141518 }); if (!low) { for (let j = 0; j < 5; j++) f.line(j % 2 ? 0x83878c : 0x5a5e64, [[-306, 308 + j * 18], [306, 308 + j * 18]], 8, -66); for (const x of [-180, 0, 180]) f.line(paint, [[x, 296], [x, 392]], 9, 2); f.mark(enamel, 0, 552, 150, 38, 6, true) }
      f.line(trim, [[-800, 446], [800, 446]], 3, 3)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        f.fill(trim, P([[430, 540], [430, 588], [664, 582], [664, 536]]), 6, 4); f.fill(bright, P([[438, 547], [438, 580], [656, 575], [656, 543]]), 4, 8); f.fill(trim, P([[440, 466], [440, 506], [668, 502], [668, 464]]), 6, 4); f.fill(signal[i], P([[446, 471], [446, 501], [662, 497], [662, 469]]), 4, 8)
        f.hole(P([[430, 396], [700, 388], [680, 306], [420, 300]]), 14, { depth: 66, lip: 7, base: 0x141518 }); f.fill(metal, rect(s * 540, 348, 176, 66), 12, -14); f.fill(bright, rect(s * 540, 348, 160, 52), 10, -10); f.fill(coverGlass, rect(s * 540, 348, 168, 58), 10, -4); f.fill(trim, P([[380, 236], [560, 238], [552, 212], [388, 210]]), 6, 5)
        corner(g, i, -1, [[-2020, 512], [-1900, 512], [-1900, 472], [-2020, 472]], [[trim, 0, 4], [signal[i], 5, 8]])
        // smoked lamp with two round lights and an amber end
        const lens = round(P([[190, 676], [190, 816], [560, 822], [800, 816], [800, 666], [560, 666]]), [12, 12, 40, 6, 6, 40]); r.fill(trim, lens, 0, 4); r.fill(0x24090b, shrink(lens, 8), 0, 7); r.fill(reverse, P([[210, 690], [210, 802], [380, 808], [380, 688]]), 5, 10)
        for (const [x, m] of [[478, stop], [612, tail]]) { r.circle(0x0c0c0e, s * x, 746, 58, 58, 9); r.circle(m, s * x, 746, 49, 49, 11); r.circle(0x5a0a0d, s * x, 746, 16, 16, 13) } r.fill(signal[i], P([[706, 690], [706, 798], [790, 796], [790, 688]]), 10, 10); r.fill(coverGlass, shrink(lens, 5), 0, 18)
        const back = [[L, 666], [2010, 676], [1960, 690], [1960, 800], [2020, 820], [L, 816]]; corner(g, i, 1, back, [[trim, 0, 4], [signal[i], 8, 7], ...(low ? [] : [[coverGlass, 4, 11]])]); r.line(trim, P([[0, 470], [780, 470]]), 4, 3)
        if (!low) { skirt(g, i, s, paint, -910, 780, 156, 262, 24, 30);
          lid.patch(paint, 8, 10, (u, v) => { const a = lerp(1870, 1960, v), c = lerp(2080, 2130, v); return [s * (690 - 4 * v), lerp(912, 1012, v), lerp(a, c, u)] }, null, s > 0); lid.patch(paint, 8, 10, (u, v) => { const a = lerp(1870, 1960, v), c = lerp(2080, 2130, v); return [s * (636 + 10 * v), lerp(912, 1012, v), lerp(a, c, u)] }, null, s < 0) } }
      r.fill(trim, rect(0, 744, 376, 146), 6, 5); f.fill(paint, reflect([[0, 240], [640, 250], [770, 270], [762, 212], [0, 178]]), 12, 20); r.fill(trim, reflect([[0, 330], [400, 330], [440, 300], [430, 262], [0, 258]]), 12, 4)
      // low bonnet scoop for the cooler on top of the engine
      const lift = (u, v) => { const x = 2 * u - 1; return top(x * lerp(196, 226, v), -1500 + 330 * v + 12 * x * x, 34 * (1 - v) ** .8 * (1 - x ** 8) + 3) }; hood.patch(paint, 22, 10, lift, null, true); hood.patch(trim, 22, 4, (u, v) => blend(lift(u, 0), top((2 * u - 1) * 196, -1496 + 12 * (2 * u - 1) ** 2, 2), v))
      blade(lid, paint, trim, (t, v) => [t * 700, 1004 + 8 * sin(PI * v) + 18 * v - 10 * t * t, 1970 + 164 * v - 34 * t * t], (t, v) => 9 + 15 * sin(PI * smooth(v))); lid.pod(stop, 0, 912, 2074, 90, 16, 10, .4)
      ledge(b, trim, -810, -470, 888, 796, 670, 650, 160); if (!low) wiper(g, .1, .12, .5, .16)
    },
    engine(b) {
      // 13B turbo: short rotor housings low down, the cooler lying on top, single turbo at the left
      b.radiator(-1880, 610, 640); b.pod(0x54585c, 0, 470, -1240, 190, 150, 214, .42); for (let j = 0; j < 3; j++) b.box(0x8b8f93, 0, 486, -1356 + 96 * j, 330, 226, 20)
      b.box(0x9ea3a8, 0, 700, -1250, 380, 52, 250); for (let k = -11; k < 12; k++) b.box(k % 2 ? 0x7d8287 : 0xc4c8cc, k * 16, 728, -1250, 7, 6, 244); b.tube(0x24262a, 36, [[190, 690, -1250], [290, 670, -1250], [300, 580, -1160]]); b.tube(0xb9bcbf, 34, [[-190, 690, -1250], [-270, 668, -1200], [-200, 620, -1080]])
      b.pod(0x8d8478, 240, 540, -1140, 90, 78, 84, .4); b.airbox(-430, 640, -1480, 120, 130); b.tube(0x1d1f23, 36, [[-330, 640, -1480], [-60, 610, -1560], [220, 560, -1300]]); b.battery(420, 640, -1560); b.tank(430, 700, -980, 54, 58, 0xd8d6c8); b.tank(-430, 690, -1000, 56, 56, 0x2a2d30); b.cap(0x24262a, -120, 640, -1420, 26, 18); b.tube(0xb9bcbf, 15, [[-540, 744, -1160], [-250, 764, -1020], [250, 764, -1020], [540, 744, -1160]])
    } },
}
