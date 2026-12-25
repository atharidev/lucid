// ---------- all the cars: which one is being driven, where the others stand ----------
const Garage = (() => {
  const L = Fleet.cars.map((m, i) => ({ m, i, name: m.name, pos: V3(), q: new Quaternion(), here: true, live: i === 0, boxes: [] })), a = V3(), b = V3(), X = V3(), Z = V3(); let cur = L[0];
  const show = (c, live) => { c.live = live; c.m.live.visible = c.m.lv.visible = live; c.m.still.visible = !live; };
  // other people's feet, and other cars, stop at the metal
  function solid(c, on) {
    for (const k of c.boxes) World.drop(k); c.boxes.length = 0; if (!on) return; const C = c.m.C, y = c.pos.y - C.cg; Z.set(0, 0, 1).applyQuaternion(c.q); X.set(1, 0, 0).applyQuaternion(c.q); if (Math.abs(X.y) > .35 || Math.abs(Z.y) > .35) return;
    for (let i = 0; i < 5; i++) { const l = lerp(C.L0 + .42, C.L1 - .42, i / 4) - (C.cz || 0), hx = Math.abs(X.x) * .84 + Math.abs(Z.x) * .42, hz = Math.abs(X.z) * .84 + Math.abs(Z.z) * .42; a.copy(c.pos).addScaledVector(Z, l); const k = World.add(a.x - hx, y + .1, a.z - hz, a.x + hx, y + (i === 0 || i === 4 ? .86 : i === 3 ? .95 : 1.22), a.z + hz, 'metal'); k.car = c.m; c.boxes.push(k); }
  }
  function settle(c) { c.m.root.position.copy(c.pos); c.m.root.quaternion.copy(c.q); c.m.root.updateMatrixWorld(true); c.m.cu.uAx.value.setFromMatrix4(c.m.root.matrixWorld); }
  // stand a car somewhere: x, ground height, z, which way it looks
  function park(i, x, y, z, yaw) { const c = L[i]; if (c === cur) { Car.place(x, y + c.m.C.cg + .005, z, yaw); c.pos.copy(Car.pos); c.q.copy(Car.q); } else { c.pos.set(x, y + c.m.C.cg, z); c.q.setFromAxisAngle(a.set(0, 1, 0), yaw); settle(c); show(c, false); } solid(c, true); }
  const near = () => { let best = null, d = 11; a.copy(P.pos).setY(P.pos.y + .6); for (const c of L) { if (!(c === cur ? Car.S.here : c.here)) continue; const p = c === cur ? Car.pos : c.pos, e = a.distanceToSquared(p); if (e < d) { d = e; best = c; } } const m = Garage.more?.(a, d); return m ? m[0] : best; };
  // the one I have been driving stays where it is
  function leave() { const o = cur; o.pos.copy(Car.iPos); o.q.copy(Car.iQ); o.here = Car.S.here; o.m.cu.uAct.value = 0; o.m.cu.uRev.value = 0; o.m.cu.uFade.value = 1; o.m.hands.forEach(h => { h.h.visible = false; }); o.m.lidUp(0); solid(o, o.here); settle(o); show(o, false); }
  function take(c) { Open.shut(c); c.shy?.(); if (c.twin) c = Garage.swap(c);
    if (c !== cur || c.fresh) { if (c !== cur) leave(); c.fresh = 0;
      cur = c; c.m.gls.visible = true; Car.suit(c.m); Car.pos.copy(c.pos); Car.q.copy(c.q); Car.vel.set(0, 0, 0); Car.w.set(0, 0, 0); Car.sync(); Car.S.here = true; Car.S.fade = 1; }
    c.want = 0; c.lit = 0; c.m.cu.uLit.value = 0; solid(c, false); show(c, true);
  }
  const dirt = (() => { const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = mkMat({ vs: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fs: 'varying vec2 u;void main(){vec2 d=max(abs(u*vec2(1.5,2.9))-vec2(.62,1.75),0.);float a=.90*ss(.62,0.,length(d));gl_FragColor=vec4(0.,0.,0.,a);}', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), o = new THREE.InstancedMesh(g, m, 32); o.frustumCulled = false; o.renderOrder = 1; o.count = 0; scene.add(o); return o; })(), D = new Matrix4(), one = V3(3, 1, 5.8);
  // the light a pair of lamps lays on the ground
  const beam = (() => { const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = mkMat({ vs: 'varying vec2 u;varying float l;varying vec3 vP;void main(){u=uv;l=length(instanceMatrix[1].xyz);vec4 w=instanceMatrix*vec4(position.x,0.,position.z,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fs: 'varying vec2 u;varying float l;varying vec3 vP;void main(){float z=u.y,x=(u.x-.5)*7.;float w=.34+z*2.1,a=0.;for(int i=0;i<2;i++){float q=(x-(i==0?-.62:.62)*(1.-z*.4))/w;a+=exp(-q*q*1.9);}a*=ss(0.,.10,z)*pow(max(1.-z,0.),1.7)*l;vec3 V=normalize(cameraPosition-vP);gl_FragColor=vec4(vec3(1.,.88,.68)*a*.34*(.55+.45*texture(uNoise,vP.xz*.35).r),1.);}', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), o = new THREE.InstancedMesh(g, m, 32); o.frustumCulled = false; o.renderOrder = 3; scene.add(o); return o; })(), S3 = V3(), HF = new Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI), Q2 = new Quaternion();
  let rest = 0;
  function render(dt) {
    const cam = camera.position; for (const c of L) { if (c.home) continue; const act = c === cur, p = act ? Car.pos : c.pos; if (act && (P.mode === 'drive' || !Car.S.here) || p.x > LOOP.x1 || p.x < -575 || p.y > 12 || Math.abs(cam.z - p.z) < LOOP.T / 2 + 12) continue; const dz = LOOP.T * Math.round((cam.z - p.z) / LOOP.T), mv = q => { q.z += dz; }; if (!dz) continue; if (act) { Car.shift(mv); c.pos.copy(Car.pos); } else { mv(c.pos); settle(c); } for (const k of c.boxes) k.on = false; if (c.boxes.length) solid(c, true); }
    for (const c of L) { if (c === cur) continue; const d = cam.distanceTo(c.pos), m = c.m; m.root.visible = c.here && d < 260; m.gls.visible = d < 90; if (!m.root.visible) continue; c.lit = damp(c.lit || 0, c.want && d < 90 ? 1 : 0, 6, dt); m.cu.uLit.value = c.lit; if (m.pop) { const up = c.want && d < 90 ? 1 : 0; c.pk = clamp((c.pk || 0) + clamp(up - (c.pk || 0), -dt / .72, dt / .72)); m.lidUp(.5 - .5 * Math.cos(Math.PI * c.pk)); m.cu.uLit.value = c.lit * sstep(.55, .95, c.pk); } if (c.live && d > 34) show(c, false); const n = d < 16, n2 = d < 7; m.inside.visible = n; m.sw.visible = m.stick.visible = m.hbk.visible = n2; m.needles.forEach(k => { k.visible = false; }); m.hands.forEach(h => { h.h.visible = false; }); m.cu.uDash.value = .22; }
    let n = 0; for (const c of L) if (c !== cur && c.m.root.visible) { a.set(0, .012 - c.m.C.cg, 0).applyQuaternion(c.q).add(c.pos); dirt.setMatrixAt(n++, D.compose(a, c.q, one)); } dirt.count = n; dirt.visible = n > 0; dirt.instanceMatrix.needsUpdate = true; let k = 0; for (const c of L) if (c !== cur && !c.home && c.lit > .02 && c.m.root.visible) { a.set(0, .03 - c.m.C.cg, c.m.C.L1 - (c.m.C.cz || 0) + 3.6).applyQuaternion(c.q).add(c.pos); beam.setMatrixAt(k++, D.compose(a, Q2.copy(c.q).multiply(HF), S3.set(7, c.lit, 7.2))); } beam.count = k; beam.visible = k > 0; beam.instanceMatrix.needsUpdate = true;
    // the one just left becomes solid once it has rolled to a stop
    if (!Car.S.active && Car.S.hold > .3 && !cur.boxes.length) { cur.pos.copy(Car.pos); cur.q.copy(Car.q); solid(cur, true); } if (Car.S.active && cur.boxes.length) solid(cur, false); void rest; void dt; void b;
  }
  for (const c of L) show(c, c === cur);
  const mute = v => { for (const k of cur.boxes) k.on = !v; };
  const model = i => Fleet.cars[i] || L.find(c => c.i === i)?.m || Fleet.cars[Guests.T[i - 100]?.like ?? 0];
  return { L, mute, park, near, take, leave, model, render, solid, get cur() { return cur; } };
})();
