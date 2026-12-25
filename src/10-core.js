import * as THREE from 'three';

const { Vector3, Quaternion, Matrix4, Color } = THREE;
const V3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const wrapPi = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const rng = seed => { let a = seed >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f(); f.int = (a, b) => Math.floor(a + (b - a + 1) * f()); f.pick = arr => arr[Math.floor(f() * arr.length)]; f.chance = p => f() < p; return f; };

// value noise on the CPU, used by the terrain and by model building
const NP = new Uint8Array(512); { const r = rng(9137); const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) NP[i] = p[i & 255]; }
function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const X = xi & 255, Y = yi & 255, a = NP[X] + Y, b = NP[X + 1] + Y;
  return lerp(lerp(NP[a & 511], NP[b & 511], u), lerp(NP[(a + 1) & 511], NP[(b + 1) & 511], u), v) / 127.5 - 1;
}
function noise3(x, y, z) { const zi = Math.floor(z), f = z - zi, w = f * f * (3 - 2 * f); return lerp(noise2(x + zi * 37.17, y + zi * 17.31), noise2(x + (zi + 1) * 37.17, y + (zi + 1) * 17.31), w); }
function fbm2(x, y, o = 4) { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * noise2(x, y); n += a; a *= .5; x = x * 2.03 + 13.1; y = y * 2.03 + 7.7; } return s / n; }

// smooth curve through [x, y] points
const curveOf = pts => z => { let i = 0; while (i < pts.length - 2 && z > pts[i + 1][0]) i++; const p1 = pts[i], p2 = pts[i + 1], p0 = pts[Math.max(i - 1, 0)], p3 = pts[Math.min(i + 2, pts.length - 1)], h = p2[0] - p1[0], t = clamp((z - p1[0]) / h), m1 = i ? (p2[1] - p0[1]) / (p2[0] - p0[0]) * h : p2[1] - p1[1], m2 = i < pts.length - 2 ? (p3[1] - p1[1]) / (p3[0] - p1[0]) * h : p2[1] - p1[1], t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[1] + (t3 - t2) * m2; };

const DEBUG = new URLSearchParams(location.search).has('debug');

// ---------- phones and tablets ----------
// A phone's browser closes a page that asks for too much memory, without a word. So on a phone the same dream is made of smaller pictures, nothing is held twice, and whatever the graphics card has is let go here.
const LITE = /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 || matchMedia('(hover: none) and (pointer: coarse)').matches;
// Was the last visit cut off? The mark is on while the page is up and off whenever it is left or put aside, so a mark still on means the browser closed it.
const Boot = (() => {
  const K = 'lucid.boot'; let n = 0, on = false; if (!LITE) return { n: 0, frail: false, ok() {}, calm() {} };
  try { const d = JSON.parse(localStorage.getItem(K) || 'null'); if (d && d.on && Date.now() - d.at < 432e5) n = Math.min(9, (d.n || 0) + 1); } catch { /* private window */ }
  const mark = v => { on = v; try { localStorage.setItem(K, JSON.stringify({ on: v ? 1 : 0, n, at: Date.now() })); } catch { /* private window */ } };
  mark(document.visibilityState !== 'hidden'); addEventListener('pagehide', () => mark(false)); addEventListener('pageshow', () => mark(true)); document.addEventListener('visibilitychange', () => mark(document.visibilityState !== 'hidden')); setInterval(() => { if (on) mark(true); }, 60000);
  return { n, frail: n > 0, ok() { n = 0; mark(on); }, calm() { mark(false); }, back() { mark(true); } };
})();
// a quiet word and one button, instead of trying again and again
const askBack = (t, s, b) => { Boot.calm(); const e = document.getElementById('again'); e.querySelector('b').textContent = t; e.querySelector('p').textContent = s; const k = e.querySelector('button'); k.textContent = b; e.classList.add('on'); k.focus(); return new Promise(r => { k.onclick = () => { e.classList.remove('on'); Boot.back?.(); r(); }; }); };
if (Boot.n > 2) await askBack('The dream was interrupted', 'This phone closed it more than once while it was loading. Closing other tabs or apps helps. It will start in its lightest form.', 'Try again');
// touches and turns of the phone wait until the world is whole
const Whole = { yes: !LITE }; if (LITE) for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mousemove', 'mouseup', 'click', 'keydown', 'keyup', 'wheel', 'resize', 'orientationchange', 'gamepadconnected', 'focus', 'blur']) addEventListener(k, e => { if (!Whole.yes) e.stopImmediatePropagation(); }, true);
if (LITE) document.body.dataset.lite = 1;
// gives a list's memory back at once instead of whenever the browser tidies up
const giveBack = a => { if (a && a.length && a.byteLength === a.buffer.byteLength && a.buffer.transfer) a.buffer.transfer(0); };
// a picture the graphics card holds needs no second copy here
const shed = t => { if (LITE) t.onUpdate = () => { t.onUpdate = null; const d = t.image; if (d.getContext) d.width = d.height = 1; else if (d.data) d.data = null; }; return t; };

