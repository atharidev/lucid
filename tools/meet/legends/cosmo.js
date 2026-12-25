// Mazda Cosmo Sport L10B, 1968: the first rotary with two rotors. Sizes from Mazda's specification sheet; the outline is measured from side, front and rear photographs.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { form } from './form.js'
import { corner, ledge, bar } from './kit.js'
const { sin, cos, PI } = Math
const shape = form({ L: 4130, base: 2350, over: 680,
  top: [[-1980, 588], [-1880, 630], [-1700, 676], [-1450, 718], [-1200, 746], [-900, 772], [-700, 786], [-200, 796], [400, 800], [900, 796], [1200, 784], [1500, 762], [1800, 728], [1990, 694]],
  side: [[-1980, 560], [-1850, 612], [-1650, 662], [-1385, 706], [-1100, 704], [-700, 690], [-200, 676], [400, 672], [965, 680], [1400, 676], [1800, 660], [1990, 640]],
  plan: [[-2065, 596], [-1980, 676], [-1800, 742], [-1385, 790], [-900, 790], [-300, 786], [400, 788], [965, 784], [1400, 750], [1800, 690], [2065, 610]],
  sill: [[-2065, 372], [-1740, 336], [-950, 196], [540, 196], [1300, 330], [1700, 360], [2065, 420]],
  nose: [[350, -1970], [410, -2030], [470, -2060], [520, -2065], [560, -2040], [600, -1980], [640, -1880]],
  tail: [[400, 1950], [450, 2010], [510, 2055], [560, 2065], [620, 2050], [670, 2020], [700, 1970]], bend: [[72, 118, 84], [44, 80, 66]] })
