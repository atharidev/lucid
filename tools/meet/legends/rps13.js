// Nissan 180SX Type X, 1996. Sizes from Nissan's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wiper } from '@apex/bodies/fixtures.js'
import { retractable } from '@apex/bodies/lamp-wells.js'
import { form } from './form.js'
import { skirt, blade, corner, ledge, sr20 } from './kit.js'
const { sin, PI, abs } = Math
const headlamps = retractable({ start: -2070, rear: -1700, inner: z => 372 - 16 * smooth((z + 2070) / 380), outer: z => 668 + 22 * smooth((z + 2070) / 620) + 10 * smooth((z + 1450) / 560), end: 706, fillet: 20, axisY: -12, axisZ: -40, angle: .80, pad: [14, 12, 6, 6], box: [524, 244, 176, 238, 480],
  optic(view, { M, low }) { for (const [m, w, h, r, d] of [[0x17171b, 240, 172, 16, 3], [0x070808, 218, 146, 14, 6], [M.metal, 206, 140, 22, 9], [M.bright, 196, 130, 18, 11], [M.head, 188, 122, 16, 13]]) view.fill(m, rect(0, 0, w, h), r, d); if (!low) { for (let j = -16; j <= 16; j++) view.line(M.metal, [[5.4 * j, -57], [5.4 * j, 57]], 2, 15); view.fill(M.coverGlass, rect(0, 0, 192, 128), 16, 16) } } })
const shape = form({ L: 4520, base: 2475, over: 970,
  top: [[-2170, 632], [-2070, 676], [-1900, 730], [-1650, 792], [-1400, 840], [-1150, 876], [-900, 904], [-700, 920], [-300, 934], [200, 946], [700, 956], [1200, 962], [1600, 958], [1850, 948], [2050, 930], [2190, 906]],
  side: [[-2170, 592], [-1950, 676], [-1650, 742], [-1290, 792], [-900, 828], [-300, 856], [300, 874], [900, 890], [1300, 896], [1750, 886], [2190, 850]],
  plan: [[-2260, 690], [-2080, 772], [-1750, 822], [-1290, 845], [-850, 834], [-200, 832], [500, 836], [1185, 847], [1650, 834], [2000, 800], [2260, 740]],
  sill: [[-2260, 206], [-1700, 198], [-880, 196], [820, 196], [1570, 228], [1730, 254], [2260, 292]],
  nose: [[190, -2180], [240, -2226], [330, -2242], [430, -2256], [500, -2260], [560, -2248], [610, -2206], [650, -2130], [690, -2030]],
  tail: [[264, 2164], [320, 2212], [420, 2244], [510, 2260], [580, 2254], [640, 2220], [720, 2212], [820, 2204], [880, 2196], [930, 2150]], bend: [[60, 98, 66], [36, 64, 58]] })
