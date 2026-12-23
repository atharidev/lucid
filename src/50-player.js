// ---------- the dreamer: hood, shadow, and a coat that is simulated as cloth ----------
const Dreamer = (() => {
  const N = 28, M = 16, PIN = 4, pos = [], nor = [], typ = [], idx = [], parts = [];
  // rest shape of the coat: rings from collar to hem in body space, facing +z
  const rowY = [1.50, 1.45, 1.35, 1.20, 1.04, .955, .87, .785, .70, .615, .53, .445, .36, .285, .215, .15], rx = [.12, .235, .252, .222, .198, .208, .225, .243, .262, .282, .302, .322, .342, .360, .376, .39], rz = [.105, .135, .158, .152, .142, .152, .168, .186, .205, .225, .246, .267, .288, .306, .321, .333];
  const rest = []; for (let r = 0; r < M; r++) for (let c = 0; c < N; c++) { const a = (c / (N - 1)) * TAU * .985 + .047; const fl = 1 + (r > 6 ? .055 * Math.sin(c * 2.2) * (r - 6) / 9 : 0); rest.push(V3(Math.sin(a) * rx[r] * fl, rowY[r], Math.cos(a) * rz[r] * fl)); }
  const CN = N * M; for (let i = 0; i < CN; i++) { pos.push(0, 0, 0); nor.push(0, 1, 0); typ.push(0); }
  for (let r = 0; r < M - 1; r++) for (let c = 0; c < N - 1; c++) { const a = r * N + c; idx.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
  for (let r = 0; r < 5; r++) { const a = r * N + N - 1, b = r * N; idx.push(a, a + N, b, b, a + N, b + N); }
  // rigid parts: rings lofted along a path, each bound to one bone
  const loft = (bone, rings, seg, t, cap = true, mod = null) => { const ty = []; const base = pos.length / 3, L = []; rings.forEach(([x, y, z, a, b, ax = 'y'], i) => { for (let k = 0; k <= seg; k++) { const th = k / seg * TAU, c = Math.cos(th) * a, s = Math.sin(th) * b; const q = ax === 'y' ? V3(x + c, y, z + s) : V3(x + c, y + s, z); ty.push(mod ? mod(q, th) : t); L.push(q); } if (i) for (let k = 0; k < seg; k++) { const p = base + (i - 1) * (seg + 1) + k, q = p + seg + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); } });
    if (cap) { const c0 = L.length; for (const [i, f] of [[0, 1], [rings.length - 1, 0]]) { const [x, y, z] = rings[i]; L.push(V3(x, y, z)); const o = base + i * (seg + 1), m = base + L.length - 1; for (let k = 0; k < seg; k++) f ? idx.push(m, o + k, o + k + 1) : idx.push(m, o + k + 1, o + k); } void c0; }
    const n = L.map(() => V3()); const sIdx = idx.slice(); for (let i = 0; i < sIdx.length; i += 3) { const [a, b, c] = [sIdx[i], sIdx[i + 1], sIdx[i + 2]]; if (a < base || b < base || c < base) continue; const A = L[a - base], B = L[b - base], C = L[c - base], f = V3().crossVectors(V3().subVectors(B, A), V3().subVectors(C, A)); n[a - base].add(f); n[b - base].add(f); n[c - base].add(f); }
    for (let i = 0; i < rings.length; i++) { const a = i * (seg + 1), b = a + seg; const s = n[a].clone().add(n[b]); n[a].copy(s); n[b].copy(s); } // weld the seam
    // make every normal point away from the ring centre line
    L.forEach((p, i) => { const r = rings[Math.min(rings.length - 1, Math.floor(i / (seg + 1)))]; const o = p.clone().sub(V3(r[0], r[1], r[2])); if (n[i].dot(o) < 0 && t !== 1 && !mod) n[i].negate(); n[i].normalize(); });
    L.forEach((p, i) => { pos.push(p.x, p.y, p.z); nor.push(n[i].x, n[i].y, n[i].z); typ.push(ty[i] ?? t); }); parts.push({ bone, base, L, n }); };
  const Z = 'z';
  // the hood: one soft shell, heavy at the neck, its opening a hollow that holds only shadow
  { const Y = [[1.43, .262, .190, -.012], [1.48, .214, .172, -.010], [1.52, .172, .156, -.004], [1.57, .150, .152, .004], [1.62, .145, .158, .008], [1.67, .141, .160, .006], [1.71, .131, .148, -.004], [1.75, .108, .124, -.020], [1.78, .078, .092, -.040], [1.803, .044, .056, -.060], [1.814, .004, .006, -.075]], f = k => curveOf(Y.map(q => [q[0], q[k]])), A = f(1), B = f(2), Zc = f(3), rings = []; for (let i = 0; i <= 40; i++) { const y = 1.814 - .384 * (1 - i / 40); rings.push([0, y, Zc(y), Math.max(.003, A(y)), Math.max(.004, B(y))]); }
    loft('head', rings, 72, 0, false, (v, th) => { const front = Math.sin(th), low = sstep(1.60, 1.46, v.y), back = clamp(-front); const k = 1 + .022 * low * low * Math.sin(th * 7 + 1.2) * (.35 + back); v.x *= k; v.z = (v.z - .0) * k; v.z -= .020 * back * Math.exp(-(((v.y - 1.74) / .05) ** 2));
      if (front <= 0) return 0; const e = Math.hypot(v.x / .092, (v.y - 1.622) / (v.y > 1.622 ? .104 : .100)); v.z += .030 * Math.exp(-(((e - 1.16) / .24) ** 2)) * (v.y > 1.62 ? .85 : .55); if (e < 1) v.z -= .118 * Math.sqrt(1 - e * e); return clamp((1.10 - e) / .2); }); }
  loft('chest', [[0, 1.500, -.012, .165, .140], [0, 1.450, -.008, .258, .177], [0, 1.385, -.006, .304, .200], [0, 1.300, -.006, .328, .217], [0, 1.225, -.008, .340, .229], [0, 1.223, -.008, .322, .214], [0, 1.30, -.006, .27, .19]], 26, 0, false); parts[parts.length - 1].own = 1;
  loft('chest', [[0, 1.440, -.070, .012, .010], [0, 1.436, -.070, .070, .040], [0, 1.415, -.068, .130, .068], [0, 1.375, -.060, .180, .090], [0, 1.30, -.045, .196, .104], [0, 1.20, -.028, .184, .116], [0, 1.02, 0, .180, .134], [0, .93, 0, .186, .140]], 30, 0);
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R';
    loft('arm' + k, [[0, .02, 0, .058, .062], [0, -.02, 0, .072, .074], [0, -.14, 0, .064, .066], [0, -.30, 0, .060, .062]], 10, 0); loft('fore' + k, [[0, .02, 0, .060, .062], [0, -.10, 0, .064, .066], [0, -.20, 0, .064, .067], [0, -.262, 0, .066, .069], [0, -.260, 0, .054, .057], [0, -.20, 0, .04, .04]], 12, 0); loft('fore' + k, [[0, -.24, .0, .024, .026], [0, -.29, .004, .035, .036], [0, -.34, .010, .034, .036], [0, -.352, .012, .030, .034], [0, -.360, .013, .012, .014]], 12, 4);
    for (let f = 0; f < 4; f++) { const z = .036 - f * .0195, L = [.070, .080, .075, .058][f], y0 = -.345, r = .0095, b = .010 + f * .002; loft('fore' + k, [[0, y0, z, r, r], [-s * .004, y0 - L * .40, z, r * 1.02, r * 1.02], [-s * b * 1.3, y0 - L * .75, z, r * .95, r * .95], [-s * b * 2.4, y0 - L, z, r * .75, r * .75], [-s * b * 2.7, y0 - L - .006, z, r * .2, r * .2]], 8, 4); }
    loft('fore' + k, [[0, -.295, .034, .013, .014], [-s * .006, -.322, .052, .0125, .013], [-s * .012, -.348, .062, .011, .0115], [-s * .015, -.366, .066, .0085, .009], [-s * .016, -.371, .067, .002, .002]], 9, 4);
    loft('thigh' + k, [[0, .04, 0, .085, .092], [0, -.15, 0, .078, .082], [0, -.44, 0, .056, .060]], 10, 2); loft('shin' + k, [[0, .03, 0, .057, .062], [0, -.16, -.004, .058, .062], [0, -.30, 0, .050, .054], [0, -.38, 0, .049, .054]], 10, 2); loft('shin' + k, [[0, -.24, -.002, .062, .067], [0, -.36, .002, .057, .064], [0, -.425, .028, .055, .10], [0, -.465, .040, .054, .118], [0, -.48, .040, .052, .115]], 12, 3); }
  const g = new THREE.BufferGeometry(), pa = new THREE.BufferAttribute(new Float32Array(pos), 3), na = new THREE.BufferAttribute(new Float32Array(nor), 3); pa.setUsage(THREE.DynamicDrawUsage); na.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', pa); g.setAttribute('normal', na); g.setAttribute('aT', new THREE.Float32BufferAttribute(typ, 1)); g.setIndex(idx); const row = new Float32Array(typ.length); for (let i = 0; i < CN; i++) row[i] = Math.floor(i / N) / (M - 1); for (const p of parts) { const k = p.own ? -1 : { head: -1, chest: -.6, armL: -.3, armR: -.3, foreL: -.3, foreR: -.3 }[p.bone]; if (k) row.fill(k, p.base, p.base + p.L.length); } g.setAttribute('aR', new THREE.BufferAttribute(row, 1));
  const uSeen = { value: 1 }, uOwn = { value: 0 }, mat = mkMat({ side: THREE.DoubleSide, uniforms: { uSeen, uOwn }, vs: 'attribute float aT,aR;varying vec3 vP,vN;varying float vT,vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;vT=aT;vR=aR;gl_Position=projectionMatrix*viewMatrix*w;}',
    fs: `uniform float uSeen,uOwn;varying vec3 vP,vN;varying float vT,vR;void main(){
    // through your own eyes there is no hood and no collar; mirrors and shadows still have them
    if(uOwn>.5&&uPass<.5){float d=distance(vP,cameraPosition);if(vR<-.8||(vR>=0.&&vR<.23&&vT<.5)||d<.11)discard;if(uOwn>1.2&&((vR>-.7&&vR<-.5)||(vR>=0.&&vT<3.5&&d<1.5)))discard;}
    if(uSeen<.99&&h21(gl_FragCoord.xy)>uSeen)discard;vec3 V=normalize(cameraPosition-vP),N=normalize(vN);bool back=!gl_FrontFacing; if(dot(N,V)<0.)N=-N;
    float hollow=vT<1.5?ss(.10,.80,vT):0.; if(hollow>.99){gl_FragColor=vec4(atmos(vec3(.0012,.0014,.0035),vP),1.);return;}
    vec3 alb=vec3(.030,.036,.072); float ro=.72; if(uOwn>.5&&uPass<.5)alb=vec3(.020,.033,.090);
    if(vT<1.5){ if(vT<.01&&back&&vR>.32)alb=vec3(.46,.155,.075); alb+=vec3(.30,.20,.10)*ss(.975,.985,vR)*.8; }
    else if(vT<2.5)alb=vec3(.022,.023,.032); else if(vT<3.5){alb=vec3(.030,.022,.018);ro=.35;} else if(vT<4.5){alb=vec3(.034,.022,.015)*(uOwn>.5&&uPass<.5?2.1:1.);ro=.5;}
    vec3 c=shade(vP,N,V,alb,ro,0.,1.); float rim=pow(1.-max(dot(N,V),0.),3.5); vec3 rl=uUnder>.5?deepCol(cameraPosition.y*.8,vec3(0.,1.,0.))*1.1:skyLo(normalize(vec3(N.x,abs(N.y)*.5+.1,N.z))); float ow=uOwn>.5&&uPass<.5?1.:0.;c*=1.-.35*ow;c+=(rl*rim*.34+volLight(vP,N)*rim*.10)*(1.-.88*ow);if(ow>.5&&vT<.5)c*=.86+.28*texture(uNoise,vP.xz*9.+vP.y*7.).b; c=mix(c,vec3(.0012,.0014,.0035),hollow);
    gl_FragColor=vec4(atmos(c,vP),1.);}` });
  g.boundingSphere = new THREE.Sphere(V3(0, 1, 0), 3); const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.layers.set(1); mesh.renderOrder = 1; scene.add(mesh); caster(mesh);

  // cloth state in world space
  const X = [], O = []; for (let i = 0; i < CN; i++) { X.push(V3()); O.push(V3()); }
  const out0 = rest.map(p => V3(p.x, 0, p.z).normalize()), outW = rest.map(() => V3()), axW = rest.map(() => V3()); let folded = 0, heal = 0; // which side of the body each bit of cloth belongs on
  const cons = []; const link = (a, b, k) => cons.push([a, b, rest[a].distanceTo(rest[b]), k]);
  for (let r = PIN - 1; r < M; r++) for (let c = 0; c < N; c++) { const i = r * N + c; if (r < M - 1) link(i, i + N, 1); if (c < N - 1 && r >= PIN) link(i, i + 1, 1); if (r < M - 1 && c < N - 1) { link(i, i + N + 1, .35); link(i + 1, i + N, .35); } if (r < M - 2) link(i, i + 2 * N, .22); if (c < N - 2 && r >= PIN) link(i, i + 2, .18); }
  for (let r = PIN; r < 7; r++) link(r * N, r * N + N - 1, .8);
  const bones = {}; for (const k of ['head', 'chest', 'armL', 'armR', 'foreL', 'foreR', 'thighL', 'thighR', 'shinL', 'shinR']) bones[k] = new Matrix4();
  const B = new Matrix4(), Mx = new Matrix4(), e = new THREE.Euler(), q = new Quaternion(), v = V3(), w = V3(), one = V3(1, 1, 1), eN = V3(); let first = true, ph = 0; const lastP = V3();
  const caps = [[V3(), V3(), .105], [V3(), V3(), .078], [V3(), V3(), .105], [V3(), V3(), .078]], pel = V3();
  const bone = (k, parent, x, y, z, ax, ay = 0, az = 0) => { e.set(ax, ay, az, 'YXZ'); q.setFromEuler(e); Mx.compose(v.set(x, y, z), q, one); bones[k].multiplyMatrices(parent, Mx); };
  // seen from inside, the arms are placed by where the hands should be: shoulder, elbow, wrist
  const own = { off: V3(), r: V3(), u: V3(), f: V3(), k: 0 }, sh = V3(), hd = V3(), el = V3(), dir = V3(), pole = V3(), ay = V3(), az = V3(), ax_ = V3(), UP = .285, FO = .335;
  const seg = (m, at, to, z) => { ay.subVectors(at, to).normalize(); az.copy(z).addScaledVector(ay, -z.dot(ay)).normalize(); ax_.crossVectors(ay, az); m.makeBasis(ax_, ay, az).setPosition(at); };
  const at = (o, p, x, y, z) => o.copy(p).add(own.off).addScaledVector(own.r, x).addScaledVector(own.u, y).addScaledVector(own.f, z);
  function ownArms(p, st, t, dt) {
    const on = uOwn.value > .5 && (st.mode === 'swim' || st.mode === 'fly') ? 1 : 0; own.k = damp(own.k, on, on ? 3.5 : 9, dt); if (own.k < .02 || uOwn.value < .5) return;
    const F = S.fly / (S.fly + S.swim + .001), u = (ph * .8 / TAU) % 1, R = st.reach, drop = (1 - own.k) * -.55;
    // breaststroke: glide out, sweep wide, gather under the chest, slide forward again
    const cyc = [[.105, -.175, .575], [.20, -.17, .56], [.42, -.21, .42], [.33, -.29, .27], [.13, -.27, .30], [.105, -.20, .48]], n = cyc.length, i = Math.floor(u * n), g = u * n - i, A = cyc[(i + n - 1) % n], Bq = cyc[i], Cq = cyc[(i + 1) % n], D = cyc[(i + 2) % n], cr = k => .5 * (2 * Bq[k] + (Cq[k] - A[k]) * g + (2 * A[k] - 5 * Bq[k] + 4 * Cq[k] - D[k]) * g * g + (3 * Bq[k] - A[k] - 3 * Cq[k] + D[k]) * g * g * g);
    for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R', q = Math.sin(t * 1.3 + s * .7), hx = lerp(lerp(.30 + .05 * q, cr(0), R), .40 + .02 * q, F), hy = lerp(lerp(-.27 + .025 * Math.sin(t * 1.7 + s), cr(1), R), -.235 + .014 * Math.sin(t * 2.3 + s), F), hz = lerp(lerp(.43, cr(2), R), .46, F);
      at(sh, p, -s * .19, -.25, -.10); at(hd, p, -s * hx, hy + drop, hz); dir.subVectors(hd, sh); let L = dir.length(); const M = (UP + FO) * .995; if (L > M) { hd.copy(sh).addScaledVector(dir, M / L); L = M; } dir.normalize();
      const a = (UP * UP - FO * FO + L * L) / (2 * L), h = Math.sqrt(Math.max(0, UP * UP - a * a)); pole.copy(own.u).multiplyScalar(-1).addScaledVector(own.r, -s * .55); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); el.copy(sh).addScaledVector(dir, a).addScaledVector(pole, h);
      w.copy(own.r).multiplyScalar(s).addScaledVector(own.u, .30); seg(bones['arm' + k], sh, el, w); seg(bones['fore' + k], el, hd, w); }
  }
  const S = { lean: 0, roll: 0, pitch: 0, amp: 0, swim: 0, fly: 0, air: 0, breathe: 0 };
  return {
    mesh, S, get phase() { return ph; },
    snap() { first = true; }, see(k) { uSeen.value = k; }, own(k) { uOwn.value = k; }, eye(p, r, u, f, pp) { own.off.subVectors(p, pp); own.r.copy(r); own.u.copy(u); own.f.copy(f); },
    warp(fn) { for (let i = 0; i < CN; i++) { fn(X[i]); fn(O[i]); } },
    // p: feet, o: orientation, st: {speed, fwd, mode, grounded, under, wind, groundY}
    repose() { if (this.last) { own.k = 0; this.update(.002, ...this.last); } },
    update(dt, p, st) {
      this.last = [p.clone(), { ...st, wind: st.wind.clone() }];
      dt = clamp(dt, .002, .033); const t = U.uTime.value;
      const walk = st.mode === 'walk' && st.grounded ? 1 : 0, sp = st.speed;
      S.amp = damp(S.amp, walk ? clamp(sp / 5.5, 0, 1.15) : 0, 9, dt); S.swim = damp(S.swim, st.mode === 'swim' ? 1 : 0, 3.2, dt); S.fly = damp(S.fly, st.mode === 'fly' ? clamp(.25 + sp / 16) : 0, 3, dt); S.air = damp(S.air, st.mode === 'walk' && !st.grounded ? 1 : 0, 6, dt);
      ph += dt * (walk ? 2.1 + sp * 1.42 : st.mode === 'swim' ? 2.2 + sp * .55 : 1.2); const sn = Math.sin(ph), cs = Math.cos(ph), A = S.amp, br = Math.sin(t * 1.3) * .5;
      const bob = -Math.abs(cs) * .045 * A + .02 * A, hipY = .935;
      // body matrix, rotating about the hips
      B.makeTranslation(p.x, p.y + hipY + bob, p.z); e.set(st.pitch, st.yaw, st.roll, 'YXZ'); Mx.makeRotationFromEuler(e); B.multiply(Mx); Mx.makeTranslation(0, -hipY, 0); B.multiply(Mx);
      const tw = sn * .10 * A, F = S.fly, W = S.swim;
      const C = bones.chest; e.set(.05 * A + br * .012, tw, 0); Mx.makeTranslation(0, 1.0, 0); C.multiplyMatrices(B, Mx); Mx.makeRotationFromEuler(e); C.multiply(Mx); Mx.makeTranslation(0, -1.0, 0); C.multiply(Mx);
      const look = clamp(-(st.pitch) * .55, -.75, .3) + .06; bone('head', C, 0, 1.55, 0, look, clamp(st.turn, -.7, .7) - tw); Mx.makeTranslation(0, -1.55, 0); bones.head.multiply(Mx);
      const stroke = Math.sin(ph * .8), str2 = Math.cos(ph * .8);
      for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R', sw = s * sn * .62 * A;
        const aX = lerp(lerp(sw * .8 + .04, .35 + stroke * .12, S.air * .6), lerp(lerp(-1.35 + stroke * .12, -2.12 + stroke * .52, st.reach), -1.95 + .07 * Math.sin(t * 1.1 + s), F / (F + W + .001)), clamp(F + W)), aZ = lerp(s * (.13 + .02 * br), s * lerp(lerp(.16 + .10 * str2, .30 + .42 * str2, st.reach), .62 + .05 * Math.sin(t * 2.1 + s), F / (F + W + .001)), clamp(F + W)) + s * S.air * .35;
        bone('arm' + k, C, s * .215, 1.415, 0, aX, 0, aZ); bone('fore' + k, bones['arm' + k], 0, -.285, 0, -lerp(.22 + Math.max(0, -sw) * .7 + .25 * A, .22, clamp(F + W)), -s * 1.35 * clamp(F + W), 0);
        const lg = -s * sn, th = lg * .60 * A - .05 * A, kn = Math.max(0, Math.cos(ph) * s) * .95 * A + .08; const kick = Math.sin(ph * 1.7 + (s > 0 ? Math.PI : 0));
        const tX = lerp(lerp(th, s > 0 ? -.35 : .15, S.air), kick * .34 * W + .06 * F, clamp(F + W)), kX = lerp(lerp(kn, .45, S.air), .18 + .22 * W * (1 - kick) + .05 * s * F, clamp(F + W));
        bone('thigh' + k, B, s * .092, .92, 0, -(-tX), 0, s * .02); bone('shin' + k, bones['thigh' + k], 0, -.44, 0, kX); 
        const c0 = caps[s < 0 ? 0 : 2], c1 = caps[s < 0 ? 1 : 3]; c0[0].set(0, 0, 0).applyMatrix4(bones['thigh' + k]); c0[1].set(0, -.44, 0).applyMatrix4(bones['thigh' + k]); c1[0].copy(c0[1]); c1[1].set(0, -.42, 0).applyMatrix4(bones['shin' + k]); }
      ownArms(p, st, t, dt); pel.set(0, .96, 0).applyMatrix4(B);
      // coat; if the dream moves the sleeper, the cloth goes along
      if (!first) { const jx = p.x - lastP.x, jy = p.y - lastP.y, jz = p.z - lastP.z; if (jx * jx + jy * jy + jz * jz > 6) for (let i = 0; i < CN; i++) { X[i].x += jx; X[i].y += jy; X[i].z += jz; O[i].x += jx; O[i].y += jy; O[i].z += jz; } } lastP.copy(p);
      if (first) { for (let i = 0; i < CN; i++) { X[i].copy(rest[i]).applyMatrix4(B); O[i].copy(X[i]); } first = false; }
      for (let i = PIN * N; i < CN; i++) { outW[i].copy(out0[i]).transformDirection(B); axW[i].set(0, rest[i].y, 0).applyMatrix4(B); }
      const steps = heal > 0 ? 0 : 2, h = dt / 2; const gA = st.under ? -.5 : lerp(-9.2, walk ? -5 : -1.2, U.uSpace.value), dr = st.under ? 5.5 : 1.9;
      for (let n = 0; n < steps; n++) {
        for (let i = 0; i < CN; i++) { const r = (i / N) | 0; if (r < PIN) { O[i].copy(X[i]); X[i].copy(rest[i]).applyMatrix4(C); continue; }
          const x = X[i], o = O[i], vx = (x.x - o.x) / h, vy = (x.y - o.y) / h, vz = (x.z - o.z) / h, fl = r / M;
          const nz = noise2(x.x * 1.3 + t * 1.9, x.z * 1.3 + x.y * 1.7 - t * 1.4), n2 = noise2(x.z * 1.6 - t * 2.3, x.y * 1.2 + t * 1.1), rel = Math.hypot(st.wind.x - vx, st.wind.y - vy, st.wind.z - vz), k = dr * fl;
          const ax = (st.wind.x * (1 + nz * .5) - vx) * k + nz * rel * 1.6 * fl, ay = gA + (st.wind.y - vy) * k * .8 + n2 * rel * 1.5 * fl, az = (st.wind.z * (1 + n2 * .5) - vz) * k + n2 * rel * 1.6 * fl;
          o.copy(x); x.x += vx * h * .995 + ax * h * h; x.y += vy * h * .995 + ay * h * h; x.z += vz * h * .995 + az * h * h; }
        for (let it = 0; it < 4; it++) {
          for (const [a, b, L, k] of cons) { const A1 = X[a], B1 = X[b]; let dx = B1.x - A1.x, dy = B1.y - A1.y, dz = B1.z - A1.z; const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (d - L) / d * k; const pa1 = a < PIN * N; if (pa1) { B1.x -= dx * f; B1.y -= dy * f; B1.z -= dz * f; } else { const j = f * .5; A1.x += dx * j; A1.y += dy * j; A1.z += dz * j; B1.x -= dx * j; B1.y -= dy * j; B1.z -= dz * j; } }
          for (let i = PIN * N; i < CN; i++) { const x = X[i];
            w.subVectors(x, pel); let d = w.length(); if (d < .195) x.addScaledVector(w, (.195 - d) / (d + 1e-6));
            for (const [a, b, r] of caps) { const bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z, tt = clamp(((x.x - a.x) * bx + (x.y - a.y) * by + (x.z - a.z) * bz) / (bx * bx + by * by + bz * bz)); const ex = x.x - a.x - bx * tt, ey = x.y - a.y - by * tt, ez = x.z - a.z - bz * tt, d2 = ex * ex + ey * ey + ez * ez; if (d2 < r * r) { const d = Math.sqrt(d2) || 1e-6, f = (r - d) / d; x.x += ex * f; x.y += ey * f; x.z += ez * f; } }
            { const o = outW[i], A = axW[i], s = (x.x - A.x) * o.x + (x.y - A.y) * o.y + (x.z - A.z) * o.z; if (s < 0) { const f = Math.min(-s, .3) * .2; x.addScaledVector(o, f); O[i].addScaledVector(o, f * .9); } }
            if (st.mode === 'walk') { const top = p.y + rowY[(i / N) | 0] + (walk ? .20 : .42); if (x.y > top) { x.y = top; O[i].y = lerp(O[i].y, top, .5); } }
            if (x.y < st.groundY + .03) { x.y = st.groundY + .03; O[i].x = lerp(O[i].x, x.x, .3); O[i].z = lerp(O[i].z, x.z, .3); } }
        }
      }
      // a coat that stays folded through itself slowly falls back into shape
      { let bad = 0; for (let i = PIN * N; i < CN; i++) { const c = i % N, o = outW[i], x = X[i], A = axW[i]; if ((x.x - A.x) * o.x + (x.y - A.y) * o.y + (x.z - A.z) * o.z < -.03) bad++; else if (c > 0 && c < N - 1 && (X[i + 1].x - X[i - 1].x) * o.z - (X[i + 1].z - X[i - 1].z) * o.x < -.01) bad++; }
        folded = walk && bad > 5 ? folded + dt : Math.max(0, folded - dt * 2); if (folded > .5 && heal <= 0) { heal = .6; folded = 0; }
        if (heal > 0) { heal = walk ? heal - dt : 0; const k = 1 - Math.exp(-9 * dt); for (let i = 0; i < CN; i++) { const pin = i < PIN * N; w.copy(rest[i]).applyMatrix4(pin ? C : B); X[i].lerp(w, pin ? 1 : k); O[i].copy(X[i]); } } S.bad = bad; }
      // write out, relative to the feet for precision
      mesh.position.copy(p); const a = pa.array, b = na.array; for (let i = 0; i < CN; i++) { a[i * 3] = X[i].x - p.x; a[i * 3 + 1] = X[i].y - p.y; a[i * 3 + 2] = X[i].z - p.z; }
      for (let r = 0; r < M; r++) for (let c = 0; c < N; c++) { const i = r * N + c, l = X[r * N + Math.max(c - 1, 0)], rr = X[r * N + Math.min(c + 1, N - 1)], up = X[Math.max(r - 1, 0) * N + c], dn = X[Math.min(r + 1, M - 1) * N + c]; const ax = rr.x - l.x, ay = rr.y - l.y, az = rr.z - l.z, bx = dn.x - up.x, by = dn.y - up.y, bz = dn.z - up.z; eN.set(by * az - bz * ay, bz * ax - bx * az, bx * ay - by * ax).normalize(); b[i * 3] = eN.x; b[i * 3 + 1] = eN.y; b[i * 3 + 2] = eN.z; }
      for (const pt of parts) { const m = bones[pt.bone].elements; for (let i = 0; i < pt.L.length; i++) { const L = pt.L[i], n = pt.n[i], k = (pt.base + i) * 3; a[k] = m[0] * L.x + m[4] * L.y + m[8] * L.z + m[12] - p.x; a[k + 1] = m[1] * L.x + m[5] * L.y + m[9] * L.z + m[13] - p.y; a[k + 2] = m[2] * L.x + m[6] * L.y + m[10] * L.z + m[14] - p.z; b[k] = m[0] * n.x + m[4] * n.y + m[8] * n.z; b[k + 1] = m[1] * n.x + m[5] * n.y + m[9] * n.z; b[k + 2] = m[2] * n.x + m[6] * n.y + m[10] * n.z; } }
      pa.needsUpdate = na.needsUpdate = true;
    },
  };
})();
