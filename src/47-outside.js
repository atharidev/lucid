// ---------- the games: six more frames on the same lot, across from the dream gates. These do not lead to another part of the dream. Each is the front door of a game of its own ----------
const ARCADE = { L: [], z: -252.5, HOME: 'https://games.athari.dev' };
{
  const Y = CITY_Y, A = [
    // id, the page, name, one line, kind, colour of its light, half width, height, corner, where
    ['apex', 'Project Apex', '49 cars, three tracks, races with friends', 'Racing simulator', [.30, .78, 1], 5.6, 6.0, 1.5, -165.5],
    ['dustline', 'Dustline', 'The original. 5v5, or 99 rounds of Night Shift', 'Shooter', [1, .42, .10], 5.6, 6.0, .55, -181.5],
    ['almario', 'AlMario', 'Three courses at a sunset oasis', 'Platformer', [1, .55, .62], 2.9, 4.7, 2.5, -195.7],
    ['gt3', 'Apex GT3', 'Lap times round Marsa Bay', 'Racing', [1, .16, .12], 2.9, 4.7, .9, -204.3],
    ['cube', 'Cube Atelier', 'A twisty cube to scramble and solve', 'Puzzle', [.28, 1, .74], 2.9, 4.7, .30, -212.9],
    ['dewalter', 'Dewalter', 'Build a cabinet, screw by screw', 'Workshop', [1, .72, .08], 2.9, 4.7, .6, -221.5]];
  const STICK = [[.85, .05, .06], [.02, .22, .75], [.95, .62, .02], [.03, .55, .16], [.95, .30, .02], [.85, .85, .85]];
  A.forEach(([id, name, line, kind, hue, w, H, R, x], n) => {
    const big = w > 4, e = { id, name, line, kind, hue, w, H, R, n, big, p: V3(x, Y, ARCADE.z), yaw: Math.PI, sw: big ? 10.4 : 6.0 }; ARCADE.L.push(e);
    const g = chunkOf(x, ARCADE.z).at(x, Y, ARCADE.z, e.yaw), T = big ? .64 : .50, D = big ? .52 : .40;
    // the outline cut into even pieces, so that a frame can change its colour along the way
    const cut = d => { const p = GATE.path(w, H, R, d), o = []; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], long = i === 1 || i === p.length - 1 ? big ? 9 : 7 : i === 9 ? big ? 14 : 7 : 1; for (let k = 0; k < long; k++) o.push([lerp(a[0], b[0], k / long), lerp(a[1], b[1], k / long)]); } o.push(p[p.length - 1]); return o; };
    const ring = (d0, z0, d1, z1, paint) => { const a = cut(d0), b = cut(d1); for (let i = 1; i < a.length; i++) { if (paint && paint(i) === false) continue; g.quad([a[i - 1][0], a[i - 1][1], z0], [a[i][0], a[i][1], z0], [b[i][0], b[i][1], z1], [b[i - 1][0], b[i - 1][1], z1]); } };
    const body = paint => { ring(.02, -D, .02, D, paint); ring(.05, D, T, D, paint); ring(T, D, T, -D, paint); ring(T, -D, .05, -D, paint); }, tube = (d, z, r) => g.tube(GATE.path(w, H, R, d).map(q => [q[0], q[1] + .02, z]), r, 6), light = (em, c = hue) => g.m(...c, { t: T_.neon, em, seed: .3 }), sides = f => { for (const s of [-1, 1]) f(s, s * (w + T / 2)); }, N = cut(0).length;
    if (id === 'apex') { // black, sharp, two lines of ice and one of violet
      g.m(.014, .017, .024, { me: .75, ro: .24 }); body(); light(6); tube(.12, D + .01, .042); light(2.6, [.62, .20, 1]); tube(.42, D + .015, .020); light(1.4); tube(.14, -D - .01, .02);
      sides((s, c) => { for (let k = 0; k < 6; k++) { light(k === 5 ? 1.2 : 2.4, k % 2 ? hue : [.62, .20, 1]); const y = 1.0 + k * .62; g.tube([[c - .18, y, D + .02], [c, y + .20, D + .02], [c + .18, y, D + .02]], .022, 5); } });
      for (let k = 0; k < 3; k++) { g.m(.02, .024, .032, { me: .8, ro: .22 }); g.box(-w * .72 + k * .18, H + T, -.10 - k * .10, w * .72 - k * .18, H + T + .10 + k * .07, .06 - k * .06); }
    } else if (id === 'dustline') { // cast concrete and plate steel, sandbags at its feet, a mast on one side
      g.m(.44, .35, .25, { t: T_.concrete }); body(); g.m(.10, .085, .07, { me: .7, ro: .5 }); ring(.05, D + .012, .20, D + .012); light(5); tube(.27, D + .02, .034); light(1.2); tube(.2, -D - .01, .02);
      sides((s, c) => { g.m(.11, .09, .07, { me: .7, ro: .55 }); for (const y of [.9, 2.5, 4.1]) g.box(c - .40, y, -D - .03, c + .40, y + .26, D + .03); for (let k = 0; k < 3; k++) for (let j = 0; j < 4 - k; j++) { g.m(.34 + .03 * ((k + j) % 3), .26 + .02 * (j % 2), .15, { ro: .95 }); const X = s * (w + .15 + (j + k * .5) * .52), y = .02 + k * .23; g.box(X - .25, y, D + .10, X + .25, y + .20, D + .46); g.box(X - .21, y + .20, D + .14, X + .21, y + .23, D + .42); } });
      g.m(.13, .10, .08, { me: .6, ro: .5 }); { const X = -w - 1.15, h = 10.4; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.tube([[X + a * .42, 0, b * .42], [X + a * .13, h, b * .13]], .035, 5); for (let k = 0; k < 9; k++) { const y0 = k * h / 9, y1 = (k + 1) * h / 9, r0 = lerp(.42, .13, k / 9), r1 = lerp(.42, .13, (k + 1) / 9), s = k % 2 ? 1 : -1; for (const z of [-1, 1]) g.tube([[X - s * r0, y0, z * r0], [X + s * r1, y1, z * r1]], .018, 4); for (const q of [-1, 1]) g.tube([[X + q * r0, y0, -s * r0], [X + q * r1, y1, s * r1]], .018, 4); } g.cyl(X, h, 0, .02, .01, 1.5, 6, true); light(7, [1, .10, .04]); g.cyl(X, h + 1.5, 0, .06, .06, .10, 8, true); }
    } else if (id === 'almario') { // rose stone with gold, a bulb of gold on either side
      g.m(.62, .36, .34, { ro: .7 }); body(i => { const k = i % 2; g.m(k ? .66 : .52, k ? .38 : .27, k ? .35 : .27, { ro: .72 }); }); g.m(.92, .62, .20, { me: .95, ro: .22 }); tube(.05, D, .05); tube(T, D, .05); light(4.5); tube(.24, D + .015, .028); light(1); tube(.2, -D - .01, .018);
      sides((s, c) => { const X = s * (w + T + .34); g.m(.60, .34, .32, { ro: .7 }); g.cyl(X, 0, 0, .36, .30, 4.5, 20, true); g.m(.92, .62, .20, { me: .95, ro: .2 }); g.cyl(X, 4.5, 0, .42, .42, .14, 24, true); const pr = [.34, .46, .52, .52, .45, .33, .20, .09, .03]; for (let k = 1; k < pr.length; k++) g.cyl(X, 4.64 + (k - 1) * .125, 0, pr[k - 1], pr[k], .125, 24, false); light(3, [1, .75, .35]); for (const y of [1.5, 3.1]) g.cyl(X, y, 0, .325, .325, .05, 20, false); });
    } else if (id === 'gt3') { // a kerb that has been stood on its end
      body(i => { const k = i % 2; g.m(...(k ? [.78, .03, .03] : [.86, .86, .84]), { ro: .45 }); }); g.m(.02, .02, .025, { me: .5, ro: .4 }); ring(.05, D + .01, .13, D + .01); light(5); tube(.09, D + .02, .028); light(1); tube(.2, -D - .01, .018);
      for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { const k = (i + j) % 2; g.m(...(k ? [.02, .02, .02] : [.88, .88, .86]), { ro: .5 }); const u = w * 2 / 16; g.box(-w + i * u, H + T + .02 + j * .17, -.06, -w + (i + 1) * u, H + T + .19 + j * .17, .06); }
    } else if (id === 'cube') { // little cubes, none beside its like
      g.m(.02, .024, .03, { ro: .35 }); body(); const c = cut(T / 2); let last = -1; for (let i = 0; i < c.length; i++) { let k = (i * 7 + 3) % 6; if (k === last) k = (k + 1) % 6; last = k; const [X, yy] = c[i]; if (yy < .24) continue; g.m(...STICK[k], { ro: .22 }); g.box(X - .215, yy - .215, D - .12, X + .215, yy + .215, D + .15); g.m(...STICK[(k + 2) % 6], { ro: .22 }); g.box(X - .215, yy - .215, -D - .15, X + .215, yy + .215, -D + .12); } light(4.2); tube(.035, D + .02, .024);
    } else { // yellow and black, bolted together
      body(i => { const k = Math.floor(i / 1) % 2; g.m(...(k ? [.022, .020, .018] : [.90, .56, .015]), { ro: .38 }); }); g.m(.45, .46, .48, { me: .95, ro: .25 }); const c = cut(T * .62); for (let i = 1; i < c.length; i += 2) g.box(c[i][0] - .055, c[i][1] - .055, D, c[i][0] + .055, c[i][1] + .055, D + .055); light(4.5); tube(.07, D + .015, .026); light(1); tube(.2, -D - .01, .018);
    }
    // feet, the board for the name, and what the hand meets
    sides((s, c) => { const h = big ? .30 : .20, q = T / 2 + .16; g.m(.07, .072, .08, { me: .4, ro: .55 }); g.box(c - q, -.3, -D - .22, c + q, h, D + .22); light(1.8); g.box(c - q + .10, h * .55, D + .222, c + q - .10, h * .55 + .03, D + .232); const X = x - c; World.add(X - T / 2 - .12, Y - .3, ARCADE.z - D, X + T / 2 + .12, Y + H + .6, ARCADE.z + D, 'metal'); });
    const sh = e.sw / 6.4, y0 = e.sy = H + T + (id === 'gt3' ? .62 : .46); g.m(.022, .024, .030, { me: .6, ro: .35 }); g.box(-e.sw / 2 - .10, y0 - .10, -.12, e.sw / 2 + .10, y0 + sh + .10, .10); for (const s of [-1, 1]) g.box(s * e.sw * .34 - .05, H + .3, -.05, s * e.sw * .34 + .05, y0, .05); g.at(0, 0, 0); e.sh = sh; e.top = y0 + sh;
    for (const [lx, lz, k, r] of big ? [[-w * .6, 1.8, 2.7, 12], [w * .6, 1.8, 2.7, 12], [0, 6, 1.9, 16]] : [[0, 1.6, 2.3, 9], [0, 4.4, 1.4, 11]]) lamp(x - lx, Y + 1.9, ARCADE.z - lz, ...hue, r, k);
    void N;
  });
}
