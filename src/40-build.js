// ---------- picture atlas: every sign, label and cover is drawn here, all invented ----------
const Atlas = (() => {
  const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, S, S); let cx = 0, cy = 0, rh = 0;
  const F = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP","Noto Sans JP",Meiryo,sans-serif', FM = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
  const add = (w, h, draw) => { if (cx + w > S) { cx = 0; cy += rh; rh = 0; } if (cy + h > S) throw new Error('atlas full'); x.save(); x.beginPath(); x.rect(cx, cy, w, h); x.clip(); x.translate(cx, cy); draw(x, w, h); x.restore(); const r = { u0: (cx + 1) / S, v0: 1 - (cy + h - 1) / S, u1: (cx + w - 1) / S, v1: 1 - (cy + 1) / S, a: w / h }; cx += w; rh = Math.max(rh, h); return r; };
  const text = (s, w, h, o = {}) => add(w, h, (q, W, H) => { q.fillStyle = o.bg || '#0b0d18'; q.fillRect(0, 0, W, H); o.deco?.(q, W, H); q.fillStyle = o.fg || '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; const f = o.mincho ? FM : F, wt = o.wt || 700;
    if (o.vert) { const n = [...s], st = H * .94 / n.length, fs = Math.min(st * .94, W * .80); q.font = `${wt} ${fs}px ${f}`; n.forEach((ch, i) => { q.save(); q.translate(W / 2, H * .03 + st * (i + .5)); if (ch === 'ー') q.rotate(Math.PI / 2); q.fillText(ch, 0, fs * .04); q.restore(); }); }
    else { let fs = H * (o.k || .66); q.font = `${wt} ${fs}px ${f}`; const m = q.measureText(s).width; if (m > W * .9) { fs *= W * .9 / m; q.font = `${wt} ${fs}px ${f}`; } q.fillText(s, W / 2 + (o.dx || 0), H * (o.y || .53)); }
    if (o.border) { q.strokeStyle = o.border; q.lineWidth = Math.max(3, Math.min(W, H) * .045); const b = q.lineWidth; q.strokeRect(b, b, W - 2 * b, H - 2 * b); } });
  // invented shops of a town that is only here
  const V = [['夢見堂', '#ff5a4f', '#1a0a14'], ['月波湯', '#8fd8ff', '#07142a'], ['雨宿り', '#ffd9a0', '#2a0d12'], ['喫茶ナギ', '#fff3dc', '#5a1f1a'], ['よふけ書房', '#fdf6e8', '#17356b'], ['潮の間', '#ff7b6b', '#0c1024'], ['ねむり屋', '#fff', '#7a2f63'], ['星くず荘', '#ffe08a', '#141a3d'], ['ほたる', '#c8ffb0', '#0c2418'], ['うたた寝', '#ffb3a6', '#24102a'], ['海猫通り', '#0d1b3a', '#f4e7cf'], ['まどろみ', '#ff9d5c', '#1c0f0a']].map(([s, f, b], i) => text(s, 96, 384, { vert: true, fg: f, bg: b, border: i % 3 ? f : null, mincho: i % 4 === 1 }));
  const Hs = [['夢見堂', '#fff2df', '#b23a34'], ['ナギ珈琲', '#f7e3c4', '#3a1c14'], ['潮風ラーメン', '#ffe9c2', '#a8231d'], ['月波湯', '#dff4ff', '#1b4f8a'], ['よふけ書房', '#1d2b52', '#f0e6d2'], ['貝がら質店', '#fff', '#2f7d6b'], ['カゼ自転車', '#14243f', '#f2c14e'], ['あかり電器', '#fff', '#d4622b'], ['ひるね薬局', '#fff', '#2d8f5a'], ['雨宿り', '#ffd9a0', '#251016'], ['しずく洗濯', '#0f3b57', '#cfeaf2'], ['ホシノ荘', '#ffe9b0', '#1d2350']].map(([s, f, b]) => text(s, 512, 104, { fg: f, bg: b }));
  const neon = [['夢', '#ff6a5a'], ['眠', '#ff4f9a'], ['凪', '#6fe0ff'], ['月', '#ffe2a0'], ['OPEN', '#ff7a4a'], ['24h', '#7af0ff'], ['湯', '#ff8f7a'], ['↑', '#ffd37a']].map(([s, f]) => add(128, 128, (q, W, H) => { q.fillStyle = '#04050b'; q.fillRect(0, 0, W, H); q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `300 ${s.length > 1 ? 44 : 92}px ${F}`; q.shadowColor = f; q.shadowBlur = 14; q.strokeStyle = f; q.lineWidth = 4; q.strokeText(s, W / 2, H / 2 + 4); q.shadowBlur = 0; q.strokeStyle = '#fff'; q.lineWidth = 1.4; q.strokeText(s, W / 2, H / 2 + 4); }));
  // the konbini: plum, apricot and a drop of moonlight
  const PL = '#5b2a6e', AP = '#ff9a55', CR = '#fff8ea';
  const logo = (q, X, Y, R) => { q.fillStyle = AP; q.beginPath(); q.moveTo(X, Y - R * 1.15); q.bezierCurveTo(X + R * .35, Y - R * .5, X + R, Y - R * .1, X + R, Y + R * .35); q.arc(X, Y + R * .35, R, 0, Math.PI); q.bezierCurveTo(X - R, Y - R * .1, X - R * .35, Y - R * .5, X, Y - R * 1.15); q.fill(); q.fillStyle = CR; q.beginPath(); q.arc(X, Y + R * .35, R * .56, 0, TAU); q.fill(); q.fillStyle = AP; q.beginPath(); q.arc(X + R * .26, Y + R * .22, R * .50, 0, TAU); q.fill(); };
  const kon = add(1024, 96, (q, W, H) => { q.fillStyle = CR; q.fillRect(0, 0, W, H); q.fillStyle = PL; q.fillRect(0, H * .70, W, H * .16); q.fillStyle = AP; q.fillRect(0, H * .88, W, H * .12); logo(q, 338, 30, 20); q.fillStyle = PL; q.textAlign = 'left'; q.textBaseline = 'middle'; q.font = `800 50px ${F}`; q.fillText('ユメモ', 372, 36); q.font = `500 30px ${F}`; q.fillText('yumemo', 546, 38); });
  const konBand = add(256, 96, (q, W, H) => { q.fillStyle = CR; q.fillRect(0, 0, W, H); q.fillStyle = PL; q.fillRect(0, H * .70, W, H * .16); q.fillStyle = AP; q.fillRect(0, H * .88, W, H * .12); });
  const konPole = add(256, 256, (q, W, H) => { q.fillStyle = CR; q.fillRect(0, 0, W, H); q.fillStyle = PL; q.fillRect(0, H * .80, W, H * .09); q.fillStyle = AP; q.fillRect(0, H * .91, W, H * .09); logo(q, W / 2, 74, 46); q.fillStyle = PL; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `800 58px ${F}`; q.fillText('ユメモ', W / 2, 170); });
  const r = rng(321), pal = ['#e8553d', '#f3a13b', '#f6d55c', '#3caea3', '#20639b', '#6a4c93', '#f28fad', '#8ac926', '#fefae0', '#283044', '#d9c5a0', '#9bd1e5'];
  const goods = []; const words = ['ゆめ', '塩', 'なみ', '麦', '星', 'ふわ', '夜', '梅', '雲', 'しお', 'つき', '茶', 'もち', '海', 'ねむ', '風'];
  for (let i = 0; i < 48; i++) goods.push(add(64, 84, (q, W, H) => { const a = r.pick(pal), b = r.pick(pal), k = r.pick(pal); q.fillStyle = a; q.fillRect(0, 0, W, H); const m = i % 6; q.fillStyle = b; if (m === 0) q.fillRect(0, H * .3, W, H * .34); else if (m === 1) { q.beginPath(); q.arc(W / 2, H * .58, W * .34, 0, TAU); q.fill(); } else if (m === 2) { for (let j = 0; j < 5; j++) q.fillRect(j * 14, 0, 7, H); } else if (m === 3) { q.beginPath(); q.moveTo(0, H); q.lineTo(W, H * .35); q.lineTo(W, H); q.fill(); } else if (m === 4) q.fillRect(W * .1, H * .12, W * .8, H * .5); else { for (let j = 0; j < 4; j++) { q.beginPath(); q.arc(r() * W, H * (.5 + r() * .5), 6 + r() * 9, 0, TAU); q.fill(); } }
    q.fillStyle = k === a ? '#fff' : k; q.fillRect(0, 0, W, 6); q.fillStyle = m === 4 || m === 0 ? (b === '#fefae0' || b === '#f6d55c' ? '#222' : '#fff') : '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; const w = r.pick(words); q.font = `800 ${w.length > 1 ? 22 : 32}px ${F}`; q.strokeStyle = 'rgba(0,0,0,.35)'; q.lineWidth = 3; q.strokeText(w, W / 2, H * .40); q.fillText(w, W / 2, H * .40); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(W * .2, H * .86, W * .6, 3); q.fillRect(W * .2, H * .92, W * .4, 2); }));
  const drinks = []; for (let i = 0; i < 24; i++) drinks.push(add(40, 96, (q, W, H) => { const a = r.pick(pal), b = r.pick(pal); const gr = q.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(.3, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); q.fillStyle = a; q.fillRect(0, 0, W, H); q.fillStyle = b; q.fillRect(0, H * .34, W, H * .36); q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `800 22px ${F}`; q.fillText(r.pick(['水', '茶', '波', '夢', '雨', '月']), W / 2, H * .52); q.fillStyle = gr; q.fillRect(0, 0, W, H); q.fillStyle = '#e8e8ee'; q.fillRect(0, 0, W, 9); }));
  const covers = []; for (let i = 0; i < 16; i++) covers.push(add(96, 128, (q, W, H) => { const a = r.pick(pal), b = r.pick(pal), k = r.pick(pal); const gr = q.createLinearGradient(0, 0, W * .3, H); gr.addColorStop(0, a); gr.addColorStop(1, b); q.fillStyle = gr; q.fillRect(0, 0, W, H); q.globalAlpha = .85; for (let j = 0; j < 5; j++) { q.fillStyle = r.pick([k, '#fff', '#111']); q.beginPath(); const y = 40 + r() * 80; if (i % 3 === 0) { q.moveTo(0, y); q.bezierCurveTo(W * .3, y - 34, W * .6, y + 34, W, y - 8); q.lineTo(W, y + 8); q.bezierCurveTo(W * .6, y + 48, W * .3, y - 18, 0, y + 14); } else if (i % 3 === 1) q.rect(r() * W, y, 8 + r() * 40, 8 + r() * 40); else { q.moveTo(r() * W, 36 + r() * 90); q.lineTo(r() * W, 36 + r() * 90); q.lineTo(r() * W, 36 + r() * 90); } q.fill(); } q.globalAlpha = 1; q.fillStyle = '#fff'; q.textAlign = 'left'; q.textBaseline = 'top'; q.font = `800 25px ${F}`; q.fillText(['雲と街', '夜航路', '余白', '潮目', '静けさ', '遠雷', '光の層', '眠る庭'][i % 8], 6, 6); q.fillRect(6, H - 12, 30 + r() * 40, 3); }));
  const posters = []; for (let i = 0; i < 8; i++) posters.push(add(128, 180, (q, W, H) => { const a = ['#12284c', '#e9dcc3', '#c84b31', '#1f4e4a', '#2b1b3d', '#f0b05a', '#0e1626', '#b8c9c2'][i]; q.fillStyle = a; q.fillRect(0, 0, W, H); for (let j = 0; j < 9; j++) { q.globalAlpha = .5; q.fillStyle = r.pick(pal); q.beginPath(); const y = 60 + j * 14; q.moveTo(0, H); q.lineTo(0, y + r() * 20); q.bezierCurveTo(W * .3, y - 20 + r() * 40, W * .7, y - 10 + r() * 40, W, y + r() * 20); q.lineTo(W, H); q.fill(); } q.globalAlpha = 1; q.fillStyle = i === 1 || i === 5 || i === 7 ? '#1a1a22' : '#fff'; q.textAlign = 'center'; q.font = `700 24px ${FM}`; q.fillText(['海の音', '夜の市', '灯りの日', '山と雨', '銀の道', '潮まつり', '星を拾う', '朝もや'][i], W / 2, 34); }));
  const price = add(64, 16, (q, W, H) => { q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.fillStyle = '#d8452f'; q.fillRect(2, 3, 22, 10); q.fillStyle = '#222'; q.fillRect(30, 4, 28, 3); q.fillRect(30, 9, 18, 2); });
  const roadW = add(128, 192, (q, W, H) => { q.clearRect(0, 0, W, H); q.fillStyle = '#000'; q.fillRect(0, 0, W, H); q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `800 92px ${F}`; q.fillText('止', W / 2, H * .28); q.fillText('れ', W / 2, H * .75); });
  const dial = add(256, 256, (q, W) => { q.fillStyle = '#05060a'; q.fillRect(0, 0, W, W); q.translate(W / 2, W / 2); for (let i = 0; i <= 45; i++) { const a = (135 + i * 6) * Math.PI / 180, big = i % 5 === 0; q.strokeStyle = i >= 40 ? '#ff4a38' : '#ffd9a8'; q.lineWidth = big ? 5 : 2; q.beginPath(); q.moveTo(Math.cos(a) * 116, Math.sin(a) * 116); q.lineTo(Math.cos(a) * (big ? 94 : 104), Math.sin(a) * (big ? 94 : 104)); q.stroke(); if (big) { q.fillStyle = i >= 40 ? '#ff6a55' : '#ffe9cc'; q.font = `600 24px ${F}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(i / 5), Math.cos(a) * 74, Math.sin(a) * 74); } } q.fillStyle = '#ffd9a8'; q.font = `500 13px ${F}`; q.fillText('r/min ×1000', 0, 46); });
  const dial2 = add(256, 256, (q, W) => { q.fillStyle = '#05060a'; q.fillRect(0, 0, W, W); q.translate(W / 2, W / 2); for (let i = 0; i <= 54; i++) { const a = (135 + i * 5) * Math.PI / 180, big = i % 6 === 0; q.strokeStyle = '#ffd9a8'; q.lineWidth = big ? 5 : 2; q.beginPath(); q.moveTo(Math.cos(a) * 116, Math.sin(a) * 116); q.lineTo(Math.cos(a) * (big ? 96 : 106), Math.sin(a) * (big ? 96 : 106)); q.stroke(); if (big) { q.fillStyle = '#ffe9cc'; q.font = `600 20px ${F}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(i / 6 * 30), Math.cos(a) * 76, Math.sin(a) * 76); } } q.fillStyle = '#ffd9a8'; q.font = `500 14px ${F}`; q.fillText('km/h', 0, 46); });
  const dial3 = add(128, 128, (q, W) => { q.fillStyle = '#05060a'; q.fillRect(0, 0, W, W); q.translate(W / 2, W / 2); for (let i = 0; i <= 12; i++) { const a = (135 + i * 22.5) * Math.PI / 180; q.strokeStyle = i > 9 ? '#ff4a38' : '#ffd9a8'; q.lineWidth = i % 3 ? 2 : 4; q.beginPath(); q.moveTo(Math.cos(a) * 58, Math.sin(a) * 58); q.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); q.stroke(); } q.fillStyle = '#ffd9a8'; q.font = `500 12px ${F}`; q.textAlign = 'center'; q.fillText('bar', 0, 30); });
  const plate = add(160, 80, (q, W, H) => { q.fillStyle = '#f3f1e6'; q.fillRect(0, 0, W, H); q.fillStyle = '#20503a'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `600 17px ${F}`; q.fillText('夢見 300', W / 2, 17); q.font = `700 32px ${F}`; q.fillText('ゆ 00-12', W / 2, 53, W - 22); });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; U.uAtlas.value = t;
  return { V, Hs, neon, kon, konBand, konPole, goods, drinks, covers, posters, price, roadW, dial, dial2, dial3, plate, tex: t };
})();

