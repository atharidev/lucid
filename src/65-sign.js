// ---------- the name of the dream, bent out of glass tube and hung over the street. The C is the moon ----------
const Sign = (() => {
  const g = new Geo(), T = .034, arc = (cx, cy, r, a0, a1, n = 18) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), PI = Math.PI; let id = 0; const WHITE = [.80, .90, 1], WARM = [1, .50, .40], MOON = [1, .86, .62];
  // a bent tube with round ends; flat points, y up
  const bend = (x, y, k, pts, r, c, seg = 8) => { const P = pts.map(p => [x + p[0] * k, y + p[1] * k, 0]); g.m(...c, { t: 1, seed: (id + .5) / 16 }); g.tube(P, r, seg); for (const [p, q] of [[P[0], P[1]], [P[P.length - 1], P[P.length - 2]]]) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]), n = [(p[0] - q[0]) / d, (p[1] - q[1]) / d]; g.tube([0, .35, .7, .92, 1].map(t => [p[0] + n[0] * r * t, p[1] + n[1] * r * t, 0]), [0, .35, .7, .92, 1].map(t => r * Math.sqrt(Math.max(0, 1 - t * t)) + 1e-4), seg); } };
  const W = .55 + .72 + .85 + .68 + 4 * .34, X0 = -W / 2, xs = [0, .89, 1.95, 3.16, 3.50];
  bend(X0 + xs[0], 0, 1, [[0, 1], [0, .14], ...arc(.14, .14, .14, PI, PI * 1.5, 7), [.55, 0]], T, WHITE); id++;
  bend(X0 + xs[1], 0, 1, [[0, 1], [0, .36], ...arc(.36, .36, .36, PI, PI * 2, 22), [.72, 1]], T, WHITE); id++;
  { // the moon: a lit pane between two arcs, with a tube along its rim
    const x = X0 + xs[2], O = [.50, .50, .50], I_ = [.68, .55, .41], h0 = [.6968, .9595], h1 = [.9056, .2079], a0 = Math.atan2(h0[1] - O[1], h0[0] - O[0]), a1 = Math.atan2(h1[1] - O[1], h1[0] - O[0]) + TAU, b0 = Math.atan2(h0[1] - I_[1], h0[0] - I_[0]), b1 = Math.atan2(h1[1] - I_[1], h1[0] - I_[0]) + TAU, A = arc(...O, a0, a1, 48), B = arc(...I_, b0, b1, 48);
    g.m(...MOON, { t: 2, seed: (id + .5) / 16 }); for (let i = 0; i < 48; i++) g.quad([x + A[i][0], A[i][1], .012], [x + B[i][0], B[i][1], .012], [x + B[i + 1][0], B[i + 1][1], .012], [x + A[i + 1][0], A[i + 1][1], .012], [0, i / 48, 1, (i + 1) / 48]); bend(x, 0, 1, [...A, ...B.slice().reverse()], .016, MOON, 6); id++; }
  bend(X0 + xs[3], 0, 1, [[0, 1], [0, 0]], T, WHITE); id++;
  bend(X0 + xs[4], 0, 1, [[0, .5], [0, 1], [.18, 1], ...arc(.18, .5, .5, PI / 2, -PI / 2, 30), [0, 0], [0, .5]], T, WHITE); id++;
  { const k = .20, y = 1.32, S = { // the small word above it
    P: [[[0, 0], [0, 1], [.34, 1], ...arc(.34, .73, .27, PI / 2, -PI / 2, 10), [0, .46]]], R: [[[0, 0], [0, 1], [.34, 1], ...arc(.34, .73, .27, PI / 2, -PI / 2, 10), [0, .46]], [[.32, .46], [.62, 0]]], O: [arc(.5, .5, .5, 0, TAU, 32)], J: [[[.42, 1], [.42, .24], ...arc(.20, .24, .22, 0, -PI, 10)]], E: [[[.55, 1], [0, 1], [0, 0], [.55, 0]], [[0, .52], [.46, .52]]], C: [arc(.5, .5, .5, PI * .24, PI * 1.76, 28)], T: [[[0, 1], [.70, 1]], [[.35, 1], [.35, 0]]] }, w = { P: .61, R: .62, O: 1, J: .42, E: .55, C: .85, T: .70 }, word = 'PROJECT', tot = [...word].reduce((a, c) => a + w[c], 0) * k, gap = (W - tot) / (word.length - 1); let x = X0; for (const c of word) { for (const s of S[c]) bend(x, y, k, s, .0105, WARM, 6); x += w[c] * k + gap; id++; } }
  const un = { uOn: { value: new Array(12).fill(1) }, uGo: { value: 0 } };
  const mesh = new THREE.Mesh(g.build(true), mkMat({ uniforms: un, transparent: true, side: THREE.DoubleSide, vs: 'attribute vec4 aC,aM;uniform float uGo;varying vec3 vP,vN,vL;varying vec4 vC;varying float vT;void main(){vec3 p=position;vL=p;float g=uGo*uGo;p.y+=g*(.5+.7*sin(p.x*5.+p.y*3.)*sin(p.x*2.3));p.z+=g*.8*sin(p.x*7.+1.);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=aC;vT=floor(aM.w*255.+.5);gl_Position=projectionMatrix*viewMatrix*w;}',
    fs: `uniform float uOn[12],uGo;varying vec3 vP,vN,vL;varying vec4 vC;varying float vT;void main(){ float n=texture(uNoise,vL.xy*.31+vL.x*.07).r*.6+texture(uNoise,vL.xy*1.3).a*.4,cut=n-uGo*1.25+.12; if(uGo>.001&&cut<0.)discard; int i=int(vC.a*16.);float on=uOn[i];vec3 V=normalize(cameraPosition-vP),N=normalize(vN);float nv=abs(dot(N,V));
      vec3 c=vC.rgb*vC.rgb,e; if(vT>1.5){ float s=.78+.22*texture(uNoise,vL.xy*.9).r; e=c*s*2.1*on+vec3(.010,.009,.008); } else e=mix(c*1.5,mix(c,vec3(1.),.62)*5.4,ss(.35,.92,nv))*on+(vec3(.020,.022,.028)+envAt(vP,N,V,.1)*(.06+.5*pow(1.-nv,4.)))*(1.-on*.8);
      if(uGo>.001)e+=vec3(1.,.72,.45)*ss(.10,.0,cut)*6.*(1.-uGo); gl_FragColor=vec4(atmos(e,vP),1.); }` })); g.free();
  mesh.renderOrder = 3; mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
  const S = { mesh, W, size: 1.62, x: -135.2, y: 6.28, z: -1.0, go: 0, t: 0 };
  // tubes that were off for a while: each letter catches on its own
  const lit = (i, t) => { const d = .25 + [.5, 0, .9, .35, .65, .1, .3, .2, .45, .05, .4, .25][i], q = t - d; if (q < 0) return 0; if (q < .5) return h01(i * 7 + Math.floor(q * 22)) > .55 ? .8 : .05; const b = i === 3 ? (h01(Math.floor(t * 9)) > .965 ? .35 : 1) : 1; return b * (.95 + .05 * Math.sin(t * 47 + i)); }, h01 = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  // it fits the width of the window, whatever that is
  S.update = (dt, title, t) => {
    if (title) { S.t += dt; S.go = 0; } else { S.t += dt; S.go = clamp((t - .15) / 2.1); } mesh.visible = S.go < 1; if (!mesh.visible) return; const k = S.size * clamp(camera.aspect / 1.15, .34, 1); mesh.scale.set(k, k, k); mesh.position.set(S.x, S.y + (S.size - k) * .35 + Math.sin(S.t * .7) * .02, S.z); un.uGo.value = S.go; for (let i = 0; i < 12; i++) un.uOn.value[i] = lit(i, S.t);
    // what it throws on the street and on the sleeper's shoulders
    const on = un.uOn.value.slice(0, 5).reduce((a, b) => a + b, 0) / 5 * (1 - S.go), F = U.uFl.value; for (let i = 0; i < 6; i++) F[i].set(S.x + (i % 3 - 1) * k * 1.7, S.y + k * .5, S.z + .3, i < 3 ? .11 : 0); U.uFlOn.value = on;
    if (S.go > 0 && S.go < .95) for (let i = 0; i < 5; i++) { const x = S.x + (Math.random() - .5) * W * k, y = S.y + Math.random() * k * 1.3; Fx.spark(x, y, S.z, (Math.random() - .5) * .8, .5 + Math.random() * 1.6, (Math.random() - .3) * .9, .016 + Math.random() * .02, 1.2 + Math.random() * 1.6, 1, .74 + Math.random() * .2, .5 + Math.random() * .5, 1.3, .6, -.5); }
  };
  return S;
})();