export default {
  like: 45, eye: [.350, 1.028, .100],
  data: { make: 'Nissan', name: '180SX Type X', year: 1996, drive: 'RWD', cc: 1998, mass: 1220, tank: 65,
    meta: ['JP', 'Coupe', 'Long glass, light nose', '#e9e9e4', 'SR20DET', 'I4', 'turbo', 'front', 'RHD', 'strut / multilink', 'plate'],
    dimensions: [4520, 1695, 1290, 2475, 1465, 1460], tires: [[215, 45, 17], [225, 45, 17]], wheels: [35, [30, 28], [8, 8.5], 18, 218, 238, 17, 17], brakes: [[280, 26], [258, 18]],
    geom: [.548, .480, .184, 1.45, .59, .86], rc: [850, 7200, .74, 3300, .22], shaft: [[3.321, 1.902, 1.308, 1, .759], 4.083, 3.382, .24],
    dyno: [[850, 94], [1600, 134], [2300, 174], [2900, 226], [3500, 264], [4000, 275], [4800, 273], [5400, 265], [6000, 248], [6500, 226], [7200, 188]],
    setup: [35, 15.0, -1.5, -1.3, 6.6, 33, 42, 2200, 3340, 17, 12, 45, 20, 67, 100, 6, 38, 1, .92], response: [.10, .33, .060, 3300, .05], tuning: [106, 122, 117, 1.2, 1.5, 1.4], options: { gripX: 1.01 }, engine: 'SR20DET · 2.0 I4 Turbo' },
  body: { ...shape, ...headlamps.params, crease: true, roll: 8,
    section: [[0, 34], [.07, 14], [.14, 6], [.28, 3], [.42, 1], [.55, 0], [.70, 1], [.84, 6], [.92, 14], [1, 32]],
    sculpt: (z, y) => 3 * bell((y - lerp(560, 580, (z + 2260) / 4520)) / 9),
    crown: (x, z, r) => z < -760 ? 6 * bell((x - lerp(600, 470, smooth((-z - 900) / 1000))) / 50) * (1 - r ** 8) : 0,
    boot: [2260, 600, 640], hatch: true, gate: [664, 650],
    doors: [-700, 640], threshold: z => 88 * smooth((z + 840) / 120) * smooth((960 - z) / 220), cut: (j, v) => j ? -34 * (1 - v) ** 4 + 14 * sin(PI * v) : 34 * (1 - v) ** 4 - 14 * sin(PI * v),
    glass: { foot: [-856, 706, 170], header: [-176, 566, 1236, 66, 30], roof: [[120, 592, 1279, 38, 28], [400, 594, 1284, 0, 28]], back: [690, 574, 1262, -44, 30], heel: [1880, 618, -96],
      post: 50, sail: 430, kick: 10, cRound: 120, rake: 20, b: 34, a: .056, c: .07, top: .925, frameless: true },
    mirrors: [-476, 944, 34, 88, 62, 68, .5, -42], handles: [[470, 776, 1.02]], cap: [-1, 1480, 760, 84, 80, .4], indicator: [-930, 610, 34, 16], plates: [[0, 440, 6], [0, 470, 8]], exhaust: [[-520, 246, 54, 2226]],
    badge: '180SX', emblem: '#d9dce0', keepWing: true, optics: [524, 640, 650, 742, 84, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, gate, low, L, doors, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, enamel, bright, signal, coverGlass, stop, head } = M
      headlamps.hardware(g)
      f.hole(reflect([[0, 380], [196, 378], [172, 262], [0, 256]]), 18, { depth: 96, lip: 8, base: 0x141518 })
      if (!low) { for (let j = 0; j < 6; j++) f.line(j % 2 ? 0x83878c : 0x5a5e64, [[-170, 276 + j * 18], [170, 276 + j * 18]], 8, -72); f.ring(metal, 0, 586, 26, 18, 4, 7); f.line(metal, [[-32, 586], [32, 586]], 6, 8) }
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        f.fill(trim, P([[404, 520], [404, 562], [500, 560], [500, 520]]), 5, 4); f.fill(bright, P([[410, 526], [410, 556], [494, 554], [494, 526]]), 4, 8)
        f.hole(P([[216, 418], [560, 424], [560, 330], [236, 318]]), 16, { depth: 74, lip: 8, base: 0x141518 }); f.circle(metal, s * 512, 376, 34, 34, -8); f.circle(signal[i], s * 512, 376, 29, 29, -5); f.circle(coverGlass, s * 512, 376, 31, 31, 0)
        f.hole(P([[626, 436], [742, 460], [700, 366], [640, 360]]), 12, { depth: 40, lip: 6 })
        corner(g, i, -1, [[-2060, 548], [-1986, 548], [-1986, 512], [-2060, 512]], [[trim, 0, 4], [signal[i], 5, 8]])
        // round lights behind one smoked red pane, as on the Type X
        const lens = round(P([[262, 730], [262, 822], [560, 846], [820, 846], [820, 716], [560, 716]]), [14, 24, 40, 6, 6, 40]); r.fill(trim, lens, 0, 4); r.fill(0x2c0607, shrink(lens, 8), 0, 7)
        for (const [x, m, R] of [[700, stop, 48], [586, tail, 45], [478, signal[i], 40], [382, reverse, 34]]) { r.circle(metal, s * x, 780, R + 4, R + 4, 9); r.circle(m, s * x, 780, R, R, 11) } r.fill(coverGlass, shrink(lens, 5), 0, 18)
        const back = [[L, 716], [2070, 726], [2016, 742], [2016, 826], [2080, 846], [L, 846]]; corner(g, i, 1, back, [[trim, 0, 4], [tail, 8, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        r.fill(reflector, P([[610, 420], [748, 424], [748, 396], [610, 392]]), 6, 5)
        if (!low) { skirt(g, i, s, paint, -930, 830, 160, 268, 26, 30)
          lid.patch(paint, 8, 10, (u, v) => { const a = lerp(1990, 2050, v), c = lerp(2170, 2200, v); return [s * (640 + 8 * v), lerp(930, 1052, v), lerp(a, c, u)] }, null, s > 0); lid.patch(paint, 8, 10, (u, v) => { const a = lerp(1990, 2050, v), c = lerp(2170, 2200, v); return [s * (604 + 12 * v), lerp(930, 1052, v), lerp(a, c, u)] }, null, s < 0); lid.patch(paint, 2, 10, (u, v) => [s * lerp(604 + 12 * v, 640 + 8 * v, u), lerp(930, 1052, v), lerp(1990, 2050, v)]) } }
      r.fill(trim, rect(0, 776, 520, 84), 6, 5); if (!low) r.mark(enamel, 0, 776, 170, 38, 9)
      ledge(b, trim, -830, -470, 904, 806, 676, 656, 160)
      f.fill(trim, reflect([[0, 230], [560, 236], [720, 254], [716, 206], [0, 188]]), 10, 16); r.fill(trim, reflect([[0, 336], [380, 336], [440, 300], [430, 266], [0, 262]]), 12, 4)
      blade(lid, paint, trim, (t, v) => [t * 662, 1046 + 10 * sin(PI * v) + 20 * v - 6 * t * t, 2034 + 176 * v - 10 * t * t], (t, v) => 9 + 15 * sin(PI * smooth(v)))
      if (!low) { lid.pod(stop, 0, 1040, 2180, 140, 6, 8, .4); wiper(g, 0, .12, .5, .13) }
    },
    engine(b) { sr20(b, { z: -1270, front: -2010, low: 14, wide: 590 }) } },
}