// ---------- geometry builder: whole districts become a handful of draw calls ----------
const T_ = { plain: 0, facade: 1, concrete: 2, paver: 3, sign: 4, print: 5, floor: 6, shutter: 7, wood: 8, paint: 9, neon: 10, rock: 11, leaf: 12, steel: 13, ceil: 14, tile: 15, sea: 16, cloth: 17 };
class Geo {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.a = []; this.i = []; this.col = [255, 255, 255, 0]; this.mat = [200, 0, 0, 0]; this.ox = 0; this.oy = 0; this.oz = 0; this.cs = 1; this.sn = 0; }
  // colour (0-1 sRGB-ish linear), roughness, metal, glow, type, seed
  m(r, g, b, o = {}) { this.col = [r, g, b, 0].map(v => clamp(v) * 255); this.col[3] = (o.seed ?? 0) * 255; this.mat = [(o.ro ?? .8) * 255, (o.me ?? 0) * 255, Math.sqrt(clamp((o.em ?? 0) / 8)) * 255, o.t ?? 0]; return this; }
  at(x, y, z, yaw = 0) { this.ox = x; this.oy = y; this.oz = z; this.cs = Math.cos(yaw); this.sn = Math.sin(yaw); return this; }
  v(x, y, z, nx, ny, nz, u0 = 0, v0 = 0) { const c = this.cs, s = this.sn; this.p.push(this.ox + x * c + z * s, this.oy + y, this.oz - x * s + z * c); this.n.push(nx * c + nz * s, ny, -nx * s + nz * c); this.uv.push(u0, v0); this.c.push(...this.col); this.a.push(...this.mat); return this.p.length / 3 - 1; }
  quad(a, b, c, d, r) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const w = Math.hypot(ux, uy, uz), h = Math.hypot(vx, vy, vz); const [u0, v0, u1, v1] = r ? (Array.isArray(r) ? r : [r.u0, r.v0, r.u1, r.v1]) : [0, 0, w, h]; const k = this.v(...a, nx, ny, nz, u0, v0); this.v(...b, nx, ny, nz, u1, v0); this.v(...c, nx, ny, nz, u1, v1); this.v(...d, nx, ny, nz, u0, v1); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this; }
  // faces: letters of the sides to draw; n = +z, s = -z, e = +x, w = -x, t, b
  box(x0, y0, z0, x1, y1, z1, faces = 'nsewtb', r) {
    const W = x1 - x0, H = y1 - y0, D = z1 - z0, f = c => faces.includes(c);
    if (f('n')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], r || [x0, y0, x0 + W, y0 + H]); if (f('s')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], r || [x0, y0, x0 + W, y0 + H]);
    if (f('e')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], r || [z0, y0, z0 + D, y0 + H]); if (f('w')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], r || [z0, y0, z0 + D, y0 + H]);
    if (f('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [x0, z0, x1, z1]); if (f('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, z0, x1, z1]); return this;
  }
  cyl(x, y, z, r0, r1, h, seg = 10, cap = true, axis = 'y') {
    const pt = (a, r, t) => { const c = Math.cos(a) * r, s = Math.sin(a) * r; return axis === 'y' ? [x + c, y + t, z + s] : axis === 'x' ? [x + t, y + c, z + s] : [x + s, y + c, z + t]; }, nr = a => { const c = Math.cos(a), s = Math.sin(a); return axis === 'y' ? [c, 0, s] : axis === 'x' ? [0, c, s] : [s, c, 0]; };
    const b = this.p.length / 3; for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, n = nr(a); this.v(...pt(a, r0, 0), ...n, i / seg, 0); this.v(...pt(a, r1, h), ...n, i / seg, 1); if (i < seg) { const k = b + i * 2; this.i.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    if (cap) for (const t of [0, 1]) { const n = axis === 'y' ? [0, t ? 1 : -1, 0] : axis === 'x' ? [t ? 1 : -1, 0, 0] : [0, 0, t ? 1 : -1], R = t ? r1 : r0; if (R < .004) continue; const c = this.v(...pt(0, 0, t * h), ...n, .5, .5); for (let i = 0; i < seg; i++) { const a = i / seg * TAU; this.v(...pt(a, R, t * h), ...n, .5 + .5 * Math.cos(a), .5 + .5 * Math.sin(a)); } for (let i = 0; i < seg; i++) { const p = c + 1 + i, q = c + 1 + (i + 1) % seg; t ? this.i.push(c, q, p) : this.i.push(c, p, q); } } return this;
  }
  // thin tube through points
  tube(pts, r, seg = 4) { const b = this.p.length / 3, A = V3(), B = V3(), T = V3(); pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)]; T.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(); A.set(T.y > .95 || T.y < -.95 ? 1 : 0, Math.abs(T.y) > .95 ? 0 : 1, 0).cross(T).normalize(); B.crossVectors(T, A); const R = Array.isArray(r) ? r[i] : r; for (let k = 0; k <= seg; k++) { const a = k / seg * TAU, c = Math.cos(a), s = Math.sin(a), nx = A.x * c + B.x * s, ny = A.y * c + B.y * s, nz = A.z * c + B.z * s; this.v(p[0] + nx * R, p[1] + ny * R, p[2] + nz * R, nx, ny, nz, k / seg, i / (pts.length - 1)); if (i && k < seg) { const m = b + (i - 1) * (seg + 1) + k, n = m + seg + 1; this.i.push(m, m + 1, n, m + 1, n + 1, n); } } }); return this; }
  cable(a, b, sag, r = .014) { const P = []; for (let i = 0; i <= 8; i++) { const t = i / 8; P.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)]); } return this.tube(P, r, 3); }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); const n = new Int8Array(this.n.length / 3 * 4); for (let i = 0, k = 0; i < this.n.length; i += 3, k += 4) { n[k] = this.n[i] * 127; n[k + 1] = this.n[i + 1] * 127; n[k + 2] = this.n[i + 2] * 127; } g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('aC', new THREE.BufferAttribute(new Uint8Array(this.c), 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(new Uint8Array(this.a), 4, true)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}

// ---------- one material for everything built ----------
const builtVS = `attribute vec4 aC,aM;varying vec3 vP,vN;varying vec2 vU;varying vec4 vC;varying vec4 vM;
#ifdef INST_TINT
attribute vec4 aI;varying vec4 vI;
#endif
void main(){mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
  M=M*instanceMatrix;
  #endif
  vec3 q=position;
  #ifdef SWAY
  { vec4 o=M*vec4(0.,0.,0.,1.); float k=q.y*q.y*SWAY; q.x+=sin(uTime*.9+o.x*.7+q.y*1.1)*k; q.z+=cos(uTime*.73+o.z*.6+q.y*.9)*k; }
  #endif
  vec4 w=M*vec4(q,1.);vec3 n=normalize(mat3(M)*normal.xyz);w.xyz=foldP(w.xyz,n);vP=w.xyz;vN=n;vU=uv;vC=aC;vM=aM*vec4(1.,1.,1.,255.);
  #ifdef INST_TINT
  vI=aI;
  #endif
  gl_Position=projectionMatrix*viewMatrix*w;}`;
const builtFS = `uniform sampler2D uAtlas;varying vec3 vP,vN;varying vec2 vU;varying vec4 vC;varying vec4 vM;
#ifdef INST_TINT
varying vec4 vI;
#endif
float bandAA(float a,float b,float x,float w){return clamp((x-a)/w+.5,0.,1.)*clamp((b-x)/w+.5,0.,1.);}
void main(){
  vec3 P=vP,N=normalize(vN),V=cameraPosition-P;float dist=length(V);V/=dist; if(dot(N,V)<0.&&!gl_FrontFacing)N=-N;
  float ty=floor(vM.w+.5),ro=vM.x,me=vM.y,em=vM.z*vM.z*8.,sd=vC.a; vec3 alb=vC.rgb; alb*=alb; vec3 emi=vec3(0.); float ao=1.,envW=1.; vec2 uv=vU; vec3 Nb=N; bool flr=false; float lod=2.;
  vec2 dp=dom(P,N); vec4 n1=texture(uNoise,dp*.07),n2=texture(uNoise,dp*.41); float ng=nightAt(P),wet=ng*ss(.4,.9,N.y);
  float bl=0.; // slow or nervous light
  if(ty==1.){ // facade: walls, window grid, rooms behind the glass
    float s1=h11(sd*91.7+1.),s2=h11(sd*57.3+4.),s3=h11(sd*23.1+9.); float bw=mix(1.75,3.3,s1),fh=3.1; vec2 c=vec2(uv.x/bw,uv.y/fh),id=floor(c),f=fract(c),w=max(fwidth(c),1e-4);
    vec2 a=s2<.33?vec2(.16,.30):s2<.66?vec2(.06,.36):vec2(.24,.14),b=vec2(1.-a.x,.86); float wn=bandAA(a.x,b.x,f.x,w.x)*bandAA(a.y,b.y,f.y,w.y); float fr=bandAA(a.x-.04,b.x+.04,f.x,w.x)*bandAA(a.y-.035,b.y+.03,f.y,w.y)-wn; float mul=(1.-bandAA(.485,.515,f.x,w.x))*(1.-bandAA(.66,.68,f.y,w.y)*step(.5,s3)); 
    if(id.y<1.)wn*=.0,fr*=0.;
    vec3 wall=alb*(.72+.5*n1.r)*(.9+.2*n2.b); wall*=1.-.45*ss(.45,.8,texture(uNoise,vec2(uv.x*.35,uv.y*.02)).r)*ss(.2,.0,f.y-.1); // rain streaks
    if(s3>.6){vec2 t=fract(uv*vec2(5.,10.));wall*=1.-.22*(1.-step(.06,t.x)*step(.09,t.y))*ss(26.,6.,dist);} else if(s3<.25)wall*=1.-.35*bandAA(-.02,.03,fract(uv.y/fh),w.y);
    float h=h21(id+floor(sd*255.)*3.1),lit=step(h,.34+.16*s1); float gl=wn*mul;
    vec3 T=vec3(N.z,0.,-N.x); vec3 rd=vec3(dot(-V,T)/bw*2.,-V.y/fh*2.,max(dot(-V,-N),.05)*.62); vec3 rp=vec3(f*2.-1.,-1.); vec3 tt=(sign(rd)-rp)/rd; float tm=min(tt.x,min(tt.y,tt.z)); vec3 hp=rp+rd*tm; 
    vec3 warm=mix(vec3(1.,.62,.30),vec3(.75,.86,1.),step(.74,h21(id*1.7+sd*40.))); if(h>.32)warm=vec3(.95,.42,.30);
    float shd=.30+.70*exp(-2.2*length(hp-vec3(0.,.85,.1))); if(tm==tt.z)shd*=.8+.4*step(.3,h21(floor(hp.xy*3.)+id)); float cur=step(.55,h21(id+7.7))*ss(.30,.28,abs(abs(f.x*2.-1.)-1.)); 
    vec3 room=warm*shd*mix(1.,.45,cur)*(.55+.9*h21(id+3.3)); float far=ss(30.,110.,dist); room=mix(room,warm*.42,far*.8);
    if(uMem[10]>.01)lit=max(lit,step(h,.34+.5*uMem[10]));
    if(P.y<-10.){lit*=.25+.75*uMem[10];room*=vec3(.2,.9,.85);}
    alb=mix(wall,vec3(.02,.022,.03),gl); alb=mix(alb,mix(vec3(.08),vec3(.55),step(.5,s2))*.4,sat(fr+wn*(1.-mul))); emi=room*lit*gl*mix(.35,1.05,ng+step(P.y,-10.))*(1.+1.5*ss(90.,230.,dist)*(1.-uNight)*step(0.,P.y)); ro=mix(.86,.06,gl); envW=mix(.5,1.,gl);
  } else if(ty==2.){ alb*=(.62+.55*n1.r)*(.88+.24*n2.b); alb*=1.-.4*ss(.55,.8,texture(uNoise,vec2(dp.x*.23,dp.y*.018)).a)*(1.-abs(N.y)); Nb=bump(N,dp*.6,.10); ro=mix(.88,.25,wet*ss(.5,.62,n1.a)); }
  else if(ty==3.){ vec2 g=P.xz/vec2(.4,.4); vec2 fg=fract(g),wg=max(fwidth(g),1e-3); float j=bandAA(.03,.97,fg.x,wg.x)*bandAA(.03,.97,fg.y,wg.y); alb*=mix(.55,1.,mix(j,.94,ss(8.,30.,dist)))*(.75+.35*h21(floor(g))+.2*n1.r); float pud=ss(.55,.66,n1.r*.6+n2.a*.4)*ng; alb*=1.-.45*pud-.25*ng; ro=mix(mix(.75,.38,ng),.06,pud); Nb=bump(N,P.xz*.9,.10*(1.-pud)); flr=N.y>.9; lod=mix(3.4,.3,pud); }
  else if(ty==4.||ty==5.){ vec3 t=texture(uAtlas,uv).rgb; t*=t; alb=t*vC.rgb; if(ty==4.){ float fl=sd>.93?step(.12,fract(sin(floor(uTime*13.)*7.1+sd*99.)*43.))*.7+.3:1.; emi=t*vC.rgb*em*fl; alb*=.35; } ro=.45; }
  else if(ty==6.){ vec2 g=P.xz/.6,wg=max(fwidth(g),1e-3),fg=fract(g); float j=bandAA(.008,.992,fg.x,wg.x)*bandAA(.008,.992,fg.y,wg.y); alb*=mix(.86,1.,j)*(.96+.05*h21(floor(g))); ro=.12; flr=true; lod=1.2; }
  else if(ty==7.){ float r=abs(fract(uv.y*9.)-.5)*2.; float w=fwidth(uv.y*9.); r=mix(r,.5,sat(w)); alb*=.55+.5*r; Nb=normalize(N+vec3(0.,(step(.5,fract(uv.y*9.))-.5)*.7*(1.-sat(w)),0.)); alb*=.75+.4*n1.r; ro=.5; }
  else if(ty==8.){ float b=fract(uv.x*4.),w=fwidth(uv.x*4.); alb*=(.7+.5*h11(floor(uv.x*4.)+sd*9.))*mix(1.-.5*bandAA(-.05,.05,b,.06),.95,sat(w*2.))*(.8+.4*texture(uNoise,vec2(uv.x*1.3,uv.y*.09)).r); }
  else if(ty==9.){ float wear=ss(.30,.52,n2.r*.6+n1.a*.5); if(sd>.5){float t=texture(uAtlas,uv).r;if(t<.5)discard;} alb*=mix(.35,1.,wear); ro=.35; flr=true; lod=3.; }
  else if(ty==10.){ float fl=1.; if(sd>.97)fl=.02+uTrain*step(.5,fract(uTime*.9)); else if(sd>.94)fl=.02+uTrain*step(fract(uTime*.9),.5); else if(sd>.88)fl=.25+.75*step(.18,fract(sin(floor(uTime*17.)*3.7+sd*71.)*91.)); else if(sd>.82)fl=.35+.65*ss(.2,.9,.5+.5*sin(uTime*1.4+P.x+P.z)); emi=alb*em*fl; alb*=.2; ro=.4; }
  else if(ty==11.){ alb*=(.55+.8*n1.r)*(.8+.4*n2.a); Nb=bump(N,dp*.12,.9); Nb=bump(Nb,dp*.5,.5); alb=mix(alb,alb*.55+vec3(.02,.03,.01),ss(.6,.9,N.y)*.3); ro=.93; }
  else if(ty==12.){ float v=h21(floor(uv*7.)); if(uMem[5]>.01){alb=mix(alb,mix(vec3(.90,.42,.54),vec3(.98,.78,.82),v),uMem[5]);emi+=alb*.035*uMem[5];} alb*=.6+.8*v; ro=.7; ao=.5+.5*uv.y; emi+=alb*em; vec3 bk=mix(uSunCol,uMoonCol,ng)*pow(max(dot(-V,uSunDir),0.),3.)*.35; emi+=alb*bk; }
  else if(ty==13.){ float ru=ss(.52,.75,n1.r*.6+n2.a*.45); alb=mix(alb,vec3(.13,.052,.022),ru*.8); ro=mix(ro,.95,ru); me*=1.-ru; Nb=bump(N,dp*.9,.12); }
  else if(ty==14.){ emi=alb*em; }
  else if(ty==15.){ vec2 g=uv*vec2(8.,8.),wg=max(fwidth(g),1e-3); vec2 fg=fract(g); float j=bandAA(.06,.94,fg.x,wg.x)*bandAA(.06,.94,fg.y,wg.y); alb*=mix(.6,1.,mix(j,.9,ss(4.,18.,dist)))*(.85+.25*h21(floor(g))); ro=.22; }
  else if(ty==16.){ // coral, anemones, kelp: soft colour with light from within
    float t=uv.y; alb*=.45+.75*t; alb*=.8+.4*n2.b; ro=.75; float bloom=uMem[1]*ss(240.,150.,P.x-coast(P.z)); float pulse=.6+.4*sin(uTime*.8+sd*40.+P.x*.3); emi=vC.rgb*vC.rgb*em*pulse*(.25+t*t)+vC.rgb*vC.rgb*bloom*t*t*1.3*pulse; if(sd>.5&&sd<.7)emi+=vec3(1.,.62,.18)*uMem[3]*ss(.8,1.,t)*2.2*pulse; if(P.y<0.){vec3 bk=vec3(.10,.42,.30)*exp(P.y*.03)*pow(max(dot(-V,normalize(uSunDir+vec3(0.,.9,0.))),0.),2.); emi+=alb*bk*3.; emi+=alb*vec3(1.,.86,.72)*exp(P.y*.075)*(.30+.35*t); } }
  else { alb*=.86+.24*n1.r; if(ng>.0)ro=mix(ro,ro*.55,wet); Nb=me>.3?bump(N,dp*.5,.03):N; }
  #ifdef INST_TINT
  alb*=vI.rgb; emi*=vI.rgb; emi+=vI.rgb*vI.w*(ty==16.?uv.y*uv.y:1.);
  #endif
  if(P.y<-1.&&P.y>-300.&&ty!=16.&&!inKon(P)){ float g=ss(.35,.65,n1.r*.6+n2.r*.4)*(.45+.55*sat(N.y+.4)); alb=mix(alb,vec3(.045,.085,.050)*(.6+.8*n2.a),g*.85); ro=mix(ro,.95,g); emi*=1.-.4*g; if(ty==1.)emi+=vec3(.0,.10,.12)*ss(.62,.9,n2.g)*step(.6,n1.b); }
  vec3 env=envAt(P,Nb,V,ro);
  if(flr&&uPlanarOn>.5&&abs(P.y-uPlanarY)<.45){ env=planar(P,Nb.xz*vec2(.05,.14),lod+ss(3.,60.,dist)); envW=ty==6.?1.1:1.5; }
  vec3 c=shadeP(P,Nb,V,alb,ro,me,ao,env,envW)+emi;
  gl_FragColor=vec4(atmos(c,P),1.);}`;
const builtMat = mkMat({ vs: builtVS, fs: builtFS });
const builtMat2 = mkMat({ vs: builtVS, fs: builtFS, side: THREE.DoubleSide });
function addStatic(geo, { cast = true, layer = 0, mat = builtMat, pad = 0, order = 0 } = {}) { const g = geo.isBufferGeometry ? geo : geo.build(); if (!g.index.count) return null; if (pad) g.boundingSphere.radius += pad; const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.layers.set(layer); m.renderOrder = order; scene.add(m); if (cast) caster(m); return m; }

// glass: thin, mostly reflection
const glassMat = mkMat({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vs: builtVS, fs: `varying vec3 vP,vN;varying vec2 vU;varying vec4 vC,vM;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float f=.04+.90*pow(1.-max(dot(N,V),0.),4.);vec3 R=reflect(-V,N);vec3 e=uPass>.5?skyLo(R):textureLod(uCube,R,.6).rgb;
  float s=ss(.48,.5,fract((vU.x+vU.y*.6)*.23))*ss(.62,.6,fract((vU.x+vU.y*.6)*.23))*.02; vec3 c=e*f+s*konLight(vP+N*.3,N)+vC.rgb*.004; float a=clamp(f+vC.a+s,0.,1.); gl_FragColor=vec4(atmos(c/max(a,.02),vP),a);}` });

// ---------- lamps of the city, baked into a small volume that everything samples ----------
const lamps = [];
const lamp = (x, y, z, r, g, b, R = 11, k = 1) => lamps.push({ x, y, z, r: r * k, g: g * k, b: b * k, R });
function bakeLamps() {
  const mn = U.uLVmin.value, sz = U.uLVsize.value, S = 2.5, nx = Math.round(sz.x / S), ny = Math.round(sz.y / S), nz = Math.round(sz.z / S), n = nx * ny * nz, L = new Float32Array(n * 3), D = new Float32Array(n * 3), occ = new Uint8Array(n);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (World.solid(mn.x + (i + .5) * S, mn.y + (j + .5) * S, mn.z + (k + .5) * S, -.5)) occ[(k * ny + j) * nx + i] = 1;
  const O = (x, y, z) => { const i = (x - mn.x) / S | 0, j = (y - mn.y) / S | 0, k = (z - mn.z) / S | 0; return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? 0 : occ[(k * ny + j) * nx + i]; };
  for (const l of lamps) { const i0 = Math.max(0, Math.floor((l.x - l.R - mn.x) / S)), i1 = Math.min(nx - 1, Math.ceil((l.x + l.R - mn.x) / S)), j0 = Math.max(0, Math.floor((l.y - l.R - mn.y) / S)), j1 = Math.min(ny - 1, Math.ceil((l.y + l.R - mn.y) / S)), k0 = Math.max(0, Math.floor((l.z - l.R - mn.z) / S)), k1 = Math.min(nz - 1, Math.ceil((l.z + l.R - mn.z) / S));
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = l.x - (mn.x + (i + .5) * S), dy = l.y - (mn.y + (j + .5) * S), dz = l.z - (mn.z + (k + .5) * S), d = Math.hypot(dx, dy, dz); if (d >= l.R) continue; const st = Math.floor(d / 2); let v = 1; for (let q = 1; q < st; q++) { const t = q / st; if (O(l.x - dx * t, l.y - dy * t, l.z - dz * t)) { v = .06; break; } } const f = (1 - d / l.R) ** 2 / (1 + d * d * .10) * v, a = ((k * ny + j) * nx + i) * 3, lm = (l.r + l.g + l.b) * f; L[a] += l.r * f; L[a + 1] += l.g * f; L[a + 2] += l.b * f; const m = d || 1; D[a] += dx / m * lm; D[a + 1] += dy / m * lm; D[a + 2] += dz / m * lm; } }
  const hf = new Uint16Array(n * 4), db = new Uint8Array(n * 4); for (let a = 0; a < n; a++) { for (let q = 0; q < 3; q++) hf[a * 4 + q] = THREE.DataUtils.toHalfFloat(Math.min(L[a * 3 + q], 30)); hf[a * 4 + 3] = 15360; const m = Math.hypot(D[a * 3], D[a * 3 + 1], D[a * 3 + 2]) || 1; for (let q = 0; q < 3; q++) db[a * 4 + q] = (D[a * 3 + q] / m * .5 + .5) * 255; db[a * 4 + 3] = 255; }
  const mk = (d, type) => { const t = new THREE.Data3DTexture(d, nx, ny, nz); t.format = THREE.RGBAFormat; t.type = type; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }; U.uLV.value = mk(hf, THREE.HalfFloatType); U.uLD.value = mk(db, THREE.UnsignedByteType);
}
