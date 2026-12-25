// Honda Civic 3-door SiR II EF9, 1990. Sizes from Honda's specification sheet; outline measured from side, front and rear photographs scaled on the 2500 mm wheelbase.
import { lerp, mirror, reflect, rect, round, shrink, sides, bell, smooth } from '@apex/bodies/tooling.js'
import { wrap, wiper } from '@apex/bodies/fixtures.js'
import { inline } from '@apex/bodies/mechanicals.js'
import { form } from './form.js'
import { aitch, strip, skirt, blade, corner } from './kit.js'
const { sin, PI, abs } = Math
const shape = form({ L: 3995, base: 2500, over: 766,
  top: [[-1900, 622], [-1840, 662], [-1700, 706], [-1500, 748], [-1250, 790], [-1000, 822], [-800, 840], [-300, 850], [300, 868], [800, 892], [1200, 926], [1500, 944], [1700, 920], [1800, 880], [1860, 850]],
  side: [[-1900, 620], [-1750, 662], [-1500, 712], [-1230, 748], [-900, 778], [-500, 800], [0, 814], [600, 828], [1200, 842], [1600, 848], [1860, 838]],
  plan: [[-1997, 752], [-1850, 796], [-1600, 826], [-1231, 839], [-800, 832], [0, 831], [700, 833], [1269, 839], [1600, 824], [1850, 792], [1997, 752]],
  sill: [[-1997, 196], [-1700, 178], [-1500, 176], [-880, 176], [960, 184], [1500, 214], [1750, 236], [1997, 252]],
  nose: [[176, -1930], [215, -1952], [300, -1966], [400, -1978], [470, -1997], [520, -1994], [540, -1950], [600, -1906], [650, -1866], [700, -1780]],
  tail: [[240, 1938], [330, 1956], [430, 1974], [510, 1997], [545, 1988], [566, 1912], [620, 1888], [760, 1858], [860, 1838], [900, 1816]], bend: [[34, 58, 48], [26, 46, 44]] })
