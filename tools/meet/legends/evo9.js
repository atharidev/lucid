// Mitsubishi Lancer Evolution IX GSR, 2005. Sizes from Mitsubishi's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { skirt, blade, bowl, corner, tri, plate } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 4490, base: 2625, over: 900,
  top: [[-2150, 742], [-2080, 770], [-1900, 820], [-1650, 862], [-1345, 906], [-1000, 944], [-760, 962], [-300, 972], [300, 984], [900, 1010], [1300, 1036], [1600, 1056], [1850, 1062], [2050, 1052], [2150, 1034]],
  side: [[-2150, 728], [-1950, 792], [-1650, 838], [-1345, 866], [-900, 896], [-300, 914], [300, 930], [900, 950], [1280, 966], [1700, 980], [2000, 976], [2150, 950]],
  plan: [[-2245, 760], [-2080, 826], [-1800, 866], [-1345, 885], [-900, 866], [0, 862], [800, 866], [1280, 885], [1700, 870], [2000, 828], [2245, 762]],
  sill: [[-2245, 196], [-1740, 186], [-920, 178], [900, 184], [1660, 236], [1880, 262], [2245, 300]],
  nose: [[172, -2150], [214, -2232], [260, -2240], [420, -2222], [500, -2232], [580, -2245], [640, -2230], [700, -2190], [730, -2150], [770, -2050]],
  tail: [[270, 2150], [330, 2212], [430, 2242], [520, 2245], [590, 2232], [650, 2188], [760, 2176], [900, 2166], [1010, 2164], [1040, 2130]], bend: [[52, 84, 60], [36, 64, 58]] })
