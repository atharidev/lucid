// ---------- a man, worked out as one soft solid: skull and jaw, neck, shoulders, back, seat, calves, fingers, and the cloth that hangs on them. ----------
// Everybody in the dream who is not the dreamer is cut from this. Nets of points are thrown from the bones outwards until they meet the skin, so every ring sits where a joint needs it,
// and each point learns how much sky it sees, which darkens armpits, folds and the ground under a chin. The face stays empty: a forehead, cheeks, a chin, ears, nothing else.
// Rest pose: feet on the ground, facing +z, arms hanging from (.178, 1.415), elbow 1.14, wrist .885, hip (.088, .922), knee .497, ankle .085
const Body = (() => {
  const abs = Math.abs, hyp = Math.hypot, min = Math.min, max = Math.max;
  const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
  const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { x -= cx; y -= cy; z -= cz; const a = hyp(x / rx, y / ry, z / rz), b = hyp(x / rx / rx, y / ry / ry, z / rz / rz); return b < 1e-6 ? -min(rx, ry, rz) : a * (a - 1) / b; };
  const cap = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => { const X = bx - ax, Y = by - ay, Z = bz - az, px = x - ax, py = y - ay, pz = z - az, t = clamp((px * X + py * Y + pz * Z) / (X * X + Y * Y + Z * Z)); return hyp(px - X * t, py - Y * t, pz - Z * t) - (ra + (rb - ra) * t); };
  // ---- skin
  const skull = (x, y, z) => { x = abs(x); let d = ell(x, y, z, 0, 1.692, -.014, .0755, .088, .0965); d = smin(d, ell(x, y, z, 0, 1.690, .034, .060, .060, .052), .03); // the vault and the forehead
    d = smin(d, ell(x, y, z, 0, 1.622, .034, .053, .066, .050), .035); d = smin(d, ell(x, y, z, .046, 1.640, .040, .022, .024, .028), .03); // cheeks
    d = smin(d, cap(x, y, z, .054, 1.612, -.008, .020, 1.566, .062, .017, .017), .025); return smin(d, ell(x, y, z, 0, 1.566, .066, .024, .018, .019), .02); }; // jaw and chin
  const ear = (x, y, z) => { x = abs(x); const u = z + .010 - (y - 1.64) * -.18; return max(ell(x, y, u, .079, 1.640, 0, .010, .032, .019), -ell(x, y, u, .090, 1.644, .003, .008, .020, .010)); };
  const neck = (x, y, z) => { const X = abs(x); let d = cap(x, y, z, 0, 1.43, -.022, 0, 1.60, -.010, .062, .056); return smin(d, cap(X, y, z, .056, 1.60, -.030, .016, 1.455, .036, .013, .013), .03); };
  const head = (x, y, z) => smin(smin(skull(x, y, z), ear(x, y, z), .008), neck(x, y, z), .028);
  // ---- the body under the cloth. fat: how loose the cloth is
  const T_ = [[.50, .196, .156, .004], [.80, .190, .150, .002], [.93, .178, .137, .000], [1.03, .170, .127, .002], [1.14, .172, .124, .004], [1.24, .179, .125, .004], [1.32, .176, .121, .000], [1.38, .158, .106, -.006], [1.43, .118, .086, -.012], [1.50, .086, .074, -.018]];
  const girth = y => { let i = 0; while (i < T_.length - 2 && T_[i + 1][0] < y) i++; const a = T_[i], b = T_[i + 1], u = clamp((y - a[0]) / (b[0] - a[0])), w = u * u * (3 - 2 * u) * .5 + u * .5; return [lerp(a[1], b[1], w), lerp(a[2], b[2], w), lerp(a[3], b[3], w)]; };
  // a man's trunk: broad and nearly straight from the shoulders to the hips, the back rounder than the front
  const trunk = (x, y, z) => { x = abs(x); const [rx, rz, cz] = girth(y), e = 2.35, q = z - cz, m = Math.pow(Math.pow(x / rx, e) + Math.pow(abs(q) / rz, e), 1 / e); let d = (m - 1) * min(rx, rz) * .93; d = max(d, y - 1.47); d = smin(d, cap(x, y, z, 0, 1.412, -.020, .150, 1.374, -.008, .054, .050), .05); return smin(d, cap(x, y, z, .016, 1.530, -.028, .140, 1.398, -.018, .036, .040), .06); };
  const seat = (x, y, z) => { x = abs(x); return smin(smin(ell(x, y, z, 0, .950, -.004, .150, .105, .106), ell(x, y, z, .070, .905, -.054, .078, .078, .066), .04), cap(x, y, z, .090, .88, 0, .090, .74, .004, .088, .080), .035); };
  const arm = (x, y, z) => { let d = cap(x, y, z, .178, 1.362, -.003, .191, 1.14, 0, .049, .041); d = smin(d, ell(x, y, z, .179, 1.358, -.002, .050, .066, .058), .04); d = smin(d, cap(x, y, z, .193, 1.14, 0, .195, .90, .004, .042, .032), .03); return smin(d, ell(x, y, z, .195, 1.075, .002, .042, .095, .045), .04); };
  const leg = (x, y, z) => { let d = cap(x, y, z, .090, .88, 0, .088, .50, .004, .080, .057); d = smin(d, ell(x, y, z, .092, .72, .012, .068, .170, .072), .05); d = smin(d, ell(x, y, z, .088, .495, .010, .052, .070, .054), .04); d = smin(d, ell(x, y, z, .089, .365, -.016, .052, .125, .057), .05); return smin(d, cap(x, y, z, .088, .50, 0, .088, .09, -.004, .052, .042), .04); };
  // a hand at rest beside the thigh, or half closed on a grip: palm to the body, thumb in front
  const hand = grip => (x, y, z) => { let d = ell(x, y, z, .195, .838, .002, .019, .050, .042); d = smin(d, cap(x, y, z, .195, .90, .003, .195, .86, .003, .029, .027), .02); let f = 1; for (let i = 0; i < 4; i++) { const Z = .034 - i * .0195, l = [.050, .056, .054, .046][i], y0 = .802 + [0, .002, 0, -.004][i], c = grip ? .034 : .012; f = min(f, cap(x, y, z, .195, y0, Z, .195 - c * .45, y0 - l * .62, Z * .97, .0118, .0112), grip ? cap(x, y, z, .195 - c * .45, y0 - l * .62, Z * .97, .195 - c - .022, y0 - l * .60, Z * .95, .0110, .0100) : cap(x, y, z, .195 - c * .45, y0 - l * .62, Z * .97, .195 - c * 1.5, y0 - l * 1.45, Z * .93 + .002, .0110, .0092)); }
    return smin(d, f, .014); };
  const thumb = (x, y, z) => smin(cap(x, y, z, .192, .862, .026, .184, .822, .050, .0145, .0115), cap(x, y, z, .184, .822, .050, .176, .788, .056, .0112, .0092), .006);
  // ---- cloth: long soft folds everywhere, short sharp ones where something bends or piles up. q: how much of those
  const ridge = v => { const a = 1 - abs(v); return a * a * a; };
  const fold = (x, y, z, q, s = 0) => { const n = noise3(x * 6 + s, y * 9, z * 6 + s * 2) - .5, m = noise3(x * 15 + s, y * 22 + 7, z * 15) - .5; return -n * .0065 - m * .0030 - q * .0055 * ridge(Math.sin(y * 58 + n * 7 + x * 16 + z * 21 + s)); };
  const bell = (y, c, w) => Math.exp(-(((y - c) / w) ** 2));

  // ---- the net. rings: [cx, cy, cz, elevation]; from each centre n rays go out, and stop at the skin or after `far`. Within `lift` the point is moved (a hat on a head, a vest on a chest)
  function net(sd, rings, n, put, { far = .4, occ = sd, lift = null, from = 0, to = TAU, front = false } = {}) {
    const P = []; rings.forEach(([cx, cy, cz, e = 0], k) => { for (let i = 0; i <= n; i++) { const a = from + (to - from) * (i === n && to - from > 6.28 ? 0 : i / n), el = typeof e === 'function' ? e(a) : e, ce = Math.cos(el), dx = Math.sin(a) * ce, dy = front ? -Math.cos(a) * ce : Math.sin(el), dz = front ? Math.sin(el) : Math.cos(a) * ce; let t = 0, d = 0; for (let j = 0; j < 40; j++) { d = sd(cx + dx * t, cy + dy * t, cz + dz * t); if (d > -.0004) break; t += max(-d * .85, .0006); if (t > far) { t = far; break; } }
      if (d > 0 && t > .0006) t = max(0, t - d); let x = cx + dx * t, y = cy + dy * t, z = cz + dz * t; const h = .0045, A = sd(x + h, y - h, z - h), B = sd(x - h, y - h, z + h), C = sd(x - h, y + h, z - h), D = sd(x + h, y + h, z + h); let nx = A - B - C + D, ny = -A - B + C + D, nz = -A + B - C + D; const l = hyp(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      if (lift) { const u = lift(x, y, z, k, a); x += nx * u; y += ny * u; z += nz * u; } let o = 0, w = 1; for (const r of [.012, .030, .065, .125]) { o += max(0, r - occ(x + nx * r, y + ny * r, z + nz * r)) / r * w * .30; w *= .82; } P.push([x, y, z, nx, ny, nz, clamp(1 - o, .12, 1), k, i]); } });
    if (lift) { // moved points need new normals
      const m = n + 1, K = rings.length, at = (k, i) => P[clamp(k, 0, K - 1) * m + (to - from > 6.28 ? (i + n) % n : clamp(i, 0, n))]; const N = P.map(p => { const a = at(p[7], p[8] + 1), b = at(p[7], p[8] - 1), c = at(p[7] + 1, p[8]), d = at(p[7] - 1, p[8]); const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = hyp(x, y, z); if (l < 1e-9) return null; const s = x * p[3] + y * p[4] + z * p[5] < 0 ? -1 / l : 1 / l; return [x * s, y * s, z * s]; }); N.forEach((v, i) => { if (v) { P[i][3] = v[0]; P[i][4] = v[1]; P[i][5] = v[2]; } }); }
    put(P, n);
  }
  const column = (y0, y1, k, c = [0, 0], e = 0) => [...Array(k + 1)].map((_, i) => [c[0], lerp(y0, y1, i / k), c[1], e]);
  // rings for a head: up the neck, then round the middle of the skull
  const HEAD = [[0, 1.455, -.018], [0, 1.50, -.014], [0, 1.53, -.010], ...[-52, -43, -34, -26, -18, -11, -4, 3, 11, 20, 30, 41, 53, 66, 78, 90].map(e => [0, 1.650, -.002, e * Math.PI / 180])];
  // things worn on the head begin along a line that runs round it, given as heights in degrees at the brow, the temple, the ear, behind it and the nape, and close over the crown in k steps
  const O_ = [0, 1.650, -.002], round = L => a => { a = abs(wrapPi(a)) / Math.PI * (L.length - 1); const i = min(L.length - 2, Math.floor(a)), u = a - i; return lerp(L[i], L[i + 1], u * u * (3 - 2 * u)) * Math.PI / 180; };
  const crown = (L, k) => { const f = round(L); return [...Array(k + 1)].map((_, i) => [...O_, a => lerp(f(a), Math.PI / 2, i < 2 ? i * .012 : .012 + (i - 1) / (k - 1) * .988)]); };
  return { smin, ell, cap, skull, ear, neck, head, trunk, seat, arm, leg, hand, thumb, fold, bell, net, column, HEAD, crown };
})();
