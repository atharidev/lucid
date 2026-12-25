// ---------- renderer, shared uniforms, post-processing ----------
const canvas = document.getElementById('view');
function fatal(msg) { const f = document.getElementById('fatal'); f.style.display = 'flex'; f.textContent = msg; document.getElementById('title').style.display = 'none'; throw new Error(msg); }
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }); }
catch { fatal('Project Lucid needs WebGL2, and this browser could not start it. Try a current Chrome, Edge, Firefox or Safari with graphics acceleration turned on.'); }
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.autoClear = false; renderer.info.autoReset = false;
renderer.shadowMap.enabled = false;
THREE.ColorManagement.enabled = false;

const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = true;
const camera = new THREE.PerspectiveCamera(62, 1, .2, 6500);
// Layers: 0 the world, 1 things that must not appear in the cube map (player, car), 2 only in the main view.
camera.layers.enable(1); camera.layers.enable(2);

const blank = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })();
const blank3 = (() => { const t = new THREE.Data3DTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, 1); t.format = THREE.RGBAFormat; t.needsUpdate = true; return t; })();
const u = v => ({ value: v });
const U = {
  uTime: u(0), uCityW: u(new THREE.Vector4(1, 0, 0, 0)), uWave: u(new THREE.Vector4()), uNoon: u(0), uCabG: u(2.8), uTod: u(new THREE.Vector4(0, 1, 0, 0)), uWet: u(new THREE.Vector2(0, 1)), uNight: u(0), uSpace: u(0), uUnder: u(0), uWL: u(0), uDeepStar: u(0), uCloudFog: u(0), uPass: u(0), uTaps: u(9), uPlanarOn: u(0), uPlanarY: u(4), uHeadOn: u(0), uBrakeOn: u(0), uFold: u(0), uFlash: u(0), uGolden: u(1), uGlowC: u(V3(.55, .72, 1.1)),
  uSunDir: u(V3(.945, .185, .27).normalize()), uSunCol: u(V3(3.15, 1.72, .82)), uMoonDir: u(V3(-.35, .80, .42).normalize()), uMoonCol: u(V3(.085, .115, .21)),
  uLVmin: u(V3(-445, 3, -340)), uLVsize: u(V3(345, 45, 585)), uHeadPos: u(V3()), uHeadL: u(new THREE.Vector4(.6, .2, 2, 0)), uHeadDir: u(V3(0, 0, 1)), uTailPos: u(V3()), uFocus: u(V3()),
  uStarRot: u(new THREE.Matrix3()), uShadowM: u(new Matrix4()), uShadowN: u(new Matrix4()), uCarM: u(new Matrix4()), uCarA: u(1), uTrain: u(0), uPlanarM: u(new Matrix4()),
  uNoise: u(blank), uNorm: u(blank), uHMap: u(blank), uWMap: u(blank), uFl: u(Array.from({ length: 6 }, () => new THREE.Vector4())), uFlOn: u(0), uPt: u(new THREE.Vector4()), uPtC: u(V3()), uTrail: u(blank), uPlanar: u(blank), uCube: u(null), uNebula: u(null), uLV: u(blank3), uLD: u(blank3), uShadow: u(null), uShadowF: u(null),
  uKon: u([V3(0, -9999, 0), V3(0, -9999, 0), V3(0, -9999, 0)]), uKonL: u([1, 1, 1]), uMem: u(new Array(12).fill(0)), uAtlas: u(blank), uBadge: u(blank), uMir: u(blank), uMirM: u([new Matrix4(), new Matrix4(), new Matrix4()]),
};
// Whatever a material works out, only real numbers reach the picture. One broken pixel in a reflection is blurred into blocks and turns the glass and paint around you black.
const MIRS = LITE ? 512 : 1024;
const SAFE = '\nvoid main(){draw_();vec4 c=gl_FragColor;gl_FragColor=c.r<6e4&&c.g<6e4&&c.b<6e4&&c.r>-6e4&&c.g>-6e4&&c.b>-6e4&&c.a>-9.&&c.a<9.?c:vec4(0.);}';
function mkMat({ vs, fs, uniforms = {}, ...o }) {
  return new THREE.ShaderMaterial({ vertexShader: VLIB + vs, fragmentShader: LIB + fs.replace(/void main\(\)/, 'void draw_()') + SAFE, uniforms: Object.assign(uniforms, U), ...o });
}

// ---------- far places: on a phone their shaders and shapes are made ready when you come near, not at the start ----------
const Places = (() => {
  const L = {}, ready = {}; let on = false, busy = null; if (!LITE) return { here() {}, near() {}, base: [], async warm() {}, L };
  return { L, base: null, here(k) { scene.traverse(o => { if (o.userData.pl === undefined) { o.userData.pl = k || ''; if (k) (L[k] ||= []).push(o); } }); }, open() { on = true; },
    async warm(k) { if (!on || ready[k] || !L[k]) return busy; ready[k] = 1; const was = busy; return busy = (async () => { await was; await fetchSome(L[k]); ready[k] = 2; busy = null; })(); }, is: k => !on || !L[k] || ready[k] === 2 };
})();

