// ---------- the rules of the dream: modes, the car's comings and goings, hints, photographs ----------
const $ = id => document.getElementById(id);
const Courses_places = { city: '7-Eleven', meet: 'Night meet', games: 'Game gates', coast: 'Coast highway', plane: 'Fighter plane', isle: 'Alcatraz' };
const Game = (() => {
  const hintEl = $('hint'), a = V3(), b = V3(), rq = mkRQ(), g = { y: 0, n: V3(), surf: '', glass: 0, road: false };
  const G = { state: 'title', t: 0, intro: 0, flown: false, driven: 0, called: 0, walked: 0, flips: 0, frozen: false, modeT: 0, shot: false, stepFx: null };
  // ---- in and out of the car
  const nearCar = () => P.mode !== 'drive' && P.mode !== 'plane' && Garage.near();
  function enter() { Garage.take(Garage.near() || Garage.cur); Cam.catch = true; setMode('drive'); P.vel.set(0, 0, 0); Car.enter(); Snd.carDoor(Car.pos); Cam.yaw = Car.yaw; Cam.pitch = -.12; Cam.arm = Math.max(Cam.arm, 3); Cam.view = 1; Cam.seatY = Cam.seatP = 0; }
  function leave() {
    const p = Car.pos, X = a.set(1, 0, 0).applyQuaternion(Car.q); let best = null;
    for (const [s, d] of [[-1, 1.55], [1, 1.55], [-1, 2.2], [1, 2.2]]) { b.copy(p).addScaledVector(X, s * d); if (!World.solid(b.x, p.y + .4, b.z, .25) && !World.solid(b.x, p.y + 1, b.z, .25)) { best = b; break; } } if (!best) best = b.copy(p).setY(p.y + 1);
    const t = U.uTime.value, h = groundAt(best.x, p.y + .8, best.z, .8, g).y, w = waterAt(best, t), deep = w - Math.max(h, p.y - .6) > 1.15; Cam.catch = true; Car.leave(); P.pos.copy(best); P.pos.y = deep || p.y - h > 1.6 ? p.y - .5 : Math.max(h, p.y - Car.C.cg); P.prev.copy(P.pos); P.vel.copy(Car.vel).multiplyScalar(.6); P.yaw = P.pyaw = Car.yaw; P.pitch = P.roll = 0; Dreamer.snap();
    P.mode = 'none'; setMode(deep ? 'swim' : p.y - h > 1.6 ? 'fly' : 'walk'); Snd.carDoor(p);
  }
  const clearFor = (x, y, z, yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw); for (const o of Crowd.L) if (Math.abs((o.y ?? y) - y) < 3) { const dx = (o.x ?? 1e9) - x, dz = (o.z ?? 1e9) - z; if (Math.abs(dx * s + dz * c) < 2.9 && Math.abs(dx * c - dz * s) < 1.5) return false; } for (const o of World.dyn) if (o.x1 > x - 3.2 && o.x0 < x + 3.2 && o.z1 > z - 3.2 && o.z0 < z + 3.2 && o.y1 > y) return false; for (const l of [-2, -1, 0, 1, 2]) for (const w of [-.9, 0, .9]) { const X = x + s * l + c * w, Z = z + c * l - s * w; if (World.solid(X, y + .75, Z, .12) || World.solid(X, y + 1.3, Z, .12)) return false; const h = groundAt(X, y + .8, Z, .5, g).y; if (Math.abs(h - y) > .9) return false; } return true; };
  function spot() {
    const p = P.pos, t = U.uTime.value, w = waterAt(p, t), fy = Cam.yaw, sn = Math.sin(fy), cs = Math.cos(fy); const on = Road.query(p, rq, 16);
    if (on && rq.glass > .4 && Math.abs(rq.h) < 12 && spaceAt(p.y) > .02) { const i = (rq.i + 3) % Road.N, d = Road.T[i]; return [Road.P[i].x, Road.P[i].y + .5, Road.P[i].z, Math.atan2(d.x, d.z)]; }
    if (w - p.y > .8 && w - terrainY(p.x, p.z) > 2.4 || w > 400) return [p.x + sn * 3.4 - cs * 2.6, Math.min(w - 1.3, p.y + .6), p.z + cs * 3.4 + sn * 2.6, fy];
    const gy = groundAt(p.x, p.y, p.z, .6, g).y; if (spaceAt(p.y) > .4 && p.y - gy > 3) return [p.x + sn * 3.6 - cs * 2.8, p.y + .6, p.z + cs * 3.6 + sn * 2.8, fy];
    const base = p.y - gy > 5 ? gy : p.y;
    for (const pass of [0, 1]) for (const r of pass ? [6, 9, 12, 15, 19, 24, 30] : [5, 6.5, 8]) for (const o of [.15, -.5, .7, -1.1, 1.3, -1.8, 2.1, 3.1]) {
      const x = p.x + Math.sin(fy + o) * r, z = p.z + Math.cos(fy + o) * r, y = groundAt(x, base + 1.4, z, .8, g).y; if (Math.abs(y - base) > (pass ? 7 : 1.7) || konInside(a.set(x, y + .5, z)) >= 0 || y < -1.2 && y < 200) continue;
      if (!pass) { let ok = true; for (let k = 1; k < 6; k++) if (World.solid(lerp(p.x, x, k / 6), base + 1.1, lerp(p.z, z, k / 6), .05)) { ok = false; break; } if (!ok) continue; }
      const q = Road.query(a.set(x, y, z), rq, 9), al = q ? Math.atan2(rq.tan.x, rq.tan.z) : fy + Math.PI / 2; for (const yaw of q ? [al] : [al, fy, fy + .8, fy - .8, 0, Math.PI / 2]) if (clearFor(x, y, z, yaw)) { const yy = q && Math.cos(yaw - fy) < 0 ? yaw + Math.PI : yaw; return [x, y + Car.C.cg + .02, z, yy]; }
    }
    return null;
  }
  // wedged, or on its roof: put it back where it last stood well
  function free() {
    if (Car.S.wet > .5 || Car.S.space > .4) return; const p = Car.pos, h = Car.C.cg; let s = null; for (const q of Car.good) { const d = q.p.distanceTo(p); if (d > 3.5 && d < 90 && clearFor(q.p.x, q.p.y - h, q.p.z, q.yaw)) { s = [q.p.x, q.p.y + .02, q.p.z, q.yaw]; break; } } s ||= spot(); if (!s) { Snd.farHorn?.(); return; }
    Car.place(...s); Car.S.gear = 2; Car.S.fade = 0; Cam.catch = true; Cam.yaw = s[3]; P.pos.copy(Car.pos).setY(Car.pos.y - h); P.prev.copy(P.pos); Snd.arrive(Car.pos); G.freed = (G.freed || 0) + 1;
  }
  function call() {
    if (P.mode === 'drive') { free(); return; } if (P.mode === 'plane') return; Garage.solid(Garage.cur, false); const s = spot(); if (!s) { Snd.farHorn?.(); return; } Car.place(...s); Car.S.here = true; Car.S.fade = 0; Car.S.lamps = null; Car.S.lampK = 1; Car.S.popK = 1; Car.S.popW = 1; G.called++; Snd.arrive(Car.pos);
    for (let i = 0; i < 60; i++) { const an = Math.random() * TAU, r = 1.2 + Math.random() * 1.6; Fx.spark(s[0] + Math.cos(an) * r, s[1] - .3 + Math.random() * 1.2, s[2] + Math.sin(an) * r, Math.cos(an) * .4, .3 + Math.random() * .8, Math.sin(an) * .4, .014, 1 + Math.random(), 1, .78, .52, 1.3, .8, -.2); }
  }
  // ---- hints: each is offered only when it means something, then never again
  // each hint in the words of what is in your hands: a key, a button of this very controller, or a finger (left out when the button on the glass says it already)
  const PI = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, 'View button': 8 }, padWord = s => s.replace(/View button|\b(LT|RT|LB|RB|A|B|X|Y)\b/g, m => Pad.name(PI[m])).replace(/(Left|Right) stick/, (m, w) => (w === 'Left') === (store.s.padHand !== 'left') ? 'Left stick' : 'Right stick');
  const K = (...x) => x.map(([k, pad, d, t]) => I.touch ? t ? `<span><b>${t}</b>${d}</span>` : '' : `<span><b>${I.pad ? padWord(pad) : k}</b>${d}</span>`).join('');
  const hints = [
    { id: 'free', max: 4, when: () => P.mode === 'drive' && Car.S.stuck > 1.6, done: () => false, html: () => K(['C', 'Y', 'set the car free', 'Free it']) },
    { id: 'pnear', max: 4, when: () => Plane.near(), done: () => P.mode === 'plane', html: () => K(['E', 'X', 'fly the fighter', 'Plane']) },
    { id: 'ibell', max: 3, when: () => Isle.S.here && P.mode === 'walk' && Isle.nearBell(), done: () => Isle.S.bell > 0, html: () => K(['E', 'X', Isle.dark() ? 'ring in the morning' : 'ring in the night', 'Ring']) },
    { id: 'ibox', max: 3, when: () => Isle.S.here && !!Isle.nearChest(), done: () => !Isle.nearChest(), html: () => K(['E', 'X', 'open the chest', 'Open']) },
    { id: 'ichute', max: 2, when: () => Isle.chute, done: () => false, html: () => I.touch ? K(['', '', 'you glide where you look', 'Slide a finger']) : K(['Mouse', 'Right stick', 'glide where you look'], ['Shift', 'B', 'fall faster'], ['1 to 9', 'D-pad', 'take a flower gun']) },
    { id: 'iarm', max: 2, when: () => Isle.S.here && P.mode === 'walk' && !Hand.armed, done: () => Hand.armed, html: () => I.touch ? '' : K(['Wheel, 1 to 9', 'D-pad', 'take a flower gun']) },
    { id: 'ptake', max: 3, when: () => P.mode === 'plane' && Plane.S.ground && Plane.S.eng > .8 && Plane.S.sp < 20, done: () => !Plane.S.ground, html: () => K(['W', 'Left stick', 'hold it, and you take off', 'Go'], ['Mouse', 'Right stick', 'steer', 'Finger']) },
    { id: 'pair', max: 2, when: () => P.mode === 'plane' && Plane.S.airT > 2, done: () => false, html: () => I.touch ? K(['', '', 'you fly where you look', 'Slide a finger']) : K(['Mouse', 'Right stick', 'fly where you look'], ['Click', 'RT', 'flowers'], ['R', 'RB', 'roll'], ['Shift', 'B', 'fast']) },
    { id: 'pland', max: 2, when: () => P.mode === 'plane' && Plane.S.airT > 32 && !Plane.S.landed, done: () => Plane.S.auto > 0, html: () => K(['F', 'Y', 'land by itself', 'Land'], ['E', 'X', 'jump out', 'Jump out'], ['V', Pad.name(11), 'cockpit', 'Camera']) },
    { id: 'swim', max: 1, when: () => P.mode === 'swim' && G.t > 3.5, done: () => P.pos.y > -4, html: () => K(['W', 'Left stick', 'swim', 'Stick'], ['Space', 'A', 'rise']) },
    { id: 'walk', max: 1, when: () => P.mode === 'walk' && P.grounded, done: () => G.walked > 12, html: () => K(['WASD', 'Left stick', 'walk', 'Left thumb'], ['Shift', 'B', 'run', 'All the way'], ['Space', 'A', 'jump']) },
    { id: 'car', max: 3, when: () => nearCar() && G.driven < 6, done: () => P.mode === 'drive', html: () => K(['E', 'X', `take the ${Garage.near()?.name || 'wheel'}`, 'Drive']) },
    { id: 'open', max: 3, when: () => !!Open.near(), done: () => Open.used > 1, html: () => { const n = Open.near(); return K(['O', 'D-pad right', `${n?.open ? 'close' : 'open'} the ${n?.word || 'door'}`, n?.open ? 'Close' : 'Open'], ['E', 'X', 'drive', 'Drive']); } },
    { id: 'drive', max: 1, when: () => P.mode === 'drive' && Car.S.wet < .5, done: () => G.driven > 9, html: () => I.touch ? K(['', '', 'steer', { tilt: 'Tilt the phone', buttons: 'Arrows' }[store.s.tSteer] || 'Left thumb, sideways']) : K(['W S', 'RT LT', 'go, slow'], ['Space', 'A', 'handbrake'], ['Shift', 'B', 'kick the clutch']) },
    { id: 'gears', max: 1, when: () => P.mode === 'drive' && store.s.gear === 'manual' && G.driven > 9.5, done: () => false, html: () => K(['R', 'RB', 'gear up'], ['F', 'LB', 'gear down']) },
    { id: 'view', max: 2, when: () => P.mode === 'drive' && G.driven > 12 && Car.S.speed > 3, done: () => !!G.viewed, html: () => K(['V', Pad.name(11), Cam.view ? 'see the car from outside' : 'sit inside', 'Camera'], ['E', 'X', 'step out']) },
    { id: 'glide', max: 1, when: () => P.mode === 'drive' && Car.S.wet > .9 && P.pos.y < -2, done: () => false, html: () => K(['Space', 'A', 'rise'], ['Shift', 'B', 'sink']) },
    { id: 'shop', max: 2, when: () => P.inKon >= 0 && P.mode === 'walk' && !Till.look && !Till.bag.length && !Till.n, done: () => Till.n > 0, html: () => '<span>Look closely at anything to take it</span>' },
    { id: 'payup', max: 3, when: () => P.inKon >= 0 && Till.bag.length > 0 && !Till.look && !Till.pay, done: () => !!Till.bought, html: () => '<span>Pay at the screen on the counter</span>' },
    { id: 'useit', max: 3, when: () => !!Hand.item && !Hand.armed && P.mode !== 'drive' && P.mode !== 'plane' && P.inKon < 0, done: () => Hand.used > 1, html: () => K(['Click', 'RT', Hand.label.toLowerCase(), Hand.label], ['Q', 'D-pad', 'something else', 'Picture below']) },
    { id: 'armed', max: 2, when: () => Hand.armed, done: () => Arms.shots > 6, html: () => K(['Click', 'RT', 'fire'], ['Right click', 'LT', 'look down the sights', 'Aim'], ['R', 'X', 'load'], ['1', 'D-pad', 'put it away', 'Picture below']) },
    { id: 'vend', max: 1, when: () => !!Signs.machine(), done: () => !Signs.machine() || Signs.has.has('can'), html: () => K(['E', 'X', 'buy a drink', 'Buy']) },
    { id: 'fly', max: 2, when: () => P.mode === 'walk' && !G.flown && G.walked > 45, done: () => P.mode === 'fly', html: () => K(['Space, twice', 'A, twice', 'to fly', 'Fly']) },
    { id: 'air', max: 1, when: () => P.mode === 'fly', done: () => G.flyT > 7, html: () => K(['W', 'Left stick', 'glide where you look', 'Stick'], ['Shift', 'B', 'faster', 'Fast'], ['Space', 'A', 'climb', 'Up']) },
    { id: 'call', max: 1, when: () => P.mode !== 'drive' && P.mode !== 'plane' && !G.called && G.driven > 5 && P.pos.distanceTo(Car.pos) > 45, done: () => G.called > 0, html: () => K(['C', 'Y', 'call the car', 'Car']) },
    { id: 'photo', max: 1, when: () => G.t > 240 && P.mode !== 'drive' && P.mode !== 'plane', done: () => false, html: () => K(['P', 'View button', 'take a photograph', 'Photo']) },
  ];
  let cur = null, hT = 0, wait = 0; for (const h of hints) h.n = 0;
  const show = html => { hintEl.innerHTML = html; hintEl.classList.add('on'); }, hide = () => hintEl.classList.remove('on');
  function hint(dt) {
    if (G.state !== 'play') { if (cur) { hide(); cur = null; } return; }
    if (cur) { hT += dt; if (hT > 6.5 || hT > 1.4 && cur.done() || hT > 1 && !cur.when()) { hide(); if (hT > 2 || cur.done()) cur.n++; cur = null; wait = 1.6; } return; }
    if ((wait -= dt) > 0) return; for (const h of hints) if (h.n < h.max && h.when() && !h.done()) { cur = h; hT = 0; show(h.html()); break; }
  }
  // ---- photographs: time holds its breath, the lens floats free
  const ph = { yaw: 0, pitch: 0, roll: 0, fov: 50, v: V3(), t: 0 };
  function photo(on) {
    if (on) { G.state = 'photo'; G.frozen = true; ph.yaw = Cam.yaw; ph.pitch = Cam.pitch; if (P.mode === 'drive' && Cam.view === 1) { const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); ph.yaw = e.y - Math.PI; ph.pitch = e.x; }
      if (P.mode === 'plane') { const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); ph.yaw = e.y - Math.PI; ph.pitch = e.x; if (Cam.view === 1) { camera.position.addScaledVector(Cam.fwd, -9); camera.position.y += 2.4; } } else if (P.mode !== 'drive') { // step out of the sleeper, so the picture can have them in it
        Dreamer.own(0); Dreamer.repose(); const o = camera.position.clone(), d = Cam.fwd.clone().multiplyScalar(-3.1).addScaledVector(Cam.right, 1.15); d.y += .45; const n = d.length(); d.multiplyScalar(1 / n); camera.position.copy(o).addScaledVector(d, Math.max(.3, Math.min(n, camHit(o, d, n + .25) - .25)));
        const l = a.set(P.pos.x, P.pos.y + 1.15, P.pos.z).addScaledVector(Cam.fwd, .8).sub(camera.position); ph.yaw = Math.atan2(l.x, l.z); ph.pitch = Math.atan2(l.y, Math.hypot(l.x, l.z)); }
      ph.roll = 0; ph.fov = camera.fov; ph.v.set(0, 0, 0); ph.t = 0; ph.res = resScale; setRes(1); show(K(['Enter', 'X', 'save'], ['WASD', 'Left stick', 'float'], ['Wheel', 'LT RT', 'zoom'], ['R F', 'RB LB', 'tilt'], ['P', 'View button', 'leave'])); }
    else { G.state = 'play'; G.frozen = false; hide(); setRes(ph.res); camera.near = 0; if (P.mode !== 'drive') Cam.catch = true; }
  }
  function photoCam(dt) {
    ph.t += dt; if (ph.t > 5) hide(); ph.yaw = wrapPi(ph.yaw); const c = Math.cos(ph.pitch), f = a.set(Math.sin(ph.yaw) * c, Math.sin(ph.pitch), Math.cos(ph.yaw) * c), sp = I.shift && !I.mx && !I.my ? 0 : 5; ph.v.x = damp(ph.v.x, (f.x * I.my - Math.cos(ph.yaw) * I.mx) * sp, 5, dt); ph.v.z = damp(ph.v.z, (f.z * I.my + Math.sin(ph.yaw) * I.mx) * sp, 5, dt); ph.v.y = damp(ph.v.y, f.y * I.my * sp + (I.jump ? 3.4 : 0) - (I.shift ? 3.4 : 0), 5, dt);
    b.copy(camera.position).addScaledVector(ph.v, dt); if (b.distanceTo(P.pos) < 60 && !World.solid(b.x, b.y, b.z, .15) && (b.y > 280 || b.y > terrainY(b.x, b.z) + .2)) camera.position.copy(b); else ph.v.set(0, 0, 0);
    if (I.photoRoll) ph.roll += dt * .5 * I.photoRoll; if (I.pad) ph.fov = clamp(ph.fov + (I.brk - I.thr) * 30 * dt, 12, 100); _e.set(ph.pitch, ph.yaw + Math.PI, ph.roll, 'YXZ'); camera.quaternion.setFromEuler(_e); camera.fov = damp(camera.fov, ph.fov, 9, dt); camera.near = .08; camera.updateProjectionMatrix(); Cam.fov = camera.fov;
  }
  function savePhoto() { // called straight after drawing, while the picture is still in the buffer
    G.shot = false; Snd.shutter(); canvas.toBlob(bl => { if (!bl) return; const l = document.createElement('a'), d = new Date(), n = x => String(x).padStart(2, '0'); l.href = URL.createObjectURL(bl); l.download = `project-lucid-${d.getFullYear()}${n(d.getMonth() + 1)}${n(d.getDate())}-${n(d.getHours())}${n(d.getMinutes())}${n(d.getSeconds())}.png`; if (G.onPhoto) G.onPhoto(bl, l.download); else l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 9000); }, 'image/png'); canvas.animate?.([{ opacity: .25 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
  }
  // ---- settings
  const S = store.s; function paintPanel() { $('sVol').value = S.vol; $('sMute').checked = S.mute; $('sAuto').checked = S.auto; $('sSens').value = S.sens; $('sInv').checked = S.inv; for (const id of ['tSens', 'tSize', 'tAlpha', 'padSens', 'padDead']) $(id).value = S[id]; for (const id of ['tInv', 'padInv', 'vib']) $(id).checked = S[id]; paintPad(); for (const [id, v] of [['sHelp', S.aimHelp], ['sAimB', S.aimBtn], ['tHand', S.tHand], ['tSteer', S.tSteer], ['tGas', S.tGas], ['padCurve', S.padCurve], ['padHand', S.padHand], ['sQ', S.q], ['sG', S.gear], ['sT', S.time], ['sW', S.sky], ['sA', S.assist], ['sI', S.anime || 'full'], ['sH', S.ghost === false ? 'off' : 'on'], ['sAdam', S.adam === false ? 'off' : 'on'], ['sSoft', soft.k < 1 ? 'soft' : 'full']]) for (const x of $(id).children) x.setAttribute('aria-pressed', x.dataset.v === v); }
  function settings(on, own) { const du = typeof Dust !== 'undefined' && Dust.on; if (du && on && !own) { Dust.pause(); return; } if (on) { if (G.state === 'photo') photo(false); if (G.state === 'replay') Replay.stop(); if (G.state !== 'play') return; G.state = 'panel'; G.frozen = true; paintPanel(); for (const e of $('go2').children) { const b = store.best[e.dataset.id]; e.lastChild.textContent = b ? `${Courses.fmt(b.time)}  ·  ${Courses.num(b.score || 0)}` : ''; } $('panel').classList.add('on'); tab(du ? 'set' : G.page || (P.mode === 'drive' ? 'go' : 'games')); I.keys.clear(); I.mouse = 0; lockWanted = false; document.exitPointerLock?.(); Snd.hush(true); $('bResume').focus({ preventScroll: true }); } else { if (G.state !== 'panel') return; $('panel').classList.remove('on'); if (du) { Dust.reopen(); return; } G.state = 'play'; G.frozen = false; I.ev.length = 0; I.lx = I.ly = 0; Snd.hush(false); canvas.focus(); wantLock(); } }
  // ---- the pages of the menu, and the controller's own page
  function tab(t) { G.page = t; if (t === 'cars') Yard.open(); for (const e of $('tabs').children) e.setAttribute('aria-selected', e.dataset.t === t); for (const e of $('panel').querySelectorAll('section')) e.classList.toggle('on', e.dataset.t === t); $('panel').querySelector('.scroll').scrollTop = 0; $('tabs').querySelector(`[data-t=${t}]`).scrollIntoView({ block: 'nearest', inline: 'center' }); }
  for (const e of $('tabs').children) e.addEventListener('click', () => tab(e.dataset.t));
  const back = () => { if (Pad.learning) { Pad.learn(null); paintPad(); return; } if (G.state === 'panel') { if (typeof Dust !== 'undefined' && Dust.on && !$('panel').classList.contains('on')) Dust.back(); else settings(false); } };
  let asked = -1; function paintPad() { const b = $('binds'); if (!b.children.length) Pad.ROLES.forEach((r, i) => { const d = document.createElement('div'); d.className = 'row'; d.innerHTML = '<label></label><button type="button"></button>'; d.firstChild.textContent = r; d.lastChild.addEventListener('click', () => { asked = i; paintPad(); setTimeout(() => Pad.learn(n => { const m = S.padMap || Pad.ROLES.map((_, k) => k), o = m.indexOf(n); if (o >= 0) m[o] = m[i]; m[i] = n; S.padMap = m; asked = -1; store.save(); paintPad(); }), 160); }); b.append(d); }); if (!Pad.learning && asked >= 0 && !Pad.on) asked = -1; Pad.ROLES.forEach((r, i) => { const e = b.children[i].lastChild; e.textContent = asked === i ? 'Press…' : Pad.name(i); e.classList.toggle('wait', asked === i); e.setAttribute('aria-label', `${r}: ${Pad.name(i)}`); });
    $('padIs').textContent = Pad.on ? `Connected. ${Pad.nice()}.` : 'No controller yet. Plug one in or pair it over Bluetooth, then press any of its buttons.'; }
  $('bPad').addEventListener('click', () => { Object.assign(S, { padMap: null, padSens: 100, padCurve: 'soft', padDead: 12, padInv: false, padHand: 'right', vib: true }); store.save(); paintPanel(); });
  const bind = (id, ev, fn) => $(id).addEventListener(ev, e => { fn(e); store.save(); paintPanel(); });
  bind('sVol', 'input', e => { S.vol = +e.target.value; Snd.volume(); }); bind('sMute', 'change', e => { S.mute = e.target.checked; Snd.volume(); }); bind('sAuto', 'change', e => { S.auto = e.target.checked; if (!S.auto) { if (lvl !== S.q) level(S.q); setRes(soft.k); } }); bind('sSens', 'input', e => { S.sens = +e.target.value; }); bind('sInv', 'change', e => { S.inv = e.target.checked; }); for (const x of $('sI').children) x.addEventListener('click', () => { S.anime = x.dataset.v; paintPanel(); store.save(); }); for (const x of $('sA').children) x.addEventListener('click', () => { S.assist = x.dataset.v; paintPanel(); store.save(); });
  bind('sQ', 'click', e => { const v = e.target.dataset.v; if (v) { quality(v); if (S.auto) setRes(1); else { soft.no = soft.n = soft.was = 0; softly(1); } } }); for (const x of $('sSoft').children) x.addEventListener('click', () => { soft.no = soft.was = 0; S.auto = false; store.save(); softly(x.dataset.v === 'full' ? 1 : .74); paintPanel(); }); for (const x of $('sAdam').children) x.addEventListener('click', () => { S.adam = x.dataset.v === 'on'; if (!S.adam) Adam.still(); store.save(); paintPanel(); }); bind('sG', 'click', e => { const v = e.target.dataset.v; if (v) S.gear = v; }); bind('sT', 'click', e => { const v = e.target.dataset.v; if (v) S.time = v; }); bind('sW', 'click', e => { const v = e.target.dataset.v; if (v) S.sky = v; });
  for (const id of ['tSens', 'tSize', 'tAlpha', 'padSens', 'padDead']) bind(id, 'input', e => { S[id] = +e.target.value; Touch.repaint(); }); for (const id of ['tInv', 'padInv', 'vib']) bind(id, 'change', e => { S[id] = e.target.checked; });
  for (const [id, k] of [['sHelp', 'aimHelp'], ['sAimB', 'aimBtn'], ['tHand', 'tHand'], ['tGas', 'tGas'], ['padCurve', 'padCurve'], ['padHand', 'padHand']]) bind(id, 'click', e => { const v = e.target.dataset.v; if (v) { S[k] = v; Touch.repaint(); } });
  bind('tSteer', 'click', async e => { const v = e.target.dataset.v; if (!v) return; if (v === 'tilt') { const ok = await Touch.tilting(); if (!ok) { S.tSteer = 'slide'; Courses.say('No tilt here', 'This phone did not allow it, so sliding stays on', 3); } else { S.tSteer = 'tilt'; Touch.level(); } store.save(); paintPanel(); } else S.tSteer = v; Touch.repaint(); });
  for (const x of $('sH').children) x.addEventListener('click', () => { S.ghost = x.dataset.v === 'on'; paintPanel(); store.save(); });
  { const box = $('go2'), btn = (id, name) => { const e = document.createElement('button'); e.type = 'button'; e.dataset.id = id; e.innerHTML = '<b></b><i></i>'; e.firstChild.textContent = name; e.addEventListener('click', () => { settings(false); Courses.travel(id); }); box.append(e); }; for (const t of Tracks.courses) btn(t.id, t.name); for (const id in Courses_places) btn(id, Courses_places[id]); }
  $('bAgain').addEventListener('click', () => { settings(false); Courses.restart(); }); $('bReplay').addEventListener('click', () => { settings(false); Replay.start(); });
  $('bGates').addEventListener('click', () => { settings(false); Courses.travel('games'); }); $('bResume').addEventListener('click', () => settings(false)); let sure = 0; $('bReset').addEventListener('click', e => { if (!sure) { sure = 1; e.target.textContent = 'Forget everything found?'; setTimeout(() => { sure = 0; e.target.textContent = 'Dream it anew'; }, 3500); return; } store.mem = []; store.signs = []; store.save(); location.reload(); });
  function setRes(r) { r = clamp(r, .5, 1); if (Math.abs(r - resScale) < .01) return; resScale = r; buildTargets(false); }
  function level(v) { lvl = v; Q = QUAL[v]; applyDensity(); buildTargets(true); renderer.shadowMap.needsUpdate = true; }
  function quality(v) { S.q = v; delete S.frail; level(v); }
  // The picture follows the frame rate. Sharpness gives way first, a little; detail only when the game is truly slow, one step at a time, and it comes back once there is room.
  // Nothing chosen here is remembered: S.q is what the player asked for, lvl is what this moment can carry. (A 100 Hz screen shows an 11 ms frame for 20 ms: that is not a slow computer.)
  const TIER = ['low', 'medium', 'high'], FLOOR = { high: .76, medium: .72, low: .55 }, DROP = { high: 21.5, medium: 25 };
  // On a phone the picture stays as sharp as it was asked to be. Only when the dream runs badly for a while does it offer to be less sharp, and only for this session (it holds while you visit another game and come back).
  const SOFT = 'lucid.soft', soft = { k: 1, no: 0, n: 0, bad: 0, was: 0, got: 0, gN: 0, wait: 6, T: 0, N: 0, even: 0, up: 0 }; if (LITE) try { const d = JSON.parse(sessionStorage.getItem(SOFT) || 'null'); if (d) { soft.k = clamp(+d.k || 1, .5, 1); soft.no = d.no ? 1 : 0; soft.n = +d.n || 0; } } catch { /* begin anew */ } if (!S.auto && soft.k < 1) resScale = soft.k;
  const softly = k => { soft.k = k; soft.wait = 3; soft.bad = 0; if (!S.auto) setRes(k); try { sessionStorage.setItem(SOFT, JSON.stringify({ k: soft.k, no: soft.no, n: soft.n })); } catch { /* it holds until the page is closed */ } };
  function offer(on) { $('ask').classList.toggle('on', on); soft.up = on ? 14 : 0; }
  $('askYes').addEventListener('click', () => { offer(false); soft.n++; soft.was = soft.ms; soft.got = soft.gN = 0; softly(soft.k > .9 ? .74 : .58); }); $('askNo').addEventListener('click', () => { offer(false); soft.no = 1; softly(soft.k); });
  function watch(raw) {
    if (soft.up > 0 && ((soft.up -= raw) <= 0 || G.state !== 'play' || S.auto)) { offer(false); soft.wait = 60; } // left alone: it asks once more, later
    if (!LITE || S.auto || G.state !== 'play' || document.hidden || raw >= .099) { soft.T = soft.N = soft.even = 0; if (raw >= .099 && G.state === 'play') soft.bad += raw; return; }
    soft.T += raw; soft.N++; if (raw > .0305 && raw < .0362) soft.even++; if (soft.T < 1) return; const ms = soft.T / soft.N * 1000, held = soft.even / soft.N > .9; soft.T = soft.N = soft.even = 0; if (soft.wait > 0) { soft.wait--; return; } // evenly 30 a second is a phone saving its battery: fewer dots would not change that
    if (soft.was) { soft.got += ms; if (++soft.gN < 5) return; const now = soft.got / soft.gN, was = soft.was; soft.was = 0; if (now > was * .94) { soft.no = 1; softly(1); Courses.say('Sharp again', 'A softer picture did not make it run any better on this phone', 4); } return; }
    soft.bad = clamp(soft.bad + (ms > 27 && !held ? 1 : -1), 0, 8); if (ms > 27) soft.ms = ms; if (soft.bad >= 6 && !soft.no && soft.n < 2 && !soft.up && !Snd.mouth) { soft.bad = 0; offer(true); }
  }
  let lvl = S.q, fT = 0, fN = 0, fLate = 0, slow = 0, good = 0, hold = 12, tried = 0, msWas = 0, stuck = 0, settle = 0;
  function rest() { settle = 2; fT = fN = fLate = 0; } // after a jolt that is not the scene's fault
  function pace(raw) {
    watch(raw);
    const early = G.state === 'title' && warm; if (!S.auto || !early && G.state !== 'play' || document.hidden || raw > .25) { fT = fN = fLate = 0; return; }
    fT += raw; fN++; if (raw > .0265) fLate++; if (fT < .6) return; const ms = fT / fN * 1000, late = fLate / fN; fT = fN = fLate = 0; if (settle > 0) { settle--; return; } // a new size needs a moment before it can be judged
    if (ms > 17.9 || late > .15) {
      good = 0; if (++slow < (tried ? 1 : ms > 26 ? 2 : 3)) return; slow = 0; if (tried) { hold = Math.min(600, hold * 2.5); if (tried === 2) { tried = 0; level(TIER[TIER.indexOf(lvl) - 1]); settle = 2; return; } tried = 0; }
      if (msWas && ms > msWas * .95) stuck++; else stuck = 0; msWas = ms; settle = 1; const lo = FLOOR[lvl];
      if (resScale > lo + .01 && stuck < 3) setRes(Math.max(lo, resScale * clamp(Math.sqrt(15.6 / ms), .8, .94)));
      else if (ms > (DROP[lvl] || 1e9)) { stuck = 0; msWas = 0; level(TIER[TIER.indexOf(lvl) - 1]); setRes(Math.max(resScale, .86)); settle = 2; }
    } else { slow = 0; msWas = 0; stuck = 0; good += .6; if (tried && good > 4) tried = 0; const full = resScale > .995, up = TIER.indexOf(lvl) < TIER.indexOf(S.q); if (full && !up || good < hold * (full ? 2 : 1)) return; good = 0; settle = 1; if (full) { tried = 2; level(TIER[TIER.indexOf(lvl) + 1]); setRes(.86); settle = 2; } else { tried = 1; setRes(resScale + .06); } }
  }
  // ---- what the one button for everything would do now
  const can = () => { if (G.state !== 'play') return null; if (typeof Dust !== 'undefined' && Dust.on) return Dust.can(); if (P.mode === 'drive') return { short: 'Get out', go: leave }; if (P.mode === 'plane') return { short: Plane.S.ground && Plane.S.sp < 14 ? 'Get out' : 'Jump out', go: Plane.leave }; const isl = Isle.can(); if (isl) return isl; if (Plane.near()) return { short: 'Plane', label: 'fly the fighter', go: Plane.enter }; const s = typeof Till !== 'undefined' && Till.can(); if (s) return s; const n = nearCar(); if (n) return { short: 'Drive', label: `take the ${n.name || 'wheel'}`, go: enter }; if (Signs.machine()) return { short: 'Buy', label: 'buy a drink', go: () => G.touch?.() }; return null; };
  // ---- once a frame, before the physics
  function keys(dt) {
    G.modeT += dt; if (took('time')) { const T = Clock.TIMES; S.time = T[(T.indexOf(S.time) + 1) % T.length]; store.save(); } if (took('menu')) { settings(true); return; } if (took('mute')) { S.mute = !S.mute; store.save(); Snd.volume(); }
    if (took('photo')) photo(G.state !== 'photo');
    if (G.state === 'photo') { if (took('shoot') || took('use')) G.shot = true; I.ev.length = 0; ph.yaw -= I.lx; ph.pitch = clamp(ph.pitch - I.ly, -1.5, 1.5); I.lx = I.ly = 0; return; }
    if (G.state === 'replay') { Replay.step(dt); I.ev.length = 0; return; } if (G.state !== 'play') return; G.t += dt; if (took('replay')) { if (!Replay.start()) I.ev.length = 0; return; } if (took('again')) Courses.restart();
    if (took('open')) Open.go(); if (took('use')) { const c = can(); if (c) c.go(); }
    if (P.mode === 'drive' && Car.S.flip > 2.5) free(); if (took('call')) call(); if (took('yard')) { Yard.menu(); return; } const vw = took('view'); if (vw && P.mode === 'drive') { Cam.catch = true; Cam.view = Cam.view ? 0 : 1; Cam.seatY = Cam.seatP = 0; Cam.yaw = Car.yaw; Cam.pitch = -.12; Cam.arm = 3; G.viewed = true; } if (vw && P.mode === 'plane') { Cam.catch = true; Cam.view = Cam.view ? 0 : 1; store.s.pview = Cam.view; store.save(); } else if (vw && P.mode !== 'drive') { Cam.out = !Cam.out; Cam.catch = true; Cam.arm = .35; Cam.focus.set(0, -9999, 0); store.s.out = Cam.out; store.save(); G.viewed2 = true; } if (took('lamps') && P.mode === 'drive') Car.S.lamps = !(Car.S.popW ?? Car.S.lampK > .5); Till.keys(dt); Hand.keys(dt);
    if (P.mode === 'drive') G.driven += Car.S.speed > 2 ? dt : 0; if (P.mode === 'walk') G.walked += P.speed * dt; if (P.mode === 'fly') { G.flown = true; G.flyT = (G.flyT || 0) + dt; }
    if (P.mode === 'drive' && Cam.view === 1) { Cam.seatY = clamp((Cam.seatY || 0) - I.lx, -2.4, 2.4); Cam.seatP = clamp((Cam.seatP || 0) + I.ly, -.7, .7); if (I.idleLook > 1.4 && Car.S.speed > 2) { Cam.seatY = damp(Cam.seatY, 0, 2.5, dt); Cam.seatP = damp(Cam.seatP, 0, 2.5, dt); } I.lx = I.ly = 0; }
  }
  function begin() { if (G.state !== 'title' || !warm) return; $('title').classList.add('gone'); G.t = 0; if (Arcade.from) { G.state = 'play'; G.frozen = false; Arcade.woke(); } else Opening.begin(); canvas.focus(); Snd.start(); wantLock(); Touch.wide(); setTimeout(() => { $('title').style.display = 'none'; }, 2800); }
  return Object.assign(G, { soft, settings, back, tab, can, spot, paint: () => { if (G.state === 'panel') paintPanel(); }, onDev() { if (cur) show(cur.html()); if (G.state === 'title' && warm) $('go').textContent = goWord(); }, K, keys, hint, pace, rest, photo, photoCam, savePhoto, call, enter, leave, begin, setRes, quality, get level() { return lvl; }, zoom(k) { ph.fov = clamp(ph.fov * k, 12, 100); }, onMode(m, was) { G.modeT = 0; if (was === 'plane') Plane.off(); }, onStep(x, y, z) { G.stepFx?.(x, y, z); }, onFlip() { G.flips++; Snd.flip(); } });
})();
