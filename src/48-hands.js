// soft joins between shapes
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; }, smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
// ---------- hands: sculpted from joints as one smooth skin, meshed once while loading ----------
const Hands = (() => {
  // round cone between two joints
  const cone = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-12)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - lerp(ra, rb, t); };
  // J: wrist, elbow-ward end, four fingers of four joints (thumb side first), thumb of four joints
  const field = J => {
    const { w, e, F, T } = J, el = Math.hypot(e[0] - w[0], e[1] - w[1], e[2] - w[2]), side = [0, 1, 2, 3].map(k => (1.5 - k) / 1.5), y = J.across, FR = [.0098, .0100, .0096, .0084];
    const root = side.map(s => [w[0] + y[0] * s * .0165, w[1] + y[1] * s * .0165, w[2] + y[2] * s * .0165]), eb = [-1, 1].map(s => [[w[0] + y[0] * s * .012, w[1] + y[1] * s * .012, w[2] + y[2] * s * .012], [e[0] + y[0] * s * .015, e[1] + y[1] * s * .015, e[2] + y[2] * s * .015]]);
    return (px, py, pz) => {
      let palm = 9; for (let k = 0; k < 4; k++) palm = smin(palm, cone(px, py, pz, root[k], F[k][0], .0150, .0122 - k * .0004), .013);
      palm = smin(palm, cone(px, py, pz, eb[0][0], eb[0][1], .0205, .0245), .016); palm = smin(palm, cone(px, py, pz, eb[1][0], eb[1][1], .0205, .0245), .016);
      palm = smin(palm, cone(px, py, pz, T[0], T[1], .0170, .0135), .014); { const q = ((px - w[0]) * (e[0] - w[0]) + (py - w[1]) * (e[1] - w[1]) + (pz - w[2]) * (e[2] - w[2])) / el; palm += .0024 * Math.exp(-(((q - .020) / .007) ** 2)) - .0022 * Math.exp(-(((q - .050) / .006) ** 2)); }
      let d = palm; for (let k = 0; k < 4; k++) { const f = F[k], r = FR[k]; let q = cone(px, py, pz, f[0], f[1], r * 1.12, r); q = smin(q, cone(px, py, pz, f[1], f[2], r * 1.03, r * .92), .0035); q = smin(q, cone(px, py, pz, f[2], f[3], r * .95, r * (f[4] ? .92 : .80)), .003); if (f[4]) q = smin(q, cone(px, py, pz, f[3], f[4], r * .92, r * .80), .003); d = smin(d, q, k && d > palm - .001 ? .010 : .0035); }
      let q = cone(px, py, pz, T[1], T[2], .0126, .0112); q = smin(q, cone(px, py, pz, T[2], T[3], .0114, .0092), .003); return smin(d, q, .006);
    };
  };
  function sculpt(J) {
    const f = field(J), all = [J.w, J.e, ...J.F.flat(), ...J.T], S = .0036, lo = [0, 1, 2].map(k => Math.min(...all.map(p => p[k])) - .034), n = [0, 1, 2].map(k => Math.ceil((Math.max(...all.map(p => p[k])) + .034 - lo[k]) / S)), [nx, ny, nz] = n, id = (i, j, k) => (k * ny + j) * nx + i, V = new Float32Array(nx * ny * nz);
    // far from the surface every fourth sample is enough
    const st = 4; for (let k = 0; k < nz; k += st) for (let j = 0; j < ny; j += st) for (let i = 0; i < nx; i += st) { const c = f(lo[0] + (i + 1.5) * S, lo[1] + (j + 1.5) * S, lo[2] + (k + 1.5) * S), far = Math.abs(c) > S * 4.6; for (let c2 = k; c2 < Math.min(k + st, nz); c2++) for (let b = j; b < Math.min(j + st, ny); b++) for (let a = i; a < Math.min(i + st, nx); a++) V[id(a, b, c2)] = far ? c : f(lo[0] + a * S, lo[1] + b * S, lo[2] + c2 * S); }
    const at = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [], C = [], W = [], g = V3(), dir = [J.e[0] - J.w[0], J.e[1] - J.w[1], J.e[2] - J.w[2]], dl = Math.hypot(...dir), E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const v = [0, 1, 2, 3, 4, 5, 6, 7].map(q => V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]); let neg = 0; for (const x of v) if (x < 0) neg++; if (!neg || neg === 8) continue;
      let x = 0, y = 0, z = 0, m = 0; for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); m++; }
      x = lo[0] + (i + x / m) * S; y = lo[1] + (j + y / m) * S; z = lo[2] + (k + z / m) * S; const h = .0007; for (let r = 0; r < 2; r++) { g.set(f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)).normalize(); const d = f(x, y, z); x -= g.x * d; y -= g.y * d; z -= g.z * d; }
      at[id(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(g.x, g.y, g.z); C.push(clamp(f(x + g.x * .009, y + g.y * .009, z + g.z * .009) / .009, .12, 1)); W.push(((x - J.w[0]) * dir[0] + (y - J.w[1]) * dir[1] + (z - J.w[2]) * dir[2]) / dl);
    }
    const quad = (a, b, c, d, fl) => { if (Math.min(a, b, c, d) < 0) return; fl ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s = V[id(i, j, k)] < 0; if (s !== V[id(i + 1, j, k)] < 0) quad(at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)], s); if (s !== V[id(i, j + 1, k)] < 0) quad(at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)], s); if (s !== V[id(i, j, k + 1)] < 0) quad(at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)], s); }
    return { P, N, I, C, W };
  }
  // around a rim that runs along y through the origin: the driver is at -z, the wrist too
  const grip = (R0 = 0) => { const F = [], ys = [.0335, .0114, -.0104, -.0310]; ys.forEach((y, k) => { const s = [.98, 1.03, 1, .90][k]; F.push([[.0410 * (.5 + .5 * s), y, -.002 - (1 - s) * .03], [.0268, y * .985, .0300 * lerp(1, s, .4)], [.0010, y * .965, .0278], [-.0200, y * .95, .0138], [-.0222, y * .94, -.0090]]); }); const c = Math.cos(.62), sn = Math.sin(.62), R = p => { const l = Math.hypot(p[0], p[2]) || 1, k = (l + R0) / l; return [(p[0] * c - p[2] * sn) * k, p[1], (p[2] * c + p[0] * sn) * k]; }; return { w: R([.064, -.020, -.086]), e: R([.078, -.100, -.205]), across: [.10, .99, 0], F: F.map(f => f.map(R)), T: [[.0745, .006, -.026], [.0510, .033, -.0275], [.0240, .0560, -.0290], [.0000, .0720, -.0250]] }; };
  // free in the air, palm towards -y, fingers along +z, thumb at +x. curl 0 flat .. 1 half closed
  const free = (curl, fan) => { const F = [], xs = [.031, .0105, -.0105, -.030], L = [[.044, .026, .021], [.049, .030, .022], [.045, .028, .022], [.035, .021, .019]]; xs.forEach((x, k) => { let a = .10 + curl * (.42 + k * .10), p = [x, .002 - Math.abs(k - 1.2) * .0022, .088 - [.004, 0, .004, .013][k]]; const sp = (x / .03) * fan, q = [p]; for (let i = 0; i < 3; i++) { p = [p[0] + Math.sin(sp) * L[k][i] * Math.cos(a), p[1] - Math.sin(a) * L[k][i], p[2] + Math.cos(sp) * Math.cos(a) * L[k][i]]; q.push(p); a += curl * [.62, .44][Math.min(i, 1)] + .05; } F.push(q); }); return { w: [0, 0, 0], e: [0, .006, -.150], across: [1, 0, 0], F, T: [[.020, -.008, .018], [.043 + fan * .02, -.017 - curl * .008, .046], [.055 + fan * .045 - curl * .012, -.024 - curl * .016, .074], [.059 + fan * .070 - curl * .030, -.028 - curl * .022, .098]] }; };
  // where on the glove a point is: x = along a finger 0..3 (or -1 on the hand itself), y = 1 on the back .. -1 on the palm side, z = which finger
  const map = (J, m) => { const o = [], S = V3(), Ac = V3(...J.across), bk = V3(), n = V3(), segs = []; J.F.forEach((f, k) => { for (let i = 0; i + 1 < f.length; i++) segs.push([f[i], f[i + 1], i, k]); }); for (let i = 1; i < 3; i++) segs.push([J.T[i], J.T[i + 1], i - 1, 4]); const mid = [0, 1, 2].map(k => (J.F[1][0][k] + J.F[2][0][k]) / 2); segs.push([J.w, mid, -1, 5]); [0, 3].forEach(k => segs.push([J.w, J.F[k][0], -1, 5])); segs.push([J.e, J.w, -2, 5]);
    for (let i = 0; i < m.P.length; i += 3) { let b = null, d = 9, t0 = 0; for (const s of segs) { const [a, c] = s, ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], t = clamp(((m.P[i] - a[0]) * ux + (m.P[i + 1] - a[1]) * uy + (m.P[i + 2] - a[2]) * uz) / (ux * ux + uy * uy + uz * uz)), q = Math.hypot(m.P[i] - a[0] - ux * t, m.P[i + 1] - a[1] - uy * t, m.P[i + 2] - a[2] - uz * t) * (s[2] < 0 ? .62 : 1); if (q < d) { d = q; b = s; t0 = t; } }
      S.set(b[1][0] - b[0][0], b[1][1] - b[0][1], b[1][2] - b[0][2]).normalize(); if (b[3] === 4) bk.set(J.T[1][0] - J.F[0][1][0], J.T[1][1] - J.F[0][1][1], J.T[1][2] - J.F[0][1][2]).addScaledVector(S, -bk.dot(S)).normalize(); else bk.crossVectors(S, Ac).normalize().multiplyScalar(J.back || 1); n.set(m.N[i], m.N[i + 1], m.N[i + 2]); o.push(b[2] < 0 ? b[2] : b[2] + t0, n.dot(bk), b[3]); } return o; };
  const geo = (J) => { const m = sculpt(J), g = new THREE.BufferGeometry(); g.setAttribute('aF', new THREE.Float32BufferAttribute(map(J, m), 3)); g.setAttribute('position', new THREE.Float32BufferAttribute(m.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m.N, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(m.C.flatMap((c, i) => [c, m.W[i]]), 2)); g.setIndex(m.I); return g; };
  // soft black leather. The forearm is a closed shape that thins out into the dark: q hand space, w metres past the wrist
  const vs = 'attribute vec3 aF;varying vec3 vF;attribute vec2 aH;varying vec3 vP,vN,vQ;varying vec2 vH;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vQ=position;vN=mat3(modelMatrix)*normal;vH=aH;vF=aF;gl_Position=projectionMatrix*viewMatrix*w;}';
  // a driving glove: suede in the palm, close-woven cloth on the back, sewn along the sides of the fingers
  const fs = `varying vec3 vP,vN,vQ,vF;varying vec2 vH;uniform float uShow,uCab,uCut;float ln(float d,float w){return clamp((w-abs(d))/(fwidth(d)+1e-5)+.5,0.,1.);}
  vec3 gloveA(vec3 q,vec3 n,float cav,out float ro,out vec3 bump,out float nap){vec3 a=abs(n);vec2 u=a.x>a.y&&a.x>a.z?q.yz:a.y>a.z?q.xz:q.xy;float d=length(cameraPosition-vP),near=ss(1.1,.35,d);float g=texture(uNoise,u*6.).r,h=texture(uNoise,u*70.+.3).b; float back=ss(-.06,.06,vF.y),fin=step(0.,vF.x);
    vec3 c=mix(vec3(.030,.030,.032),vec3(.074,.078,.088),back); c*=.88+.24*g; nap=1.-back; ro=mix(.96,.80,back);
    vec2 w=fract(u*520.)-.5;float wv=(1.-abs(w.x)*.7)*(1.-abs(w.y)*.7);c*=mix(1.,mix(1.,.62+.62*wv,near*ss(.55,.2,fwidth(u.x*520.)+fwidth(u.y*520.))),back); c*=1.+(h-.5)*.35*near*(1.-back);
    float sm=ss(.085,.03,abs(vF.y))*step(-1.5,vF.x); c*=1.-.45*sm; // the seam between the two
    float fold=0.;for(int i=1;i<3;i++){float x=(vF.x-float(i))*9.;fold+=exp(-x*x*5.)+.6*exp(-(x-1.1)*(x-1.1)*7.)+.6*exp(-(x+1.1)*(x+1.1)*7.);}c*=1.-.26*min(fold,1.)*back*fin;
    float kn=ss(.40,.30,abs(vF.x-.0))*step(vF.z,3.5)*fin*ss(.30,.45,vF.y);c=mix(c,vec3(.024,.024,.027),kn*.85); // suede over the knuckles
    float cu=vH.y;c=mix(c,vec3(.022,.022,.025),ss(.036,.038,cu)*ss(.066,.064,cu)); c*=1.-.5*(ln(cu-.037,.0009)+ln(cu-.065,.0009));
    bump=vec3(h,g,texture(uNoise,u*70.+.61).b)-.5;bump*=.22*near;return c*mix(.55,1.,step(.01,uCab))*mix(.28,1.,cav);}
  void main(){ float k=1.-ss(.030,.125,vH.y),A=k*k*(3.-2.*k)*uShow; if(A<.012||vH.y>uCut)discard; vec3 V=normalize(cameraPosition-vP),N=normalize(vN),bp;float ro,nap;vec3 al=gloveA(vQ,N,vH.x,ro,bp,nap);if(dot(N,V)<0.)N=-N;vec3 M=normalize(N+bp);float ed=pow(1.-max(dot(N,V),0.),2.2);al+=al*ed*mix(.7,2.,nap);
    vec3 c=shade(vP,M,V,al,ro,0.,mix(.45,1.,vH.x)); float ng=nightAt(vP);
    if(uCab>.01)c+=al*(cabL(transpose(mat3(uCarM)),(uCarM*vec4(vP,1.)).xyz+vec3(0.,.5,0.),M)*.85+vec3(.62,.40,.26)*uCab*.22);
    c+=uGlowC*pow(max(1.-max(dot(N,V),0.),0.),mix(3.,2.2,step(.01,uCab)))*mix(.075,.055,step(.01,uCab))*k; c*=.25+.75*k; // no light where it goes
    gl_FragColor=vec4(atmos(c,vP),A);}`;
  const mat = (cab = 0) => mkMat({ side: THREE.FrontSide, transparent: true, uniforms: { uShow: { value: 1 }, uCab: { value: cab }, uCut: { value: 9 } }, vs, fs });
  return { geo, grip, free, mat };
})();