export default {
  like: 11, eye: [.360, 1.118, .070],
  data: { make: 'Mitsubishi', name: 'Lancer Evolution IX', year: 2005, drive: 'AWD', cc: 1997, mass: 1410, tank: 55,
    meta: ['JP', 'Rally saloon', 'Grips and turns itself', '#f2c21c', '4G63 MIVEC', 'I4', 'turbo', 'front', 'RHD', 'strut / multilink', 'helical'],
    dimensions: [4490, 1770, 1450, 2625, 1515, 1515], tires: [[235, 45, 17], [235, 45, 17]], wheels: [36, [38, 38], [8, 8], 18, 235, 255, 18, 18], brakes: [[320, 32], [300, 22]],
    geom: [.600, .488, .190, 1.52, .76, .86], rc: [850, 7600, 1.25, 2850, .23], shaft: [[2.909, 1.944, 1.434, 1.1, .868, .693], 4.583, 2.707, .24],
    dyno: [[850, 110], [1400, 160], [1950, 250], [2400, 350], [3000, 400], [3600, 396], [4200, 384], [5000, 366], [5800, 338], [6500, 306], [7000, 270], [7600, 214]],
    setup: [32.4, 13, -1.25, -1.15, 5, 32, 46, 2420, 3820, 22, 13, 36, 15, 72, 103, 18, 35, 1, .89], response: [.10, .31, .076, 2700, .05], tuning: [104, 113, 108, 1.32, 1.68, 1.59], options: { gripY: .97, lineRate: 4.2, center: [.5, .43, .57, 1.6], vectoring: .19 }, engine: '4G63 MIVEC · 2.0 I4 Turbo' },
  body: { ...shape, roll: 6,
    section: [[0, 34], [.07, 15], [.14, 8], [.26, 9], [.44, 3], [.62, 0], [.76, 0], [.86, 6], [.93, 14], [1, 30]],
    sculpt: (z, y, t, [f, r]) => -(bell((z - f) / 400) + bell((z - r) / 420)) * 24 * smooth((t - .62) / .26) + 4 * bell((y - lerp(560, 590, (z + 2245) / 4490)) / 12) * smooth((z + 900) / 100) * smooth((900 - z) / 100),
    crown: (x, z, r) => z < -900 ? 16 * bell((x - lerp(590, 300, smooth((-z - 1300) / 800))) / 56) * (1 - r ** 8) : 0,
    hood: [-2094, 420, 704], boot: [2245, 560, 640], gate: [640, 560],
    doors: [-800, 300, 1200], threshold: z => 104 * smooth((z + 900) / 110) * smooth((980 - z) / 200), cut: (j, v) => j === 0 ? 44 * (1 - v) ** 5 - 14 * sin(PI * v) : j === 1 ? 12 * v : -400 * (1 - v) ** .95 + 16 * sin(PI * v),
    glass: { foot: [-960, 726, 180], header: [-190, 590, 1392, 74, 32], roof: [[120, 610, 1434, 40, 30], [500, 614, 1450, 4, 30], [860, 604, 1426, -22, 30]], back: [1040, 588, 1384, -66, 30], heel: [1640, 654, -110],
      post: 54, sail: 210, kick: -120, cRound: 170, divider: 190, rake: 90, b: 48, a: .056, c: .08, top: .922 },
    mirrors: [-560, 992, 54, 94, 70, 80, .52, -56], handles: [[130, 826, 1.05], [1010, 850, 1.05]], cap: [1, 1500, 850, 84, 76, .5], indicator: [-960, 740, 34, 16], plates: [[-430, 330, 8], [0, 480, 8]], exhaust: [[-540, 236, 56, 2210]],
    badge: 'EVOLUTION IX', emblem: '#d9dce0', keepWing: true, optics: [560, 700, 740, 800, 96, 78],
    detail(g) {
      const { M, front: f, rear: r, hull: b, bonnet, hood, top, gate, lid, low, L, sideTools } = g, { paint, tail, trim, reflector, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.hole(reflect([[0, 734], [400, 730], [352, 632], [120, 606], [0, 604]]), 14, { depth: 48, lip: 8, grill: -12 }); f.line(paint, [[-190, 590], [190, 590]], 6, 6)
      f.hole(reflect([[0, 480], [372, 478], [372, 262], [0, 256]]), 14, { depth: 100, lip: 9, base: 0x3d4144 })
      if (!low) { tri(f, metal, 0, 672, 38, 6); for (let j = 0; j < 9; j++) f.line(j % 2 ? 0x8a8f95 : 0x5a5e64, [[-364, 272 + j * 24], [364, 272 + j * 24]], 9, -76); f.hole(reflect([[0, 548], [300, 546], [292, 524], [0, 522]]), 6, { depth: 30, lip: 4 }) }
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[440, 628], [462, 736], [640, 738], [826, 722], [836, 636], [640, 616]]), [10, 16, 50, 24, 16, 40]); f.fill(trim, lamp, 0, 4); f.fill(bright, shrink(lamp, 6), 0, 7); f.fill(0x24282d, shrink(lamp, 13), 0, 9)
        bowl(f, M, s * 548, 686, 40, true); bowl(f, M, s * 664, 690, 42, false); f.fill(signal[i], P([[738, 646], [738, 722], [812, 712], [820, 650]]), 10, 12); f.fill(coverGlass, shrink(lamp, 3), 0, 21)
        const tip = [[-L, 632], [-2060, 640], [-1930, 690], [-1860, 738], [-1980, 736], [-L, 726]]; corner(g, i, -1, tip, [[trim, 0, 4], [bright, 8, 6], ...(low ? [] : [[coverGlass, 4, 11]])])
        f.hole(P([[430, 490], [760, 506], [742, 400], [436, 380]]), 16, { depth: 60, lip: 8, base: 0x141518 }); f.circle(trim, s * 440, 330, 46, 46, 6); f.circle(0x08090a, s * 440, 330, 36, 36, 8); f.line(paint, P([[470, 252], [780, 270]]), 14, 8)
        const lens = round(P([[430, 700], [520, 872], [820, 900], [820, 704]]), [10, 26, 8, 8]); r.fill(trim, lens, 0, 4); r.fill(0x1b1c1f, shrink(lens, 7), 0, 7); for (const [x, m, R] of [[708, stop, 44], [588, tail, 40]]) { r.circle(metal, s * x, 812, R + 6, R + 6, 9); r.circle(m, s * x, 812, R, R, 11) } r.fill(signal[i], P([[628, 716], [630, 752], [806, 756], [806, 716]]), 8, 10); r.fill(reverse, P([[476, 712], [494, 748], [612, 752], [612, 716]]), 8, 10); r.fill(coverGlass, shrink(lens, 4), 0, 17)
        const back = [[L, 700], [1990, 716], [1900, 800], [1960, 880], [2040, 904], [L, 898]]; corner(g, i, 1, back, [[trim, 0, 4], [tail, 9, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        r.fill(reflector, P([[640, 428], [780, 436], [780, 408], [640, 400]]), 6, 5)
        if (!low) { skirt(g, i, s, paint, -960, 880, 164, 268, 20, 40); plate(lid, paint, s, v => [716 - 40 * (1 - v), lerp(1048, 1310, v), lerp(1790, 1960, v), lerp(2070, 2180, v) + 20 * sin(PI * v)], 36) } }
      // the wide outlet on the bonnet
      bonnet.fill(trim, reflect([[0, -1640], [250, -1628], [300, -1420], [0, -1408]]), 20, 5); if (!low) for (let k = 0; k < 5; k++) hood.patch(0x2a2c2f, 14, 3, (u, v) => top((2 * u - 1) * (240 + 10 * k), -1622 + 40 * k + 22 * v, 7 + 7 * v))
      blade(lid, 0x17181b, trim, (t, v) => [t * 682, 1262 + 14 * sin(PI * v) + 26 * v - 12 * bell(t / .5), 1976 + 182 * v], (t, v) => 9 + 16 * sin(PI * smooth(v))); lid.pod(stop, 0, 1066, 2060, 140, 8, 10, .4)
      // dark tray under the bumper with the fins
      r.fill(trim, reflect([[0, 380], [360, 376], [480, 280], [470, 236], [0, 230]]), 14, 5); if (!low) { for (let k = -3; k < 4; k++) r.fill(trim, rect(k * 96, 296, 10, 100), 2, 11); tri(gate, metal, 0, 930, 40, 7); gate.mark(enamel, 0, 836, 380, 60, 8); wiper(g, 0, .1, .01, .01) }
    },
    engine(b) { inline(b, { x: 60, y: 780, z: -1480, n: 4, pitch: 96, across: true, cover: 0xa52823, lid: 0x24232a }); b.radiator(-1960, 640, 820); b.airbox(-440, 742, -1420, 120, 160); b.tube(0x24272a, 42, [[-360, 730, -1420], [-250, 720, -1660], [-60, 660, -1740]]); b.pod(0x6b5f55, 60, 640, -1690, 96, 70, 70, .4); b.battery(440, 748, -1220); b.tank(520, 740, -1600, 62, 62, 0xd8d6c8); b.tank(330, 820, -1140, 48, 50, 0x2a2d30); b.tube(0xc4c8cc, 16, [[-560, 850, -1220], [0, 890, -1130], [560, 850, -1220]]) } },
}
