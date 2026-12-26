// ---------- the dreamer's body in the world ----------
const P = { pos: V3(-135.2, CITY_Y + .06, 2.7), vel: V3(), prev: V3(), yaw: Math.PI, pyaw: Math.PI, pitch: 0, roll: 0, mode: 'walk', grounded: false, lastGround: 0, tapT: -9, turn: 0, surf: 'sand', stepD: 0, foot: 1, fallV: 0, coyote: 0, lens: 0, inKon: -1, under: false, depth: 0, wade: 0, gy: 0, speed: 0, wake: 0, drip: 0 };
const EYE = 1.62; // the dream is seen through the sleeper's own eyes; only the title looks on from outside
const Cam = { yaw: Math.PI, pitch: -.045, roll: 0, dist: 3.6, zoom: 1, pos: V3(), look: V3(), fov: 60, view: 0, shake: 0, arm: 3.6, up: false, level: 0, fwd: V3(), right: V3(), focus: V3(), idleT: 0, off: V3(), offT: 0, catch: false };
function camAxes() { const c = Math.cos(Cam.pitch); Cam.fwd.set(Math.sin(Cam.yaw) * c, Math.sin(Cam.pitch), Math.cos(Cam.yaw) * c); Cam.right.set(-Math.cos(Cam.yaw), 0, Math.sin(Cam.yaw)); }
const _a = V3(), _b = V3(), _g = { y: 0, n: V3(), surf: '', glass: 0, road: false };
const spaceG = y => lerp(1, .14, spaceAt(y));

function splashAt(p, k) { Fx.splash(p.x, p.y, p.z, k); trail.add(p.x, p.z, 0, .5 + k * .9, .5 + k * .9, 0, 0, .9, 1); Snd.splash(p, k); }
function setMode(m) { if (P.mode === m) return; const was = P.mode; P.mode = m; P.landing = false; if (m === 'swim') P.grounded = false; Game.onMode(m, was); }

