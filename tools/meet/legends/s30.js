// Nissan Fairlady 240ZG HS30, 1971: the long-nosed Z. Sizes from Nissan's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { blade, corner, ledge, bar } from './kit.js'
const { sin, cos, PI, max } = Math
const shape = form({ L: 4305, base: 2305, over: 1000,
  top: [[-2100, 604], [-2000, 654], [-1800, 716], [-1500, 776], [-1152, 820], [-800, 850], [-560, 868], [-200, 878], [300, 890], [800, 914], [1300, 934], [1560, 930], [1780, 902], [1960, 868], [2080, 832]],
  side: [[-2100, 540], [-1950, 612], [-1700, 688], [-1400, 742], [-1152, 764], [-700, 778], [-200, 790], [300, 802], [800, 822], [1152, 836], [1500, 824], [1800, 790], [2080, 752]],
  plan: [[-2152, 560], [-2060, 640], [-1850, 722], [-1500, 780], [-1152, 802], [-600, 806], [0, 810], [600, 812], [1152, 806], [1500, 784], [1850, 738], [2152, 676]],
  sill: [[-2152, 318], [-1750, 300], [-900, 214], [800, 214], [1450, 268], [1800, 330], [2152, 398]],
  nose: [[300, -2070], [370, -2112], [450, -2142], [520, -2152], [570, -2146], [610, -2110], [650, -2030], [690, -1930]],
  tail: [[398, 2070], [440, 2096], [500, 2140], [545, 2152], [600, 2128], [700, 2112], [800, 2100], [850, 2076], [880, 2020]], bend: [[70, 104, 70], [30, 54, 48]] })