export default {
  like: 0, eye: [.340, 1.060, .165],
  data: { make: 'Honda', name: 'Civic SiR II EF9', year: 1990, drive: 'FWD', cc: 1595, mass: 1010, tank: 45,
    meta: ['JP', 'Light hatch', 'First VTEC Civic', '#c3161d', 'B16A', 'I4', 'NA', 'front', 'RHD', 'double wishbone', 'open'],
    dimensions: [3995, 1680, 1335, 2500, 1440, 1445], tires: [[195, 60, 14], [195, 60, 14]], wheels: [34, [45, 45], [5.5, 5.5], 16, 175, 205, 15, 15], brakes: [[242, 21], [239, 10]],
    geom: [.620, .485, .135, 1.42, .64, .915], rc: [850, 8000, 0, 0, 0], shaft: [[3.166, 2.052, 1.416, 1.103, .870], 4.266, 3.000, .19],
    dyno: [[850, 76], [2000, 118], [3000, 132], [4000, 138], [5000, 141], [5500, 144], [6000, 149], [7000, 152], [7600, 148], [8000, 135]],
    setup: [28.5, 13.0, -.75, -1.05, 2.7, 31, 42, 2100, 3100, 16, 17, 40, 6, 71, 96, 3, 38, 1, .92], response: [.26, .25, .052, 2950, .047], tuning: [106, 137, 121], options: { gripX: 1.02, highCam: 5500 }, engine: 'B16A · 1.6 I4 VTEC' },
  body: { ...shape,
    section: [[0, 40], [.07, 20], [.14, 13], [.24, 11], [.42, 5], [.60, 0], [.78, 0], [.88, 5], [.94, 12], [1, 26]],
    sculpt: (z, y) => -3 * bell((y - 742) / 16) * smooth((z + 1500) / 300),
    crown: (x, z, r) => z < -860 ? 7 * bell((x - 470) / 60) * (1 - r ** 8) : 0,
    hood: [-1886, 566, 650], boot: [1997, 640, 640], hatch: true, gate: [608, 640],
    doors: [-800, 552], threshold: z => 70 * smooth((z + 900) / 130) * smooth((950 - z) / 250), cut: (j, v) => j ? 28 * sin(PI * v) * .5 - 66 * (1 - v) ** 4 + 22 * v : 58 * (1 - v) ** 5 - 26 * sin(PI * v),
    glass: { foot: [-874, 704, 150], header: [-156, 582, 1282, 66, 28], roof: [[170, 604, 1326, 30, 26], [620, 610, 1335, 0, 25], [1050, 604, 1326, -14, 25]], back: [1372, 582, 1288, -40, 22], heel: [1790, 640, -64],
      post: 42, sail: 150, kick: -120, cRound: 26, belly: 26, rake: 40, b: 36, a: .056, c: .08, top: .93 },
    mirrors: [-560, 896, 52, 84, 58, 60, .5, -32], handles: [[336, 742, 1.0]], cap: [-1, 1530, 690, 78, 74, .4], indicator: [-960, 588, 40, 15], plates: [[0, 414, 10], [0, 440, 12]], exhaust: [[-470, 226, 40, 1960]],
    badge: 'SiR', emblem: '#d8dadc', keepWing: true, optics: [610, 590, 700, 680, 90, 60],
    detail(g) {
      const { M, front: f, rear: r, hull: b, gate, lid, hood, top, low, L, sideTools } = g, { paint, tail, trim, metal, reverse, head, enamel, bright, signal, coverGlass, stop } = M
      // black seam and grille slot under the bonnet's lip, then the long mouth in the bumper
      f.fill(trim, reflect([[0, 552], [380, 552], [380, 528], [0, 526]]), 4, 6)
      f.hole(reflect([[0, 436], [404, 436], [420, 404], [414, 342], [0, 336]]), 12, { depth: 86, lip: 8, grill: 22 })
      f.line(trim, [[-404, 392], [404, 392]], 16, -10); f.line(trim, [[-826, 500], [826, 500]], 12, 4); f.line(0xb8151c, [[-826, 511], [826, 511]], 4, 7)
      if (!low) aitch(f, M, 0, 610, 78, 7)
      for (const [i, s] of sides.entries()) { const P = p => mirror(p, s)
        const lamp = round(P([[392, 540], [404, 622], [470, 640], [640, 646], [760, 636], [772, 540]]), [10, 26, 30, 30, 26, 8])
        f.fill(trim, lamp, 0, 4); f.fill(bright, shrink(lamp, 6), 0, 7); f.fill(metal, shrink(P([[410, 548], [418, 616], [470, 632], [676, 638], [676, 548]]), 4), 14, 10); f.fill(head, P([[448, 562], [452, 616], [610, 622], [610, 562]]), 26, 12); f.line(bright, P([[682, 546], [682, 640]]), 6, 15)
        if (!low) for (let k = 0; k < 9; k++) f.line(k % 2 ? metal : bright, P([[424 + k * 28, 554], [424 + k * 28, 628]]), 2, 14)
        f.fill(coverGlass, shrink(lamp, 3), 0, 20)
        const side = [[-L, 540], [-1760, 548], [-1742, 560], [-1790, 622], [-1850, 640], [-L, 640]]; corner(g, i, -1, side, [[trim, 0, 4], [bright, 7, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        // position lamp and indicator in the bumper, yellow fog lamp below
        const turn = round(P([[478, 474], [776, 474], [776, 416], [490, 416]]), 12); f.fill(trim, turn, 0, 4); f.fill(signal[i], P([[486, 468], [610, 468], [610, 422], [496, 422]]), 8, 8); f.fill(bright, P([[616, 468], [770, 468], [770, 422], [616, 422]]), 8, 8); f.fill(coverGlass, shrink(turn, 4), 0, 14)
        f.hole(P([[498, 366], [676, 366], [666, 288], [510, 288]]), 14, { depth: 34, lip: 5 }); f.fill(0xe0a712, P([[520, 356], [650, 356], [642, 298], [528, 298]]), 12, -8)
        // lamps at the back run into one red band across the gate
        const lens = round(P([[566, 738], [566, 624], [800, 624], [800, 738]]), 8); r.fill(trim, lens, 0, 4); r.fill(tail, P([[572, 732], [572, 630], [800, 630], [800, 732]]), 6, 7); r.fill(signal[i], P([[700, 670], [700, 632], [800, 632], [800, 670]]), 4, 10); r.fill(reverse, P([[576, 670], [576, 632], [690, 632], [690, 670]]), 4, 10); r.fill(stop, P([[590, 722], [590, 682], [780, 682], [780, 722]]), 8, 11); r.fill(coverGlass, shrink(lens, 3), 0, 16)
        const back = [[L, 624], [1816, 626], [1728, 630], [1744, 726], [L, 738]]; corner(g, i, 1, back, [[trim, 0, 4], [tail, 6, 7], ...(low ? [] : [[coverGlass, 4, 11]])])
        if (!low) { strip(g, i, s, trim, [-930, -806, 548, 930], 462, 500, 9); strip(g, i, s, paint, [-930, -806, 548, 930], 500, 526, 9); skirt(g, i, s, paint, -900, 940, 170, 238, 14)
          const v = sideTools(i, b); for (const z of [[-L, -1600], [1600, L]]) wrap(g, i, z[0] < 0 ? -1 : 1, z[0] < 0 ? [[-L, 494], [-1590, 494], [-1590, 508], [-L, 508]] : [[L, 508], [1610, 508], [1610, 494], [L, 494]], trim, 5, 12); v.mark(enamel, 1420, 560, 116, 40, 8, s === 1);  } }
      gate.fill(tail, rect(0, 681, 1130, 100), 5, 6); gate.line(trim, [[-560, 738], [560, 738]], 5, 9); if (!low) { gate.mark(enamel, 420, 700, 120, 42, 12); aitch(gate, M, 0, 800, 62, 7) }
      r.line(trim, [[-820, 512], [820, 512]], 12, 4); r.line(0xb8151c, [[-820, 523], [820, 523]], 4, 7); r.line(trim, [[-740, 300], [740, 300]], 4, 3)
      blade(lid, paint, trim, (t, v) => [t * (566 + 8 * v), 1296 - 14 * t * t - 24 * v, 1360 + 178 * v - 46 * t * t], (t, v) => 6 + 18 * smooth(v * 1.5))
      lid.pod(stop, 0, 1262, 1500, 88, 7, 6, .4); if (!low) wiper(g, 0, .12, .62, .17)
    },
    engine(b) { inline(b, { x: 60, y: 716, z: -1330, n: 4, pitch: 90, across: true, cover: 0x2b2d31, lid: 0xb9bec4 }); b.radiator(-1720, 560, 660); b.airbox(-430, 650, -1300, 118, 140); b.tube(0x24272a, 36, [[-350, 650, -1300], [-250, 676, -1400], [-180, 670, -1450]]); b.battery(440, 690, -1080); b.tank(500, 650, -1420, 58, 58, 0xd8d6c8); b.tank(300, 750, -1040, 44, 48, 0x2a2d30); b.pod(0xb9bec4, 40, 620, -1520, 200, 56, 66, .4) } },
}
