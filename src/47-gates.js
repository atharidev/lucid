// ---------- the gates: six frames in a bow at the back of the old ferry lot, and their other halves behind the start of every course ----------
const GATE = { H: 5.3, R: 1.3, L: [] };
{
  const HUE = { tsukuba: [.55, .86, 1], nikko: [.60, .34, 1], meihan: [.12, .42, 1], ebisu: [1, .20, .10], haruna: [.10, 1, .42], iroha: [1, .56, .08] }, HOURS = { tsukuba: [5.95, 'first light'], nikko: [7.6, 'early morning'], meihan: [17.25, 'sunset'], ebisu: [16.2, 'late sun'], haruna: [23.5, 'deep night'], iroha: [12.4, 'noon'] };
  const ids = ['tsukuba', 'nikko', 'meihan', 'ebisu', 'haruna', 'iroha'], W = ids.map(id => { const t = Tracks.by[id]; return t.hws[t.at(0)] + 1.0; }), gap = 2.5, all = W.reduce((a, b) => a + 2 * b, 0) + gap * 5; let x = -191 + all / 2;
  // the shape of an opening: up one side, round the corner, across, and down
  GATE.path = (w, H = GATE.H, R = GATE.R, d = 0) => { const p = [], r = R + d; p.push([-w - d, 0]); for (let i = 0; i <= 7; i++) { const a = Math.PI - i / 7 * Math.PI / 2; p.push([-w + R + Math.cos(a) * r, H - R + Math.sin(a) * r]); } for (let i = 0; i <= 7; i++) { const a = Math.PI / 2 - i / 7 * Math.PI / 2; p.push([w - R + Math.cos(a) * r, H - R + Math.sin(a) * r]); } p.push([w + d, 0]); return p; };
  const frame = (x, y, z, yaw, w, hue, n, home) => {
    const g = chunkOf(x, z).at(x, y, z, yaw), rim = (d0, z0, d1, z1) => { const a = GATE.path(w, GATE.H, GATE.R, d0), b = GATE.path(w, GATE.H, GATE.R, d1); for (let i = 1; i < a.length; i++) g.quad([a[i - 1][0], a[i - 1][1], z0], [a[i][0], a[i][1], z0], [b[i][0], b[i][1], z1], [b[i - 1][0], b[i - 1][1], z1]); };
    // a dark body, bevelled towards the opening
    g.m(.085, .09, .105, { me: .75, ro: .34 }); rim(.02, -.34, .02, .30); rim(.02, .30, .16, .46); rim(.16, .46, .50, .46); rim(.50, .46, .62, .34); rim(.62, .34, .62, -.34); rim(.62, -.34, .50, -.46); rim(.50, -.46, .14, -.46); rim(.14, -.46, .02, -.34);
    // light let into it: one line round the opening, a finer one outside, both sides
    const line = (d, z, r) => g.tube(GATE.path(w, GATE.H, GATE.R, d).map(q => [q[0], q[1] + .02, z]), r, 5); g.m(...hue, { t: T_.neon, em: 5.5, seed: .3 }); line(.10, .43, .036); g.m(...hue, { t: T_.neon, em: 1.7, seed: .3 }); line(.44, .465, .014); g.m(...hue, { t: T_.neon, em: 1.1, seed: .3 }); line(.12, -.45, .016);
    // feet
    for (const s of [-1, 1]) { const c = s * (w + .32); g.m(.10, .105, .12, { me: .6, ro: .45 }); g.box(c - .52, -.3, -.80, c + .52, .16, .80); g.box(c - .44, .16, -.68, c + .44, .62, .68); g.m(...hue, { t: T_.neon, em: 2.2, seed: .3 }); g.box(c - .30, .30, .685, c + .30, .335, .70, 'n'); g.m(.05, .055, .065, { me: .7, ro: .4 }); for (let k = 0; k < 5; k++) g.box(c + s * .32, 1.0 + k * .62, -.30, c + s * .42, 1.38 + k * .62, .30); }
    // the name
    const A = Atlas.course[n], sw = Math.min(w * 2 - .6, 8.4), sh = sw / A.a, y0 = GATE.H + .78; g.m(.06, .065, .075, { me: .6, ro: .4 }); g.box(-sw / 2 - .10, y0 - .10, -.10, sw / 2 + .10, y0 + sh + .10, .10); for (const s of [-1, 1]) g.box(s * sw * .33 - .05, GATE.H + .5, -.05, s * sw * .33 + .05, y0, .05); g.m(1, 1, 1, { t: T_.sign, em: 1.35, seed: .3 }); g.quad([-sw / 2, y0, .11], [sw / 2, y0, .11], [sw / 2, y0 + sh, .11], [-sw / 2, y0 + sh, .11], A);
    g.at(0, 0, 0); const c = Math.cos(yaw), s = Math.sin(yaw); for (const k of [-1, 1]) for (const f of [-.45, .45]) { const lx = k * (w + .32), X = x + lx * c + f * s, Z = z - lx * s + f * c; World.add(X - .42, y - .3, Z - .42, X + .42, y + GATE.H + .6, Z + .42, 'metal'); }
    if (home) for (const [lx, lz, k, r] of [[-w * .62, 1.8, 2.7, 12], [w * .62, 1.8, 2.7, 12], [0, 6, 1.9, 16]]) lamp(x + lx * c + lz * s, y + 1.9, z - lx * s + lz * c, hue[0], hue[1], hue[2], r, k);
  };
  ids.forEach((id, k) => { const t = Tracks.by[id], n = Tracks.courses.indexOf(t), w = W[k]; x -= w; const dx = x + 191, z = -337 + .0034 * dx * dx, yaw = Math.atan2(-.0068 * dx, 1);
    let i = 3; if (t.closed) { let m = 1e9; for (let q = -9; q <= -5; q++) { const K = Math.abs(t.K[t.at(q)]) + Math.abs(q + 6) * .002; if (K < m) { m = K; i = t.at(q); } } } const p = t.P[i], T = t.T[i];
    const e = { id, t, n, w, k, hue: HUE[id], hour: HOURS[id][0], when: HOURS[id][1], A: { p: V3(x, CITY_Y, z), yaw, home: true }, B: { p: V3(p.x, p.y, p.z), yaw: Math.atan2(T.x, T.z), home: false } }; e.A.e = e.B.e = e; e.A.o = e.B; e.B.o = e.A; GATE.L.push(e);
    frame(x, CITY_Y, z, yaw, w, e.hue, n, true); frame(p.x, p.y, p.z, e.B.yaw, w, e.hue, n, false); x -= w + gap; });
}
