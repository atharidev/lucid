// Toyota MR2 GT-S SW20, 1992. Sizes from Toyota's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { retractable } from '@apex/bodies/lamp-wells.js'
import { form } from './form.js'
import { skirt, blade, corner, ledge, rings, strip } from './kit.js'
const { sin, PI } = Math
const headlamps = retractable({ start: -1900, rear: -1540, inner: z => 402 - 14 * smooth((z + 1900) / 360), outer: z => 668 + 20 * smooth((z + 1900) / 620), end: 702, fillet: 20, axisY: -12, axisZ: -40, angle: .80, pad: [14, 12, 6, 6], box: [532, 232, 166, 226, 470],
  optic(view, { M, low }) { for (const [m, w, h, r, d] of [[0x17171b, 236, 160, 16, 3], [0x070808, 214, 136, 14, 6], [M.metal, 202, 128, 22, 9], [M.bright, 192, 118, 18, 11], [M.head, 184, 110, 16, 13]]) view.fill(m, rect(0, 0, w, h), r, d); if (!low) { for (let j = -16; j <= 16; j++) view.line(M.metal, [[5.3 * j, -52], [5.3 * j, 52]], 2, 15); view.fill(M.coverGlass, rect(0, 0, 188, 116), 16, 16) } } })
const shape = form({ L: 4170, base: 2400, over: 890,
  top: [[-2010, 598], [-1900, 646], [-1700, 712], [-1450, 776], [-1195, 824], [-950, 858], [-800, 874], [-300, 888], [300, 900], [900, 916], [1300, 918], [1600, 910], [1850, 894], [1990, 868]],
  side: [[-2010, 556], [-1850, 638], [-1600, 712], [-1195, 776], [-800, 796], [-200, 810], [400, 830], [900, 850], [1205, 860], [1600, 856], [1850, 836], [1990, 806]],
  plan: [[-2085, 640], [-1980, 736], [-1780, 802], [-1500, 836], [-1195, 847], [-700, 836], [0, 832], [700, 840], [1205, 847], [1600, 828], [1850, 786], [2085, 716]],
  sill: [[-2085, 214], [-1620, 200], [-800, 192], [760, 194], [1550, 236], [2085, 300]],
  nose: [[196, -2010], [250, -2056], [340, -2074], [450, -2085], [530, -2078], [580, -2050], [620, -1980], [660, -1870]],
  tail: [[280, 1990], [340, 2040], [440, 2076], [530, 2085], [610, 2070], [660, 2042], [760, 2030], [850, 2010], [880, 1960]], bend: [[66, 108, 72], [38, 70, 60]] })
