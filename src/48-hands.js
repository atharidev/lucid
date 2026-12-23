// soft joins between shapes
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; }, smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
// ---------- hands: sculpted from joints as one smooth skin, meshed once while loading ----------
const Hands = (() => {
  // round cone between two joints
  const cone = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-12)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - lerp(ra, rb, t); };
  // J: wrist, elbow-ward end, four fingers of four joints (thumb side first), thumb of four joints
  const field = J => {
    const { w, e, F, T } = J, side = [0, 1, 2, 3].map(k => (1.5 - k) / 1.5), y = J.across, FR = [.0098, .0100, .0096, .0084];
    const root = side.map(s => [w[0] + y[0] * s * .0165, w[1] + y[1] * s * .0165, w[2] + y[2] * s * .0165]), eb = [-1, 1].map(s => [[w[0] + y[0] * s * .012, w[1] + y[1] * s * .012, w[2] + y[2] * s * .012], [e[0] + y[0] * s * .015, e[1] + y[1] * s * .015, e[2] + y[2] * s * .015]]);
    return (px, py, pz) => {
      let palm = 9; for (let k = 0; k < 4; k++) palm = smin(palm, cone(px, py, pz, root[k], F[k][0], .0150, .0122 - k * .0004), .013);
      palm = smin(palm, cone(px, py, pz, eb[0][0], eb[0][1], .0205, .0245), .016); palm = smin(palm, cone(px, py, pz, eb[1][0], eb[1][1], .0205, .0245), .016);
      palm = smin(palm, cone(px, py, pz, T[0], T[1], .0170, .0135), .014);
      let d = palm; for (let k = 0; k < 4; k++) { const f = F[k], r = FR[k]; let q = cone(px, py, pz, f[0], f[1], r * 1.12, r); q = smin(q, cone(px, py, pz, f[1], f[2], r * 1.03, r * .92), .0035); q = smin(q, cone(px, py, pz, f[2], f[3], r * .94, r * .80), .003); d = smin(d, q, k && d > palm - .001 ? .010 : .0035); }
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
  const grip = () => { const F = [], ys = [.0325, .0112, -.0100, -.0300]; ys.forEach((y, k) => { const s = [.97, 1.04, 1, .86][k]; F.push([[.0405, y, .001 - (1 - s) * .03], [.0250, y * .985, .0355 * lerp(1, s, .4)], [.0010, y * .97, .0305], [-.0190, y * .96, .0165]]); }); const c = Math.cos(.62), sn = Math.sin(.62), R = p => [p[0] * c - p[2] * sn, p[1], p[2] * c + p[0] * sn]; return { w: R([.064, -.020, -.086]), e: R([.074, -.118, -.196]), across: [.10, .99, 0], F: F.map(f => f.map(R)), T: [[.050, .012, -.066], [.0275, .038, -.042], [.0100, .061, -.0265], [-.0050, .0820, -.0190]].map(R) }; };
  // free in the air, palm towards -y, fingers along +z, thumb at +x. curl 0 flat .. 1 half closed
  const free = (curl, fan) => { const F = [], xs = [.031, .0105, -.0105, -.030], L = [[.044, .026, .021], [.049, .030, .022], [.045, .028, .022], [.035, .021, .019]]; xs.forEach((x, k) => { let a = .10 + curl * (.42 + k * .10), p = [x, .002 - Math.abs(k - 1.2) * .0022, .088 - [.004, 0, .004, .013][k]]; const sp = (x / .03) * fan, q = [p]; for (let i = 0; i < 3; i++) { p = [p[0] + Math.sin(sp) * L[k][i] * Math.cos(a), p[1] - Math.sin(a) * L[k][i], p[2] + Math.cos(sp) * Math.cos(a) * L[k][i]]; q.push(p); a += curl * [.62, .44][Math.min(i, 1)] + .05; } F.push(q); }); return { w: [0, 0, 0], e: [0, .006, -.150], across: [1, 0, 0], F, T: [[.020, -.008, .018], [.043 + fan * .02, -.017 - curl * .008, .046], [.055 + fan * .045 - curl * .012, -.024 - curl * .016, .074], [.059 + fan * .070 - curl * .030, -.028 - curl * .022, .098]] }; };
  const geo = (J) => { const m = sculpt(J), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m.N, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(m.C.flatMap((c, i) => [c, m.W[i]]), 2)); g.setIndex(m.I); return g; };
  // soft black leather. The forearm is a closed shape that thins out into the dark: q hand space, w metres past the wrist
  const vs = 'attribute vec2 aH;varying vec3 vP,vN,vQ;varying vec2 vH;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vQ=position;vN=mat3(modelMatrix)*normal;vH=aH;gl_Position=projectionMatrix*viewMatrix*w;}';
  const fs = `varying vec3 vP,vN,vQ;varying vec2 vH;uniform float uShow,uCab;
  vec3 gloveA(vec3 q,vec3 n,float cav,out float ro,out vec3 bump){vec3 a=abs(n);vec2 u=a.x>a.y&&a.x>a.z?q.yz:a.y>a.z?q.xz:q.xy;float g=texture(uNoise,u*21.).b,h=texture(uNoise,u*47.+.3).g;bump=(vec3(g,h,texture(uNoise,u*21.+.41).b)-.5)*.34;ro=.44+.22*g;return mix(vec3(.030,.030,.034),vec3(.105,.092,.080),step(.01,uCab))*(.55+.75*h)*mix(.30,1.,cav); /* in a car: worn brown-grey leather, so they read against a black dash */}
  void main(){ float k=1.-ss(-.005,.105,vH.y),A=k*k*(3.-2.*k)*uShow; if(A<.012)discard; vec3 V=normalize(cameraPosition-vP),N=normalize(vN),bp;float ro;vec3 al=gloveA(vQ,N,vH.x,ro,bp);if(dot(N,V)<0.)N=-N;vec3 M=normalize(N+bp*.5);
    vec3 c=shade(vP,M,V,al,ro,0.,mix(.45,1.,vH.x)); float ng=nightAt(vP);
    if(uCab>.01)c+=al*(cabL(transpose(mat3(uCarM)),(uCarM*vec4(vP,1.)).xyz+vec3(0.,.5,0.),M)*.85+vec3(.62,.40,.26)*uCab*.30);
    c+=uGlowC*pow(max(1.-max(dot(N,V),0.),0.),mix(3.,2.2,step(.01,uCab)))*mix(.075,.17,step(.01,uCab))*k; c*=.25+.75*k; // no light where it goes
    gl_FragColor=vec4(atmos(c,vP),A);}`;
  const mat = (cab = 0) => mkMat({ side: THREE.FrontSide, transparent: true, uniforms: { uShow: { value: 1 }, uCab: { value: cab } }, vs, fs });
  return { geo, grip, free, mat };
})();