export default {
  like: 12, eye: [.330, 1.000, .360],
  data: { make: 'Nissan', name: 'Fairlady 240ZG', year: 1971, drive: 'RWD', cc: 2393, mass: 1010, tank: 60,
    meta: ['JP', 'Classic coupe', 'Long-nosed straight six', '#5c1626', 'L24', 'I6', 'NA', 'front', 'RHD', 'strut / strut', 'plate'],
    dimensions: [4305, 1690, 1285, 2305, 1420, 1410], tires: [[205, 55, 15], [225, 50, 15]], wheels: [34, [6, -10], [7.5, 8.5], 15, 215, 230, 15, 15], brakes: [[272, 22], [242, 18]],
    geom: [.520, .455, .165, 1.40, .55, .88], rc: [850, 7200, 0, 0, 0], shaft: [[2.906, 1.902, 1.308, 1, .864], 3.9, 2.922, .26],
    dyno: [[850, 132], [1800, 166], [2800, 192], [3800, 212], [4600, 220], [5400, 216], [6000, 206], [6500, 190], [7000, 164], [7200, 148]],
    setup: [35, 16, -1.0, -1.1, 5.4, 27, 30, 1900, 2720, 14, 9, 46, 18, 63, 94, 4, 36, 1, .88], response: [.13, .28, .062, 3000, .05], tuning: [107, 126, 118], options: { gripX: .98 }, engine: 'L24 · 2.4 I6 triple carburettor' },
  body: { ...shape, crease: true, roll: 7,
    section: [[0, 40], [.09, 18], [.18, 8], [.32, 3], [.46, 1], [.60, 0], [.74, 1], [.86, 7], [.94, 15], [1, 30]],
    // crest over each wheel, waist drawn in between
    sculpt: (z, y, t, [f, r]) => -10 * bell((z - (f + r) / 2) / 520) * smooth((t - .1) / .3) + 4 * bell((y - 640) / 16) * smooth((z + 1600) / 300) * smooth((1700 - z) / 300),
    crown: (x, z, r) => z < -600 ? 22 * bell(x / 210) * smooth((z + 2050) / 500) * (1 - r ** 8) : 0,
    hood: [-1960, 560, 660], boot: [2152, 560, 640], hatch: true, gate: [580, 610],
    doors: [-440, 640], threshold: z => 70 * smooth((z + 600) / 120) * smooth((820 - z) / 220), cut: (j, v) => j ? 26 * v - 26 * (1 - v) ** 4 : 26 * (1 - v) ** 4,
    glass: { foot: [-560, 640, 150], header: [-30, 528, 1212, 56, 30], roof: [[210, 552, 1272, 30, 28], [430, 548, 1281, -4, 28]], back: [660, 530, 1250, -40, 30], heel: [1600, 560, -80],
      post: 44, sail: 440, kick: -40, cRound: 90, rake: 20, b: 36, a: .058, c: .08, top: .90, frameless: false },
    mirrors: [-1290, 930, 60, 38, 42, 48, .5, -30], blackMirrors: true, handles: [[540, 726, 1]], cap: [-1, 1480, 742, 78, 78, .5], indicator: [-1700, 560, 40, 22], plates: [[0, 424, 12], [0, 646, 14]], exhaust: [[-420, 268, 40, 2120], [-330, 268, 40, 2120]],
    badge: 'FAIRLADY Z', emblem: '#d9dce0', keepWing: true, optics: [500, 600, 640, 720, 84, 70],
    detail(g) {
      const { M, front: f, rear: r, hull: b, lid, gate, low, L, axles, flank, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.hole(reflect([[0, 398], [300, 396], [330, 372], [300, 338], [0, 330]]), 10, { depth: 80, lip: 7, base: 0x101113 }); if (!low) for (let j = 0; j < 3; j++) f.line(0x5a5e64, [[-290, 348 + j * 18], [290, 348 + j * 18]], 7, -58)
      f.fill(trim, reflect([[0, 470], [560, 466], [640, 452], [636, 424], [0, 436]]), 10, 10); f.circle(metal, 0, 592, 24, 24, 5); f.circle(0x10224e, 0, 592, 19, 19, 7)
      f.fill(trim, reflect([[0, 316], [520, 322], [600, 336], [590, 292], [0, 282]]), 10, 16)
      // the rubber-topped rear bumper wraps to the wheel
      bar(g, 1, metal, { x: 600, y: 536, h: 54, out: 40, z: 1700 }); bar(g, 1, trim, { x: 600, y: 540, h: 16, out: 46, z: 1720 })
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        // round lamp deep in the wing under a clear cover
        const cover = round(P([[424, 566], [446, 640], [520, 690], [606, 700], [656, 672], [650, 612], [600, 566], [510, 552]]), 26); f.fill(metal, cover, 0, 3); f.fill(paint, shrink(cover, 7), 0, 5); f.circle(trim, s * 548, 622, 66, 62, 6); f.circle(metal, s * 548, 622, 61, 57, 8); f.circle(bright, s * 548, 622, 54, 51, 10); f.circle(head, s * 548, 622, 30, 28, 12); f.fill(coverGlass, shrink(cover, 5), 0, 17)
        f.fill(signal[i], P([[420, 418], [420, 384], [566, 390], [562, 420]]), 7, 9)
        corner(g, i, -1, [[-2150, 462], [-1930, 456], [-1930, 420], [-2150, 420]], [[trim, 0, 14]])
        const box = round(P([[316, 594], [316, 730], [668, 730], [668, 594]]), 16); r.fill(metal, box, 0, 4); r.fill(0x121315, shrink(box, 8), 0, 6)
        r.fill(tail, P([[344, 676], [344, 714], [652, 714], [652, 676]]), 5, 10); r.fill(signal[i], P([[430, 612], [430, 668], [652, 668], [652, 612]]), 6, 10); r.fill(reverse, P([[344, 612], [344, 668], [420, 668], [420, 612]]), 6, 10); r.line(metal, P([[344, 672], [652, 672]]), 4, 13); if (!low) for (let k = 0; k < 2; k++) r.line(0x5a0a0d, P([[344, 688 + 13 * k], [652, 688 + 13 * k]]), 2, 13); r.fill(coverGlass, shrink(box, 9), 0, 15)
        // riveted flares, black at both ends as on the ZG
        for (const [j, z] of axles.entries()) { const w = j ? 60 : 46, R = 322; b.patch(trim, 40, 6, (u, v) => { const q = lerp(-.02, 1.02, u) * PI, o = R + 66 * v, y = 304 + o * sin(q), p = flank(s, z + o * cos(q), max(240, y), 0); return [p[0] + s * w * (1 - v) ** .7, y, z + o * cos(q)] }, null, s > 0); if (!low) for (let k = 0; k < 9; k++) { const q = lerp(.08, .92, k / 8) * PI, p = flank(s, z + 376 * cos(q), 304 + 376 * sin(q), 8); b.pod(metal, p[0], p[1], p[2], 5, 6, 6, .9) } }
        if (!low) { sideTools(i, b).mark(enamel, -640, 560, 210, 40, 8, s === 1); sideTools(i, b).line(metal, [[-780, 250], [700, 250]], 8, 7) } }
      r.fill(0x121315, rect(0, 662, 560, 132), 6, 3)
      blade(lid, paint, trim, (t, v) => [t * 640, 902 + 34 * smooth(v) - 16 * t * t, 1830 + 210 * v - 26 * t * t], (t, v) => 14 + 26 * smooth(v)); if (!low) gate.mark(enamel, 330, 800, 210, 40, 8)
      ledge(b, trim, -540, -210, 866, 780, 610, 600, 130)
    },
    engine(b) {
      // L24: one long cover; carburettors and exhaust share the same side
      inline(b, { x: 40, y: 740, z: -1010, n: 6, pitch: 90, cover: 0xb9bcbe, lid: 0xc9ccce, code: 'NISSAN', cables: true, flow: -1 }); for (let k = 0; k < 6; k++) { const z = -1010 + (k - 2.5) * 88; b.tube(0xd6d8da, 22, [[-120, 680, z], [-210, 692, z], [-262, 704, z]]); b.cap(0xe6e7e8, -274, 704, z, 29, 9); b.tube(0x9a8f80, 17, [[-110, 612, z], [-190, 590, z], [-210, 470, -1010 + (k - 2.5) * 40]]) } for (let k = 0; k < 3; k++) b.box(0x8f9498, -204, 690, -1010 + (k - 1) * 176, 56, 66, 124)
      b.radiator(-1740, 600, 500); b.battery(400, 640, -1420); b.tank(410, 700, -760, 48, 58, 0xd8d6c8); b.tank(-420, 700, -720, 50, 52, 0x2a2d30); b.tube(0xc4c8cc, 14, [[-520, 748, -1130], [0, 806, -720], [520, 748, -1130]])
    } },
}