function stepPlayer(dt, t) {
  const p = P.pos, v = P.vel; P.prev.copy(p); P.pyaw = P.yaw; camAxes();
  const f = Cam.fwd, r = Cam.right, wy = waterAt(p, t), sp = spaceAt(p.y); P.wade = Math.max(0, wy - p.y); P.inKon = konInside(_a.copy(p).setY(p.y + .5));
  const g = groundAt(p.x, p.y, p.z, P.mode === 'walk' ? .52 : .3, _g); P.gy = g.y;
  const jp = took('jump'); let dbl = took('fly'); if (jp) { dbl ||= t - P.tapT < .34; P.tapT = dbl ? -9 : t; }
  if (P.mode === 'walk') {
    const fl = Math.hypot(f.x, f.z) || 1, wx = f.x / fl * I.my + r.x * I.mx, wz = f.z / fl * I.my + r.z * I.mx, m = Math.min(1, Math.hypot(wx, wz));
    const wd = clamp(1 - P.wade * .42, .35, 1), top = (I.shift && !P.crouch ? 7.2 : P.crouch ? 1.7 : 3.1) * Hand.swift * Isle.swift * (Arms.S ? lerp(1, .55, Arms.aim) * Arms.S.mob : 1) * wd * (P.inKon >= 0 ? .72 : 1); const acc = P.grounded ? (m > .05 ? 9 : 11) : 1.7;
    const kx = 1 - Math.exp(-acc * dt * (m > .05 ? .75 : 1)); v.x += (wx * top - v.x) * kx * (P.grounded || m > .05 ? 1 : .12); v.z += (wz * top - v.z) * kx * (P.grounded || m > .05 ? 1 : .12);
    { const back = I.my < -.05 ? -1 : 1, ty = Cam.yaw + (m > .05 ? clamp(wrapPi(Math.atan2(wx * back, wz * back) - Cam.yaw), -.6, .6) : 0), d = wrapPi(ty - P.yaw), lim = m > .05 ? 0 : .5; if (Math.abs(d) > lim) P.yaw = wrapPi(P.yaw + (d - Math.sign(d) * lim) * (1 - Math.exp(-14 * dt))); P.turn = damp(P.turn, clamp(d * .6, -.7, .7), 6, dt); }
    P.coyote = P.grounded ? .12 : P.coyote - dt;
    if (dbl) { setMode('fly'); v.y = Math.max(v.y, 4.2); P.grounded = false; Snd.whoosh(p, .7); }
    else if (jp && P.coyote > 0) { v.y = lerp(5.1, 3.4, sp) * Hand.spring; P.grounded = false; P.coyote = 0; Snd.step(p, P.surf, .7); }
    const G = 9.4 * spaceG(p.y) * (v.y > 0 && I.jump ? .56 : v.y < 0 && v.y > -5 ? .72 : 1) * (Hand.feather && v.y < 0 ? .35 : 1); v.y -= G * dt; const term = -62; if (v.y < term) v.y = term;
    if (!P.grounded) { const q = v.length(); if (q > 30) v.multiplyScalar(1 - (q - 30) * .012 * dt); }
    p.addScaledVector(v, dt); World.push(p, .27, 1.7, P.grounded ? .52 : .2, v);
    const c = World.ceiling(p, .27, 1.7); if (p.y + 1.75 > c) { p.y = c - 1.75; if (v.y > 0) v.y = 0; }
    const h = groundAt(p.x, Math.max(p.y, P.prev.y), p.z, P.grounded ? .52 : .12, _g); P.gy = h.y; P.surf = P.wade > .06 && P.wade < 9 ? 'water' : h.surf;
    if (p.y <= h.y + (P.grounded && v.y <= .1 ? .34 : 0) && v.y <= .5) { if (!P.grounded) { const k = -v.y; if (k > 2.2) Snd.step(p, P.surf, clamp(k / 7, .3, 1.4)); P.land = clamp(k / 9); if (k > 12.5) Game.onSlam?.(p, k); } p.y = damp(p.y, h.y, P.grounded ? 26 : 1e3, dt); if (p.y < h.y) p.y = P.grounded ? damp(p.y, h.y, 30, dt) : h.y; v.y = 0; P.grounded = true; } else P.grounded = false;
    const w2 = waterAt(p, t); if (w2 - p.y > 1.18 && (p.y < w2 - 1.18)) { const k = -v.y; setMode('swim'); if (k > 2.5) { P.lens = k > 8 ? .6 : 0; splashAt(_a.set(p.x, w2, p.z), clamp(k / 13, .2, 1.6)); v.multiplyScalar(.62); for (let i = 0; i < 26; i++) Fx.bubble(p.x + (Math.random() - .5), p.y + Math.random(), p.z + (Math.random() - .5), .04, v.x * .3, v.y * .3, v.z * .3); } }
    const hs = Math.hypot(v.x, v.z); P.speed = hs; P.pitch = damp(P.pitch, P.grounded ? hs * .021 : clamp(-v.y * .012, -.1, .5), 6, dt); P.roll = damp(P.roll, 0, 6, dt);
    if (P.grounded) { P.stepD += hs * dt; const L = P.stepL = Cam.out ? Dreamer.stride(hs) / 2 : lerp(.72, 1.25, clamp((hs - 2) / 5)); if (P.stepD > L) { P.stepD = 0; P.foot = -P.foot; const cs = Math.cos(P.yaw), sn = Math.sin(P.yaw), x = p.x + cs * .10 * P.foot, z = p.z - sn * .10 * P.foot; Snd.step(p, P.surf, clamp(.35 + hs * .09)); if (P.surf === 'sand') trail.add(x, z, P.yaw, .062, .15, .85, 0, 0, 1); if (P.wade > .05) { trail.add(x, z, 0, .35, .35, 0, 0, .55, 1); for (let i = 0; i < 4 + hs; i++) Fx.spray(x, p.y + P.wade, z, v.x * .4 + (Math.random() - .5) * 1.4, 1 + Math.random() * 1.4, v.z * .4 + (Math.random() - .5) * 1.4, .035); } Game.onStep(x, p.y, z); } }
  } else if (P.mode === 'fly') {
    if (dbl && !I.shift) { setMode('walk'); P.tapT = -9; } if (took('land')) P.landing = !P.landing; if (I.jump) P.landing = false;
    const boost = I.shift ? 1 : 0, w = I.my, a = lerp(20, 11, sp), sv = v.length();
    v.addScaledVector(f, w * a * (1 + boost * 1.25) * dt); v.addScaledVector(r, I.mx * a * .72 * dt); if (I.jump) v.y += 15 * dt; if (I.sink || I.shift && w <= .05 && !I.touch) v.y -= 17 * dt; if (P.landing) v.y = damp(v.y, -clamp((p.y - P.gy) * .9, 2.4, 22), 3, dt); if (I.touch && !w && !I.mx) { const k = Math.exp(-1.6 * dt); v.x *= k; v.z *= k; if (!I.jump && !I.sink && !P.landing) v.y *= k; } /* thumbs off: it stops and hangs there */
    if (w > 0) { v.addScaledVector(f, Math.max(0, -f.y) * 9 * dt * w); const k = 1 - Math.exp(-1.9 * dt * w); const n = v.length(); if (n > .5) { _a.copy(f).multiplyScalar(n); v.lerp(_a, k); } }
    const cd = lerp(lerp(.026, .0135, boost), .016, sp), lin = lerp(.32, .10, sp) * (w || I.mx || I.jump ? 1 : 1.9); v.multiplyScalar(Math.exp(-(lin + cd * sv) * dt)); v.y += Math.sin(t * 1.4) * .10 * dt * (1 - Math.min(1, sv / 6));
    if (Isle.chute) Isle.hang(v, dt); p.addScaledVector(v, dt); World.push(p, .34, 1.6, .12, v); const c = World.ceiling(p, .3, 1.7); if (p.y + 1.75 > c) { p.y = c - 1.75; if (v.y > 0) v.y = 0; }
    const h = groundAt(p.x, p.y, p.z, .3, _g); P.gy = h.y; const wyn = waterAt(p, t);
    if (p.y < h.y + .06) { p.y = h.y + .06; if (v.y < 0) v.y = 0; if (!I.jump && !(wyn > h.y + 1.2)) { P.grounded = false; setMode('walk'); } }
    if (p.y + .7 < wyn && f.y * w < .25) { const k = clamp(sv / 24, .25, 1.6); setMode('swim'); splashAt(_a.set(p.x, wyn, p.z), k); P.lens = .7; Cam.shake = k * .25; v.multiplyScalar(.72); for (let i = 0; i < 40; i++) Fx.bubble(p.x + (Math.random() - .5) * 1.4, p.y + Math.random() * 1.4, p.z + (Math.random() - .5) * 1.4, .05, v.x * .35, v.y * .35, v.z * .35); }
    else if (p.y - wyn < 1.9 && sv > 9 && wyn > -50) { P.wake += sv * dt; if (P.wake > .55) { P.wake = 0; const k = 1 - clamp((p.y - wyn) / 2.2), n = Math.atan2(v.x, v.z); trail.add(p.x, p.z, n, .30 + k * .28, .55, 0, 0, .55 + .4 * k, 1); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) Fx.spray(p.x + Math.cos(n) * s * .3, wyn + .05, p.z - Math.sin(n) * s * .3, v.x * .35 + Math.cos(n) * s * (1.5 + Math.random() * 2), 1.4 + Math.random() * 2.4 * k, v.z * .35 - Math.sin(n) * s * (1.5 + Math.random() * 2), .06); Snd.skim = 1; } }
    P.speed = sv; const hs = Math.hypot(v.x, v.z); const d = wrapPi(Cam.yaw - P.yaw); P.yaw += d * (1 - Math.exp(-7 * dt)); P.turn = damp(P.turn, clamp(d, -1, 1), 4, dt);
    const lean = Isle.chute ? 0 : clamp(sv / 15), pit = hs > .5 || sv > 1 ? Math.atan2(-v.y, Math.max(hs, .01)) : 0; P.pitch = damp(P.pitch, lerp(.12, 1.32 + clamp(pit, -1.1, 1.5), lean), 3.4, dt); P.roll = damp(P.roll, clamp(-wrapPi(Cam.yaw - P.yaw) * 1.5 - I.mx * .0, -1, 1) * lean + I.mx * .35 * lean, 4, dt);
  } else if (P.mode === 'swim') {
    const w = I.my, a = I.sink || I.shift && w <= .05 ? 0 : 1, sv = v.length(), fast = I.shift && w > .05 ? 1.75 : 1;
    v.addScaledVector(f, w * 7.6 * fast * dt); v.addScaledVector(r, I.mx * 5.2 * dt); if (I.jump) v.y += 7 * dt; if (!a) v.y -= 7 * dt;
    if (w > .1 && sv > .5) { _a.copy(f).multiplyScalar(sv); v.lerp(_a, 1 - Math.exp(-1.25 * dt)); }
    v.multiplyScalar(Math.exp(-(1.02 + .10 * sv) * dt)); const top = wy - lerp(1.42, 1.02, clamp(sv / 2.6) * (I.my > .1 && f.y > -.3 ? 1 : 0)), over = p.y - top; // float with the head just out
    if (wy > -1e8 && U.uDeepStar.value < .3 && over > -1.1 && !(w > .1 && f.y < -.30) && a) { v.y += clamp(-over * 7 - v.y * 2.2, -9, 5) * dt * (over > 0 ? 1 : sstep(-1.1, -.35, over)); if (over > .05 && v.y > 0) v.y *= Math.exp(-3.5 * dt); }
    p.addScaledVector(v, dt); World.push(p, .34, 1.5, .1, v); const c = World.ceiling(p, .3, 1.6); if (p.y + 1.6 > c) { p.y = c - 1.6; if (v.y > 0) v.y = 0; }
    const h = groundAt(p.x, p.y, p.z, .3, _g); P.gy = h.y; if (p.y < h.y + .05) { p.y = h.y + .05; if (v.y < 0) v.y *= -.1; if (wy - h.y < 1.12) setMode('walk'); }
    if (dbl && over > -.8) { setMode('fly'); v.y = 6.5; splashAt(_a.set(p.x, wy, p.z), .4); P.drip = 1.5; } else if (wy === -Infinity) { setMode(sp > .5 ? 'fly' : 'walk'); }
    if (Math.random() < dt * (1.3 + sv * 1.1) && over < -.5) Fx.bubble(p.x + f.x * .4, p.y + 1.4, p.z + f.z * .4, .022);
    if (over > -.3 && sv > 1 && Math.random() < dt * 9) trail.add(p.x, p.z, 0, .45, .45, 0, 0, .4, 1);
    P.speed = sv; const hs = Math.hypot(v.x, v.z), d = wrapPi(Cam.yaw - P.yaw); P.yaw += d * (1 - Math.exp(-6 * dt)); P.turn = damp(P.turn, clamp(d, -1, 1), 3, dt);
    const lean = clamp(sv / 2.6), pit = Math.atan2(-v.y, Math.max(hs, .02)); P.pitch = damp(P.pitch, lerp(.18, 1.30 + clamp(pit, -1.3, 1.5), lean), 2.2, dt); P.roll = damp(P.roll, clamp(-d, -.7, .7) * lean, 2.4, dt);
  }
  portals(p, v, dt);
  softEdge(p, v, dt);
}
// far out, the dream leans you gently home
function softEdge(p, v, dt) { const ax = p.x > 860 ? 860 - p.x : p.x < -2400 ? -2400 - p.x : 0, az = p.z > 760 ? 760 - p.z : p.z < -760 ? -760 - p.z : 0, ay = p.y > 660 ? 660 - p.y : 0; v.x += ax * .9 * dt; v.z += az * .9 * dt; v.y += ay * .9 * dt; }