export default {
  like: 1, eye: [.355, 1.000, -.020],
  data: { make: 'Toyota', name: 'MR2 GT-S SW20', year: 1992, drive: 'RWD', cc: 1998, mass: 1260, tank: 54,
    meta: ['JP', 'Mid-engine coupe', 'Engine behind you, nose light', '#1f8f92', '3S-GTE', 'I4', 'turbo', 'mid', 'RHD', 'strut / strut', 'viscous'],
    dimensions: [4170, 1695, 1240, 2400, 1470, 1450], tires: [[205, 50, 16], [225, 50, 16]], wheels: [36, [34, 32], [7.5, 8.5], 17, 215, 245, 17, 17], brakes: [[275, 28], [282, 22]],
    geom: [.420, .452, .175, 1.42, .58, .84], rc: [800, 7400, 1.05, 3100, .24], shaft: [[3.230, 1.913, 1.258, .918, .731], 4.285, 3.583, .23],
    dyno: [[800, 116], [1600, 162], [2300, 228], [2900, 296], [3400, 326], [4300, 320], [5200, 306], [6000, 286], [6500, 262], [7000, 228], [7400, 192]],
    setup: [36, 15.4, -1.3, -1.6, 6, 36, 46, 2160, 3300, 18, 9, 43, 19, 66, 98, 5, 38, 1, .93], response: [.11, .30, .062, 3100, .05], tuning: [106, 124, 118], options: { gripX: 1.02 }, engine: '3S-GTE · 2.0 I4 Turbo' },
  body: { ...shape, ...headlamps.params, crease: true, roll: 8,
    section: [[0, 40], [.08, 17], [.16, 7], [.30, 2], [.44, 0], [.58, 0], [.72, 3], [.85, 10], [.93, 19], [1, 36]],
    sculpt: (z, y) => -34 * bell((z - 660) / 130) * bell((y - 476) / 46), crown: (x, z, r) => z < -700 ? 8 * bell((x - 520) / 70) * (1 - r ** 8) : 0,
    boot: [2070, 600, 660], bulkhead: 560, noTowers: true, bayLabels: ['Front service', 'Engine'],
    doors: [-720, 480], threshold: z => 84 * smooth((z + 880) / 120) * smooth((720 - z) / 200), cut: (j, v) => j ? -40 * (1 - v) ** 3 : 36 * (1 - v) ** 4,
    glass: { foot: [-880, 706, 200], header: [-170, 562, 1178, 72, 30], roof: [[90, 590, 1228, 36, 26], [320, 588, 1236, -4, 26]], back: [560, 556, 1200, -16, 30], heel: [960, 566, -30],
      post: 46, sail: -90, kick: -40, cRound: 60, rake: 36, b: 36, a: .058, c: .08, top: .92, frameless: true },
    mirrors: [-560, 900, 32, 88, 62, 72, .5, -46], handles: [[370, 726, 1.02]], cap: [-1, 760, 724, 80, 80, .4], indicator: [-840, 590, 42, 18], plates: [[0, 300, 8], [0, 470, 10]], exhaust: [[-500, 246, 54, 2060], [500, 246, 54, 2060]],
    badge: 'MR2', emblem: '#d9dce0', keepWing: true, optics: [532, 630, 640, 730, 84, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, low, L, flank, sideTools } = g, { paint, tail, trim, metal, reverse, enamel, bright, signal, coverGlass, stop } = M
      headlamps.hardware(g)
      // one long low mouth with the driving lamps at its ends
      f.hole(reflect([[0, 412], [360, 410], [360, 306], [0, 302]]), 8, { depth: 80, lip: 6, base: 0x101113 }); f.line(paint, [[-352, 372], [352, 372]], 16, -4); if (!low) for (let j = 0; j < 3; j++) f.line(0x55595e, [[-346, 316 + 16 * j], [346, 316 + 16 * j]], 6, -60)
      rings(f, metal, 0, 566, 78, 5); f.fill(trim, reflect([[0, 252], [600, 262], [760, 290], [750, 232], [0, 200]]), 12, 16)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        f.fill(trim, P([[376, 308], [376, 408], [580, 404], [570, 320]]), 14, 3); f.fill(metal, P([[388, 318], [388, 398], [568, 394], [560, 328]]), 12, 6); f.fill(bright, P([[396, 326], [396, 390], [558, 386], [552, 334]]), 10, 8); f.fill(coverGlass, P([[390, 320], [390, 396], [566, 392], [558, 330]]), 12, 13)
        f.fill(trim, P([[430, 478], [430, 536], [736, 530], [736, 474]]), 6, 3); f.fill(signal[i], P([[438, 485], [438, 529], [736, 523], [736, 481]]), 5, 7); corner(g, i, -1, [[-L, 532], [-1880, 526], [-1880, 484], [-L, 474]], [[trim, 0, 3], [signal[i], 6, 7]])
        // stacked red lamps, amber round the corner
        const lens = round(P([[300, 646], [300, 764], [748, 764], [748, 646]]), 6); r.fill(trim, lens, 0, 3); r.fill(0x3a0c0e, shrink(lens, 7), 0, 6); r.fill(tail, P([[388, 656], [388, 754], [622, 754], [622, 656]]), 5, 9); r.fill(stop, P([[310, 656], [310, 754], [336, 754], [336, 656]]), 4, 9); r.fill(reverse, P([[342, 656], [342, 754], [382, 754], [382, 656]]), 4, 9); r.fill(signal[i], P([[628, 656], [628, 754], [740, 754], [740, 656]]), 5, 9); if (!low) r.line(0x3a0c0e, P([[388, 706], [740, 706]]), 4, 12); r.fill(coverGlass, shrink(lens, 5), 0, 15)
        corner(g, i, 1, [[L, 648], [1900, 660], [1900, 744], [L, 762]], [[trim, 0, 3], [signal[i], 8, 8]])
        // the intake behind the door that feeds the engine
        const S = sideTools(i, b); S.fill(0x0d0e10, round([[520, 520], [800, 512], [780, 430], [560, 430]], 12), 0, 4); S.line(paint, [[530, 474], [790, 470]], 12, 9)
        if (!low) { strip(g, i, s, trim, [-840, -720, 480, 800], 570, 590, 5); skirt(g, i, s, paint, -820, 800, 168, 252, 18, 26); lid.patch(paint, 8, 10, (u, v) => [s * (700 - 12 * v), lerp(864, 962, v), lerp(lerp(1770, 1850, v), lerp(1960, 2016, v), u)], null, s > 0); lid.patch(paint, 8, 10, (u, v) => [s * (652 - 6 * v), lerp(872, 962, v), lerp(lerp(1770, 1850, v), lerp(1960, 2016, v), u)], null, s < 0) }
        // flying buttress beside the upright rear window
        b.patch(paint, 14, 26, (u, v) => { const z = lerp(470, 1420, v), h = lerp(1206, 906, smooth(v * .92) * .55 + .45 * v), x0 = lerp(546, 640, v), x1 = lerp(588, 742, v); return u < .5 ? [s * lerp(x0 - 6, lerp(x0, x1, .4), u * 2), lerp(Math.max(890, h - 90), h, sin(u * PI)), z] : [s * lerp(lerp(x0, x1, .4), x1, u * 2 - 1), lerp(h, Math.min(h, lerp(1140, 872, v)), (u * 2 - 1) ** 1.6), z] }, null, s > 0) }
      r.fill(0x16171a, rect(0, 705, 584, 112), 4, 4); if (!low) { for (let k = -3; k < 4; k++) r.line(0x2c2f33, [[-286, 705 + k * 14], [286, 705 + k * 14]], 3, 6); r.mark(enamel, 0, 712, 150, 42, 9); rings(r, metal, 0, 806, 66, 6) } r.line(trim, [[-780, 590], [780, 590]], 4, 3)
      // louvres over the engine
      if (!low) for (let k = 0; k < 6; k++) lid.patch(trim, 18, 2, (u, v) => { const p = g.top((2 * u - 1) * 380, 1040 + k * 52 + 26 * v, 3 + 9 * v); return p })
      blade(lid, paint, trim, (t, v) => [t * 700, 952 + 10 * sin(PI * v) + 18 * v - 6 * t * t, 1850 + 170 * v - 34 * t * t], (t, v) => 9 + 15 * sin(PI * smooth(v))); lid.pod(stop, 0, 962, 2014, 90, 9, 8, .4)
      ledge(b, trim, -860, -590, 870, 782, 680, 660, 170); if (!low) wiper(g, .0, .1, .01, .01)
    },
    frontBay(b) { b.radiator(-1780, 470, 600); b.pod(0x17191b, 0, 480, -1420, 260, 60, 260, .8); b.battery(420, 560, -1200); b.tank(-420, 600, -1200, 50, 50, 0xd8d6c8); b.pod(0x1c1e21, 380, 640, -980, 80, 74, 70, .8) },
    engine(b) {
      // 3S-GTE across the car behind the seats, cooler at the side
      inline(b, { x: 40, y: 742, z: 1080, n: 4, pitch: 98, across: true, cover: 0xa52823, lid: 0x24232a, code: 'TOYOTA' }); b.pod(0x6b5f55, 60, 600, 1310, 92, 70, 70, .4); b.box(0xa3a8ad, -430, 690, 1060, 130, 170, 300); for (let k = -6; k < 7; k++) b.box(0x7d8287, -430, 778, 1060 + k * 22, 120, 6, 6)
      b.tube(0x24272a, 36, [[-430, 640, 1220], [-260, 620, 1330], [0, 600, 1330]]); b.tube(0xb9bcbf, 34, [[-400, 740, 920], [-240, 770, 880], [-80, 740, 920]]); b.airbox(430, 690, 1080, 90, 120); b.tank(420, 760, 1340, 46, 46, 0xd8d6c8); b.tube(0xc4c8cc, 15, [[-520, 800, 960], [0, 850, 900], [520, 800, 960]])
    } },
}
