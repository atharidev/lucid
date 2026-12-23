// ---------- the ground, from the western hills to the bottom of the trench ----------
const coast = z => 14 * Math.sin(z * .0083) + 6 * Math.sin(z * .0213 + 1.3);
const TX0 = -640, TZ0 = -800, TS = 2.5, TN = 641;
const trenchX = z => 665 + 28 * Math.sin(z * .011);
const SEA_S = [0, 10, 30, 70, 130, 180, 330, 380, 520, 575, 2000], SEA_Y = [0, -.55, -1.9, -6, -11, -15, -29, -36, -38, -46, -60];
const FLAT = [[-436, -100, -236, 240], [-245, -100, -345, -236], [-116, -60, -900, 900]];
const SITE = { konbini: [V3(-141, CITY_Y + .16, -17), V3(452, 0, 18), V3(555, 432, -151)] }; // city, seabed, asteroid (heights set below)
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
    return Math.max(h, -238);
  }
  const d = -s; let h = Math.min(d, 38) * .058;
  const n = noise2(x * .045, z * .045) * .5 + .5, m = noise2(x * .11 + 4, z * .09) * .5 + .5;
  h = lerp(h, CITY_Y, sstep(38, 72, d)); h += sstep(33, 47, d) * (1 - sstep(56, 71, d)) * (.5 + 2.5 * n * (.55 + .45 * m)) * (1 - .93 * Math.max(...[2, 150, -120].map(q => 1 - sstep(6, 17, Math.abs(z - q))))); h += sstep(6, 24, d) * (1 - sstep(30, 50, d)) * .12 * noise2(x * .2, z * .13);
  if (x < -60) {
    let q = 1e9; for (const [a, b, c, e] of FLAT) q = Math.min(q, Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - e)));
    if (q > 0) h += sstep(6, 230, q) * (64 + 78 * (fbm2(x * .006, z * .006, 5) + .15)) + sstep(4, 30, q) * 2.2 * (fbm2(x * .05, z * .05, 3) + .5);
  }
  { const w = sstep(TUN.z0 - 16, TUN.z0 + 3, z) * (1 - sstep(TUN.z1 - 3, TUN.z1 + 16, z)); if (w > 0) { const m = Math.max(sstep(8, 12, TUN.x - x), sstep(8, 12, x - TUN.x) * (1 - sstep(17, 44, x - TUN.x))); if (m > 0) h = Math.max(h, lerp(h, 12.2 + 1.6 * noise2(x * .09, z * .07), w * m)); } } // the spur of the hill the tunnel goes through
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
