// ---------- the steering wheels: one family for every car: deep, black suede, embroidered by hand ----------
// In a wheel's own space the driver looks along +z. The hub sits at z = .022, the rim stands `dish` nearer to the driver.
const Helm = (() => {
  const HUB = .022, A = V3(), B = V3();
  // a sheet of points with soft normals; uv from fuv
  const sheet = (g, nu, nv, f, fuv, loopU, loopV) => { const P = [], b = g.nv; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(f(i / nu, j / nv)); const at = (i, j) => { if (loopU) i = (i + nu) % nu; else i = clamp(i, 0, nu); if (loopV) j = (j + nv) % nv; else j = clamp(j, 0, nv); return P[i * (nv + 1) + j]; };
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = at(i + 1, j), c = at(i - 1, j), d = at(i, j + 1), e = at(i, j - 1), p = P[i * (nv + 1) + j]; A.set(a[0] - c[0], a[1] - c[1], a[2] - c[2]); B.set(d[0] - e[0], d[1] - e[1], d[2] - e[2]); A.cross(B).normalize(); const t = fuv ? fuv(i / nu, j / nv) : [i / nu, j / nv]; g.v(p[0], p[1], p[2], A.x, A.y, A.z, t[0], t[1]); if (i && j) { const k = b + i * (nv + 1) + j; g.t(k - nv - 2, k - 1, k, k - nv - 2, k, k - nv - 1); } } };
  // turned parts: a profile of [radius, z]; every edge stays sharp
  const turn = (g, prof, n = 40, cx = 0, cy = 0) => { for (let k = 1; k < prof.length; k++) sheet(g, n, 1, (u, v) => { const a = u * TAU, r = lerp(prof[k - 1][0], prof[k][0], v); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, lerp(prof[k - 1][1], prof[k][1], v)]; }, null, true, false); };
  // a flat bar with bevelled edges along a radius: w half width, h half width of what is cut out of its middle, z depth, all by radius
  const bar = (g, a, r0, r1, w, h, z, T = .0042, off = () => 0) => { const c = Math.cos(a), s = Math.sin(a), b = .0011, RS = [...Array(15)].map((_, i) => lerp(r0, r1, i / 14)); for (const [x0, x1, q] of h.ends || []) for (let i = 0; i <= 12; i++) { const k = Math.cos(i / 12 * Math.PI / 2) * q; RS.push(x0 + q - k, x1 - q + k); } RS.sort((p, q) => p - q); const LR = RS.filter((v, i) => v >= r0 && v <= r1 && (!i || v - RS[i - 1] > 1e-6)), n = LR.length - 1, at = (r, x, y) => { const X = x + off(r); return [c * r - s * X, s * r + c * X, y]; };
    for (const e of [-1, 1]) { const S = (p, q) => sheet(g, n, 1, (u, v) => { const r = LR[Math.round(u * n)], W = Math.max(w(r), h(r) + .0016), H = h(r), Z = z(r), k = v ? q : p, x = { h: H, hb: H + (H > .0002 ? b : 0), wb: W - b, w: W }[k[0]], y = { f: Z, fb: Z + b, bb: Z + T - b, bk: Z + T }[k[1]]; return at(r, x * e, y); }); S(['hb', 'f'], ['wb', 'f']); S(['wb', 'f'], ['w', 'fb']); S(['w', 'fb'], ['w', 'bb']); S(['w', 'bb'], ['wb', 'bk']); S(['wb', 'bk'], ['hb', 'bk']); S(['hb', 'f'], ['h', 'fb']); S(['h', 'fb'], ['h', 'bb']); } };
  // what is cut out: round holes, or one slot with round ends
  const holes = L => Object.assign(r => { for (const [c, q] of L) { const d = Math.abs(r - c); if (d < q) return Math.sqrt(q * q - d * d); } return 0; }, { ends: L.map(([c, q]) => [c - q, c + q, q]) });
  const slot = (a, b, w0, w1 = w0) => Object.assign(r => { if (r <= a || r >= b) return 0; const w = lerp(w0, w1, (r - a) / (b - a)), q = r - a < b - r ? w0 : w1, e = Math.min(r - a, b - r); return e < q ? Math.min(w, Math.sqrt(Math.max(0, q * q - (q - e) ** 2))) : w; }, { ends: [[a, a + 2 * w0, w0], [b - 2 * w1, b, w1]] });
  const met = (g, c, me, ro, seed = 0) => g.m(...c, { t: 24, me, ro, seed }), sue = (g, c, seed = 0) => g.m(...c, { t: 23, ro: .96, seed });
  const bolt = (g, x, y, z, r, c) => { met(g, c, .9, .26); turn(g, [[r, z + .003], [r, z + .0006], [r * .82, z], [r * .52, z], [r * .52, z + .0016]], 14, x, y); met(g, [.05, .05, .055], .3, .6); turn(g, [[r * .52, z + .0016], [0, z + .0016]], 6, x, y); };

  function make(o) {
    const g = new Geo(), R = o.R ?? .176, dish = o.dish, zR = HUB - dish, r0 = o.r ?? .0152, flat = o.flat, sue0 = o.suede || [.17, .17, .175];
    // the ring itself: how far out it stands at an angle, how thick it is there
    const rad = a => { let r = R; if (flat) { const s = -Math.sin(a) * R, k = smin(s, flat * R, .018); if (s > 0) r = R * lerp(1, Math.max(.7, k / Math.max(s, 1e-3)), sstep(.1, .5, s / R)); } if (o.top) { const s = Math.sin(a) * R, k = smin(s, o.top * R, .014); if (s > 0) r = R * lerp(1, k / Math.max(s, 1e-3), sstep(.1, .5, s / R)); } return r; };
    const thick = a => { let t = 1; for (const [c, w, k] of o.grip || []) for (const m of [c, Math.PI - c]) { const d = wrapPi(a - m) / w; t += k * Math.exp(-d * d); } return r0 * t; };
    const ring = (a, m, up = 0) => { const q = rad(a), t = thick(a) + up, e = .92, cr = Math.cos(m), cz = Math.sin(m), C = q - t * e * cr; return [Math.cos(a) * C, Math.sin(a) * C, zR - t * cz]; }; // m: 0 inside, a quarter turn faces the driver
    const len = R * TAU, SEAM = .62, nU = 168; sue(g, sue0);
    const wrap = (a0, a1, n, up, uv0 = 0) => sheet(g, n, 18, (u, v) => ring(lerp(a0, a1, u), v * TAU, up), (u, v) => [lerp(a0, a1, u) * R + uv0, v], a1 - a0 > 6.28, true);
    if (o.side) { const [c, w, col, seed] = o.side; for (const [a0, a1, k] of [[c - w, c + w, 1], [Math.PI - c - w, Math.PI - c + w, 1], [c + w, Math.PI - c - w, 0], [Math.PI - c + w, TAU + c - w, 0]]) { k ? sue(g, col, seed) : sue(g, sue0); wrap(a0, a1, Math.round((a1 - a0) / TAU * nU), 0); }
      met(g, [.03, .03, .032], 0, .9); for (const a of [c - w, c + w, Math.PI - c - w, Math.PI - c + w]) wrap(a - .0035, a + .0035, 1, .00035); }
    else wrap(0, TAU, nU, 0);
    if (o.mark) for (const [c, w, col] of o.mark) { sue(g, col); wrap(Math.PI / 2 + c - w / 2, Math.PI / 2 + c + w / 2, 6, .0011); }
    // the embroidery lies on the front of the rim: words above, a sign below, both upright when the wheel is straight
    if (o.art !== undefined) { g.m(1, 1, 1, { t: 25, ro: .62 }); const V = Stitch.V, up = .0006, m0 = Math.PI * .13, m1 = Math.PI * .87; for (const top of [1, 0]) sheet(g, 96, 9, (u, v) => ring(top ? lerp(Math.PI * .03, Math.PI * .97, u) : lerp(Math.PI * 1.97, Math.PI * 1.03, u), top ? lerp(m0, m1, v) : lerp(m1, m0, v), up), (u, v) => [u * Stitch.U, top ? 1 - V * (1 - v) : V * v + .003], false, false); }
    // the seam, and the thread that closes it: one real strand after another
    { const [col, kind] = o.thread, n = kind === 'cross' ? 118 : kind === 'ladder' ? 150 : 132, d = kind === 'ladder' ? .20 : .26, tw = .00052; met(g, col, 0, .62); const strand = (a0, m0, a1, m1) => sheet(g, 5, 3, (u, v) => { const a = lerp(a0, a1, u), m = lerp(m0, m1, u), h = Math.sin(u * Math.PI), q = (v - .5) * 2, da = (m1 - m0) * r0, dm = (a1 - a0) * R, l = Math.hypot(da, dm), w = tw * (.55 + .45 * h) * q; return ring(a + w * da / l / R, m - w * dm / l / r0, .00025 + .00075 * h * (1 - q * q * .8) - .0003 * (1 - h)); }, null, false, false);
      for (let i = 0; i < n; i++) { const a = i / n * TAU, s = TAU / n; if (kind === 'cross') { strand(a, SEAM - d, a + s * .92, SEAM + d); strand(a + s * .92, SEAM - d, a, SEAM + d); } else if (kind === 'ladder') strand(a, SEAM - d, a + s * .12, SEAM + d); else strand(a, SEAM - d, a + s * .86, SEAM + d); } }

    // spokes, and the suede drawn over their ends
    const zS = r => lerp(HUB - .002, zR - .001, (o.bow || (t => sstep(0, 1, t)))(clamp((r - .040) / (R - .010 - .040))));
    for (const p of o.spokes) { const end = rad(p.a) - .004; met(g, p.col || o.metal[0], ...(p.fin || o.metal.slice(1))); bar(g, p.a, .030, end, p.w, p.h || (() => 0), zS, p.T, p.off); if (p.edge) { met(g, p.edge, .2, .5); } if (!p.bare) { sue(g, sue0); const c = Math.cos(p.a), s = Math.sin(p.a), L0 = end - (p.boot || .024); sheet(g, 12, 20, (u, v) => { const r = lerp(L0, end + .001, u), k = sstep(.35, 1, u), q = v * TAU, W = p.w(r) + .0018 + .009 * k * k, Hh = lerp(.0040, thick(p.a) * .80, k), X = Math.sign(Math.cos(q)) * Math.pow(Math.abs(Math.cos(q)), .55) * W + (p.off ? p.off(r) : 0), Y = zS(r) + .002 + Math.sign(Math.sin(q)) * Math.pow(Math.abs(Math.sin(q)), .55) * Hh; return [c * r - s * X, s * r + c * X, lerp(Y, zR + Math.sin(q) * Hh, k)]; }, (u, v) => [u * .03 + p.a, v], false, true); met(g, o.thread[0], 0, .62); const x0 = p.w(L0) + .0006; for (let i = 0; i < 7; i++) { const X = lerp(-x0, x0, (i + .5) / 7) + (p.off ? p.off(L0) : 0), r = L0 + .0030, z = zS(r) - .0024, h = x0 / 7 * .62; sheet(g, 4, 2, (u, v) => { const t = lerp(-h, h, u), q = r + (v - .5) * .0011; return [c * q - s * (X + t), s * q + c * (X + t), z - .0006 * Math.sin(u * Math.PI)]; }); } } }

    // the middle: plate, bolts, horn
    const H = o.horn || {}, rp = H.plate ?? .0435, zp = HUB - .0062; met(g, ...(H.plateM || [[.12, .12, .125], .7, .34])); turn(g, [[rp, HUB + .004], [rp, zp + .0010], [rp - .0010, zp], [.0270, zp], [.0270, zp + .003]], 56);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + (H.turn ?? Math.PI / 6); bolt(g, Math.cos(a) * .0354, Math.sin(a) * .0354, zp - .0026, .0040, H.bolt || [.72, .72, .75]); }
    met(g, [.05, .05, .055], .3, .5); turn(g, [[rp - .004, HUB + .004], [.036, HUB + .012], [.036, HUB + .030]], 40); // the boss that carries the quick release
    o.more?.({ g, met, sue, turn, sheet, bar, bolt, zS, zR, HUB, zp, slot, holes, thread: o.thread[0], suede: sue0 });
    if (!H.none) { const rb = H.r ?? .0255, zb = zp - (H.up ?? .0045); met(g, ...(H.ring || [[.62, .62, .65], .95, .2])); turn(g, [[rb + .0022, zp + .002], [rb + .0022, zb + .0008], [rb + .0014, zb], [rb, zb], [rb - .0006, zb + .0012]], 48); met(g, [.07, .07, .075], .1, .35); sheet(g, 48, 6, (u, v) => { const r = Math.max(v, .006) * rb; return [Math.cos(u * TAU) * r, Math.sin(u * TAU) * r, zb + .0012 - .0016 * (1 - v * v)]; }, null, true, false);
      const a = o.badge, e = rb * .86, n = 32, b = g.nv; g.m(1, 1, 1, { t: 19, me: .5, ro: .3 }); for (let j = 0; j <= 4; j++) for (let i = 0; i <= n; i++) { const t = i / n * TAU, q = j / 4, c = Math.cos(t) * q, s = Math.sin(t) * q; g.v(c * e, s * e * (a.wide || 1), zb + .0012 - .0016 * (1 - (c * c + s * s * (a.wide || 1) ** 2) * .74) - .0004, c * .25, s * .25, -1, lerp(a.u0, a.u1, .5 - c * .5), lerp(a.v0, a.v1, .5 + s * .5)); if (j && i) { const k = b + j * (n + 1) + i; g.t(k - n - 2, k - 1, k, k - n - 2, k, k - n - 1); } } }
    return { g, rad, zR, r: r0, art: o.art };
  }

  // ==== the six
  const PI = Math.PI, dn = -PI / 2, cone = (a, b) => r => lerp(a, b, sstep(.040, .165, r)), BLACK = [[.15, .15, .155], .45, .34], POL = [[.66, .66, .685], .90, .20];
  // one family: a deep round rim in black suede, three broad black arms with round holes, a black plate with six bolts, and the embroidery. Every car has its own thread, depth and holes
  const HO = [[[.0800, .0088], [.1080, .0066]], [[.0760, .0080], [.0985, .0070], [.1190, .0058]], [[.0940, .0098]], [[.0800, .0066], [.1060, .0088]]], EYE = { rx7: [.070, 1, '#e23a2c'], gtr: [.060, 0, '#4a86ff'], s15: [.076, 3, '#f79ac0'], supra: [.064, 2, '#ff9446'], nsx: [.058, 1, '#d8262c'], ae86: [.066, 0, '#6f97ff'] };
  const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, .9) * .86);
  const deep = (key, badge, x = {}) => { const [A0, B0] = Stitch.ART[key] || Stitch.ART.rx7, n = +key || 0, [dish, h] = EYE[key] || [.060 + (n * 7 % 5) * .004, n % 4], thr = lin(n % 3 === 1 ? A0 : B0), rise = .10 + (n % 3) * .03; return make({ dish, r: .0166, suede: [.118, .117, .121], thread: [thr, n % 2 ? 'slant' : 'cross'], metal: [[.115, .115, .122], .66, .36], badge, art: key, bow: t => Math.pow(sstep(0, 1, t), 1.12),
      spokes: [rise, PI - rise, dn].map(a => ({ a, w: r => lerp(.0245, .0178, sstep(.045, .135, r)), h: holes(HO[h]), T: .0046, boot: .034 })), horn: { plate: .0455, plateM: [[.035, .035, .038], .55, .22], bolt: [.50, .50, .52], r: .0262, ring: [[.10, .10, .105], .85, .2] }, ...x }); };
  return { turn, make: k => deep(k, Badges.at(k, 'horn')), deep, sheet };
})();
