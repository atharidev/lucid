// ---------- the ground, from the western hills to the bottom of the trench ----------
const coast = z => 14 * Math.sin(z * .0083) + 6 * Math.sin(z * .0213 + 1.3);
const TX0 = -640, TZ0 = -800, TS = 2.5, TN = 641;
const trenchX = z => 665 + 28 * Math.sin(z * .011);
const SEA_S = [0, 10, 30, 70, 130, 180, 330, 380, 520, 575, 2000], SEA_Y = [0, -.55, -1.9, -6, -11, -15, -29, -36, -38, -46, -60];
const FLAT = [[-580, -60, -4000, 4000]];
const SITE = { konbini: [V3(-141, CITY_Y + .16, -17), V3(452, 0, 18), V3(555, 432, -151)] }; // city, seabed, asteroid (heights set below)
// ---------- the prison island in the bay, left of the door: outline, levels, roads. Local X, Z from its middle; -X looks at the beach ----------
const ISLE = (() => {
  const X = 225, Z = -245, tab = (T, z) => { if (z <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (z < T[i][0]) return lerp(T[i - 1][1], T[i][1], sstep(T[i - 1][0], T[i][0], z)); return T[T.length - 1][1]; };
  const WL = [[-152, -4], [-140, 24], [-120, 44], [-90, 58], [-60, 68], [-30, 73], [0, 70], [30, 70], [60, 66], [90, 52], [115, 40], [134, 24], [147, -4]], WR = [[-152, -4], [-140, 30], [-120, 38], [-90, 44], [-60, 52], [-30, 56], [0, 60], [30, 66], [60, 60], [90, 48], [115, 40], [134, 30], [147, -4]];
  // [x0, x1, z0, z1, height, how softly it ends]
  const PAD = [[-34, 27, -52, 63, 24, 5], [-36, -10, -76, -50, 24, 5], [-70, -39, -60, 5, 4.4, 5], [-66, -53, 7, 23, 6, 4], [-58, -40, 34, 58, 9, 5], [-34, -6, 88, 114, 11, 5], [2, 28, 80, 125, 11, 5], [-8, 24, 126, 139, 11, 4], [-34, 28, -141, -92, 8, 5], [-2, 28, -93, -60, 8, 4], [-54, -36, -122, -92, 8.2, 4], [46, 62, 32, 50, 9, 4]];
  const cut = P => { for (let n = 0; n < 3; n++) { const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; o.push(a.map((v, k) => v * .75 + b[k] * .25), a.map((v, k) => v * .25 + b[k] * .75)); } o.push(P[P.length - 1]); P = o; } return P; };
  const ROADS = [[[-60, -40, 4.4], [-57, -64, 6], [-46, -83, 8.6], [-32, -88, 11.6], [-18, -86, 16], [-12, -78, 21], [-13, -68, 24], [-11, -50, 24]], [[-54, -6, 4.4], [-49, 6, 5], [-49, 20, 7.2], [-60, 30, 8.4], [-61, 58, 9], [-52, 73, 10], [-38, 84, 11], [-18, 85, 11], [0, 79, 11], [14, 77, 11.2]], [[12, -66, 8], [36, -58, 8.4], [47, -30, 9], [50, 0, 9], [53, 34, 9], [46, 62, 10], [32, 76, 11], [14, 77, 11.2]], [[14, 77, 11.2], [34, 70, 15], [38, 56, 19.5], [32, 46, 23.6], [22, 43, 24]], [[-46, -83, 8.6], [-38, -98, 8], [-18, -106, 8], [6, -108, 8]]].map(cut);
  const near = (P, x, z) => { let b = 1e9, y = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], c = P[i], dx = c[0] - a[0], dz = c[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); if (d < b) { b = d; y = lerp(a[2], c[2], t); } } return [b, y]; };
  const box = ([x0, x1, z0, z1], x, z) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)), BB = ROADS.map(P => [Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))]);
  // how far inside the shore; below nought it is water
  const inside = (x, z) => Math.min(x + tab(WL, z), tab(WR, z) - x, z + 150, 146 - z) + 3.2 * noise2(x * .07 + 5, z * .07) + 1.1 * noise2(x * .23, z * .23 + 8);
  function height(wx, wz, h0) {
    const x = wx - X, z = wz - Z; if (x < -108 || x > 104 || z < -200 || z > 176) return h0; let h = h0;
    { const q = 15 + 2.5 * noise2(x * .2, z * .2) - Math.hypot(x - 17, z + 171); if (q > -14) h = Math.max(h, q < 0 ? lerp(h0, -.4, sstep(-14, 0, q)) : -.4 + 4.6 * sstep(0, 11, q)); }
    const d = inside(x, z); if (d < -30) return h; if (d < 0) return Math.max(h, lerp(h0, -.5, sstep(-30, 0, d) ** 1.6));
    let L = z < -62 ? 8 : z > 72 ? 11 : lerp(4.8, 9, sstep(-30, 30, x)); L = lerp(L, 24, 1 - sstep(0, 19, Math.min(box(PAD[0], x, z), box(PAD[1], x, z)))); L += 1.3 * noise2(x * .09, z * .09) + .5 * noise2(x * .24 + 3, z * .24);
    const beach = 1 - sstep(-138, -118, z); h = lerp(-.5, L, sstep(0, lerp(9 + 4 * noise2(x * .05, z * .05 + 2), 24, beach), d)); const land = sstep(1, 6, d);
    for (let i = 0; i < ROADS.length; i++) { if (box(BB[i], x, z) > 9) continue; const [q, y] = near(ROADS[i], x, z); if (q < 9) h = lerp(h, y, (1 - sstep(3.2, 8.5, q)) * land); }
    for (const p of PAD) { const q = box(p, x, z); if (q < p[5]) h = lerp(h, p[4], (1 - sstep(0, p[5], q)) * land); }
    return h;
  }
  return { X, Z, PAD, ROADS, near, inside, height, on: (x, z, m = 0) => x > X - 80 - m && x < X + 74 + m && z > Z - 190 - m && z < Z + 152 + m };
})();
function heightRaw(x, z) {
  const s = x - coast(z);
  if (s > 0) {
    let i = 0; while (i < SEA_S.length - 2 && s > SEA_S[i + 1]) i++;
    const t = clamp((s - SEA_S[i]) / (SEA_S[i + 1] - SEA_S[i]));
    let h = lerp(SEA_Y[i], SEA_Y[i + 1], i < 3 ? t : t * t * (3 - 2 * t) * .5 + t * .5);
    const reef = sstep(42, 80, s) * (1 - sstep(170, 230, s)); h += reef * (3.4 * Math.max(0, fbm2(x * .035, z * .035, 3) + .12) + .5 * noise2(x * .16, z * .16));
    const kelp = sstep(170, 230, s) * (1 - sstep(340, 375, s)); h += kelp * 4.2 * fbm2(x * .022 + 9, z * .022, 4);
    h -= 5.6 * Math.exp(-((x - 64) ** 2 + (z - 40) ** 2) / 420);
    const u = Math.abs(x - trenchX(z)), tz = 1 - sstep(150, 470, Math.abs(z));
    if (u < 120) { const n = fbm2(x * .03, z * .02 + 40, 4), w = 1 - sstep(10, 66, u + n * 17); h -= lerp(38, 188, tz) * w; h += w * (1 - w) * 26 * noise2(z * .05, h * .06); }
    const far = sstep(560, 700, s) * sstep(80, 160, u); h += far * 14 * fbm2(x * .012, z * .012, 4);
    if (Math.abs(z) > 150 && s > 375 && s < 530) h += sstep(150, 220, Math.abs(z)) * 6 * fbm2(x * .02, z * .02, 4);
    return ISLE.height(x, z, Math.max(h, -238));
  }
  const d = -s; let h = Math.min(d, 38) * .058;
  const n = noise2(x * .045, z * .045) * .5 + .5, m = noise2(x * .11 + 4, z * .09) * .5 + .5;
  h = lerp(h, CITY_Y, sstep(38, 72, d)); h += sstep(33, 47, d) * (1 - sstep(56, 71, d)) * (.5 + 2.5 * n * (.55 + .45 * m)) * (1 - .93 * Math.max(...[2, 150, -120].map(q => 1 - sstep(6, 17, Math.abs(z - q))))); h += sstep(6, 24, d) * (1 - sstep(30, 50, d)) * .12 * noise2(x * .2, z * .13);
  if (x < -60) {
    let q = 1e9; for (const [a, b, c, e] of FLAT) q = Math.min(q, Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - e)));
    if (q > 0) h += sstep(6, 230, q) * (64 + 78 * (fbm2(x * .006, z * .006, 5) + .15)) + sstep(4, 30, q) * 2.2 * (fbm2(x * .05, z * .05, 3) + .5);
  }
  { const w = sstep(TUN.z0 - 16, TUN.z0 + 3, z) * (1 - sstep(TUN.z1 - 3, TUN.z1 + 16, z)); if (w > 0) { const m = Math.max(sstep(8, 11, TUN.x - x) * (1 - sstep(14.6, 18, TUN.x - x)), sstep(8, 12, x - TUN.x) * (1 - sstep(17, 44, x - TUN.x))); if (m > 0) h = Math.max(h, lerp(h, 12.2 + 1.6 * noise2(x * .09, z * .07), w * m)); } } // the spur of the hill the tunnel goes through
  return h;
}
// the western highlands, on a grid of their own that meets the first one at x = -640
const WX0 = -2440, WN = 721;
function westRaw(x, z) { const k = sstep(-650, -860, x), n = fbm2(x * .0042 + 3, z * .0042, 5), rim = Math.max(sstep(560, 790, Math.abs(z)), sstep(-2240, -2430, x)); const w = 46 + 62 * (n + .12) + 5 * fbm2(x * .03, z * .03, 3) + rim * (70 + 60 * (fbm2(x * .008, z * .008, 4) + .3)); return k <= 0 ? heightRaw(x, z) : k >= 1 ? w : lerp(heightRaw(x, z), w, k); }
const HW_ = new Float32Array(WN * TN); for (let j = 0; j < TN; j++) for (let i = 0; i < WN; i++) { const x = WX0 + i * TS, z = TZ0 + j * TS; HW_[j * WN + i] = Tracks.shape(x, z, westRaw(x, z)); }
const HG = new Float32Array(TN * TN);
for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) { const x = TX0 + i * TS, z = TZ0 + j * TS, h = heightRaw(x, z); HG[j * TN + i] = x < -430 ? Tracks.shape(x, z, h) : h; }
function terrainY(x, z) {
  if (x < TX0) { const fx = clamp((x - WX0) / TS, 0, WN - 1.001), fz = clamp((z - TZ0) / TS, 0, TN - 1.001), i = fx | 0, j = fz | 0, a = fx - i, b = fz - j, k = j * WN + i, h10 = HW_[k + 1], h01 = HW_[k + WN]; return a + b <= 1 ? HW_[k] + (h10 - HW_[k]) * a + (h01 - HW_[k]) * b : HW_[k + WN + 1] + (h01 - HW_[k + WN + 1]) * (1 - a) + (h10 - HW_[k + WN + 1]) * (1 - b); }
  const fx = clamp((x - TX0) / TS, 0, TN - 1.001), fz = clamp((z - TZ0) / TS, 0, TN - 1.001), i = fx | 0, j = fz | 0, a = fx - i, b = fz - j, k = j * TN + i;
  const h00 = HG[k], h10 = HG[k + 1], h01 = HG[k + TN], h11 = HG[k + TN + 1];
  return a + b <= 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
}
function terrainN(x, z, out) { const e = 1.2; return out.set(terrainY(x - e, z) - terrainY(x + e, z), 2 * e, terrainY(x, z - e) - terrainY(x, z + e)).normalize(); }
