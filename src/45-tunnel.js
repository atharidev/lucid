// ---------- the tunnel out of town: an arch of tile and concrete through the spur of the hill ----------
{
  const g = new Geo(), X = TUN.x, W = TUN.w, Y = 4.02, z0 = TUN.z0, z1 = TUN.z1, SP = 3.4, r = rng(919);
  const prof = []; prof.push([W, 0], [W, 1.1], [W, 2.3], [W, SP]); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI; if (i === 14) prof.push([-W, SP]); else prof.push([W * Math.cos(a), SP + 3.5 * Math.sin(a)]); } prof.push([-W, 2.3], [-W, 1.1], [-W, 0]);
  const L = 6; for (let z = z0; z < z1 - .1; z += L) { const zb = Math.min(z1, z + L); let u = 0;
    for (let i = 0; i < prof.length - 1; i++) { const [xa, ya] = prof[i], [xb, yb] = prof[i + 1], w = Math.hypot(xb - xa, yb - ya), low = Math.max(ya, yb) <= 2.31, soot = r.range(-.02, .02);
      if (low) g.m(.80, .78, .70, { t: T_.tile, ro: .35 }); else g.m(.47 + soot, .455 + soot, .43 + soot, { t: T_.concrete }); // wound so that it faces the road
      g.quad([X + xa, Y + ya, z], [X + xa, Y + ya, zb], [X + xb, Y + yb, zb], [X + xb, Y + yb, z], [z * .5, u * .5, zb * .5, (u + w) * .5]); u += w; }
    g.m(.20, .19, .18, { t: T_.concrete }); for (let i = 3; i < prof.length - 4; i++) { const [xa, ya] = prof[i], [xb, yb] = prof[i + 1], k = .985; g.quad([X + xa * k, Y + ya * k + .03, z - .05], [X + xa * k, Y + ya * k + .03, z + .05], [X + xb * k, Y + yb * k + .03, z + .05], [X + xb * k, Y + yb * k + .03, z - .05]); } }
  for (const s of [-1, 1]) { // kerbs, a painted band, lamps, reflectors, pipes
    const a = s * (W - 1.02), b = s * W; g.m(.52, .52, .50, { t: T_.concrete }); g.box(X + Math.min(a, b), Y - .1, z0, X + Math.max(a, b), Y + .24, z1, s > 0 ? 'wtns' : 'etns');
    g.m(.85, .42, .08, { ro: .5 }); g.box(X + s * (W - .012) - .01, Y + 2.32, z0, X + s * (W - .012) + .01, Y + 2.44, z1, s > 0 ? 'w' : 'e');
    g.m(.16, .16, .17, { me: .5, ro: .45 }); g.tube([[X + s * 6.65, Y + 4.72, z0 + .3], [X + s * 6.65, Y + 4.72, z1 - .3]], .07, 6).tube([[X + s * 6.5, Y + 4.95, z0 + .3], [X + s * 6.5, Y + 4.95, z1 - .3]], .04, 5);
    for (let z = Math.ceil(z0 / 7) * 7; z < z1; z += 7) { if (z < z0 + 1) continue; g.m(.30, .30, .31, { me: .6, ro: .4 }); g.box(X + s * 5.3 - .22, Y + 5.12, z - .62, X + s * 5.3 + .22, Y + 5.26, z + .62); g.m(1, .70, .34, { t: T_.neon, em: 5.5, seed: r.chance(.04) ? .92 : .3 }); g.box(X + s * 5.3 - .16, Y + 5.085, z - .55, X + s * 5.3 + .16, Y + 5.12, z + .55, 'bnsew'); }
    for (let z = z0 + 2; z < z1; z += 4) { g.m(1, .55, .12, { t: T_.neon, em: 1.1, seed: .3 }); g.box(X + s * (W - .99) - .03, Y + .24, z - .05, X + s * (W - .99) + .03, Y + .34, z + .05, 'nsewt'); }
    World.add(X + s * W, Y - 1, z0, X + s * (W + 1.4), Y + 9, z1, 'stone'); World.add(X + s * (W - 1.02), Y - 1, z0, X + s * W, Y + .24, z1, 'stone');
  }
  World.add(X - W, Y + 6.9, z0, X + W, Y + 8.1, z1, 'grass');
  for (const z of [z0 + 26, z1 - 26]) for (const s of [-1.7, 1.7]) { g.m(.55, .56, .56, { me: .4, ro: .4 }); g.cyl(X + s, Y + 6.05, z - 1.5, .52, .52, 3, 18, false, 'z'); g.m(.05, .05, .055); g.cyl(X + s, Y + 6.05, z - 1.42, .47, .47, 2.84, 18, true, 'z'); g.m(.3, .3, .3, { me: .5 }); for (const q of [-1, 1]) g.box(X + s - .03, Y + 6.5, z + q - .03, X + s + .03, Y + 6.86, z + q + .03, 'nsew'); }
  // the two mouths
  for (const [z, o] of [[z0, -1], [z1, 1]]) {
    const top = 9.3, HW = 13.5, f = (p, q) => { const A = [X + p[0], Y + p[1], z + o * .35], B = [X + q[0], Y + q[1], z + o * .35], C = [X + (q[2]), Y + q[3], z + o * .35], D = [X + p[2], Y + p[3], z + o * .35]; o > 0 ? g.quad(D, C, B, A, [p[2] * .5, p[3] * .5, q[0] * .5, q[1] * .5]) : g.quad(A, B, C, D, [p[2] * .5, p[3] * .5, q[0] * .5, q[1] * .5]); };
    g.m(.50, .485, .46, { t: T_.concrete }); const n = prof.length - 1; // from the arch outwards to a stepped wall
    const out = prof.map(([x, y], i) => i <= 3 ? [HW, y] : i >= n - 3 ? [-HW, y] : (() => { const a = (i - 3) / (n - 6); return [lerp(HW, -HW, a), top]; })()); out[3] = [HW, SP]; for (let i = 0; i < n; i++) f([prof[i][0], prof[i][1], out[i][0], out[i][1]], [prof[i + 1][0], prof[i + 1][1], out[i + 1][0], out[i + 1][1]]);
    { const A = [X + HW, Y + SP, z + o * .35], B = [X + HW, Y + top, z + o * .35], C = [X + out[4][0], Y + top, z + o * .35]; o > 0 ? g.quad(A, B, C, C) : g.quad(A, C, B, B); const D = [X - HW, Y + SP, z + o * .35], E = [X - HW, Y + top, z + o * .35], G = [X + out[n - 4][0], Y + top, z + o * .35]; o > 0 ? g.quad(D, G, E, E) : g.quad(D, E, G, G); }
    g.m(.60, .585, .55, { t: T_.concrete }); g.box(X - HW - .2, Y + top, z + (o > 0 ? -.2 : -.6), X + HW + .2, Y + top + .55, z + (o > 0 ? .6 : .2)); g.m(.38, .37, .36, { t: T_.concrete }); for (const s of [-1, 1]) g.box(X + s * HW - .35, Y - 1, z + (o > 0 ? -.4 : -.7), X + s * HW + .35, Y + top, z + (o > 0 ? .7 : .4));
    for (let i = 3; i < prof.length - 4; i++) { const [xa, ya] = prof[i], [xb, yb] = prof[i + 1], k = 1.075, F = (x, y, m, d) => [X + x * m, Y + SP + (y - SP) * m, z + o * d]; g.m(.64, .62, .58, { t: T_.concrete }); const a = F(xa, ya, 1, .5), b = F(xb, yb, 1, .5), c = F(xb, yb, k, .5), e = F(xa, ya, k, .5); o > 0 ? g.quad(e, c, b, a) : g.quad(a, b, c, e); const a2 = F(xa, ya, 1, -.1), b2 = F(xb, yb, 1, -.1); o > 0 ? g.quad(a2, a, b, b2) : g.quad(a, a2, b2, b); }
    g.m(1, 1, 1, { t: T_.sign, em: .55, seed: .3 }); const w = 5.2, h = w / Atlas.tunnel.a, sx = o > 0 ? 1 : -1; g.quad([X - sx * w / 2, Y + 7.6, z + o * .42], [X + sx * w / 2, Y + 7.6, z + o * .42], [X + sx * w / 2, Y + 7.6 + h, z + o * .42], [X - sx * w / 2, Y + 7.6 + h, z + o * .42], Atlas.tunnel);
    for (const s of [-1, 1]) World.add(X + s * W, Y - 1, z - .8, X + s * (HW + .4), Y + top, z + .8, 'stone');
  }
  // the earth on top of it
  const N = 10, M = 16, at = (i, j) => { const x = lerp(-13.2, 13.2, i / N), z = lerp(z0 + .2, z1 - .2, j / M), e = Math.min(1, Math.min(j, M - j) / 2); return [X + x, Y + 8.6 + e * (.5 + .9 * noise2(x * .15 + 3, z * .1)) - .9 * Math.pow(Math.abs(x) / 13.2, 4) + (Math.abs(x) > 12 ? -1.2 : 0), z]; };
  g.m(.30, .34, .17, { t: T_.rock }); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) g.quad(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j));
  addStatic(g);
}