export default {
  like: 12, eye: [.325, .925, .060],
  data: { make: 'Mazda', name: 'Cosmo Sport', year: 1968, drive: 'RWD', cc: 982, mass: 960, tank: 57,
    meta: ['JP', 'Classic coupe', 'The first twin-rotor', '#efece2', '10A', 'R2', 'NA', 'front', 'RHD', 'double wishbone / De Dion', 'plate'],
    dimensions: [4130, 1595, 1165, 2350, 1250, 1240], tires: [[175, 65, 15], [185, 65, 15]], wheels: [32, [16, 14], [5.5, 6], 15, 165, 175, 15, 15], brakes: [[254, 12], [230, 0]],
    geom: [.500, .435, .150, 1.24, .50, .90], rc: [900, 8000, 0, 0, 0], shaft: [[3.379, 2.077, 1.390, 1, .841], 4.111, 3.389, .27],
    dyno: [[900, 82], [1800, 104], [2800, 124], [3800, 136], [5000, 143], [6000, 141], [7000, 132], [7500, 122], [8000, 104]],
    setup: [34, 17, -.5, -.6, 5, 20, 22, 1500, 2150, 13, 8, 46, 17, 61, 91, 4, 35, 1, .86], response: [.13, .28, .062, 3100, .05], tuning: [107, 126, 118], options: { gripX: .94 }, engine: '10A · 1.0 Twin Rotor' },
  body: { ...shape, crease: true, roll: 8,
    section: [[0, 40], [.09, 18], [.18, 8], [.32, 3], [.46, 0], [.60, 0], [.74, 4], [.86, 14], [.94, 26], [1, 46]],
    // the flat shelf that runs from the front wheel to the tail lamp
    sculpt: (z, y) => 5 * bell((y - 560) / 14) * smooth((z + 1000) / 300) * smooth((1900 - z) / 300),
    crown: (x, z, r) => z < -700 ? 10 * bell(x / 300) * (1 - r ** 8) : 0,
    hood: [-1700, 380, 420], boot: [1980, 470, 540], gate: [480, 560],
    doors: [-560, 400], threshold: z => 60 * smooth((z + 700) / 120) * smooth((640 - z) / 200), cut: (j, v) => j ? -14 * (1 - v) ** 4 : 24 * (1 - v) ** 4,
    glass: { foot: [-700, 650, 170], header: [-200, 540, 1110, 56, 30], roof: [[20, 562, 1152, 30, 24], [250, 564, 1162, 0, 24]], back: [470, 540, 1124, -40, 30], heel: [1020, 620, -170],
      post: 36, sail: 150, kick: -20, cRound: 40, rake: 10, b: 30, a: .050, c: .08, top: .92, frameless: false },
    mirrors: [-1120, 818, 60, 34, 38, 44, .5, -30], handles: [[290, 610, 1]], cap: [-1, 1420, 620, 70, 70, .5], indicator: [-985, 560, 34, 34], plates: [[0, 396, 14], [0, 436, 18]], exhaust: [[430, 300, 30, 2060], [500, 300, 30, 2060]],
    badge: 'COSMO', emblem: '#1c2c7a', keepWing: true, optics: [500, 620, 600, 690, 90, 80],
    detail(g) {
      const { M, front: f, rear: r, hull: b, gate, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      f.hole(reflect([[0, 452], [420, 450], [500, 430], [440, 384], [0, 376]]), 10, { depth: 60, lip: 5, base: 0x101113 }); if (!low) for (let j = 0; j < 3; j++) f.line(0x55595e, [[-420, 394 + 18 * j], [420, 394 + 18 * j]], 6, -40)
      // bright bumpers that sweep right round both ends
      bar(g, -1, metal, { x: 560, y: t => 486 + 26 * t, h: 58, out: 44, z: 1760 }); bar(g, 1, metal, { x: 560, y: t => 534 + 10 * t, h: 56, out: 44, z: 1640 })
      if (!low) { f.fill(metal, [[-26, 612], [26, 612], [22, 578], [0, 556], [-22, 578]], 5, 5); f.fill(0x1c2c7a, [[-19, 606], [19, 606], [16, 580], [0, 565], [-16, 580]], 4, 7) }
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const cover = round(P([[420, 548], [424, 640], [490, 690], [580, 682], [632, 620], [622, 548], [520, 530]]), 44); f.fill(metal, cover, 0, 4); f.fill(0xd4d2c8, shrink(cover, 9), 0, 6); f.circle(metal, s * 526, 608, 60, 60, 8); f.circle(bright, s * 526, 608, 54, 54, 10); f.circle(head, s * 526, 608, 30, 30, 12); f.fill(coverGlass, shrink(cover, 7), 0, 16)
        f.fill(signal[i], P([[470, 440], [470, 410], [580, 418], [576, 444]]), 8, 8)
        // red lamps cut in two by the bumper
        const up = round(P([[380, 574], [396, 660], [560, 658], [588, 578]]), [6, 20, 26, 8]); r.fill(metal, up, 0, 4); r.fill(tail, shrink(up, 8), 0, 8); const dn = round(P([[392, 440], [388, 500], [580, 500], [560, 446]]), [18, 6, 6, 18]); r.fill(metal, dn, 0, 4); r.fill(stop, shrink(dn, 7), 0, 8); r.fill(reverse, P([[240, 452], [240, 488], [344, 488], [344, 452]]), 8, 7)
        if (!low) { const S = sideTools(i, b); for (let k = 0; k < 8; k++) S.fill(0x101113, [[-930 + k * 40, 584], [-912 + k * 40, 584], [-896 + k * 40, 530], [-914 + k * 40, 530]], 5, 3); S.line(metal, [[-900, 236], [500, 236]], 9, 7) } }
      if (!low) { gate.mark(enamel, 0, 622, 300, 34, 8); gate.circle(0x1c2c7a, 0, 662, 12, 12, 8) }
      ledge(b, trim, -680, -500, 778, 736, 620, 610, 150)
    },
    engine(b) {
      // 10A: two small rotor housings, a four-barrel carburettor and round air cleaner on top
      b.pod(0x54585c, 0, 420, -1180, 170, 130, 200, .4); for (let j = 0; j < 3; j++) b.box(0x9a9ea2, 0, 430, -1290 + 90 * j, 300, 210, 20); b.box(0xb4b7ba, 40, 560, -1190, 150, 60, 160); b.cap(0x24262a, 40, 600, -1190, 120, 44); b.cap(0xb5161c, 40, 648, -1190, 30, 10)
      b.tube(0x9a8f80, 30, [[-160, 400, -1220], [-260, 380, -1160], [-260, 300, -1000]]); b.tube(0x9a8f80, 30, [[-160, 400, -1120], [-250, 380, -1080], [-260, 300, -980]]); b.cap(0x24262a, 150, 560, -1420, 34, 40); b.radiator(-1640, 470, 420); b.battery(-300, 520, -920); b.tank(290, 560, -900, 44, 50, 0xd8d6c8); b.tank(-290, 560, -1440, 40, 44, 0x2a2d30)
    } },
}
