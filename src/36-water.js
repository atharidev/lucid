// ---------- the sea ----------
const swBase = (z, t) => t * .72 - z * .012 + 1.1 * Math.sin(z * .023);
const swash = (z, t) => .08 + .25 * Math.sin(swBase(z, t)) + .07 * Math.sin(t * .31 + z * .05);
function waveY(x, z, t) { // same function as waveH in the shader
  const s = x - coast(z), deep = sstep(15, 140, s); let h = .34 * Math.sin(x * .055 + z * .021 + t * .72) + .20 * Math.sin(x * .083 - z * .061 + t * .95) + .10 * Math.sin(x * .17 + z * .11 + t * 1.35); h *= .25 + .75 * deep;
  const th = swBase(z, t) + .9 + .30 * s, c = .5 + .5 * Math.sin(th - .55 * Math.cos(th) * (1 - sstep(10, 60, s))), A = sstep(2, 20, s) * (1 - sstep(45, 150, s)) * (.72 + .34 * Math.sin(z * .017 + t * .05));
  h += A * .95 * (c * c * c - .2); h *= lerp(.10, 1, Math.max(sstep(7, 36, Math.abs(z - WAKE_Z)), sstep(166, 215, x))); return lerp(swash(z, t), h, sstep(0, 24, s));
}
const konLocal = (p, i, o) => o.copy(p).sub(SITE.konbini[i]);
function konInside(p) { for (let i = 0; i < 3; i++) { const k = SITE.konbini[i]; if (Math.abs(p.x - k.x) < 9 && Math.abs(p.z - k.z) < 6 && p.y > k.y - .4 && p.y < k.y + 3.75) return i; } return -1; }
const inPool = p => Math.hypot(p.x - POOL.x, p.z - POOL.z) < POOL.r - 1.5 && p.y > POOL.y - POOL.depth - 14 && p.y < POOL.y + 6;
// height of the nearest water surface that matters at p, or -Infinity on dry ground
function waterAt(p, t) {
  if (p.y > 300) return inPool(p) ? POOL.y + .06 * Math.sin(p.x * .3 + t) : -Infinity;
  if (konInside(p) >= 0) return -Infinity;
  const s = p.x - coast(p.z); if (s < -14) return -Infinity;
  return waveY(p.x, p.z, t);
}
const waterFS = HUV + TRAIL + `varying vec3 vP;
vec2 wn(vec2 p,float dist){float k=ss(260.,12.,dist);
  vec2 a=texture(uNorm,p*.018+uTime*vec2(-.0075,.0032)).rg+texture(uNorm,p*.027+uTime*vec2(-.0061,-.0068)).rg-1.;
  vec2 b=texture(uNorm,p*.11+uTime*vec2(-.024,.013)).rg+texture(uNorm,p*.17+uTime*vec2(-.017,-.027)).rg-1.;
  return a*.40+b*.34*k;}
void main(){
  vec3 P=vP,v=cameraPosition-P; float dist=length(v); vec3 V=v/dist;
  #ifdef POOLW
    float s=999.,dz=6.,edge=ss(41.,44.,length(P.xz-vec2(560.,0.))); vec3 N=normalize(vec3(wn(P.xz*1.7,dist)*.18,1.).xzy);
  #else
    float s=P.x-coast(P.z),dz=P.y-hmap(P.xz); if(dz<-.03)discard;
    float e=max(.35,dist*.012); float hx=waveH(P.xz+vec2(e,0.),uTime)-waveH(P.xz-vec2(e,0.),uTime),hz=waveH(P.xz+vec2(0.,e),uTime)-waveH(P.xz-vec2(0.,e),uTime);
    vec3 N=normalize(vec3(-hx/(2.*e),1.,-hz/(2.*e))); vec2 w=wn(P.xz,dist)*mix(.20,.52,ss(0.,40.,s)); N=normalize(N+vec3(w.x,0.,w.y));
  #endif
  if(uUnder>.5){ // from below: a bright window straight up, a dark mirror beyond it
    vec3 I=-V,M=-N; float ci=max(dot(V,M),0.); vec3 T=refract(I,M,1.333);
    float F=1.; if(dot(T,T)>.1){float ct=dot(T,-M); float r=pow((ci*1.333-ct)/(ci*1.333+ct),2.); F=clamp(r+pow(1.-ci,6.),0.,1.);}
    vec3 dn=uSpace>.5?vec3(.006,.008,.022):deepCol(cameraPosition.y-6.,reflect(I,M)); vec3 up=uSpace>.5?cosmos(T)*1.3:skyFull(normalize(T+vec3(0.,.02,0.)))*vec3(.86,1.02,1.);
    vec3 c=mix(up,dn,F); float spark=pow(max(dot(T,uSunDir),0.),220.); c+=vec3(1.6,1.05,.55)*spark*(1.-F)*(1.-uSpace)*2.;
    c+=vec3(.02,.10,.10)*ss(.50,.75,N.x*.5+.5)*(1.-uSpace);
    vec4 tr=trailAt(P); c+=vec3(.5,.55,.5)*tr.b*.4*(1.-uSpace);
    float d=dist; vec3 ext=vec3(.105,.040,.033); vec3 Tt=exp(-ext*d); c=c*Tt+(uSpace>.5?vec3(.006,.008,.022):deepCol(cameraPosition.y*.6,-V))*(1.-exp(-ext*vec3(.55,.9,.95)*d));
    gl_FragColor=vec4(c,1.); return;
  }
  float ng=nightAt(P),sp=spaceAt(P.y),nv=max(dot(N,V),.03);
  float F=.02+.98*pow(max(1.-nv,0.),5.); F*=mix(1.,.82,ss(30.,400.,dist));
  vec3 R=reflect(-V,N); R.y=abs(R.y)+.004; R=normalize(R); vec3 env;
  #ifdef POOLW
    env=uPlanarOn>.5&&uPlanarY>400.?planar(P,N.xz*.10,0.)*1.05:cosmos(R);
  #else
    env=uPass>.5?skyLo(R):skyFull(R); 
  #endif
  vec3 kd=normalize(mix(uSunDir,uMoonDir,ng)),kc=mix(uSunCol,uMoonCol,ng)*(1.-sp);
  vec3 H=normalize(kd+V); float ra=mix(.07,.26,ss(10.,420.,dist)); float sg=min(D_ggx(max(dot(N,H),0.),ra)*.25,34.); float sh=shadowAt(P,vec3(0.,1.,0.));
  vec3 glit=kc*sg*sh*(.05+.95*pow(max(1.-max(dot(V,H),0.),0.),5.))*ss(-.02,.12,dot(N,kd))*2.1;
  #ifdef POOLW
    vec3 body=vec3(.004,.008,.024); float al=.93; float foam=0.;
    float hal=pow(1.-length(P.xz-vec2(560.,0.))/44.,2.); body+=cosmos(vec3(0.,1.,0.))*.2;
  #else
    vec3 T=exp(-vec3(.55,.155,.115)*max(dz,0.)*(.8+.6/(nv+.35))); float sun=mix(1.,.10,ng);
    vec3 body=(vec3(.012,.135,.150)+vec3(.03,.17,.15)*ss(9.,1.,dz)*.55)*sun; 
    float th=swBase(P.z,uTime)+.9+.30*s; float cr=.5+.5*sin(th-.55*cos(th)*(1.-ss(10.,60.,s))); float A=brAmp(s,P.z,uTime)*laneK(P.xz);
    body+=vec3(.10,.42,.34)*cr*cr*cr*A*(.35+.65*pow(max(dot(-V,uSunDir)*.5+.5,0.),2.))*sun*.55; // light through the crest
    float al=1.-dot(T,vec3(.25,.4,.35));
    // foam: breaking crest, the lace it leaves behind, and the edge of the wash
    float f=fract((th-1.57)/6.2832),near=ss(1.5,8.,s)*ss(46.,20.,s); vec2 q=P.xz+vec2(uTime*.25,0.);
    float l1=texture(uNoise,q*.115+wn(P.xz,5.)*.02).g,l2=texture(uNoise,q*.33).g,l3=texture(uNoise,q*.055).r,l4=texture(uNoise,q*.9).b; float lace=l1*.52+l2*.36+l4*.18;
    float crest=ss(.80,.98,cr)*near*ss(.42,.74,A+l3*.35);
    float tail=exp(-f*5.5)*near*ss(.35,.8,A+l3*.3);
    float torn=texture(uNoise,vec2(P.z*.21,P.x*.05+P.y*.55-uTime*.10)).a*.6+texture(uNoise,vec2(P.z*.83,P.y*1.9-uTime*.22)).b*.4; float foam=crest*ss(.30,.66,mix(lace,torn,.62)+crest*.17)+tail*ss(.60-.16*tail,.80,lace)*.85;
    float depthE=dz; float edge=ss(.17,.0,depthE)*ss(26.,5.,s); foam=max(foam,edge*ss(.38,.72,lace+edge*.22)*.9+ss(.05,.012,depthE)*ss(20.,6.,s)*.55);
    float wash=ss(9.,1.,s)*ss(.52,.84,lace)*.55; foam=max(foam,wash);
    vec4 tr=trailAt(P); foam=max(foam,ss(.34,.80,tr.b*(.15+lace*1.7))*.8); foam=sat(foam);
    float whitecap=ss(.86,1.,texture(uNoise,P.xz*vec2(.012,.03)+uTime*.004).r)*ss(.55,.8,l2)*ss(120.,240.,s)*.35; foam=max(foam,whitecap);
  #endif
  vec3 c=mix(body,env,F)+glit;
  #ifndef POOLW
    vec3 amb=ambient(P,vec3(0.,1.,0.),ng,sp); vec3 fc=vec3(.86,.88,.88)*(kc*sh*max(dot(normalize(N+vec3(0.,.8,0.)),kd),.12)*.62+amb*1.05+headLight(P,N)*.5); 
    if(uMem[7]>.01)fc+=vec3(.02,.55,.85)*uMem[7]*mix(.55,1.1,ng)*(.4+.6*l1);
    c=mix(c,fc,foam); al=max(max(al,F),foam); al=mix(al,1.,ss(60.,160.,s)); al*=ss(-.01,.05,dz);
    float hl=lum(headLight(P,N)); c+=hl*.04;
  #endif
  gl_FragColor=vec4(atmos(c,P),al);
}`;
const waterVS = `varying vec3 vP; uniform vec2 uC; uniform sampler2D uHMap;
float coast(float z){return 14.*sin(z*.0083)+6.*sin(z*.0213+1.3);}
float sst(float a,float b,float x){return smoothstep(a,b,x);}
float laneK(vec2 p){float k=smoothstep(7.,36.,abs(p.y-2.));return mix(.10,1.,max(k,smoothstep(166.,215.,p.x)));}
float swBase(float z,float t){return t*.72-z*.012+1.1*sin(z*.023);}
float waveH(vec2 p,float t){float s=p.x-coast(p.y),deep=sst(15.,140.,s);
  float h=.34*sin(dot(p,vec2(.055,.021))+t*.72)+.20*sin(dot(p,vec2(.083,-.061))+t*.95)+.10*sin(dot(p,vec2(.17,.11))+t*1.35);h*=.25+.75*deep;
  float th=swBase(p.y,t)+.9+.30*s;float c=.5+.5*sin(th-.55*cos(th)*(1.-sst(10.,60.,s)));float A=sst(2.,20.,s)*(1.-sst(45.,150.,s))*(.72+.34*sin(p.y*.017+t*.05));
  h+=A*.95*(c*c*c-.2);h*=laneK(p);float sw=.08+.25*sin(swBase(p.y,t))+.07*sin(t*.31+p.y*.05);return mix(sw,h,sst(0.,24.,s));}
void main(){vec3 p=position;
  #ifndef POOLW
  p.xz+=uC; float far=length(position.xz); p.y=waveH(p.xz,uTime)*(1.-smoothstep(700.,1400.,far)); float in1=1.-smoothstep(640.,790.,abs(p.z)); float lim=coast(p.z)-22.-(1.-in1)*2600.; if(p.x<lim)p.x=lim;
  #endif
  vP=(modelMatrix*vec4(p,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const waterU = { uC: u(new THREE.Vector2()) };
const waterMat = mkMat({ vs: waterVS, fs: waterFS, uniforms: waterU, transparent: true, side: THREE.DoubleSide, depthWrite: false });
const waterMesh = (() => {
  const R = 170, S = 224, pos = [0, 0, 0], idx = []; for (let i = 0; i < R; i++) { const r = .5 * Math.exp(i * .0545) + i * .12; for (let j = 0; j < S; j++) { const a = j / S * TAU; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let j = 0; j < S; j++) idx.push(0, 1 + (j + 1) % S, 1 + j);
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < S; j++) { const a = 1 + i * S + j, b = 1 + i * S + (j + 1) % S, c = a + S, d = b + S; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, waterMat); m.frustumCulled = false; m.renderOrder = 70; scene.add(m); return m;
})();
const poolMesh = new THREE.Mesh(new THREE.CircleGeometry(POOL.r, 72).rotateX(-Math.PI / 2), mkMat({ vs: waterVS, fs: waterFS, uniforms: waterU, defines: { POOLW: 1 }, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
poolMesh.position.set(POOL.x, POOL.y, POOL.z); poolMesh.renderOrder = 70; scene.add(poolMesh);
