// ---------- what the dream does when nobody is watching ----------
const Dream = (() => {
  const r = rng(5150), a = V3(), b = V3(), f = V3(), city = SITE.konbini[0];
  // is a sphere anywhere on screen?
  const inView = (x, y, z, rad = 0) => { a.set(x - camera.position.x, y - camera.position.y, z - camera.position.z); const l = a.length(); if (l < rad + .5) return true; const t = Math.tan(camera.fov * Math.PI / 360), half = Math.atan(t * Math.hypot(1, camera.aspect)); return Math.acos(clamp(a.dot(f) / l, -1, 1)) < half + Math.asin(Math.min(1, rad / l)) + .06; };

  // ---- streets folding up into the sky
  // Out of sight it is simply done; but whoever goes on looking sees the whole street rise, slowly and complete
  const fold = { v: 0, want: 0, t: 0, eye: 0 }, FP = new THREE.Vector4(), VP = new Matrix4();
  function foldSeen() { VP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); const cz = camera.position.z; for (const e of [U.uFold.value, fold.want]) for (const x of [-272, -300, -340, -390, -450, -540, -700, -900, -1250]) for (const dz of [-1200, -600, -300, -140, -50, 0, 50, 140, 300, 600, 1200]) for (const y of [4, 30]) { Folded.at(x, y, cz + dz, a, e); FP.set(a.x, a.y, a.z, 1).applyMatrix4(VP); if (FP.w > 0 && Math.abs(FP.x) < FP.w * 1.12 && Math.abs(FP.y) < FP.w * 1.12) return true; } return false; }
  function folding(dt) {
    const c = P.pos, here = c.x < -100 && c.y < 90 && spaceAt(c.y) < .1; fold.t += here ? dt : 0;
    if (!fold.want && here && c.x > -205 && fold.t > 26) { fold.want = 1; fold.t = 0; } if (fold.want && (fold.t > 95 || !here)) { fold.want = 0; fold.t = 0; } const near = c.x < -205 && c.x + Math.min(0, P.vel.x) * 3 < -230; if (near) { if (fold.v > 0) fold.want = 0; fold.t = 0; }
    if (fold.v !== fold.want) { const seen = foldSeen(); fold.eye = seen ? fold.eye + dt : 0; if (!seen) fold.v = fold.want; else if (near) fold.v = Math.max(0, fold.v - dt * .32); else if (fold.eye > 2.5 || fold.v > 0 && fold.v < 1) fold.v = fold.want ? Math.min(1, fold.v + dt / 7.5) : Math.max(0, fold.v - dt / 7.5); } else fold.eye = 0;
    U.uFold.value = fold.v * fold.v * (3 - 2 * fold.v); Folded.sync();
  }
  // ---- rain that falls upward: it is only ever already falling when you turn round
  const rain = { on: false, v: -.62, ph: 0, force: 0, t: 8, s: Motes.un.uSect.value, amt: 0 };
  function raining(dt) {
    const c = P.pos, ok = c.y < 70 && U.uUnder.value < .5 && P.inKon < 0 && c.x < 30 && (TOD.wk > .5 || Clock.over === null); rain.t -= ok || rain.on ? dt : 0; if (rain.t < 0) { rain.on = !rain.on; rain.t = rain.on ? 48 : 70 + r() * 50; }
    const az = Math.atan2(f.z, f.x), half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + Math.PI / 8 + .05, steep = Math.abs(f.y) > .72; let n = 0;
    for (let i = 0; i < 8; i++) { const s = (i + .5) / 8 * TAU - Math.PI; if (!steep && Math.abs(wrapPi(s - az)) > half) rain.s[i] = rain.on && ok ? 1 : 0; n += rain.s[i]; } if (!ok && !rain.on) for (let i = 0; i < 8; i++) rain.s[i] = Math.max(0, rain.s[i] - dt * .5);
    if (TOD.wk > .5) { const f = store.s.sky === 'rain' && ok && !tunAt(c.x, c.y, c.z) ? 1 : 0; rain.on = false; rain.t = 40; rain.v = 1; n = 8 * f; for (let i = 0; i < 8; i++) rain.s[i] = f; } else if (rain.v === 1 && Game.state === 'play' && !Opening.on) rain.v = -.62; if (rain.force) { n = 8; for (let i = 0; i < 8; i++) rain.s[i] = 1; } rain.ph += rain.v * dt * Signs.world;
    rain.amt = n / 8; Motes.un.uRain.value = n > .01 ? 1 : 0; Motes.un.uCab.value = (P.mode === 'drive' || P.mode === 'plane') && Cam.view === 1 && Game.state !== 'photo' ? 1 : 0; Motes.un.uRainV.value = rain.ph;
  }
  // ---- the moon, come down to rest on the sea
  const MP = V3(300, 41, -455), MR = 62, moon = new THREE.Mesh(new THREE.SphereGeometry(MR, 72, 48), mkMat({ vs: 'varying vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(position);gl_Position=projectionMatrix*viewMatrix*w;}',
    fs: `varying vec3 vP,vN;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);vec3 w=abs(N);w/=w.x+w.y+w.z;w=pow(w,vec3(4.));w/=w.x+w.y+w.z;const mat3 RT=mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60);vec3 Q=RT*N*.23+.37,Q2=RT*N.zxy*.61+.13;float n=texture(uNoise,Q.zy).a*w.x+texture(uNoise,Q.xz).a*w.y+texture(uNoise,Q.xy).a*w.z;float m=texture(uNoise,Q2.zy).r*w.x+texture(uNoise,Q2.xz).r*w.y+texture(uNoise,Q2.xy).r*w.z;float rim=max(dot(N,V),0.);
    vec3 c=mix(vec3(.72,.68,.66),vec3(1.,.95,.86),n*.6+m*.4)*(.80+.30*m)*(.50+.50*pow(rim,.55));c*=.92+.10*ss(.35,.65,m);float wl=ss(7.,-1.,vP.y);c=mix(c,c*vec3(.75,.95,1.05),wl*.5); if(uUnder>.5||vP.y<-1.)c=atmos(c*.8,vP); else c=mix(c,skyLo(normalize(vP-cameraPosition)),.16+.10*uNight); gl_FragColor=vec4(c,1.);}` }));
  moon.position.copy(MP); moon.visible = false; scene.add(moon); const ms = { t: 0 };
  function mooning(dt) {
    const c = P.pos, ok = c.x > -95 && c.y < 160; ms.t += dt; if (moon.visible === false) { if (!ok) ms.t = Math.min(ms.t, 4); if (ms.t > 22 && ok && !inView(MP.x, MP.y, MP.z, MR + 8)) { moon.visible = true; ms.t = 0; } } else if (ms.t > 80 && !inView(MP.x, MP.y, MP.z, MR + 8)) { moon.visible = false; ms.t = -30; }
    if (moon.visible) { a.copy(c).sub(MP); const d = a.length(), R = MR + (P.mode === 'drive' ? 2 : .6); if (d < R) { a.multiplyScalar(1 / d); const o = P.mode === 'drive' ? Car : P; o.pos.addScaledVector(a, R - d); const v = o.vel.dot(a); if (v < 0) o.vel.addScaledVector(a, -v); } }
  }
  // ---- one shop, three places. The windows must be out of sight for the outside to change.
  const shop = { t: 0, was: -1, n: 0, go: -1 };
  function shopping(dt) {
    const i = P.inKon; if (i < 0 || P.mode === 'drive') { shop.t = 0; shop.go = -1; return; } if (shop.go < 0) { shop.go = shop.n === 0 || r() < .7 ? (i + 1 + (r() < .5 ? 1 : 0)) % 3 : i; } shop.t += dt; if (shop.t < 4 || shop.go === i || konInside(camera.position) !== i) return;
    const k = SITE.konbini[i]; for (let x = -9; x <= 9; x += 3) for (const y of [.3, 1.6, 2.9]) if (inView(k.x + x, k.y + y, k.z + 6, .7)) return;
    if (Konbini.doors[i].open > .02) return; const d = V3().subVectors(SITE.konbini[shop.go], k), mv = q => q.add(d); mv(P.pos); mv(P.prev); mv(Cam.pos); mv(Cam.focus); mv(camera.position); Dreamer.warp(mv); Fx.warp(mv); cubeFace = -6; P.inKon = shop.go; shop.n++; Signs.see('shop'); shop.t = -9; shop.go = P.inKon; Snd.moved();
  }
  // ---- the last train, empty and lit
  const train = (() => {
    const g = new Geo(), L = 19.4, y = CITY_Y + .22; for (let c = 0; c < 3; c++) { const z0 = c * (L + .7), z1 = z0 + L, zc = (z0 + z1) / 2; g.m(.62, .64, .66, { me: .75, ro: .30 }).box(-1.42, y + .82, z0, 1.42, y + 3.0, z1).box(-1.34, y + 3.0, z0 + .05, 1.34, y + 3.22, z1 - .05).box(-1.10, y + 3.22, z0 + .1, 1.10, y + 3.36, z1 - .1);
      g.m(.05, .30, .34, { ro: .35 }).box(-1.432, y + 1.12, z0 + .02, 1.432, y + 1.42, z1 - .02, 'ew'); g.m(.86, .34, .22, { ro: .35 }).box(-1.434, y + 1.42, z0 + .02, 1.434, y + 1.50, z1 - .02, 'ew'); g.m(.16, .16, .17, { ro: .8 }).box(-1.2, y + .45, z0 + .6, 1.2, y + .82, z1 - .6); for (const zz of [z0 + 3, z1 - 3]) { g.m(.10, .10, .11, { me: .4 }).box(-1.1, y + .2, zz - 1.5, 1.1, y + .55, zz + 1.5); for (const w of [-1, 1]) for (const s of [-.55, .55]) g.m(.30, .29, .28, { me: .9, ro: .3 }).cyl(s, y + .40, zz + w * 1.0, .40, .40, .12, 18, true, 'x'); }
      for (let k = 0; k < 9; k++) { const w0 = z0 + .95 + k * 2.0, door = k % 3 === 1; g.m(1, .90, .72, { t: T_.neon, em: .95, seed: .2 }).box(-1.437, y + (door ? 1.55 : 1.72), w0 + (door ? .28 : .05), 1.437, y + 2.62, w0 + (door ? 1.32 : 1.62), 'ew'); g.m(.30, .31, .33, { me: .6, ro: .4 }); if (door) for (const e of [.2, .80, 1.40]) g.box(-1.442, y + .9, w0 + e - .02, 1.442, y + 2.75, w0 + e + .02, 'ew'); else for (const e of [.85]) g.box(-1.442, y + 1.72, w0 + e - .02, 1.442, y + 2.62, w0 + e + .02, 'ew'); }
      for (const zz of [zc - 5, zc + 5]) g.m(.44, .45, .47, { ro: .6 }).box(-.85, y + 3.36, zz - 1.5, .85, y + 3.66, zz + 1.5); }
    const Z1 = 3 * L + 1.4; for (const [z, s] of [[0, -1], [Z1, 1]]) { const d = z + s * .04; g.m(.08, .10, .14, { ro: .08 }).box(-1.25, y + 1.7, Math.min(z, d), 1.25, y + 2.85, Math.max(z, d)); g.m(1, .93, .78, { t: T_.neon, em: s < 0 ? 4 : .2, seed: .2 }).box(-1.05, y + 1.16, Math.min(z, d) - .01, 1.05, y + 1.22, Math.max(z, d) + .01); if (s > 0) g.m(1, .08, .05, { t: T_.neon, em: 3, seed: .2 }).box(-1.05, y + 1.05, d - .01, 1.05, y + 1.09, d + .012); }
    const m = new THREE.Mesh(g.build(), builtMat); m.frustumCulled = false; m.visible = false; m.position.x = -242 - 2.1; scene.add(m); caster(m); return { m, z: 0, on: false, t: 24, len: Z1, v: 17.5, pos: V3() };
  })();
  function training(dt) {
    const T = train, near = P.pos.x < -60 && P.pos.y < 200; T.t -= dt; if (!T.on) { if (T.t < 0 && near) { T.on = true; T.z = 392; T.m.visible = true; } } else { T.z -= T.v * dt; if (T.z < -470) { T.on = false; T.m.visible = false; T.t = 45 + r() * 40; } }
    T.m.position.z = T.z; T.pos.set(-244.1, CITY_Y + 1.6, clamp(P.pos.z, T.z, T.z + T.len)); U.uTrain.value = damp(U.uTrain.value, T.on && T.z < 330 && T.z > -400 ? 1 : 0, 6, dt);
    if (T.on) { const o = P.mode === 'drive' ? Car : P, hw = P.mode === 'drive' ? 2.5 : 1.8, dx = o.pos.x + 244.1; if (Math.abs(dx) < hw && o.pos.z > T.z - 1.2 && o.pos.z < T.z + T.len + 1 && o.pos.y < CITY_Y + 3.7) { o.pos.x = -244.1 + Math.sign(dx || 1) * hw; o.vel.x = Math.sign(dx || 1) * Math.max(2.5, Math.abs(o.vel.x)); } }
  }
  // ---- breath from under the street
  let st = 0; function steaming(dt) { if (U.uNight.value < .3) return; st += dt; if (st < .11) return; st = 0; for (const v of vents) if (v.distanceToSquared(camera.position) < 55 * 55 && Math.random() < .55) Fx.spawn(0, v.x + (Math.random() - .5) * .3, v.y, v.z + (Math.random() - .5) * .3, .10 + Math.random() * .2, .65 + Math.random() * .5, (Math.random() - .5) * .2, .16, .42, 2.2 + Math.random() * 1.6, .85, .85, .9, .10, .35, -.12); }

  // ---- twelve memories
  const roof = rooftops.filter(q => q[0] > -250 && q[0] < -112).sort((p, q) => q[1] - p[1])[0], at = (x, z, h) => V3(x, terrainY(x, z) + h, z), Rd = (k, side, up) => { const i = Math.round(k) % Road.N; return Road.P[i].clone().addScaledVector(Road.R[i], side).addScaledVector(Road.Up[i], up); };
  const cloudI = (() => { let i = Road.iUp; while (Road.P[i].y < 243) i++; return i; })(), far = islands.filter(i => i.r < 45 && Math.hypot(i.x - SITE.konbini[2].x, i.z - SITE.konbini[2].z) > 60).sort((p, q) => q.y - p.y)[0], tr = Trees.reduce((m, t) => t[1] > m[1] ? t : m);
  const spots = [
    V3(roof[0] - Math.sin(roof[3]) * roof[5] * .5, roof[1] + 1.5, roof[2] - Math.cos(roof[3]) * roof[5] * .5), at(coast(28) + 108, 28, 3.0), Rd(cloudI, 0, 1.6), at(coast(-60) + 262, -60, 8), V3(city.x - 4, city.y + 1.35, city.z - 3.75), V3(tr[0] + 2.2, tr[1] + 1.5, tr[2] + 1.8),
    V3(trenchX(12), -192, 12), Scenic.pools[1].clone().add(V3(0, 1.1, 0)), V3(far.x, far.f(far.x, far.z) + 1.8, far.z), Rd(lerp(Road.iSp0, Road.iSp1, .72), 21, 7), at(471, 42, 2.4), at(coast(-205) - 53, -205, 1.5),
  ];
  const hues = [[.35, 1, .72], [1, .45, .42], [1, .74, .62], [1, .78, .28], [1, .60, .25], [1, .55, .70], [.50, .80, 1], [.15, .75, 1], [.85, .88, 1], [1, .68, .32], [.72, .92, 1], [.85, .50, 1]];
  const found = spots.map((_, i) => store.mem.includes(i)); found.forEach((v, i) => { if (v) U.uMem.value[i] = 1; });
  const orbG = new THREE.InstancedBufferGeometry(); orbG.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); orbG.setIndex([0, 1, 2, 0, 2, 3]); const oP = new THREE.InstancedBufferAttribute(new Float32Array(48), 4), oC = new THREE.InstancedBufferAttribute(new Float32Array(48), 4); spots.forEach((s, i) => { oP.setXYZW(i, s.x, s.y, s.z, found[i] ? 0 : 1); oC.setXYZW(i, ...hues[i], i * 1.7); }); orbG.setAttribute('aP', oP); orbG.setAttribute('aC', oC); orbG.instanceCount = 12;
  const orbs = new THREE.Mesh(orbG, mkMat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vs: 'attribute vec4 aP,aC;varying vec2 q;varying vec4 vC;varying vec3 vP;varying float vK;void main(){q=position.xy;vC=aC;vK=aP.w;vec3 c=aP.xyz+vec3(0.,.14*sin(uTime*.9+aC.w),0.);float d=distance(c,cameraPosition);vP=c;vec4 v=viewMatrix*vec4(c,1.);v.xy+=q*(.95+d*.022)*step(.001,aP.w)*(2.-aP.w);gl_Position=projectionMatrix*v;}',
    fs: `varying vec2 q;varying vec4 vC;varying vec3 vP;varying float vK;void main(){float r=length(q);if(r>1.)discard;float d=distance(vP,cameraPosition),t=uTime*.35+vC.w,an=atan(q.y,q.x);float pet=.5+.5*sin(an*6.+t*2.+sin(r*9.-uTime*1.3));float core=exp(-r*r*220.)*3.2,halo=exp(-r*5.2)*.55*ss(1.,.55,r),pl=exp(-pow((r-.20-.05*pet)*22.,2.))*.55*pet;vec3 c=mix(vC.rgb,vec3(1.),core*.25)*(core+halo+pl)*vK*vK;float und=uUnder>.5?exp(-d*.022):1.;if(uUnder<.5&&vP.y<-1.)und=0.;gl_FragColor=vec4(c*und*ss(.2,1.2,d),1.);}` })); orbs.frustumCulled = false; orbs.renderOrder = 78; orbs.layers.set(2); scene.add(orbs);
  // the moment of remembering: a shell of light running outward
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mkMat({ uniforms: { uCol: u(V3()), uA: u(0) }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vs: 'varying vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(position);gl_Position=projectionMatrix*viewMatrix*w;}', fs: 'uniform vec3 uCol;uniform float uA;varying vec3 vP,vN;void main(){float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vP)));gl_FragColor=vec4(uCol*(pow(clamp(f,0.,1.),3.)*.9+.04)*uA,1.);}' })); shell.visible = false; shell.layers.set(2); shell.renderOrder = 79; shell.frustumCulled = false; scene.add(shell); let sh = 0;
  const near = { i: -1, d: 1e9, pos: V3(), hue: 0 }; let glow = found.map(v => v ? 0 : 1);
  function remember(i) {
    found[i] = true; store.mem.push(i); store.save(); sh = .001; shell.position.copy(spots[i]); shell.material.uniforms.uCol.value.set(...hues[i]); Snd.memory(spots[i], i); const h = hues[i]; for (let k = 0; k < 110; k++) { const an = Math.random() * TAU, e = Math.random() * 2 - 1, s = Math.sqrt(1 - e * e), v = .6 + Math.random() * 3.2; Fx.spark(spots[i].x, spots[i].y, spots[i].z, Math.cos(an) * s * v, e * v + .4, Math.sin(an) * s * v, .012 + Math.random() * .02, 1.6 + Math.random() * 2.2, h[0], h[1], h[2], 1.5, 1.1, -.12); }
  }
  function remembering(dt) {
    near.i = -1; near.d = 1e9; b.copy(P.pos); b.y += P.mode === 'drive' ? .5 : 1; const R = P.mode === 'drive' ? 3.6 : P.mode === 'fly' ? 2.6 : 1.9;
    for (let i = 0; i < 12; i++) { if (!found[i]) { const d = b.distanceTo(spots[i]); if (d < near.d) { near.d = d; near.i = i; near.pos.copy(spots[i]); } if (d < R) remember(i); } else { if (glow[i] > 0) { glow[i] = Math.max(0, glow[i] - dt * 1.1); oP.setW(i, glow[i]); oP.needsUpdate = true; } const m = U.uMem.value; if (m[i] < 1) m[i] = Math.min(1, m[i] + dt * .28); } }
    if (sh > 0) { sh += dt / 3.2; shell.visible = sh < 1; shell.scale.setScalar(.5 + 90 * Math.pow(sh, 1.4)); shell.material.uniforms.uA.value = (1 - sh) * (1 - sh); if (sh >= 1) sh = 0; }
    Motes.un.uPetal.value = U.uMem.value[5] * (P.pos.y < 120 ? 1 : 0); lanterns.visible = U.uMem.value[4] > .01 && spaceAt(camera.position.y) < .9 && U.uUnder.value < .5; ribbons.visible = U.uMem.value[6] > .01 && U.uUnder.value < .5;
  }
  if (found.every(v => v)) void 0;
  Game.stepFx = (x, y, z) => { if (store.mem.length < 12) return; for (let k = 0; k < 7; k++) { const h = hues[(Math.random() * 12) | 0], an = Math.random() * TAU; Fx.spark(x + Math.cos(an) * .1, y + .03, z + Math.sin(an) * .1, Math.cos(an) * .18, .12 + Math.random() * .2, Math.sin(an) * .18, .010, 2 + Math.random() * 2, h[0], h[1], h[2], 1.1, 1.4, 0); } };
  // memory: paper lanterns, let go over the rooftops
  const lanterns = (() => { const g = new THREE.InstancedBufferGeometry(), c = new THREE.LatheGeometry([[.0, 0], [.20, 0], [.23, .03], [.36, .22], [.40, .42], [.36, .62], [.24, .80], [.20, .82], [0, .82]].map(q => new THREE.Vector2(...q)), 14); g.index = c.index; g.setAttribute('position', c.attributes.position); g.setAttribute('normal', c.attributes.normal); const n = 230, d = new Float32Array(n * 4); for (let i = 0; i < n; i++) d.set([r.range(-425, -60), 14 + 58 * Math.pow(r(), 1.3), r.range(-330, 240), r()], i * 4); g.setAttribute('aS', new THREE.InstancedBufferAttribute(d, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, mkMat({ vs: 'attribute vec4 aS;varying vec3 vP,vN;varying float vY,vS;void main(){float t=uTime;vec3 o=aS.xyz+vec3(sin(t*.11+aS.w*40.)*5.,sin(t*.17+aS.w*60.)*2.2+(1.-uMem[4])*-14.,cos(t*.09+aS.w*50.)*5.);float a=.12*sin(t*.8+aS.w*30.);vec3 q=position;q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;vP=o+q*(1.1+aS.w*.9)*uMem[4];vN=normal;vY=position.y/.82;vS=aS.w;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', fs: 'varying vec3 vP,vN;varying float vY,vS;void main(){float fl=.88+.12*sin(uTime*(3.+vS*3.)+vS*90.);float rib=.82+.18*ss(.0,.35,abs(fract(vY*9.)-.5));vec3 c=mix(vec3(1.,.40,.10),vec3(1.,.80,.42),ss(.85,.10,vY))*(.35+1.5*exp(-vY*2.0))*rib*fl;c*=ss(.0,.04,vY)*.9+.1;gl_FragColor=vec4(atmos(c*1.15,vP),1.);}' })); m.frustumCulled = false; m.visible = false; scene.add(m); return m; })();
  // memory: long ribbons of light drifting above the sea
  const ribbons = (() => { const n = 110, p = [], ix = []; for (let k = 0; k < 6; k++) { for (let i = 0; i <= n; i++) for (const s of [-1, 1]) p.push(i / n, s, k); const o = k * (n + 1) * 2; for (let i = 0; i < n; i++) ix.push(o + i * 2, o + i * 2 + 1, o + i * 2 + 2, o + i * 2 + 1, o + i * 2 + 3, o + i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    const m = new THREE.Mesh(g, mkMat({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vs: `varying vec2 q;varying vec3 vP;varying float vK;vec3 pa(float s,float k){float t=uTime*(.020+.004*k)+k*1.9,a=t*6.28+s*2.3;return vec3(270.+cos(a+k)*(150.+22.*k)+30.*sin(s*7.+uTime*.2+k),62.+17.*k+16.*sin(s*6.-uTime*.35+k*2.)+8.*sin(a*2.),-20.+sin(a+k)*(250.+20.*k));}
      void main(){float s=position.x,k=position.z;vec3 c=pa(s,k),d=normalize(pa(s+.01,k)-c);vec3 sd=normalize(cross(d,vec3(.2,1.,.1)));float w=(5.+2.*sin(k*3.))*pow(sin(3.14159*clamp(s,.0,1.)),.6);float tw=s*5.+uTime*.3+k;vec3 up=cross(sd,d);vP=c+(sd*cos(tw)+up*sin(tw))*w*position.y;q=vec2(s,position.y);vK=k;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fs: 'varying vec2 q;varying vec3 vP;varying float vK;void main(){float e=clamp(1.-abs(q.y),0.,1.);float f=.5+.5*sin(q.y*16.+sin(q.x*30.-uTime)*2.);vec3 c=mix(vec3(.35,.85,.95),vec3(1.,.55,.60),.5+.5*sin(vK*2.1+q.x*3.));c*=pow(e,1.4)*(.35+.65*f)*sin(3.14159*clamp(q.x,0.,1.))*.40*uMem[6]*ss(2600.,500.,distance(vP,cameraPosition));gl_FragColor=vec4(c,1.);}' })); m.frustumCulled = false; m.visible = false; m.renderOrder = 60; scene.add(m); return m; })();

  return {
    fold, rain, moon, ms, shop, train, spots, found, near, remember, inView, orbs,
    update(dt) { camera.getWorldDirection(f); if (dt > 0) { folding(dt); raining(dt); mooning(dt); shopping(dt); training(dt * Signs.world); steaming(dt * Signs.world); remembering(dt); } },
  };
})();