// Saved between visits: settings and the memories already found.
const store = {
  s: { vol: 80, mute: false, q: LITE ? 'medium' : 'high', auto: !LITE, adam: true, sens: 100, inv: false, gear: 'auto', assist: 'beginner', time: 'dream', sky: 'dream', ghost: true,
    padSens: 100, padCurve: 'soft', padDead: 12, padInv: false, padHand: 'right', padMap: null, vib: true, aimHelp: 'light', aimBtn: 'hold', tSens: 100, tSize: 100, tAlpha: 70, tHand: 'right', tInv: false, tSteer: 'slide', tGas: 'hold' }, mem: [], signs: [], best: {}, inv: [], yen: 3000, dust: {},
  load() { try { const d = JSON.parse(localStorage.getItem('lucid.v1') || '{}'); Object.assign(this.s, d.s); if (d.s && !d.s.v && d.s.auto !== false) this.s.q = 'high'; this.s.v = 2; if (LITE && !(d.s?.v3 > 0)) { this.s.q = 'medium'; this.s.v3 = 1; } if (LITE && !(d.s?.v4 > 0)) this.s.auto = false; this.s.v4 = 1; if (Boot.frail) this.s.frail = Date.now(); if (LITE && this.s.frail && Date.now() - this.s.frail < 6048e5) this.s.q = 'low'; else if (this.s.frail) { delete this.s.frail; this.s.q = 'medium'; }
    if (!Array.isArray(this.s.padMap) || this.s.padMap.length !== 16 || new Set(this.s.padMap).size !== 16) this.s.padMap = null; if (typeof this.s.assist === 'boolean') this.s.assist = this.s.assist ? 'beginner' : 'sim'; delete this.s.res; if (d.best && typeof d.best === 'object') Object.assign(this.best, d.best); if (Array.isArray(d.inv)) this.inv = d.inv.slice(0, 60); if (d.yen >= 0) this.yen = Math.min(9999999, Math.floor(d.yen)); if (d.dust && typeof d.dust === 'object') this.dust = d.dust; this.signs = Array.isArray(d.signs) ? d.signs.filter(v => typeof v === 'string').slice(0, 40) : []; this.mem = Array.isArray(d.mem) ? d.mem.filter(i => i >= 0 && i < 12) : []; } catch { /* private window: keep defaults */ } },
  ghost(id) { try { return JSON.parse(localStorage.getItem('lucid.ghost.' + id) || 'null'); } catch { return null; } }, keep(id, d) { try { localStorage.setItem('lucid.ghost.' + id, JSON.stringify(d)); } catch { /* no room, or a private window */ } if (typeof Courses !== 'undefined') Courses.forget(id); },
  save() { try { localStorage.setItem('lucid.v1', JSON.stringify({ s: this.s, mem: this.mem, signs: this.signs, best: this.best, inv: this.inv, yen: this.yen, dust: this.dust })); } catch { /* storage unavailable */ } },
};
store.load();

const QUAL = {
  low:    { px: 1,    msaa: 0, shadow: 1024, taps: 4, vol: 5,  planar: 0,   cube: 64,  meet: 0, parts: .45, grass: .35, dist: .6 },
  medium: { px: 1.25, msaa: 2, shadow: 1536, taps: 4, vol: 10, planar: .4,  cube: 96,  meet: 5, parts: .75, grass: .7,  dist: .8 },
  high:   { px: 1.5,  msaa: 4, shadow: 2048, taps: 9, vol: 16, planar: .55, cube: 128, parts: 1,   grass: 1,   dist: 1 },
};
// the same three steps on a phone, inside what a phone can hold
if (LITE) Object.assign(QUAL, {
  low:    { px: 1,    msaa: 0, shadow: 1024, taps: 4, vol: 5,  planar: 0,   cube: 64, meet: 0, parts: .4, grass: .3,  dist: .55 },
  medium: { px: 1.25, msaa: 2, shadow: 1024, taps: 4, vol: 8,  planar: .35, cube: 64, meet: 1, parts: .6, grass: .55, dist: .7 },
  high:   { px: 1.5,  msaa: 2, shadow: 1024, taps: 4, vol: 12, planar: .4,  cube: 96, meet: 2, parts: .8, grass: .8,  dist: .85 },
});
const FRAIL = LITE && !!store.s.frail; // the last visits did not hold: the smallest pictures of all
let Q = QUAL[store.s.q] || QUAL.high;
const QB = QUAL.high, dens = []; // everything is planted at full density; lower settings show a share of it
const share = (o, n, key) => { dens.push([o, n, key]); return o; };
const applyDensity = () => { for (const [o, n, key] of dens) { const c = Math.max(1, Math.floor(n * Q[key])); if (o.isInstancedMesh) o.count = c; else o.instanceCount = c; } };

const SPACE_LO = 210, SPACE_HI = 360, CLOUD_Y = 232, CITY_Y = 4;
const POOL = { x: 560, y: 470, z: 0, r: 44, depth: 15 };
const spaceAt = y => sstep(SPACE_LO, SPACE_HI, y);
// the clock and the weather. k: how far the player's own hour replaces the dream's (city at night, beach at sunset); n night, z high sun, wk/w the same for rain on the ground
const TOD = { k: 0, n: 1, z: 0, h: 23, wk: 0, w: 1 };
const nightAt = (x, y = 0) => lerp(1 - sstep(-150, -78, x), TOD.n, TOD.k) * (1 - spaceAt(y));
const WAKE_Z = 2, WAKE_Y = .48; // the way over the sea to the Wake Up door: where it lies (also in laneK, 20-glsl.js and 36-water.js), and how high
const LOOP = { T: 600, X: 318, z0: -350, z1: 250, x1: -112 }; // the town repeats after this many metres: north to south, and westward as far as one can see
const TUN = { x: -94.7, z0: 238, z1: 334, w: 7.3 }; // the tunnel out of town
const tunAt = (x, y, z) => Math.abs(x - TUN.x) < 7.7 && y > 2 && y < 11 ? sstep(TUN.z0 - 1, TUN.z0 + 14, z) * (1 - sstep(TUN.z1 - 14, TUN.z1 + 1, z)) : 0;
const wetAt = (x, y, z) => lerp(nightAt(x, y), TOD.w, TOD.wk) * (1 - (z === undefined ? 0 : tunAt(x, y, z)));
