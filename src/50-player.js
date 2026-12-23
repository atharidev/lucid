// ---------- the dreamer. Seen from inside: two hands. Seen from outside: a figure of shadow with light along its edge ----------
const Dreamer = (() => {
  const HIP = .935, NP = 18, uB = { value: Array.from({ length: NP * 2 }, () => new THREE.Vector4(0, -9999, 0, .01)) }, uLo = { value: V3() }, uHi = { value: V3() }, uFeet = { value: V3() }, uDrift = { value: V3() }, uK = { value: 1 };
  const bones = {}; for (const k of ['body', 'head', 'chest', 'armL', 'armR', 'foreL', 'foreR', 'thighL', 'thighR', 'shinL', 'shinR']) bones[k] = new Matrix4();
  // the figure, as round cones between two points of one bone
  const PART = [['head', [0, 1.625, .014], [0, 1.695, .002], .070, .082], ['chest', [0, 1.46, -.008], [0, 1.60, .002], .056, .043], ['chest', [-.112, 1.408, -.012], [.112, 1.408, -.012], .062, .062], ['chest', [0, 1.33, -.004], [0, 1.09, .004], .122, .102], ['body', [0, 1.07, .002], [0, .95, -.004], .098, .112], ['body', [-.060, .915, -.006], [.060, .915, -.006], .088, .088]];
  for (const k of ['L', 'R']) PART.push(['arm' + k, [0, 0, 0], [0, -.285, 0], .047, .035], ['fore' + k, [0, 0, 0], [0, -.245, 0], .038, .025], ['fore' + k, [0, -.275, .002], [0, -.375, .010], .026, .016], ['thigh' + k, [0, 0, 0], [0, -.44, 0], .078, .050], ['shin' + k, [0, 0, 0], [0, -.41, 0], .050, .034], ['shin' + k, [0, -.445, -.020], [0, -.468, .140], .036, .024]);
  const A = PART.map(p => V3(...p[1])), Bp = PART.map(p => V3(...p[2]));
  const common = `uniform vec4 uB[${NP * 2}];uniform vec3 uFeet,uDrift;uniform float uK;varying vec3 vP;uniform highp mat4 projectionMatrix;
  float fig(vec3 p){float d=9.;for(int i=0;i<${NP};i++){vec4 a=uB[i*2],b=uB[i*2+1];vec3 e=b.xyz-a.xyz,q=p-a.xyz;float t=clamp(dot(q,e)/dot(e,e),0.,1.),x=length(q-e*t)-mix(a.w,b.w,t),h=max(.075-abs(d-x),0.)/.075;d=min(d,x)-h*h*.0185;}return d;}
  float smoke(vec3 p){vec3 q=p-uFeet-uDrift*.0;return texture(uNoise,vec2(q.x+q.z*.7,q.y*.55-uTime*.10)*.9).r*.65+texture(uNoise,vec2(q.z-q.x*.6,q.y*.8-uTime*.17)*2.1).b*.35;}
  bool span(vec3 o,vec3 d,vec3 lo,vec3 hi,out float a,out float b){vec3 i=1./d,s=(lo-o)*i,t=(hi-o)*i,m=min(s,t),M=max(s,t);a=max(max(m.x,m.y),max(m.z,0.));b=min(min(M.x,M.y),M.z);return b>a;}
  float zOf(vec3 p){vec4 c=projectionMatrix*viewMatrix*vec4(p,1.);return clamp(c.z/c.w*.5+.5,0.,1.);}`;
  const uni = { uB, uLo, uHi, uFeet, uDrift, uK }, vs = 'uniform vec3 uLo,uHi;varying vec3 vP;void main(){vP=mix(uLo,uHi,position+.5);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', head = common + 'uniform vec3 uLo,uHi;';
  const core = mkMat({ side: THREE.BackSide, uniforms: { ...uni }, vs, fs: head + `void main(){vec3 o=cameraPosition,d=normalize(vP-o);float a,b;if(uK<.02||!span(o,d,uLo,uHi,a,b))discard;float t=a,x=1.;for(int i=0;i<44;i++){x=fig(o+d*t);if(x<.0012||t>b)break;t+=x*.96;}if(x>.006)discard;
    vec3 p=o+d*t;const vec2 e=vec2(.004,-.004);vec3 N=normalize(e.xyy*fig(p+e.xyy)+e.yyx*fig(p+e.yyx)+e.yxy*fig(p+e.yxy)+e.xxx*fig(p+e.xxx));if(uK<.98&&h21(gl_FragCoord.xy)>uK)discard;
    float f=1.-max(dot(N,-d),0.),n=smoke(p),wave=.80+.20*sin((p.y-uFeet.y)*5.-uTime*1.3);vec3 c=vec3(.0016,.0018,.0040)+uGlowC*(pow(f,3.2)*.85+pow(f,9.)*2.1)*wave*(.62+.76*n);c+=uGlowC*pow(max(n-.52,0.)*2.2,3.)*.16*(1.-f);
    c+=max(shade(p,N,-d,vec3(.012,.013,.020),.62,0.,1.),0.)*.55;gl_FragDepth=zOf(p);gl_FragColor=vec4(atmos(c,p),1.);}` });
  const halo = mkMat({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...uni }, vs, fs: head + `void main(){vec3 o=cameraPosition,d=normalize(vP-o);float a,b;if(uK<.02||!span(o,d,uLo,uHi,a,b))discard;float t=a,m=9.,tm=a;for(int i=0;i<34;i++){float x=fig(o+d*t);if(x<m){m=x;tm=t;}if(x<.002)discard;t+=max(x*.9,.010);if(t>b)break;}
    vec3 p=o+d*tm;float n=smoke(p),up=smoke(p-vec3(0.,.12,0.));float g=exp(-m/.0085)*.80+exp(-m/.034)*.26*(.35+1.3*n)+exp(-m/.085)*.10*ss(.40,.78,up)*2.;gl_FragDepth=zOf(p);gl_FragColor=vec4(uGlowC*g*uK*exp(-tm*.012),0.);}` });
  const box = new THREE.BoxGeometry(1, 1, 1), mesh = new THREE.Group(), mCore = new THREE.Mesh(box, core), mHalo = new THREE.Mesh(box, halo); mCore.renderOrder = 1; mHalo.renderOrder = 71; for (const m of [mCore, mHalo]) { m.frustumCulled = false; m.layers.set(1); mesh.add(m); }
  // its shadow on the ground is cast by simple stand-ins
  const sg = new THREE.SphereGeometry(1, 10, 8), cast = new THREE.InstancedMesh(sg, shadowMat, NP); cast.frustumCulled = false; cast.layers.set(3); cast.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.add(cast); caster(cast); scene.add(mesh); mesh.visible = false;

  // ---- hands
  const mHand = mkMat({ side: THREE.DoubleSide, uniforms: { uShow: { value: 1 } }, vs: 'attribute vec2 aH;varying vec3 vP,vN,vQ;varying vec2 vH;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vQ=position;vN=mat3(modelMatrix)*normal;vH=aH;gl_Position=projectionMatrix*viewMatrix*w;}',
    fs: `varying vec3 vP,vN,vQ;varying vec2 vH;uniform float uShow;${Hands.glsl}void main(){if(uPass>.5)discard;float k=gloveK(vQ,vH.y)-(1.-uShow)*2.6;if(k<0.)discard;vec3 V=normalize(cameraPosition-vP),N=normalize(vN),bp;float ro;vec3 al=gloveA(vQ,N,vH.x,ro,bp);if(dot(N,V)<0.)N=-N;vec3 M=normalize(N+bp*.5);
    vec3 c=shade(vP,M,V,al,ro,0.,mix(.45,1.,vH.x));float f=pow(1.-max(dot(N,V),0.),3.);c+=uGlowC*(f*.10+exp(-k*13.)*.9+exp(-k*3.2)*.07);if(!gl_FrontFacing)c=vec3(.0012,.0014,.003)+uGlowC*exp(-k*5.)*.16;gl_FragColor=vec4(atmos(c,vP),1.);}` });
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
      hm.makeBasis(hx.multiplyScalar(s), h.u, h.f).setPosition(h.p); h.m.matrixAutoUpdate = false; h.m.matrix.copy(hm); }
  }

  const Bm = new Matrix4(), Mx = new Matrix4(), e = new THREE.Euler(), q = new Quaternion(), v = V3(), w = V3(), v2 = V3(), one = V3(1, 1, 1), lo = V3(), hi = V3(), G = { value: V3() }; let ph = 0, own = 0; void G;
  const bone = (k, parent, x, y, z, ax, ay = 0, az = 0) => { e.set(ax, ay, az, 'YXZ'); q.setFromEuler(e); Mx.compose(v.set(x, y, z), q, one); bones[k].multiplyMatrices(parent, Mx); };
  const S = { amp: 0, swim: 0, fly: 0, air: 0 };
  // bones to cones, bounds and shadow
  function flesh(feet) {
    lo.set(1e9, 1e9, 1e9); hi.set(-1e9, -1e9, -1e9); PART.forEach((p, i) => { const m = bones[p[0]], a = v.copy(A[i]).applyMatrix4(m), b = w.copy(Bp[i]).applyMatrix4(m); uB.value[i * 2].set(a.x, a.y, a.z, p[3]); uB.value[i * 2 + 1].set(b.x, b.y, b.z, p[4]); lo.min(a).min(b); hi.max(a).max(b); const L = a.distanceTo(b), r = (p[3] + p[4]) / 2; v2.subVectors(b, a).normalize(); q.setFromUnitVectors(UPV, v2); Mx.compose(a.lerp(b, .5), q, b.set(r, L / 2 + r, r)); cast.setMatrixAt(i, Mx); });
    cast.instanceMatrix.needsUpdate = true; uLo.value.copy(lo).addScalar(-.26); uHi.value.copy(hi).addScalar(.26); uFeet.value.copy(feet);
  }
  const UPV = V3(0, 1, 0);
  return {
    mesh, rig, S, bones, get phase() { return ph; }, get inside() { return own > .5; },
    snap() { show = 1; }, see(k) { uK.value = k; }, own(k) { own = k; }, eye(p, r, u, f) { E.pos.copy(p); E.r.copy(r); E.u.copy(u); E.f.copy(f); }, warp() {},
    // who is on screen this frame: the hands or the figure, never both
    dress() { const d = P.mode === 'drive', out = d ? Cam.view !== 1 || Game.state === 'photo' && camera.position.distanceToSquared(uB.value[0]) > .3 : own < .5; mesh.visible = out && uK.value > .02; rig.visible = !out && !d; },
    repose() { if (this.last) this.update(.002, ...this.last); },
    // sitting in a car: hull is the car's frame, a and b where the hands are
    sit(M, seat, hL, hR) {
      Bm.copy(M).multiply(Mx.makeTranslation(seat.x, seat.y, seat.z)); bones.body.copy(Bm).multiply(Mx.makeRotationFromEuler(e.set(-.36, 0, 0, 'YXZ'))).multiply(Mx.makeTranslation(0, -.915, 0)); bones.chest.copy(Bm).multiply(Mx.makeRotationFromEuler(e.set(-.30, 0, 0, 'YXZ'))).multiply(Mx.makeTranslation(0, -.915, 0)); bones.head.copy(bones.chest).multiply(Mx.makeTranslation(0, 1.55, 0)).multiply(Mx.makeRotationFromEuler(e.set(.30, 0, 0, 'YXZ'))).multiply(Mx.makeTranslation(0, -1.55, 0));
      for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R'; v.set(s * .185, 1.405, 0).applyMatrix4(bones.chest); w.copy(s < 0 ? hL : hR).applyMatrix4(M); limb(bones['arm' + k], bones['fore' + k], v, w, .285, .34, v2.set(s * .5, -1, -.15).transformDirection(M)); v.set(s * .085, .02, .05).applyMatrix4(Bm); w.set(seat.x + s * .12, .30, seat.z + .72).applyMatrix4(M); limb(bones['thigh' + k], bones['shin' + k], v, w, .44, .42, v2.set(s * .15, 1, .2).transformDirection(M)); }
      v.set(seat.x, seat.y - .5, seat.z).applyMatrix4(M); flesh(v.clone());
    },
    // p: feet, st: {speed, mode, grounded, under, reach, yaw, pitch, roll, turn}
    update(dt, p, st) {
      this.last = [p.clone(), { ...st }]; dt = clamp(dt, .002, .033); const t = U.uTime.value;
      const walk = st.mode === 'walk' && st.grounded ? 1 : 0, sp = st.speed;
      S.amp = damp(S.amp, walk ? clamp(sp / 5.5, 0, 1.15) : 0, 9, dt); S.swim = damp(S.swim, st.mode === 'swim' ? 1 : 0, 3.2, dt); S.fly = damp(S.fly, st.mode === 'fly' ? clamp(.25 + sp / 16) : 0, 3, dt); S.air = damp(S.air, st.mode === 'walk' && !st.grounded ? 1 : 0, 6, dt);
      ph += dt * (walk ? 2.1 + sp * 1.42 : st.mode === 'swim' ? 2.2 + sp * .55 : 1.2); if (own > .5) { drawHands(p, st, t, dt); return; }
      const sn = Math.sin(ph), cs = Math.cos(ph), Am = S.amp, br = Math.sin(t * 1.3) * .5, bob = -Math.abs(cs) * .045 * Am + .02 * Am, B = bones.body;
      B.makeTranslation(p.x, p.y + HIP + bob, p.z); e.set(st.pitch, st.yaw, st.roll, 'YXZ'); Mx.makeRotationFromEuler(e); B.multiply(Mx); Mx.makeTranslation(0, -HIP, 0); B.multiply(Mx);
      const tw = sn * .10 * Am, F = S.fly, W = S.swim, C = bones.chest; e.set(.05 * Am + br * .012, tw, 0); Mx.makeTranslation(0, 1.0, 0); C.multiplyMatrices(B, Mx); Mx.makeRotationFromEuler(e); C.multiply(Mx); Mx.makeTranslation(0, -1.0, 0); C.multiply(Mx);
      const look = clamp(-(st.pitch) * .55, -.75, .3) + .06; bone('head', C, 0, 1.55, 0, look, clamp(st.turn, -.7, .7) - tw); Mx.makeTranslation(0, -1.55, 0); bones.head.multiply(Mx);
      const stroke = Math.sin(ph * .8), str2 = Math.cos(ph * .8), FW = clamp(F + W);
      for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R', sw = s * sn * .62 * Am;
        const aX = lerp(lerp(sw * .8 + .04, .35 + stroke * .12, S.air * .6), lerp(lerp(-1.35 + stroke * .12, -2.12 + stroke * .52, st.reach), -1.95 + .07 * Math.sin(t * 1.1 + s), F / (F + W + .001)), FW), aZ = lerp(s * (.10 + .02 * br), s * lerp(lerp(.16 + .10 * str2, .30 + .42 * str2, st.reach), .62 + .05 * Math.sin(t * 2.1 + s), F / (F + W + .001)), FW) + s * S.air * .35;
        bone('arm' + k, C, s * .166, 1.402, -.008, aX, 0, aZ); bone('fore' + k, bones['arm' + k], 0, -.285, 0, -lerp(.22 + Math.max(0, -sw) * .7 + .25 * Am + clamp(sp / 7) * .7 * walk, .22, FW), -s * 1.35 * FW, 0);
        const lg = -s * sn, th = lg * .60 * Am - .05 * Am, kn = Math.max(0, Math.cos(ph) * s) * .95 * Am + .08, kick = Math.sin(ph * 1.7 + (s > 0 ? Math.PI : 0)), tX = lerp(lerp(th, s > 0 ? -.35 : .15, S.air), kick * .34 * W + .06 * F, FW), kX = lerp(lerp(kn, .45, S.air), .18 + .22 * W * (1 - kick) + .05 * s * F, FW);
        bone('thigh' + k, B, s * .072, .90, 0, tX, 0, s * .02); bone('shin' + k, bones['thigh' + k], 0, -.44, 0, kX); }
      flesh(p);
    },
  };
  // two bones from a to b, bent towards pole; each points down its own -y
  function limb(m0, m1, a, b, L0, L1, pole) { const d = new THREE.Vector3().subVectors(b, a); let L = d.length(); const M = (L0 + L1) * .998; if (L > M) L = M; d.normalize(); const x = (L0 * L0 - L1 * L1 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, L0 * L0 - x * x)); pole.addScaledVector(d, -pole.dot(d)).normalize(); const k = V3().copy(a).addScaledVector(d, x).addScaledVector(pole, h), end = V3().copy(a).addScaledVector(d, L); for (const [m, p0, p1] of [[m0, a, k], [m1, k, end]]) { const y = V3().subVectors(p0, p1).normalize(), z = V3().copy(pole).addScaledVector(y, -pole.dot(y)).normalize(), X = V3().crossVectors(y, z); m.makeBasis(X, y, z).setPosition(p0); } }
})();