// ---------- a phone keeps a shape only once: on the graphics card ----------
const drop = a => { if (a && a.array.length && a.usage === THREE.StaticDrawUsage) { const b = a.array; a.array = new b.constructor(0); giveBack(b); } };
// once it is there, the lists here go. keep: still needed for a while; only: the one list that stays
function lighten(g) {
  if (!LITE || !g || g.userData.lit || g.userData.keep) return g; g.userData.lit = 1; if (!g.attributes.position) return g; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
  const N = g.attributes.normal; if (N && N.isBufferAttribute && N.itemSize === 3 && N.array instanceof Float32Array && N.count > 2000 && N.usage === THREE.StaticDrawUsage) { let v = N.slim; if (!v) { const a = N.array, o = new Int16Array(N.count * 4); for (let i = 0, k = 0; k < o.length; i += 3, k += 4) { o[k] = a[i] * 32767; o[k + 1] = a[i + 1] * 32767; o[k + 2] = a[i + 2] * 32767; } v = N.slim = new THREE.BufferAttribute(o, 4, true); } g.setAttribute('normal', v); g.userData.mate?.setAttribute('normal', v); if (N.array.length) { const b = N.array; N.array = new Float32Array(0); giveBack(b); } }
  if (g.index && g.index.array instanceof Uint32Array && g.attributes.position.count < 65536 && !g.index.version) { const I = g.index; g.setIndex(I.slim ||= new THREE.BufferAttribute(Uint16Array.from(I.array), 1)); }
  const f = function () { this.onUploadCallback = () => {}; drop(this); }; for (const k in g.attributes) { const a = g.attributes[k]; if (k !== g.userData.only && a.isBufferAttribute && !a.isInstancedBufferAttribute && a.usage === THREE.StaticDrawUsage && a.array.byteLength > 24000) a.onUpload(f); } if (g.index && !g.userData.keepIx && g.index.array.byteLength > 12000) g.index.onUpload(f); return g;
}
// While the world is being put together on a phone: what is finished goes to the graphics card at once, and the browser gets a moment to clear up. Otherwise everything would be held here together just before the first picture.
const breathe = (() => {
  const box = new THREE.Scene(), cam = new THREE.Camera(), one = LITE && new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }), m = LITE && new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=vec4(2.,2.,2.,1.)+0.*position.x;}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' });
  return async () => {
    if (!LITE) return; const fresh = new Set(); scene.traverse(o => { if (o.userData.sent) return; o.userData.sent = 1; if (o.isMesh && o.geometry.attributes.position && !o.userData.pl) fresh.add(o.geometry); });
    for (const g of fresh) { lighten(g); const o = new THREE.Mesh(g, m); o.frustumCulled = false; box.add(o); } if (fresh.size) { const t = renderer.getRenderTarget(); renderer.setRenderTarget(one); renderer.render(box, cam); renderer.setRenderTarget(t); box.clear(); }
    await new Promise(r => setTimeout(r, 0));
  };
})();
const shedShape = g => { if (!LITE) return; if (!g.boundingBox) g.computeBoundingBox(); for (const k in g.attributes) if (k !== g.userData.only) drop(g.attributes[k]); if (!g.userData.keepIx) drop(g.index); };

// ---------- noise textures ----------
{
  const N = 256, A = new Uint8Array(N * N * 4), B = new Uint8Array(N * N * 4), h = new Float32Array(N * N), r = rng(77);
  const lat = (n, seed) => { const q = rng(seed), a = new Float32Array(n * n).map(() => q()); return (x, y) => { x *= n; y *= n; const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, uu = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const g = (i, j) => a[((j % n + n) % n) * n + ((i % n + n) % n)]; return lerp(lerp(g(xi, yi), g(xi + 1, yi), uu), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), uu), v); }; };
  const mk = s => { const l = [4, 8, 16, 32, 64, 128].map((n, i) => lat(n, s + i)); return (x, y) => { let v = 0, a = .5, t = 0; for (const f of l) { v += a * f(x, y); t += a; a *= .52; } return v / t; }; };
  const f1 = mk(10), f2 = mk(50), f3 = lat(32, 5);
  const C = 9, pts = [...Array(C * C)].map(() => [r(), r()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, X = x / N, Y = y / N; let a = 9, b = 9; const cx = Math.floor(X * C), cy = Math.floor(Y * C);
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const p = pts[((cy + j + C) % C) * C + (cx + k + C) % C]; const d = Math.hypot(cx + k + p[0] - X * C, cy + j + p[1] - Y * C); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const v = f1(X, Y), w = f2(X, Y); h[y * N + x] = w;
    A[i] = clamp((v - .5) * 1.7 + .5) * 255; A[i + 1] = clamp(1 - (b - a) * 1.25) * 255; A[i + 2] = f3(X, Y) * 255; A[i + 3] = clamp((w - .5) * 1.7 + .5) * 255;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, g = (a, b) => h[((b + N) % N) * N + (a + N) % N];
    B[i] = clamp(.5 + (g(x - 1, y) - g(x + 1, y)) * 7) * 255; B[i + 1] = clamp(.5 + (g(x, y - 1) - g(x, y + 1)) * 7) * 255; B[i + 2] = clamp((h[y * N + x] - .5) * 1.7 + .5) * 255; B[i + 3] = 255;
  }
  for (const [k, d] of [['uNoise', A], ['uNorm', B]]) { const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; U[k].value = shed(t); }
}

// ---------- full-screen helper ----------
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsScene = new THREE.Scene();
const fsTri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)));
fsTri.frustumCulled = false; fsScene.add(fsTri);
function pass(mat, target) { fsTri.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); }
const FSV = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const fsMat = (fs, uniforms, lib = false) => new THREE.ShaderMaterial({ vertexShader: FSV, fragmentShader: (lib ? LIB : 'precision highp float;') + 'varying vec2 vUv;\n' + fs, uniforms: lib ? Object.assign(uniforms, U) : uniforms, depthTest: false, depthWrite: false });

