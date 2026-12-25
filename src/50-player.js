// ---------- the dreamer. Seen from inside: two hands. Seen from outside: the figure of 49-figure.js, moved from here ----------
const Dreamer = (() => {
  const F_ = Figure, D = F_.D, B_ = F_.bone, uK = F_.uK, mesh = new THREE.Group(); mesh.add(F_.body, F_.tails); scene.add(mesh); mesh.visible = false;
  // ---- hands
  const mHand = Hands.mat();
  const gLoose = Hands.geo(Hands.free(.62, .05)), gOpen = Hands.geo(Hands.free(.10, .16)), rig = new THREE.Group(), hands = [-1, 1].map(s => { const m = new THREE.Mesh(gLoose, mHand); m.frustumCulled = false; m.layers.set(2); m.renderOrder = 2; rig.add(m); return { s, m, p: V3(), f: V3(0, 0, 1), u: V3(0, 1, 0) }; }); scene.add(rig); rig.visible = false;
  const E = { pos: V3(), r: V3(), u: V3(), f: V3() }, hp = V3(), hf = V3(), hu = V3(), hx = V3(), hm = new Matrix4(); let open = 0, show = 1;
  // where the hands are, in metres right / up / forward of the eyes; ground: turned with the body, air and water: with the view
  const CYC = [[.105, -.175, .575], [.20, -.17, .56], [.42, -.21, .42], [.33, -.29, .27], [.13, -.27, .30], [.105, -.20, .48]];
  function drawHands(p, st, t, dt) {
    const w = clamp(1 - S.swim - S.fly * 1.4 - S.air * .9), want = w < .45 ? 1 : 0; if (want !== open) { show = Math.max(0, show - dt * 7); if (show <= 0) { open = want; for (const h of hands) h.m.geometry = open ? gOpen : gLoose; } } else show = Math.min(1, show + dt * 5); mHand.uniforms.uShow.value = sstep(0, 1, show);
    const u = (ph * .8 / TAU) % 1, n = CYC.length, i = Math.floor(u * n), g = u * n - i, c0 = CYC[(i + n - 1) % n], c1 = CYC[i], c2 = CYC[(i + 1) % n], c3 = CYC[(i + 2) % n], cr = k => .5 * (2 * c1[k] + (c2[k] - c0[k]) * g + (2 * c0[k] - 5 * c1[k] + 4 * c2[k] - c3[k]) * g * g + (3 * c1[k] - c0[k] - 3 * c2[k] + c3[k]) * g * g * g), R = st.reach, sy = Math.sin(st.yaw), cy = Math.cos(st.yaw), run = sstep(3.4, 6.6, st.speed) * w;
    for (const h of hands) { const s = h.s, sw = Math.sin(ph) * s * S.amp, q = Math.sin(t * 1.3 + s * .7);
      // on foot
      const X = lerp(.245, .235 - .05 * Math.max(0, sw), run), Y = lerp(-.70 + .05 * Math.abs(sw), -.40 + .10 * sw, run), Z = lerp(.14 + .22 * sw, .33 + .17 * sw, run); hp.set(p.x - cy * s * X + sy * Z, E.pos.y + Y, p.z + sy * s * X + cy * Z); const fy = lerp(-1, .28 + .35 * sw, run), fz = lerp(.22, .9, run); hf.set(sy * fz + cy * s * .10, fy, cy * fz - sy * s * .10); hu.set(-cy * s, lerp(0, .25, run), sy * s);
      h.p.copy(hp); h.f.copy(hf).normalize(); h.u.copy(hu).normalize();
      // in the water, in the air
      const k = 1 - w; if (k > .001) { const F = clamp((S.fly + S.air) / (S.fly + S.air + S.swim + .001)), sx = clamp((cr(0) - .105) / .32), ax = lerp(lerp(.30 + .05 * q, cr(0), R), .43 + .02 * q, F), ay = lerp(lerp(-.27 + .025 * Math.sin(t * 1.7 + s), cr(1), R), -.255 + .016 * Math.sin(t * 2.3 + s), F), az = lerp(lerp(.45, cr(2), R), .47, F) + .02;
        hp.copy(E.pos).addScaledVector(E.r, s * ax).addScaledVector(E.u, ay).addScaledVector(E.f, az); hf.copy(E.f).addScaledVector(E.r, s * lerp(lerp(.0, .55 * sx - .15, R), .42, F)).addScaledVector(E.u, lerp(.10, .22 + .04 * q, F)).normalize(); hu.copy(E.u).addScaledVector(E.r, -s * lerp(.55 * sx * R, .12, F)).addScaledVector(E.f, -.35 * sx * R * (1 - F)); h.p.lerp(hp, k); h.f.lerp(hf, k).normalize(); h.u.lerp(hu, k); }
      hx.crossVectors(h.u, h.f).normalize(); h.u.crossVectors(h.f, hx).normalize(); const mir = hx.dot(E.r) * s > 0 ? 1 : 1; void mir; // the thumb points inwards: mirrored for one hand
      hm.makeBasis(hx.multiplyScalar(s), h.u, h.f).setPosition(h.p); h.m.matrixAutoUpdate = false; h.m.matrix.copy(hm); if (h.held) { h.held = false; h.m.geometry = open ? gOpen : gLoose; } }
    Hand.place(hands, E, dt); if (Hand.any) mHand.uniforms.uShow.value = 1;
  }

  // gloves for the figure: the same two hands, worn at the wrists
  const mGl = Hands.mat(); mGl.uniforms.uCut.value = .028; const gl = ['L', 'R'].map((k, i) => { const m = new THREE.Mesh(gLoose, mGl); m.frustumCulled = false; m.layers.set(1); m.renderOrder = 2; m.matrixAutoUpdate = false; mesh.add(m); return { k, s: i ? 1 : -1, m }; });
  const Bm = new Matrix4(), Mx = new Matrix4(), e = new THREE.Euler(), q = new Quaternion(), v = V3(), w = V3(), v2 = V3(), one = V3(1, 1, 1), wind = V3(), vel = V3(), last = V3(), headAt = V3(0, -9999, 0); let ph = 0, own = 0, fresh = true;
  const S = { amp: 0, swim: 0, fly: 0, air: 0, gnd: 1, run: 0, dir: 0, crouch: 0, cv: 0, idle: 0, look: 0, nod: 0, lean: 0, side: 0, vy: 0, was: 1, turn: 0, sit: 0 };
  // turn a joint about its own place: parent, where, then x (bend), y (turn), z (sideways)
  const bone = (k, parent, x, y, z, ax, ay = 0, az = 0, o = 'YXZ') => { e.set(ax, ay, az, o); q.setFromEuler(e); Mx.compose(v.set(x, y, z), q, one); return B_[k].multiplyMatrices(parent, Mx); };
  const about = (m, x, y, z, ax, ay, az) => { m.multiply(Mx.makeTranslation(x, y, z)); m.multiply(Mx.makeRotationFromEuler(e.set(ax, ay, az, 'YXZ'))); m.multiply(Mx.makeTranslation(-x, -y, -z)); };
  // how far one full stride (two steps) carries at a speed
  const stride = s => clamp(1.36 * Math.pow(Math.max(s, .01) / 1.3, .56), .30, 3.6);
  // the walk and the run, one leg. t: 0 heel lands .. 1 heel lands again. A planted foot stays where it was put; the leg is bent to reach it
  const legOf = { z: 0, y: 0, f: 0, toe: 0 };
  function footAt(t, St, am, run, o) {
    const dt = lerp(.61, .30, run), A = Math.min(1, am * 1.3), rs = lerp(.225, .115, run) + .02 * run; let z, y = 0, f = 0, toe = 0; const reach = St * rs, back = reach - St * dt;
    if (t < dt) { const u = t / dt; z = reach - St * t; f = lerp(.30, .06, run) * (1 - sstep(0, .16, u)) * A; const h = sstep(.52, 1, u); f -= lerp(.62, .72, run) * h * h * A; toe = Math.max(0, -f) * .92; }
    else { const u = (t - dt) / (1 - dt), k = u * u * (3 - 2 * u), v0 = -St * (1 - dt); const h00 = 1 - k, h10 = u * (1 - u) * (1 - u), h11 = u * u * (u - 1); z = back * h00 + reach * k + v0 * h10 * lerp(.55, .42, run) + v0 * h11 * lerp(.55, .30, run); y = A * lerp(.062, lerp(.30, .46, clamp(run * 1.2 - .2)), run) * 6.75 * u * (1 - u) * (1 - u); const p0 = lerp(-.62, -.72, run) * A; f = lerp(p0, lerp(.30, .06, run) * A, sstep(.25, .92, u)) - run * .55 * A * Math.sin(Math.PI * clamp(u * 1.35)) * (1 - u); toe = Math.max(0, -p0) * .92 * (1 - sstep(0, .22, u)); }
    // the ankle, when the foot rolls over heel or ball
    const px = f > 0 ? -.05 : D.ball, py = f > 0 ? 0 : 0, c = Math.cos(f), s = Math.sin(f); o.z = z + px - (px * c + (D.ank - py) * s); o.y = y + D.ank - (0) + (0 - px * s) + (D.ank * c - D.ank); o.f = f; o.toe = toe; return o;
  }
  // hand: thumb forward, back of the hand outwards, fingers down the arm
  const HM = { L: new Matrix4().makeBasis(V3(0, 0, 1), V3(-1, 0, 0), V3(0, -1, 0)), R: new Matrix4().makeBasis(V3(0, 0, 1), V3(1, 0, 0), V3(0, -1, 0)) };
  const hand = (k, s, ax, ay, az) => { bone('hand' + k, B_['fore' + k], 0, -D.fore - .004, 0, ax, ay, az); };
  // where the shoes touch, the ground is darker: one soft patch under each sole and a wide faint one under the body
  const spots = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { k: u(0) }, vertexShader: 'varying vec2 q;void main(){q=position.xz*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;varying vec2 q;void main(){float r=1.-min(1.,dot(q,q));gl_FragColor=vec4(.004,.004,.010,k*r*r);}' })); m.layers.set(2); m.frustumCulled = false; m.renderOrder = 1; m.matrixAutoUpdate = false; m.visible = false; scene.add(m); return m; }), sG = { n: V3() }, sX = V3(), sZ = V3(), sP = V3(), sM = V3();
  function tread(on) { sM.set(0, 0, 0); let low = 0; for (let i = 0; i < 3; i++) { const m = spots[i]; if (!on) { m.visible = false; continue; }
      if (i < 2) { const B = B_[i ? 'footR' : 'footL']; sP.set(0, -D.ank, .055).applyMatrix4(B); sM.addScaledVector(sP, .5); sZ.set(0, 0, 1).transformDirection(B); } else { sP.copy(sM); sZ.set(0, 0, 1).transformDirection(Bm); }
      const g = groundAt(sP.x, sP.y + .3, sP.z, .3, sG), h = Math.max(0, sP.y - g.y), k = i < 2 ? clamp(1 - h / .16) : low; if (i < 2) low = Math.max(low, k); m.material.uniforms.k.value = uK.value * k * (i < 2 ? .86 : .42); m.visible = k > .01; if (!m.visible) continue;
      const n = g.n; sZ.addScaledVector(n, -sZ.dot(n)).normalize(); sX.crossVectors(n, sZ); m.matrix.makeBasis(sX.multiplyScalar(i < 2 ? .22 + h : .95), n, sZ.multiplyScalar(i < 2 ? .46 + h : 1.05)).setPosition(sP.x, g.y + .008, sP.z); m.matrixWorld.copy(m.matrix); } }
  function flesh() { F_.pose(); for (const g of gl) { g.m.matrix.multiplyMatrices(B_['hand' + g.k], HM[g.k]); } headAt.set(0, 1.66, 0).applyMatrix4(B_.head); }
  return {
    mesh, rig, S, stride, fig: F_, gl, gMat: Hands.mat, bones: B_, headAt, get phase() { return ph; }, get inside() { return own > .5; },
    snap() { show = 1; F_.reset(); fresh = true; }, see(k) { uK.value = k; }, own(k) { own = k; }, eye(p, r, u, f) { E.pos.copy(p); E.r.copy(r); E.u.copy(u); E.f.copy(f); }, warp() { F_.reset(); }, shift(fn) { F_.shift(fn); fn(headAt); },
    // who is on screen this frame: the hands or the figure, never both
    dress() { const d = P.mode === 'drive' || P.mode === 'plane', out = d ? Cam.view !== 1 || Game.state === 'photo' && camera.position.distanceToSquared(headAt) > .3 : own < .5; mesh.visible = out && uK.value > .02; F_.tails.visible = !d; rig.visible = !out && !d; tread(mesh.visible && P.mode === 'walk' && !(P.wade > 0)); mGl.uniforms.uShow.value = uK.value; },
    repose() { if (this.last) { this.update(.002, ...this.last); for (let i = 0; i < 60; i++) F_.ends(1 / 60, wind, 6, U.uTime.value + i / 60); } },
    // sitting in a car: hull is the car's frame, a and b where the hands are
    sit(M, seat, hL, hR, eye, foot = .30) { // the head goes where the driver's eyes are, under the roof of whatever car this is; the back leans as far as the seat asks
      const L = Math.asin(clamp((seat.z - eye.z) / .615, .17, .50)); seat.set(eye.x, eye.y - .125 - .615 * Math.cos(L), eye.z + .615 * Math.sin(L));
      Bm.copy(M).multiply(Mx.makeTranslation(seat.x, seat.y, seat.z)); const pel = B_.pelvis.copy(Bm); pel.multiply(Mx.makeRotationFromEuler(e.set(-L - .12, 0, 0, 'YXZ'))).multiply(Mx.makeTranslation(0, -.915, 0)); B_.chest.copy(Bm).multiply(Mx.makeRotationFromEuler(e.set(-L, 0, 0, 'YXZ'))).multiply(Mx.makeTranslation(0, -.915, 0)); B_.head.copy(B_.chest); about(B_.head, 0, 1.53, 0, L + .04, 0, 0);
      for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R'; v.set(s * D.sx, D.sy, D.sz).applyMatrix4(B_.chest); w.copy(s < 0 ? hL : hR).applyMatrix4(M); limb(B_['arm' + k], B_['fore' + k], v, w, D.arm, D.fore + .07, v2.set(s * .5, -1, -.15).transformDirection(M), true); hand(k, s, -.25, s * .5, 0);
        v.set(s * .085, .02, .05).applyMatrix4(Bm); w.set(seat.x + s * .12, foot, seat.z + .72).applyMatrix4(M); limb(B_['thigh' + k], B_['shin' + k], v, w, D.thigh, D.shin, v2.set(s * .15, 1, .2).transformDirection(M)); bone('foot' + k, B_['shin' + k], 0, -D.shin, 0, -.15); bone('toe' + k, B_['foot' + k], 0, .012 - D.ank, D.ball, 0); }
      flesh(); fresh = true;
    },
    // p: feet, st: {speed, mode, grounded, under, reach, yaw, pitch, roll, turn}
    update(dt, p, st) {
      this.last = [p.clone(), { ...st }]; dt = clamp(dt, .002, .033); const t = U.uTime.value;
      const walk = st.mode === 'walk' && st.grounded ? 1 : 0, sp = st.speed;
      S.amp = damp(S.amp, walk ? clamp(sp / 5.5, 0, 1.15) : 0, 9, dt); S.swim = damp(S.swim, st.mode === 'swim' ? 1 : 0, 3.2, dt); S.fly = damp(S.fly, st.mode === 'fly' ? clamp(.25 + sp / 16) : 0, 3, dt); S.air = damp(S.air, st.mode === 'walk' && !st.grounded ? 1 : 0, 6, dt);
      if (own > .5 && !this.both) { ph += dt * (walk ? 2.1 + sp * 1.42 : st.mode === 'swim' ? 2.2 + sp * .55 : 1.2); drawHands(p, st, t, dt); return; }
      const G = S.gnd = damp(S.gnd, walk, walk ? 14 : 9, dt), St = stride(sp), run = S.run = damp(S.run, walk * sstep(1.7, 3.5, sp), 6, dt), am = S.am = damp(S.am || 0, walk ? clamp(sp / 1.2) : 0, 9, dt);
      // the feet and the sound of the feet keep the same time
      if (walk && sp > .15) { ph += sp / St * TAU * dt; const L = lerp(.72, 1.25, clamp((sp - 2) / 5)), want = (clamp(P.stepD / (P.stepL || L)) + (P.foot > 0 ? 0 : 1)) * Math.PI; ph += clamp(wrapPi(want - ph), -1, 1) * 2.5 * dt; } else ph += dt * (st.mode === 'swim' ? 2.2 + sp * .55 : walk ? 0 : 1.2);
      if (ph > 1e3) ph -= TAU * 150;
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), vf = P.vel.x * sy + P.vel.z * cy, vs = P.vel.x * cy - P.vel.z * sy; if (walk && sp > .3) S.dir += wrapPi(Math.atan2(vs, vf) - S.dir) * (1 - Math.exp(-10 * dt)); const dz = Math.cos(S.dir), dx = Math.sin(S.dir);
      // a landing bends the knees
      if (walk && !S.was) S.cv -= clamp(-S.vy / 7, .15, 1.1) * 1.9; if (!walk) S.vy = P.vel.y; S.was = walk; S.cv += (-S.crouch * 130 - S.cv * 15) * dt; S.crouch = clamp(S.crouch + S.cv * dt, -.30, .03);
      const acc = clamp((vf - S.lean) * 5, -3, 3); S.lean = damp(S.lean, vf, 5, dt); const idle = 1 - am, br = Math.sin(t * 1.5), wt_ = Math.sin(t * .31) + .5 * Math.sin(t * .17 + 1); S.look = damp(S.look, idle * (noise2(t * .11, 5) - .5) * 1.1, 1.5, dt); S.nod = damp(S.nod, idle * (noise2(t * .13, 15) - .5) * .35, 1.5, dt);
      const cp = Math.cos(ph), snp = Math.sin(ph), c2 = Math.cos(2 * ph);
      // hips: over the standing leg, highest there when walking, lowest there when running
      const hipX = G * (am * (1 - run * .6) * .020 * Math.sin(ph - .3) + idle * .020 * wt_), hipY = G * (lerp(-.016 - .006 * am - .012 * am * c2, -.058 + .032 * Math.cos(2 * ph - 1.75), run) * am - idle * .010 + S.crouch), B = B_.pelvis, tilt = lerp(st.pitch, 0, G);
      B.makeTranslation(p.x, p.y, p.z); B.multiply(Mx.makeRotationY(st.yaw)); B.multiply(Mx.makeTranslation(hipX, D.hy + hipY, 0)); e.set(tilt, 0, st.roll * (1 - G), 'YXZ'); B.multiply(Mx.makeRotationFromEuler(e)); B.multiply(Mx.makeTranslation(0, -D.hy, 0));
      const F = S.fly, W = S.swim, FW = clamp(F + W), leanF = G * (.02 * am + run * (.10 + .012 * sp) + acc * .035), tw = G * am * lerp(.085, .17, run) * cp, hr = G * am * lerp(.03, .05, run) * snp; Bm.copy(B); // the frame the legs hang in
      about(B, 0, D.hy, 0, leanF * .45, -tw * .8, -hr - G * idle * .035 * wt_);
      const C = B_.chest.copy(B); about(C, 0, 1.06, 0, leanF * .75 + br * .008 + S.air * .10 - FW * .10 * (1 - F * .6), tw * 2.1, hr * 1.4 + G * idle * .05 * wt_ + st.roll * FW * .10);
      const gaze = st.mode === 'walk' ? -leanF * .85 + S.nod + .02 - S.crouch * .5 : clamp(-st.pitch * .62, -.95, .35) + .05, hd = B_.head.copy(C); about(hd, 0, 1.50, -.008, gaze * .4, 0, 0); about(hd, 0, 1.56, 0, gaze * .6, clamp(st.turn * 1.2, -.8, .8) - tw * 1.2 + S.look, -G * idle * .02 * wt_);
      const stroke = Math.sin(ph * .8), str2 = Math.cos(ph * .8), FR = F / (F + W + .001), fl = Math.sin(t * 5.1) * .02 * F;
      for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R';
        // arms: against the legs; bent when running
        const sw = s * cp * am, shX = lerp(-.04 - sw * .42, .16 - sw * lerp(.50, .82, clamp(sp / 7)), run), elb = lerp(.16 + .05 * br * idle + am * (.16 - .16 * sw), 1.52 - .30 * sw, run), abd = lerp(.085 + .015 * idle, .25, run), tIn = lerp(.10, .30 + .30 * sw, run);
        const aX = lerp(lerp(shX, -.30 + stroke * .10, S.air), lerp(lerp(-1.35 + stroke * .12, -2.12 + stroke * .52, st.reach), -2.35 + .06 * Math.sin(t * 1.1 + s) + fl, FR), FW), aZ = lerp(lerp(s * (abd + .012 * br), s * .75, S.air), s * lerp(lerp(.16 + .10 * str2, .30 + .42 * str2, st.reach), .62 + .05 * Math.sin(t * 2.1 + s), FR), FW), aY = lerp(-s * tIn * .35, 0, FW);
        bone('arm' + k, C, s * D.sx, D.sy, D.sz, aX, aY, aZ); bone('fore' + k, B_['arm' + k], 0, -D.arm, 0, -lerp(lerp(elb, .55, S.air), lerp(.30 + .15 * str2, .16, FR), FW), -s * lerp(tIn, 1.2, FW), 0); hand(k, s, lerp(-.05, -.12 + fl * 2, FW), s * lerp(.12, -.3, FW), -s * .06 * (1 - FW));
        // legs: on the ground from where the foot is, elsewhere from the swing of the hip
        const u = ((ph / TAU + (s < 0 ? 0 : .5)) % 1 + 1) % 1, o = footAt(u, St * am, am, run, legOf), wide = s * lerp(lerp(.026, .012, am), -.028, run) + s * .0, stz = idle * s * .035;
        const z = o.z * dz + stz, xo = o.z * dx + wide - hipX, yo = o.y - (D.hy + hipY), dl = Math.hypot(z, xo, yo), Lm = (D.thigh + D.shin) * .9985, L = Math.min(dl, Lm), pr = Math.hypot(xo, yo), rz = Math.atan2(xo, -yo), kn = Math.PI - Math.acos(clamp((D.thigh ** 2 + D.shin ** 2 - L * L) / (2 * D.thigh * D.shin), -1, 1)), bt = Math.acos(clamp((D.thigh ** 2 + L * L - D.shin ** 2) / (2 * D.thigh * L), -1, 1)), a = Math.atan2(z, pr) + bt;
        const kick = Math.sin(ph * 1.7 + (s > 0 ? Math.PI : 0)), tX = lerp(lerp(.30, s > 0 ? .95 : .10, S.air), .06 + kick * .34 * W - (s > 0 ? .02 : .10) * F, FW), kX = lerp(s > 0 ? 1.25 : .60, .18 + .22 * W * (1 - kick) + (s > 0 ? .06 : .34) * F, FW), fX = lerp(-.55, -1.05, FW);
        const th = lerp(tX, a, G), kk = lerp(kX, kn, G), ft = lerp(fX, o.f - (a - kn), G); const out = s * lerp(.03, .10 * idle + .05, G);
        bone('thigh' + k, Bm, s * D.hx, D.hy, 0, -th, out * .5 * G, rz * G + s * .03 * (1 - G), 'ZXY'); bone('shin' + k, B_['thigh' + k], 0, -D.thigh, 0, kk); bone('foot' + k, B_['shin' + k], 0, -D.shin, 0, -ft, out, -rz * G * .8); bone('toe' + k, B_['foot' + k], 0, .012 - D.ank, D.ball, -o.toe * G); }
      flesh(); if (own > .5) drawHands(p, st, t, dt);
      const gust = st.under ? .25 : 1; if (st.wind) wind.set(st.wind.x * gust, st.wind.y || 0, st.wind.z * gust); else wind.set(0, 0, 0); if (fresh) { F_.reset(); fresh = false; for (let i = 0; i < 50; i++) F_.ends(1 / 60, wind, 6, t - 1 + i / 60); } F_.ends(dt, wind, st.under ? .5 : spaceG(p.y) * lerp(6.5, 1.6, clamp(S.fly)), t);
    },
  };
  // two bones from a to b, bent towards pole; each points down its own -y
  function limb(m0, m1, a, b, L0, L1, pole, arm) { const d = new THREE.Vector3().subVectors(b, a); let L = d.length(); const M = (L0 + L1) * .998; if (L > M) L = M; d.normalize(); const x = (L0 * L0 - L1 * L1 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, L0 * L0 - x * x)); pole.addScaledVector(d, -pole.dot(d)).normalize(); const k = V3().copy(a).addScaledVector(d, x).addScaledVector(pole, h), end = V3().copy(a).addScaledVector(d, L); for (const [m, p0, p1] of [[m0, a, k], [m1, k, end]]) { const y = V3().subVectors(p0, p1).normalize(), z = V3().copy(pole).multiplyScalar(arm ? -1 : 1); z.addScaledVector(y, -z.dot(y)).normalize(); const X = V3().crossVectors(y, z); m.makeBasis(X, y, z).setPosition(p0); } }
})();