// The bottom of the trench is the underside of a lake among the stars. Crossing it turns the
// world over about the camera's own axis, so nothing on screen jumps.
const flipM = new Matrix4(), flipA = V3(), flipB = V3();
let flipCool = 0;
function portals(p, v, dt) {
  flipCool -= dt; if (flipCool > 0) return;
  if (p.y < -199 && Math.abs(p.x - trenchX(p.z)) < 60) flip(p, v, flipB.set(POOL.x + clamp(p.x - trenchX(p.z), -14, 14), POOL.y - POOL.depth - 8, POOL.z + clamp(p.z * .1, -14, 14)));
  else if (p.y > 300 && p.y < POOL.y - POOL.depth - 9.5 && p.y > POOL.y - POOL.depth - 24 && Math.hypot(p.x - POOL.x, p.z - POOL.z) < POOL.r && (P.mode === 'swim' || P.mode === 'drive')) flip(p, v, flipB.set(trenchX(p.z * 3) + clamp(p.x - POOL.x, -8, 8), -194, p.z * 3));
}
function flip(p, v, to) {
  flipCool = 2; flipA.copy(p); const ax = Cam.right.clone(); const R = new Matrix4().makeRotationAxis(ax, Math.PI);
  const warp = q => q.sub(flipA).applyMatrix4(R).add(to); const body = Math.PI;
  v.applyMatrix4(R); v.y = Math.max(v.y, 2.2) * (v.y > 0 ? 1 : 1); Dreamer.warp(warp); Fx.warp(warp);
  Cam.pos.sub(flipA).applyMatrix4(R).add(to); Cam.look.sub(flipA).applyMatrix4(R).add(to);
  p.copy(to); P.prev.copy(to); P.yaw = P.pyaw = wrapPi(P.yaw + Math.PI); P.pitch = Math.max(.1, Math.PI - P.pitch); if (P.pitch > 1.6) P.pitch = .2;
  Cam.yaw = wrapPi(Cam.yaw + Math.PI); Cam.pitch = -Cam.pitch; Cam.roll = body; camAxes();
  const s = new THREE.Matrix3().setFromMatrix4(R).transpose(); U.uStarRot.value.multiply(s); Game.onFlip(to.y > 0); void Car.warp?.(flipA, R, to);
}

