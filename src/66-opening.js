// ---------- how the dream begins: rain, a dark shop, and six cars waiting ----------
const Opening = (() => {
  const G = CITY_Y, a = V3(), b = V3(), K = U.uKonL.value;
  // where everybody stands: three backed into the bays, three fanned out beside the shop. Index as in Fleet: RX-7, Skyline, Supra, NSX, Silvia, Trueno
  const SPOT = [[0, -129.1, -8.6, .42], [2, -126.0, -9.5, .42], [3, -123.2, -10.6, .42], [1, -141.9, -6.6, 0], [4, -145.0, -6.7, 0], [5, -148.1, -6.9, 0]];
  const ORDER = [3, 2, 0, 1, 4, 5], WAKE = [4.3, 5.1, 5.9, 7.6, 8.4, 9.2]; // who opens their lamps, and when
  const O = { t: 0, on: false, title: 0, done: false };
  for (const [i, x, z, y] of SPOT) { const g = groundAt(x, G + .8, z, .8, _g).y; Garage.park(i, x, g, z, y); }
  // the lens: time, where it is, what it looks at, how wide
  const KEY = [
    [0, -135.2, 4.98, 7.35, -135.2, 6.1, -3, 60], [2.3, -133.6, 4.92, 5.2, -133.0, 5.75, -6, 53], [3.5, -127.2, 4.80, .8, -127.6, 5.1, -9, 50],
    [4.6, -121.4, 4.72, -3.6, -124.8, 4.85, -9.5, 50], [6.3, -127.9, 4.66, -2.6, -130.2, 4.85, -9, 52], [7.8, -137.6, 4.70, -1.5, -142.2, 4.8, -7, 52], [9.4, -146.3, 4.95, -.3, -147.0, 4.95, -8, 50],
    [11.2, -144.6, 6.2, 6.6, -138.6, 5.7, -7, 56], [13.4, -135.1, 5.95, 6.9, -135.4, 5.5, -8, 62]];
  const cm = (p, q, r, s, t) => .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t), END = 13.9, v = new Float32Array(7);
  function at(t) { let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1][0]) i++; const A = KEY[Math.max(0, i - 1)], B = KEY[i], C = KEY[i + 1], D = KEY[Math.min(KEY.length - 1, i + 2)], k = clamp((t - B[0]) / (C[0] - B[0])); for (let j = 0; j < 7; j++) v[j] = cm(A[j + 1], B[j + 1], C[j + 1], D[j + 1], k); return v; }
  function cam(dt) {
    O.title += dt; const t = Game.state === 'title' ? 0 : O.t, k = at(t), d = noise2(O.title * .35, 3) - .5, e = noise2(O.title * .31, 9) - .5, s = Game.state === 'title' ? Math.sin(O.title * .13) * .55 : 0;
    camera.position.set(k[0] + d * .10 + s, k[1] + e * .06, k[2] - s * .3); camera.up.set(0, 1, 0); camera.lookAt(k[3] + e * .12, k[4] + d * .08, k[5]); camera.fov = k[6]; camera.near = .08; camera.updateProjectionMatrix(); Cam.pos.copy(camera.position); Cam.fov = camera.fov;
  }
  // a tube that has not been lit for a long time
  const flick = t => t < 1.15 ? 0 : t < 1.22 ? .7 : t < 1.42 ? .02 : t < 1.50 ? .9 : t < 1.58 ? .15 : t < 1.66 ? .8 : t < 2.02 ? .04 : t < 2.10 ? 1 : t < 2.16 ? .3 : t < 2.62 ? .55 + .25 * Math.sin(t * 71) : 1;
  const TINK = [1.15, 1.42, 1.58, 2.02, 2.62];
  // three thoughts on the way down
  const SAY = [[1.0, 3.4, 'You are asleep.'], [4.6, 7.2, 'You know that you are.'], [8.4, 11.6, 'So nothing here can stop you.']], say = $('say'); let said = -1;
  function speak(t) { const i = SAY.findIndex(l => t >= l[0] && t < l[1]); if (i === said) return; if (i >= 0) say.textContent = SAY[i][2]; say.classList.toggle('on', i >= 0); said = i; }
  // nothing drives between the lens and the name
  function keepClear() { const c = camera.position; for (const v of Traffic.V) { const d = Math.hypot(v.x - S_.x, v.z - (c.z + S_.z) / 2); if (d < 17) v.fade = Math.min(v.fade, clamp((d - 11) / 6)); } } const S_ = Sign;
  function begin() { O.on = true; O.t = 0; Game.state = 'open'; Dream.rain.force = 1; }
  function finish(cut) { if (O.done) return; O.done = true; speak(-1); Sign.mesh.visible = false; U.uFlOn.value = 0; O.on = false; K[0] = 1; for (const [i] of SPOT) wake(i, cut); Dream.rain.v = -.62; Dream.rain.force = 0; Dream.rain.t = 26; Dream.rain.on = true; Game.state = 'play'; Game.t = 0; I.ev.length = 0; I.keys.clear(); I.lx = I.ly = 0; Cam.yaw = Math.PI; Cam.pitch = -.045; Cam.catch = !cut; Dreamer.snap(); }
  function wake(i, quiet) { const c = Garage.L[i]; if (c.awake) return; c.awake = true; if (c === Garage.cur) Car.S.lamps = true; else c.want = 1; if (!quiet) { a.copy(c === Garage.cur ? Car.pos : c.pos); Snd.lampOn?.(a, !!c.m.pop); } }
  function update(dt) {
    if (Game.state === 'title') { if (O.done) return; K[0] = 0; Dream.rain.force = 1; Dream.rain.v = 1; Sign.update(dt, true, 0); keepClear(); return; }
    if (!O.on) return; const p = O.t; O.t += dt; const t = O.t, hit = k => p < k && t >= k; speak(t); if (Sign.go < 1) { Sign.update(dt, false, t); keepClear(); }
    K[0] = flick(t); for (const k of TINK) if (hit(k)) Snd.tube?.(b.set(Kx.x, G + 3.6, Kx.z + 6), k > 2.5 ? 1 : .6); ORDER.forEach((i, n) => { if (hit(WAKE[n])) wake(i); });
    // then the rain forgets which way to fall
    Dream.rain.v = t < 9.8 ? 1 : lerp(1, -.62, sstep(9.8, 12.6, t)); if (hit(10.4)) Snd.whoosh(a.copy(P.pos).setY(G + 4), 1.1); if (t >= END) finish(false);
  }
  const skip = e => { if (Game.state === 'open' && O.t > .8 && e.code !== 'KeyM') finish(true); }; addEventListener('keydown', skip); addEventListener('pointerdown', skip);
  return Object.assign(O, { cam, begin, update, finish, SPOT });
})();