// ---------- nebula, painted once into a cube map ----------
const nebulaRT = new THREE.WebGLCubeRenderTarget(LITE ? 256 : 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
{
  const m = fsMat(`uniform vec3 F,R,T;
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    #define H(o) h33(i+o).x
    return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.07+3.1;a*=.52;}return s;}
  void main(){
    vec3 d=normalize(F+R*(vUv.x*2.-1.)+T*(vUv.y*2.-1.));
    vec3 q=d*2.1+vec3(4.,1.,7.); vec3 w=vec3(fb(q),fb(q+5.2),fb(q+9.7));
    float a=fb(q+w*1.9),b=fb(q*1.7+w*2.6+11.),dust=fb(q*2.6+w*1.2+20.);
    float band=exp(-pow(dot(d,normalize(vec3(.32,.78,-.42)))+.18*(w.x-.5),2.)*5.5);
    vec3 c=vec3(.0045,.0045,.016);
    c+=vec3(.075,.040,.150)*pow(ss(.28,.92,a),1.5)*(.40+band);
    c+=vec3(.31,.180,.082)*pow(ss(.36,.96,b),1.8)*band*1.1;
    c+=vec3(.05,.10,.21)*pow(ss(.42,.85,w.z),2.)*(.35+.6*band);
    c+=vec3(.17,.075,.15)*pow(ss(.42,.95,a*b*1.9),1.8)*band;
    c*=1.-.78*ss(.50,.74,dust)*band;
    vec3 g=d*170.; vec3 cc=floor(g),h=h33(cc); c+=step(.965,h.x)*ss(.3,0.,length(fract(g)-.5))*band*.10;
    gl_FragColor=vec4(c,1.);}`, { F: u(V3()), R: u(V3()), T: u(V3()) }, true);
  U.uCube.value = nebulaRT.texture; U.uNebula.value = null;
  const faces = [[[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[-1, 0, 0], [0, 0, 1], [0, -1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, -1]], [[0, 0, 1], [1, 0, 0], [0, -1, 0]], [[0, 0, -1], [-1, 0, 0], [0, -1, 0]]];
  U.uCube.value = null;
  faces.forEach(([f, r, t], i) => { m.uniforms.F.value.set(...f); m.uniforms.R.value.set(...r); m.uniforms.T.value.set(...t); fsTri.material = m; renderer.setRenderTarget(nebulaRT, i); renderer.render(fsScene, fsCam); });
  renderer.setRenderTarget(null); m.dispose();
  U.uNebula.value = nebulaRT.texture;
}

// ---------- render targets ----------
const HF = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
let rtMain, rtVol, rtVolB, rtBloom = [], rtShadow, rtShadowN, rtPlanar, cubeA, cubeB;
let vw = 0, vh = 0, resScale = 1;
function dropTargets() { for (const t of [rtMain, rtVol, rtVolB, ...rtBloom, ...upRT, rtShadow, rtShadowN, rtPlanar, cubeA, cubeB]) t?.dispose(); upRT.length = 0; vw = vh = 0; renderer.setSize(2, 2, false); } // while another game has the screen
function buildTargets(full) {
  const dpr = Math.min(window.devicePixelRatio || 1, Q.px, LITE ? Math.sqrt(1.05e6 / (innerWidth * innerHeight)) : 9);
  const w = Math.max(320, Math.round(innerWidth * dpr * resScale)), h = Math.max(200, Math.round(innerHeight * dpr * resScale));
  if (!full && w === vw && h === vh) return;
  vw = w; vh = h;
  renderer.setPixelRatio(1); renderer.setSize(w, h, false);
  rtMain?.dispose(); rtVol?.dispose(); rtVolB?.dispose(); rtBloom.forEach(t => t.dispose());
  const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  rtMain = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: Q.msaa, depthTexture: dt, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const vwid = Math.max(2, w >> 2), vhei = Math.max(2, h >> 2);
  rtVol = new THREE.WebGLRenderTarget(vwid, vhei, HF); rtVolB = new THREE.WebGLRenderTarget(vwid, vhei, HF);
  rtBloom = []; for (let i = 0, a = w >> 1, b = h >> 1; i < 6 && b > 4; i++, a >>= 1, b >>= 1) rtBloom.push(new THREE.WebGLRenderTarget(Math.max(a, 2), Math.max(b, 2), HF));
  if (full) {
    rtShadow?.dispose(); rtShadowN?.dispose(); rtPlanar?.dispose(); cubeA?.dispose(); cubeB?.dispose();
    const sm = n => { const r = new THREE.WebGLRenderTarget(n, n, { type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), t = r.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter; renderer.setRenderTarget(r); renderer.clear(true, true, false); renderer.setRenderTarget(null); return r; }; /* cleared at once: a depth texture nobody has drawn into is refused by the graphics card, and every draw that reads it with it */
    rtShadow = sm(Q.shadow); rtShadowN = sm(Q.taps > 5 ? 2048 : 2); U.uShadowF.value = rtShadowN.depthTexture;
    U.uShadow.value = rtShadow.depthTexture; U.uTaps.value = Q.taps;
    const cu = { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter };
    cubeA = new THREE.WebGLCubeRenderTarget(Q.cube, cu); cubeB = new THREE.WebGLCubeRenderTarget(Q.cube, cu);
    cubeFace = -12; U.uCube.value = nebulaRT.texture;
  }
  if (rtPlanar) { rtPlanar.dispose(); rtPlanar = null; }
  if (Q.planar) rtPlanar = new THREE.WebGLRenderTarget(Math.round(w * Q.planar), Math.round(h * Q.planar), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  U.uPlanar.value = rtPlanar ? rtPlanar.texture : blank;
}

// ---------- cube map around the player, one face a frame, double-buffered ----------
let cubeFace = -12;
const cubeCam = new THREE.PerspectiveCamera(-90, 1, .5, 1600);
const CF = [[[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, -1]], [[0, -1, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]]].map(a => a.map(b => V3(...b)));
const cubePos = V3();
const thin = [], thinly = on => { for (const m of thin) m.geometry = on ? m.userData.thin : m.userData.whole; }; // on a phone the ground in a reflection is made of wider steps
const lean = []; // what a reflection 128 pixels wide can do without steps aside for it
function renderCube(focus) {
  const f = ((cubeFace % 6) + 6) % 6; if (f === 0) cubePos.copy(focus);
  cubeCam.position.copy(cubePos); cubeCam.up.copy(CF[f][1]); cubeCam.lookAt(TMP1.copy(cubePos).add(CF[f][0])); cubeCam.updateMatrixWorld();
  cubeB.texture.generateMipmaps = f === 5;
  U.uPass.value = 1; renderer.setRenderTarget(cubeB, f); renderer.clear(true, true, false); thinly(true); lean.forEach(k => k(true, cubePos)); renderer.render(scene, cubeCam); lean.forEach(k => k(false, cubePos)); thinly(false); U.uPass.value = 0;
  if (f === 5) { const t = cubeA; cubeA = cubeB; cubeB = t; U.uCube.value = cubeA.texture; }
  cubeFace++;
}
const TMP1 = V3(), TMP2 = V3(), TMP3 = V3(), TMP4 = V3(), QT1 = new Quaternion(), MT1 = new Matrix4();

// ---------- shadow map that follows the player ----------
const shCam = new THREE.OrthographicCamera(-70, 70, 70, -70, 1, 420); shCam.layers.enable(1); shCam.layers.enable(3); // 3: things only the shadow map sees
const shadowMat = new THREE.ShaderMaterial({ vertexShader: VLIB + `void main(){mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
  M=M*instanceMatrix;
  #endif
  vec3 n=vec3(0.);vec4 w=M*vec4(position,1.);w.xyz=foldP(w.xyz,n);gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', uniforms: U, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 3 });
const casters = [], NF = V3();
const caster = (m, mat) => { m.userData.sm = mat || shadowMat; casters.push(m); return m; };
const shScene = new THREE.Scene(); shScene.matrixWorldAutoUpdate = false;
const bias = new Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
function renderShadow(focus, dir, ext, near = false) {
  shCam.near = near ? 150 : 1; shCam.far = near ? 250 : 420;
  shCam.left = shCam.bottom = -ext; shCam.right = shCam.top = ext; shCam.updateProjectionMatrix();
  shCam.position.copy(focus).addScaledVector(dir, 200); shCam.up.set(0, 1, 0); shCam.lookAt(focus); shCam.updateMatrixWorld();
  // snap to whole texels so edges stay still while walking
  const tx = 2 * ext / (near ? 2048 : Q.shadow);
  TMP2.set(1, 0, 0).applyQuaternion(shCam.quaternion); TMP3.set(0, 1, 0).applyQuaternion(shCam.quaternion);
  TMP4.copy(shCam.position); const px = TMP4.dot(TMP2), py = TMP4.dot(TMP3);
  shCam.position.addScaledVector(TMP2, Math.round(px / tx) * tx - px).addScaledVector(TMP3, Math.round(py / tx) * tx - py); shCam.updateMatrixWorld();
  (near ? U.uShadowN : U.uShadowM).value.copy(bias).multiply(shCam.projectionMatrix).multiply(shCam.matrixWorldInverse);
  const keep = []; const vis = m => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true; };
  const full = []; for (const m of casters) { if (!vis(m)) continue; keep.push(m, m.material, m.parent); m.material = m.userData.sm; const g = m.userData.sg; if (g && g !== m.geometry) { full.push(m, m.geometry); m.geometry = g; } } // sg: a lighter shape is enough for a shadow
  const kids = shScene.children; kids.length = 0; for (let i = 0; i < keep.length; i += 3) kids.push(keep[i]);
  renderer.setRenderTarget(near ? rtShadowN : rtShadow); renderer.clear(true, true, false); renderer.render(shScene, shCam);
  for (let i = 0; i < keep.length; i += 3) keep[i].material = keep[i + 1]; for (let i = 0; i < full.length; i += 2) full[i].geometry = full[i + 1];
}

// ---------- planar mirror: wet streets, shop floors, the pool among the stars ----------
const plCam = new THREE.PerspectiveCamera(); plCam.layers.enable(1);
const clipP = new THREE.Plane(), clipV = new THREE.Vector4(), qv = new THREE.Vector4();
// what lies wholly under the mirror, or would be a speck in it, is left out of the reflection
let plList = null; const plHid = [], plS = new THREE.Sphere();
function plSkip(y) {
  if (!plList) { plList = []; scene.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.frustumCulled || !m.geometry.attributes.position) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); plList.push(m); }); }
  for (const m of plList) { if (!m.visible) continue; const g = m.geometry; plS.copy(g.boundingSphere).applyMatrix4(m.matrixWorld); const d = plS.center.distanceTo(plCam.position), flat = Math.abs(m.matrixWorld.elements[5] - 1) < 1e-3, top = flat ? g.boundingBox.max.y + m.matrixWorld.elements[13] : plS.center.y + plS.radius; if (top < y + .04 || plS.radius < d * .035) { m.visible = false; plHid.push(m); } }
}
let planarLight = null, planarHook = null; // what stands in the puddles need not be what stands above them
function renderPlanar(y) {
  const flip = v => v.set(v.x, -v.y, v.z);
  camera.getWorldPosition(TMP1); const dy = TMP1.y - y; if (dy < .02) return false;
  camera.getWorldDirection(TMP2); TMP3.set(0, 1, 0).applyQuaternion(camera.quaternion);
  plCam.position.set(TMP1.x, y - dy, TMP1.z); flip(TMP2); flip(TMP3);
  plCam.up.copy(TMP3); TMP4.copy(plCam.position).add(TMP2); plCam.lookAt(TMP4);
  plCam.near = camera.near; plCam.far = camera.far; plCam.updateMatrixWorld(); plCam.projectionMatrix.copy(camera.projectionMatrix);
  U.uPlanarM.value.copy(bias).multiply(plCam.projectionMatrix).multiply(plCam.matrixWorldInverse);
  clipP.setComponents(0, 1, 0, -y + .015).applyMatrix4(plCam.matrixWorldInverse); clipV.set(clipP.normal.x, clipP.normal.y, clipP.normal.z, clipP.constant);
  const p = plCam.projectionMatrix, e = p.elements; qv.set((Math.sign(clipV.x) + e[8]) / e[0], (Math.sign(clipV.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
  clipV.multiplyScalar(2 / clipV.dot(qv)); e[2] = clipV.x; e[6] = clipV.y; e[10] = clipV.z + 1; e[14] = clipV.w; plCam.projectionMatrixInverse.copy(p).invert();
  U.uPass.value = 2; const on = U.uPlanarOn.value; U.uPlanarOn.value = 0; U.uPlanar.value = blank;
  plSkip(y); planarLight?.(true); renderer.setRenderTarget(rtPlanar); renderer.clear(true, true, false); planarHook && planarHook(true); thinly(true); renderer.render(scene, plCam); thinly(false); planarHook && planarHook(false); planarLight?.(false); for (const m of plHid) m.visible = true; plHid.length = 0;
  U.uPlanar.value = rtPlanar.texture; U.uPlanarOn.value = on; U.uPass.value = 0; return true;
}

// ---------- light standing in the air: neon in mist, shafts in water ----------
const volMat = fsMat(`uniform sampler2D tD; uniform mat4 uIVP; uniform vec3 uEye; uniform vec2 uNF; uniform float uSteps,uFrame,uMist;
float mist(vec3 p){float a=texture(uNoise,p.xz*.013+vec2(uTime*.0035,p.y*.02)).r,b=texture(uNoise,p.xz*.041-vec2(uTime*.006,-p.y*.05)).a;return a*.65+b*.35;}
void main(){
  float z=texture(tD,vUv).r; vec4 w=uIVP*vec4(vUv*2.-1.,z*2.-1.,1.); vec3 P=w.xyz/w.w,v=P-uEye; float L=length(v); vec3 rd=v/L;
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uFrame*.61803); vec3 acc=vec3(0.);
  int N=int(uSteps);
  if(uUnder>.5){
    float far=min(L,58.),dt=far/uSteps; vec3 ld=normalize(uSunDir+vec3(0.,1.15,0.));
    float ph=.35+1.5*pow(max(dot(rd,ld),0.),4.);
    for(int i=0;i<N;i++){
      vec3 p=uEye+rd*(float(i)+j)*dt; float k=-p.y; if(k<0.||uSpace>.5)continue;
      vec2 q=(p+ld*(k/ld.y)).xz;
      float a=texture(uNoise,q*.021+uTime*.0045).g,b=texture(uNoise,q*.030-uTime*.0052).g; float c=a*b; c*=c*c;
      acc+=vec3(.16,.62,.60)*c*3.2*exp(-k*vec3(.09,.038,.034))*exp(-float(i)*dt*vec3(.07,.035,.032))*dt;
    }
    acc*=.052*ph*(1.-uDeepStar);
  } else if(uSpace<.98){
    float far=min(L,mix(170.,74.,uNight)); if(rd.y<-.001&&uEye.x>-20.)far=min(far,uEye.y/-rd.y); float dt=far/uSteps;
    float sd=max(dot(rd,uSunDir),0.),ph=.06+.75*pow(sd,10.);
    vec4 sq=uShadowM*vec4(uEye,1.),sr=uShadowM*vec4(rd,0.);
    vec3 town=vec3(0.);
    for(int i=0;i<N;i++){
      float t=(float(i)+j)*dt; vec3 p=uEye+rd*t; float ng=nightAt(p),tr=exp(-t*.010);
      if(ng<.98){vec3 q=(sq+sr*t).xyz; float s=(all(greaterThan(q.xy,vec2(0.)))&&all(lessThan(q.xy,vec2(1.)))&&uTaps>.5)?texture(uShadow,vec3(q.xy,q.z-.001)):1.;
        acc+=vec3(1.,.52,.23)*s*ph*(1.-ng)*exp(-max(p.y,0.)*.035)*dt*.0072*(1.-spaceAt(p.y));}
      if(ng>.02){
        if(!inKon(p)){float m=mist(p); float den=.0058*exp(-max(p.y-4.,0.)*.10)*(.35+1.9*m*m)+.013*uMist*exp(-abs(p.y-5.)*.9)*ss(.42,.8,m);
          town+=(volLightFog(p)*2.1+vec3(.030,.040,.085))*den*ng*tr*dt*2.1;
          town+=konLight(p,vec3(0.,0.,1.))*den*tr*dt*.10;}
      }
      if(uHeadOn>.01){vec3 h=p-uHeadPos; float hd=length(h); float c=ss(.90,.985,dot(h/hd,uHeadDir)); acc+=vec3(1.,.88,.68)*uHeadOn*c*.012/(1.+hd*.16+hd*hd*.008)*tr*dt*(.35+.65*ng)*ss(60.,20.,hd);}
    }
    acc+=town/(1.+3.2*dot(town,vec3(.3,.55,.15))); /* a street of shop windows glows, it does not turn to milk */
  }
  if(!(dot(acc,acc)<1e6))acc=vec3(0.);gl_FragColor=vec4(min(acc,vec3(4.)),uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)));}`, { uNF: u(new THREE.Vector2()), tD: u(null), uIVP: u(new Matrix4()), uEye: u(V3()), uSteps: u(16), uFrame: u(0), uMist: u(1) }, true);
const volBlur = fsMat(`uniform sampler2D tA; uniform vec2 uPx; void main(){vec4 c=texture2D(tA,vUv);vec3 s=c.rgb*2.;float w=2.;
  for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){if(i==0&&j==0)continue;vec4 q=texture2D(tA,vUv+vec2(float(i),float(j))*uPx);float k=exp(-abs(q.a-c.a)/(c.a*.12+.4))*(1.-.12*float(i*i+j*j)/2.);k=max(k,0.);s+=q.rgb*k;w+=k;}
  gl_FragColor=vec4(s/w,c.a);}`, { tA: u(null), uPx: u(new THREE.Vector2()) });
const downMat = fsMat(`uniform sampler2D tA; uniform vec2 uPx; uniform float uFirst; vec3 g(vec2 o){return texture2D(tA,vUv+o*uPx).rgb;}
  vec3 k(vec3 c){if(!(dot(c,c)<1e9))return vec3(0.);float l=max(c.r,max(c.g,c.b));return min(c,vec3(9.))/(1.+l*.12);}
  void main(){vec3 a=g(vec2(-1.,-1.)),b=g(vec2(1.,-1.)),c=g(vec2(-1.,1.)),d=g(vec2(1.,1.)),e=g(vec2(0.));
  vec3 s; if(uFirst>.5){s=(k(a)+k(b)+k(c)+k(d))*.2+k(e)*.2;float l=dot(s,vec3(.3,.59,.11));s*=smoothstep(.55,1.75,l);}else s=(a+b+c+d)*.2+e*.2; gl_FragColor=vec4(s,1.);}`, { tA: u(null), uPx: u(new THREE.Vector2()), uFirst: u(0) });
const upMat = fsMat(`uniform sampler2D tA,tB; uniform vec2 uPx; uniform float uW; void main(){vec3 s=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture2D(tA,vUv+vec2(float(i),float(j))*uPx).rgb*(i==0?2.:1.)*(j==0?2.:1.);
  gl_FragColor=vec4(s/16.*uW+texture2D(tB,vUv).rgb,1.);}`, { tA: u(null), tB: u(null), uPx: u(new THREE.Vector2()), uW: u(1) });
const finalMat = fsMat(`uniform sampler2D tC,tV,tB,tD; uniform vec2 uNF,uVpx;
  vec3 vol(vec2 uv){float z=texture2D(tD,uv).r;z=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));vec2 q=uv*uVpx-.5,f=fract(q),b=(floor(q)+.5)/uVpx;vec3 s=vec3(0.);float w=0.;for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 o=vec2(float(i),float(j));vec4 c=texture2D(tV,b+o/uVpx);float k=(i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)/(.02+abs(c.a-z)/z);s+=c.rgb*k;w+=k;}return s/max(w,1e-5);}
  uniform float uInk,uToon,uHit,uInkT,uAsp; uniform vec2 uInkC; uniform vec3 uInkCol; uniform float uT,uExpo,uUnderW,uLens,uFade,uSpeed,uNightW,uSpaceW,uAA,uSeat; uniform vec2 uPx; uniform vec3 uTint;
  vec3 aces(vec3 v){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
    v=A*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(B*(a/b),0.,1.);}
  float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float L(vec3 c){return dot(c/(1.+c),vec3(.299,.587,.114));}
  void main(){
    vec2 c=vUv-.5,uv=vUv; float r2=dot(c,c);
    uv+=uUnderW*.0021*vec2(sin(vUv.y*21.+uT*1.3),cos(vUv.x*18.+uT*1.05));
    if(uLens>.002){vec2 g=vUv*vec2(9.,3.);g.y+=uT*.35;vec2 id=floor(g);vec2 f=fract(g)-.5;float h=hs(id);vec2 o=f-(vec2(h,fract(h*7.))-.5)*.5;float d=length(o*vec2(1.,.55));uv+=o*(1.-smoothstep(0.,.24,d))*uLens*.11*step(.35,h);uv+=uLens*.010*vec2(sin(vUv.y*34.+uT*6.),sin(vUv.x*23.-uT*5.));}
    vec2 ca=c*r2*(.0045+uSpeed*.012);
    vec3 col;
    if(uAA>.5){vec3 M=texture2D(tC,uv).rgb;vec3 a=texture2D(tC,uv+vec2(-1.,-1.)*uPx).rgb,b=texture2D(tC,uv+vec2(1.,-1.)*uPx).rgb,d=texture2D(tC,uv+vec2(-1.,1.)*uPx).rgb,e=texture2D(tC,uv+vec2(1.,1.)*uPx).rgb;
      float la=L(a),lb=L(b),ld=L(d),le=L(e),lm=L(M);float mn=min(lm,min(min(la,lb),min(ld,le))),mx=max(lm,max(max(la,lb),max(ld,le)));
      vec2 dir=vec2(-((la+lb)-(ld+le)),((la+ld)-(lb+le)));float rd=max((la+lb+ld+le)*.03125,.0078);dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+rd),-8.,8.)*uPx;
      vec3 A=.5*(texture2D(tC,uv+dir*(-.1667)).rgb+texture2D(tC,uv+dir*.1667).rgb);vec3 B=A*.5+.25*(texture2D(tC,uv-dir*.5).rgb+texture2D(tC,uv+dir*.5).rgb);float lb2=L(B);col=(lb2<mn||lb2>mx)?A:B;
    } else col=vec3(texture2D(tC,uv+ca).r,texture2D(tC,uv).g,texture2D(tC,uv-ca).b);
    if(!(dot(col,col)<1e9))col=vec3(0.); if(uVpx.x>1.)col+=vol(uv);
    col+=texture2D(tB,uv).rgb*(.050+.012*uNightW+.018*uSpaceW);
    col*=uExpo;
    col*=1.-r2*(.62+.25*uNightW)*(1.-.62*uSeat);
    col=aces(col*1.06);
    float l=dot(col,vec3(.2126,.7152,.0722));
    col=mix(vec3(l),col,1.10);
    col=mix(col,col*uTint,.55);
    col=pow(col,vec3(1./2.2));
    // the page: flat colour and an inked outline while the drift is hot, lines that rush past, one drawn frame at the bite
    float toon=max(uToon,uHit); if(toon>.01){ vec2 o=uPx*1.25; float a=L(texture2D(tC,uv+vec2(o.x,0.)).rgb*uExpo),b=L(texture2D(tC,uv-vec2(o.x,0.)).rgb*uExpo),d=L(texture2D(tC,uv+vec2(0.,o.y)).rgb*uExpo),e=L(texture2D(tC,uv-vec2(0.,o.y)).rgb*uExpo); float ed=length(vec2(a-b,d-e))/(.10+.5*(a+b+d+e)*.5),ink=smoothstep(.30,.85,ed)*toon;
      float v=max(col.r,max(col.g,col.b))+1e-4,s=v*5.,fl=floor(s),p=(fl+smoothstep(.38,.62,s-fl))/5.; vec3 flat_=col*(max(p,.06)/v); flat_=mix(vec3(dot(flat_,vec3(.3,.59,.11))),flat_,1.28); col=mix(col,flat_,toon*.78); col=mix(col,vec3(.035,.025,.06),ink*.85); }
    if(uInk>.01||uHit>.01){ vec2 d=(vUv-.5-uInkC)*vec2(uAsp,1.); float rr=length(d),an=atan(d.y,d.x)/6.28318+.5,k=max(uInk,uHit),wh=0.,bl=0.; for(int i=0;i<2;i++){ float n=i==0?84.:132.,x=an*n,id=floor(x),h=hs(vec2(id+float(i)*31.,uInkT)),h2=hs(vec2(id*1.7+3.,uInkT+9.)),r0=mix(.92,.62,k)+h2*.42,t=max(0.,rr-r0)/(1.25-r0),w=abs(fract(x)-.5); float l=step(1.-.60*k,h)*smoothstep(0.,.04,.40*t*(.5+h2)-w+.0)*smoothstep(0.,.10,t); if(i==0)wh=max(wh,l);else bl=max(bl,l); }
      float m=mix(1.,smoothstep(-.20,.10,vUv.y-.5),uSeat)*min(1.,k*1.4); col=mix(col,vec3(.03,.02,.05),bl*.62*m); col=mix(col,mix(vec3(1.),pow(uInkCol,vec3(.4545)),.25),wh*.72*m); }
    if(uHit>.01){ float q=smoothstep(.30,.36,dot(col,vec3(.3,.59,.11))); vec3 pap=mix(vec3(.80),pow(uInkCol,vec3(.4545)),.55)*.86; col=mix(col,mix(vec3(.05,.03,.08),pap,q),smoothstep(.15,.6,uHit)*.5); }
    float g=hs(vUv/uPx+fract(uT*13.7)*311.)+hs(vUv/uPx+fract(uT*7.3)*177.)-1.;
    col+=g*.016*(1.-.55*l)+(hs(vUv/uPx+91.)-.5)/255.;
    gl_FragColor=vec4(mix(col,vec3(0.),uFade),1.);}`,
  { uInk: u(0), uToon: u(0), uHit: u(0), uInkT: u(0), uAsp: u(1.7), uInkC: u(new THREE.Vector2()), uInkCol: u(V3(1, 1, 1)), tD: u(null), uNF: u(new THREE.Vector2(.1, 100)), uVpx: u(new THREE.Vector2()), tC: u(null), tV: u(blank), tB: u(null), uT: u(0), uExpo: u(1), uUnderW: u(0), uLens: u(0), uFade: u(0), uSpeed: u(0), uNightW: u(0), uSpaceW: u(0), uAA: u(0), uSeat: u(0), uPx: u(new THREE.Vector2()), uTint: u(V3(1, 1, 1)) });

let frameNo = 0;
// ---------- the three mirrors of the car you sit in: each one a small window that looks back ----------
const Mirrors = (() => {
  const W = MIRS, H = 176, rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: 4 }), cam = new THREE.PerspectiveCamera(30, 1, .1, 1500), BOX = [[0, 512], [512, 256], [768, 256]], WANT = [V3(0, -.045, -1), V3(-.16, -.035, -1), V3(.20, -.035, -1)], CV = [.62, .40, .40], m = V3(), n = V3(), d = V3(), e = V3(), q = new Quaternion(), bias = new Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); let k = 0; cam.layers.enable(1);
  function one(g, root, eye) {
    g.mesh.updateWorldMatrix(true, false); m.copy(g.c).applyMatrix4(g.mesh.matrixWorld); root.getWorldQuaternion(q); d.copy(WANT[g.id]).normalize().applyQuaternion(q); // d: where this mirror is set to look
    const dist = eye.distanceTo(m) * CV[g.id]; e.copy(m).addScaledVector(d, -dist); n.set(0, 1, 0).applyQuaternion(q); cam.up.copy(n); cam.position.copy(e); cam.lookAt(m); const [x, w] = BOX[g.id];
    cam.aspect = w / H; cam.fov = 2 * Math.atan(g.r * 1.06 / cam.aspect / dist) * 57.2958 * (g.id ? 1.28 : 1.02); cam.near = dist + .035; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    U.uMirM.value[g.id].copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(g.mesh.matrixWorld);
    rt.viewport.set(x, 0, w, H); rt.scissor.set(x, 0, w, H); rt.scissorTest = true; const tp = U.uTaps.value, t = U.uMir.value; U.uMir.value = blank; U.uTaps.value = Math.min(tp, 4); U.uPass.value = 1; renderer.setRenderTarget(rt); renderer.clear(true, true, false); renderer.render(scene, cam); U.uPass.value = 0; U.uTaps.value = tp; U.uMir.value = rt.texture; void t;
  }
  // the middle one every other frame, the two outside ones in turn
  return { rt, cam, draw(car, eye, all) { if (all) for (const g of car.mir) one(g, car.root, eye); else { const id = [0, 1, 0, 2][k++ % 4], g = car.mir.find(v => v.id === id); if (g) one(g, car.root, eye); } } };
})();
function renderFrame(focus, keyDir, planarY, seat) {
  renderer.info.reset(); frameNo++;
  scene.updateMatrixWorld(); camera.updateMatrixWorld();
  renderShadow(focus, keyDir, U.uSpace.value > .5 ? 60 : 62);
  if (Q.taps > 5) { camera.getWorldDirection(NF); renderShadow(NF.multiplyScalar(4.5).add(camera.position), keyDir, 9, true); }
  renderCube(TMP1.copy(focus).setY(focus.y + 1.2)); if (cubeFace < 0) while (cubeFace < 0) renderCube(TMP1.copy(focus).setY(focus.y + 1.2));
  let pl = false; if (rtPlanar && planarY !== null) { U.uPlanarY.value = planarY; pl = renderPlanar(planarY); } U.uPlanarOn.value = pl ? 1 : 0;
  if (seat) { Mirrors.draw(seat, camera.position, !seat.cu.uMirK.value); seat.cu.uMirK.value = 1; }
  renderer.setRenderTarget(rtMain); renderer.clear(true, true, false); renderer.render(scene, camera);
  let vt = blank; if (!Q.vol) finalMat.uniforms.uVpx.value.set(0, 0);
  if (Q.vol) {
    const m = volMat.uniforms; m.tD.value = finalMat.uniforms.tD.value = rtMain.depthTexture; m.uNF.value.set(camera.near, camera.far); finalMat.uniforms.uNF.value.copy(m.uNF.value); finalMat.uniforms.uVpx.value.set(rtVol.width, rtVol.height); m.uIVP.value.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse).invert(); m.uEye.value.copy(camera.position); m.uSteps.value = Q.vol; m.uFrame.value = frameNo % 32;
    pass(volMat, rtVol); volBlur.uniforms.tA.value = rtVol.texture; volBlur.uniforms.uPx.value.set(1 / rtVol.width, 1 / rtVol.height); pass(volBlur, rtVolB); vt = rtVolB.texture;
  }
  let src = rtMain;
  rtBloom.forEach((t, i) => { downMat.uniforms.tA.value = src.texture; downMat.uniforms.uPx.value.set(1 / src.width, 1 / src.height); downMat.uniforms.uFirst.value = i === 0 ? 1 : 0; pass(downMat, t); src = t; });
  // tent-filter back up, adding each level into the next larger one through ping-pong targets
  let up = rtBloom[rtBloom.length - 1];
  for (let i = rtBloom.length - 2; i >= 0; i--) { const t = bloomUp(i); upMat.uniforms.tA.value = up.texture; upMat.uniforms.tB.value = rtBloom[i].texture; upMat.uniforms.uPx.value.set(1 / up.width, 1 / up.height); upMat.uniforms.uW.value = 1.0; pass(upMat, t); up = t; }
  const f = finalMat.uniforms; f.tC.value = rtMain.texture; f.tV.value = vt; f.tB.value = up.texture; f.uPx.value.set(1 / vw, 1 / vh); f.uAA.value = Q.msaa ? 0 : 1; f.uT.value = U.uTime.value % 1000;
  pass(finalMat, null);
}
const upRT = []; function bloomUp(i) { const b = rtBloom[i]; if (!upRT[i] || upRT[i].width !== b.width || upRT[i].height !== b.height) { upRT[i]?.dispose(); upRT[i] = new THREE.WebGLRenderTarget(b.width, b.height, HF); } return upRT[i]; }