// ---------- camera ----------
const camHit = (o, d, L) => { const n = 14; for (let i = 1; i <= n; i++) { const s = L * i / n, x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s; if (World.solid(x, y, z, .16, true)) return Math.max(.35, s - L / n - .02); if (y < 280 && y < terrainY(x, z) + .22) return Math.max(.35, s - L / n); if (y > 300) for (const k of islands) { const q = Math.hypot(x - k.x, z - k.z); if (q < k.r && y < k.f(x, z) + .2 && y > k.f(x, z) - k.r * .6) return Math.max(.35, s - L / n); } } return L; };
function updateCamera(dt, pp, yaw) {
  const k = 1; I.moved = Math.abs(I.lx) + Math.abs(I.ly) > .012; I.lookNow = Math.abs(I.lx) + Math.abs(I.ly); Cam.yaw -= I.lx * k; Cam.pitch = clamp(Cam.pitch - I.ly * k, -1.45, 1.42); I.lx = I.ly = 0; Cam.yaw = wrapPi(Cam.yaw); Cam.roll = damp(Cam.roll, 0, .95, dt) - Math.sign(Cam.roll) * Math.min(Math.abs(Cam.roll), .10 * dt);
  if (Game.state === 'photo') { Dreamer.own(0); Dreamer.see(1); return Game.photoCam(dt); }
  if (Replay.on) { Dreamer.own(0); Dreamer.see(1); return Replay.view(dt); }
  if ((Game.state === 'title' || Game.state === 'open') && !Arcade.from) { Dreamer.own(0); Dreamer.see(1); return Opening.cam(dt); }
  // breaking the surface: the lens comes up too, and levels out on the horizon
  { const w = P.mode === 'swim' ? waterAt(_b.copy(pp), U.uTime.value) : -1e9, up = w > -1e8 && pp.y + (Cam.up ? 2.1 : 1.38) > w; if (up && !Cam.up && Cam.pitch > .05) { Cam.level = 1.6; Cam.off.copy(camera.position); Cam.offT = 1; } Cam.up = up; if (Cam.level > 0) { Cam.level -= dt; if (I.moved) Cam.level = 0; else Cam.pitch = damp(Cam.pitch, .03, 2.6, dt); } }
  if (Cam.catch) { Cam.catch = false; Cam.off.copy(camera.position); Cam.offT = 1; }
  if (P.mode === 'drive') { Car.camera(dt); return catchUp(dt); } if (P.mode === 'plane') { Plane.view(dt, pp, P.al); return catchUp(dt); }
  const own = !Cam.out; Dreamer.own(own ? 1 : 0); if (own) { Dreamer.see(1); return eyes(dt, pp, yaw); }
  camAxes(); const m = P.mode, sp = P.speed, in1 = P.inKon >= 0;
  let D = m === 'fly' ? 4.6 + sp * .075 : m === 'swim' ? 4.1 : in1 ? 2.35 : 3.5 + sp * .06, H = m === 'walk' ? 1.52 : m === 'fly' ? 1.15 : 1.12, F = m === 'fly' ? 60 + Math.min(sp, 60) * .42 : m === 'swim' ? 62 + sp : 58 + sp * .75, side = m === 'walk' ? (in1 ? .30 : .42) : 0; if (side) for (const e of GATE.D) for (const s of [e.A, e.B]) side *= sstep(4.6, 7, Math.hypot(s.p.x - pp.x, s.p.z - pp.z)); // straight through a lone door, not into its frame
  D *= Cam.zoom; if (Cam.view === 1) { D *= .55; side *= 1.1; }
  const lag = m === 'fly' ? 9 : m === 'swim' ? 4.2 : 14; _a.copy(pp); _a.y += H; if (Cam.focus.distanceToSquared(_a) > 900) Cam.focus.copy(_a); Cam.focus.x = damp(Cam.focus.x, _a.x, lag, dt); Cam.focus.y = damp(Cam.focus.y, _a.y, m === 'walk' && P.grounded ? 9 : lag, dt); Cam.focus.z = damp(Cam.focus.z, _a.z, lag, dt);
  _b.copy(Cam.fwd).negate(); const o = _a.copy(Cam.focus).addScaledVector(Cam.right, side * Math.min(1, Cam.arm / 2)); const L = camHit(o, _b, D); Cam.arm = L < Cam.arm ? damp(Cam.arm, L, 22, dt) : damp(Cam.arm, L, 3.2, dt); if (Cam.arm > L + .25) Cam.arm = L + .1;
  Dreamer.see(sstep(.55, 1.25, Cam.arm)); Cam.pos.copy(o).addScaledVector(_b, Cam.arm); keepSide(Cam.pos, pp);
  const bank = m === 'fly' ? -P.roll * .20 : m === 'swim' ? -P.roll * .08 : 0; placeCam(Cam.pos, Cam.yaw, Cam.pitch, Cam.roll + bank, F, dt, .12); catchUp(dt);
}
// the eyes: set in the hood, carried by the step, leaning with the body in water and air
const zoomed = F => { const z = Arms.zoom; return z > 1.001 ? 2 * Math.atan(Math.tan(F * Math.PI / 360) / z) * 180 / Math.PI : F; };
const eye = { bob: 0, side: 0, sy: 0, land: 0, lean: 0, y: 0, tilt: 0 };
function eyes(dt, pp, yaw) {
  camAxes(); const m = P.mode, sp = P.speed, walk = m === 'walk', ph = Dreamer.phase, A = walk && P.grounded ? clamp(sp / 5.5, 0, 1.1) : 0; eye.bob = damp(eye.bob, A, 8, dt);
  // small steps and stairs are smoothed; a landing bends the knees
  if (walk && P.grounded && Math.abs(pp.y - eye.sy) < 1.2) eye.sy = damp(eye.sy, pp.y, 15, dt); else eye.sy = damp(eye.sy, pp.y, 60, dt); if (Math.abs(pp.y - eye.sy) > 1.2) eye.sy = pp.y;
  if (P.land) { eye.land = Math.max(eye.land, P.land * .22); P.land = 0; } eye.land = damp(eye.land, 0, 7, dt);
  const want = walk ? 0 : clamp((P.pitch - .12) / 1.2); eye.lean = damp(eye.lean, want, 5, dt); const L = eye.lean;
  // the head leads when the body lies forward: from above the feet to ahead of the hips
  const c = Math.cos(Cam.pitch), hx = Cam.fwd.x, hy = Cam.fwd.y, hz = Cam.fwd.z; void c; _a.set(pp.x, eye.sy + .95, pp.z); const up = lerp(EYE - .95, .27, L), fw = lerp(.11 + .15 * sstep(.35, 1.2, -Cam.pitch), .30, L); _b.set(hx * fw, up + hy * fw * L, hz * fw); const len = _b.length(); _b.multiplyScalar(1 / len); const free = camHit(_a, _b, len + .14) - .14; Cam.pos.copy(_a).addScaledVector(_b, Math.max(.12, Math.min(len, free)));
  Cam.pos.y += -Math.abs(Math.cos(ph)) * .050 * eye.bob + .025 * eye.bob - eye.land - (eye.cr = damp(eye.cr || 0, walk && P.crouch ? .62 : 0, 10, dt)); Cam.pos.addScaledVector(Cam.right, Math.sin(ph) * .026 * eye.bob);
  if (walk && camHit(_a, _b.set(0, 1, 0), EYE - .95 + .12) < EYE - .95) Cam.pos.y -= .1;
  // at the waterline the eyes are either out or under, never cut in half
  const t = U.uTime.value, w = waterAt(Cam.pos, t); if (w > -1e8) { if (m === 'swim' && Cam.up) { const k = w + .17; if (Cam.pos.y < k && Cam.pitch > -.62) Cam.pos.y = k; else if (Math.abs(Cam.pos.y - w) < .12) Cam.pos.y = w - .12; } else if (m === 'swim') { if (Cam.pos.y > w - .16) Cam.pos.y = w - .16; } else if (Cam.pos.y < w + .12) Cam.pos.y = w + .12; }
  const F = zoomed(m === 'fly' ? 74 + Math.min(sp, 60) * .30 : m === 'swim' ? 72 + sp : 72 + sp * .7), bank = m === 'fly' ? -P.roll * .16 : m === 'swim' ? -P.roll * .06 : Math.sin(ph) * .0035 * eye.bob; eye.tilt = damp(eye.tilt, bank, 6, dt);
  Cam.focus.copy(_a); Cam.arm = 1; placeCam(Cam.pos, Cam.yaw, Cam.pitch, Cam.roll + eye.tilt, F, dt, .05); catchUp(dt); camAxes(); Dreamer.eye(Cam.pos, Cam.right, _b.crossVectors(Cam.right, Cam.fwd), Cam.fwd, pp);
}
// when the way of moving changes, the lens glides to its new place instead of cutting
function catchUp(dt) { if (Cam.offT <= 0) return; if (Cam.offT === 1) { Cam.off.sub(Cam.pos); if (Cam.off.lengthSq() > 400) { Cam.offT = 0; return; } } Cam.offT = Math.max(0, Cam.offT - dt / .75); const t = Cam.offT, k = t * t * (3 - 2 * t); camera.position.addScaledVector(Cam.off, k); }
// never let the lens sit exactly on the water line
function keepSide(c, pp) { const t = U.uTime.value, w = waterAt(c, t); if (w < -1e8) return; const pw = waterAt(_b.copy(pp), t); const up = P.mode !== 'swim' || Cam.up; if (P.mode === 'swim' && up) { if (c.y < w + .42 && Cam.pitch < .80) c.y = w + .42; else if (Math.abs(c.y - w) < .14) c.y = w - .14; } else if (P.mode === 'swim') { if (c.y > w - .22) c.y = w - .22; } else if (c.y < w + .20) c.y = w + .20; }
const _e = new THREE.Euler(), _q = new Quaternion();
function placeCam(pos, yaw, pitch, roll, fov, dt, near) {
  camera.position.copy(pos); if (Cam.shake > .001) { const t = U.uTime.value * 38; camera.position.x += noise2(t, 1) * Cam.shake * .12; camera.position.y += noise2(t, 9) * Cam.shake * .12; Cam.shake = damp(Cam.shake, 0, 5, dt); }
  _e.set(pitch, yaw + Math.PI, roll, 'YXZ'); camera.quaternion.setFromEuler(_e); Cam.fov = damp(Cam.fov, fov, Arms.id ? 16 : 4, dt); const n = near && Hand.any && Dreamer.inside ? .055 : near || .12; if (Math.abs(camera.fov - Cam.fov) > .005 || camera.near !== n) { camera.fov = Cam.fov; camera.near = n; camera.updateProjectionMatrix(); }
}
