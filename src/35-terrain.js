{ // flatten a pad for the konbini on the seabed, then hand the heights to the GPU
  const k = SITE.konbini[1]; k.y = -36.6;
  for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) { const x = TX0 + i * TS, z = TZ0 + j * TS, d = Math.max(Math.abs(x - k.x) - 13, Math.abs(z - k.z - 3) - 13); if (d < 14) { const id = j * TN + i; HG[id] = lerp(k.y - .16, HG[id], sstep(0, 14, d)); } }
  const hf = new Uint16Array(TN * TN); for (let i = 0; i < hf.length; i++) hf[i] = THREE.DataUtils.toHalfFloat(HG[i]);
  const t = new THREE.DataTexture(hf, TN, TN, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uHMap.value = shed(t);
}
const HUV = 'vec2 huv(vec2 p){return (vec2(p.x-(-640.),p.y-(-800.))/2.5+.5)/641.;} float hmap(vec2 p){return textureLod(uHMap,huv(p),0.).r;}\n';

// ---------- tracks: footprints and tyre marks (r), rubber (g), wake foam (b), on a wrapping 100 m tile ----------
const TRK = 100;
const trailRT = [0, 1].map(() => new THREE.WebGLRenderTarget(LITE ? 1024 : 2048, LITE ? 1024 : 2048, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }));
U.uTrail.value = trailRT[0].texture;
const trail = (() => {
  const MAX = 240, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); g.setAttribute('aA', A); g.setAttribute('aB', B);
  const m = new THREE.ShaderMaterial({ vertexShader: 'attribute vec4 aA,aB;varying vec2 q;varying vec4 c;void main(){q=position.xy;c=aB;float s=sin(aA.z),k=cos(aA.z);vec2 h=vec2(position.x*fract(aA.w)*4.,position.y*floor(aA.w)*.01);vec2 p=aA.xy+vec2(h.x*k+h.y*s,-h.x*s+h.y*k);gl_Position=vec4(p/50.-1.,0.,1.);}', fragmentShader: 'varying vec2 q;varying vec4 c;void main(){float e=c.w>.5?smoothstep(1.,.2,length(q)):smoothstep(1.,.72,abs(q.x))*smoothstep(1.,.85,abs(q.y));gl_FragColor=vec4(c.rgb*e,1.);}', depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; const sc = new THREE.Scene(); sc.add(mesh);
  const fade = fsMat(`uniform sampler2D tA; uniform vec3 uC; uniform float uK,uTide; ${HUV}
    void main(){vec4 a=texture2D(tA,vUv); vec2 w=vUv*100.; vec2 p=w+floor((uC.xz-w)/100.+.5)*100.;
    float t=uTide>.5?ss(.02,-.10,hmap(p)-swash(p.y,uTime)):0.;
    a.r-=uK*(1./255.)*step(.5,h21(gl_FragCoord.xy+uTime))+t*.10; a.g-=uK*(1./255.)*step(.72,h21(gl_FragCoord.yx+uTime)); a.b-=(3.4/255.);
    float far=ss(44.,49.5,max(abs(p.x-uC.x),abs(p.y-uC.z))); a.rgb*=1.-far; gl_FragColor=max(a,0.);}`, { tA: u(null), uC: u(V3()), uK: u(1), uTide: u(0) }, true);
  let n = 0, cur = 0, tick = 0;
  const mod = v => ((v % TRK) + TRK) % TRK;
  return {
    // half width and half length in metres; soft makes a round stamp
    add(x, z, ang, hw, hl, r, gr, b, soft = 0) {
      const X = mod(x), Z = mod(z);
      for (let ox = X < 2 ? 1 : X > 98 ? -1 : 0, a = 0; a < (ox ? 2 : 1); a++) for (let oz = Z < 2 ? 1 : Z > 98 ? -1 : 0, c = 0; c < (oz ? 2 : 1); c++) { if (n >= MAX) return; A.setXYZW(n, X + (a ? ox * TRK : 0), Z + (c ? oz * TRK : 0), ang, Math.floor(hl * 100) + clamp(hw / 4, 0, .99)); B.setXYZW(n, r, gr, b, soft); n++; }
    },
    flush(c) {
      if (++tick % 6 === 0) { fade.uniforms.tA.value = trailRT[cur].texture; fade.uniforms.uC.value.copy(c); fade.uniforms.uTide.value = c.x > -80 && c.y < 20 && c.y > -4 ? 1 : 0; cur ^= 1; pass(fade, trailRT[cur]); U.uTrail.value = trailRT[cur].texture; }
      if (n) { g.instanceCount = n; A.needsUpdate = B.needsUpdate = true; renderer.setRenderTarget(trailRT[cur]); renderer.render(sc, fsCam); n = 0; }
    },
    clear() { for (const t of trailRT) { renderer.setRenderTarget(t); renderer.setClearColor(0, 1); renderer.clear(); } },
  };
})();
renderer.setClearColor(0x000000, 1); trail.clear();
const TRAIL = 'vec4 trailAt(vec3 P){float f=ss(48.,40.,max(abs(P.x-uFocus.x),abs(P.z-uFocus.z)));return f>0.?textureLod(uTrail,P.xz/100.,0.)*f:vec4(0.);}\n';

// ---------- terrain material ----------
const TMPN = V3();
const terrainMat = mkMat({
  vs: `varying vec3 vP,vN; void main(){vec4 w=modelMatrix*vec4(position,1.); vec3 n=normal; if(uCityW.x>.5&&w.x<-572.&&w.y>3.98){w.y=3.98;n=vec3(0.,1.,0.);} w.xyz=foldP(w.xyz,n); vP=w.xyz; vN=n; gl_Position=projectionMatrix*viewMatrix*w;}`,
  fs: HUV + TRAIL + `uniform sampler2D uWMap;varying vec3 vP,vN;varying vec4 vFl;
  void main(){
    vec3 P=vP,N=normalize(vN),V=normalize(cameraPosition-P); float dist=length(cameraPosition-P); UNFOLD
    float s=P.x-coast(P.z),d=-s; vec4 n1=texture(uNoise,P.xz*.011),n2=texture(uNoise,P.xz*.083),n3=mix(texture(uNoise,P.xz*.61),vec4(.5),ss(50.,220.,dist)); { float w=ss(-560.,-700.,P.x); if(w>0.){const mat2 R=mat2(.788,-.616,.616,.788);vec2 q=R*P.xz;n3=mix(n3,mix(texture(uNoise,P.xz*.61)*.5+texture(uNoise,q*.233)*.5,texture(uNoise,q*.057),ss(10.,55.,dist)),w);n2=mix(n2,mix(n2*.5+texture(uNoise,q*.031)*.5,texture(uNoise,P.zx*.0137+.37),ss(60.,320.,dist)),w);n1=mix(n1,n1*.45+texture(uNoise,P.zx*.0031).gbar*.55,w);} } /* far away the fine grain gives way to broad patches, so nothing repeats */
    vec3 alb; float ro=.9,ao=1.; vec3 emi=vec3(0.); float refl=1.; vec4 tr=trailAt(P); float city=(1.-ss(-103.,-101.,P.x))*(1.-ss(4.02,4.3,P.y));
    if(s<0.||P.y>-.3){
      if(city>.5){ // asphalt, wet or dry
        vec3 H=home(P); n1=texture(uNoise,H.xz*.011);n2=texture(uNoise,H.xz*.083);
        float wt=wetAt(P); float pud=ss(.52,.62,n1.r*.62+n2.a*.38)*wt; vec4 n4=texture(uNoise,H.xz*3.7); float grain=mix(n4.b,.5,ss(6.,26.,dist)); vec2 pg=H.xz/vec2(9.,5.5),pi=floor(pg),pf=fract(pg); float pid=h21(pi),pw=ss(.0,.012,min(min(pf.x,1.-pf.x),min(pf.y,1.-pf.y))); float patchA=step(.80,pid)*(1.-step(-140.,P.x)*step(P.x,-111.)*step(-334.,H.z)*step(H.z,-248.));
        alb=mix(vec3(.040,.042,.050),vec3(.062,.063,.070),n2.r)*(.75+.5*grain); alb*=mix(1.,.76,patchA*pw); alb*=mix(1.,.52,patchA*(1.-pw)*(.4+.6*n2.b)); { float ck=abs(texture(uNoise,H.xz*.045).r-.5)+.30*abs(n2.r-.5); alb*=1.-.6*ss(.016,.004,ck)*ss(40.,14.,dist); } alb+=.10*step(.80,n4.g)*n4.a*ss(16.,3.,dist)*(1.-pud)*vec3(.5,.5,.55); alb=mix(alb,alb*.55,pud); alb*=1.-.55*tr.g;
        alb*=mix(mix(1.75,1.05,nightAt(P)),1.,wt); ro=mix(mix(.86,.44+.2*n2.a,wt),.045,pud); vec3 Nb=bump(N,P.xz*3.1,.26*(1.-pud)*ss(22.,3.,dist)+.004); Nb=bump(Nb,P.xz*.33,.05*(1.-pud)+.006);
        Nb=normalize(Nb+vec3(sin(P.x*9.+uTime*5.)*.004,0.,cos(P.z*8.+uTime*4.)*.004)*pud);
        vec3 env; if(fA<=0.&&uPlanarOn>.5&&wt>.02&&abs(uPlanarY-4.)<.01){float lod=mix(3.6,.0,pud)+ss(4.,90.,dist)*.6; vec2 off=Nb.xz*vec2(.055,.16)*(1.-.6*pud); float sk=(1.-pud)*(.018+.05*n3.r)*ss(1.5,9.,dist); env=planar(P,off,lod)*.34+planar(P,off+vec2(0.,sk),lod+.7)*.27+planar(P,off-vec2(0.,sk),lod+.7)*.22+planar(P,off+vec2(0.,sk*2.6),lod+1.6)*.17;} else env=envAt(P,Nb,V,ro);
        vec3 c=shadeP(P,Nb,V,alb,ro,0.,1.,env,mix(mix(.55,1.75,wt),1.25,pud)); { vec3 hl=headLight(P,normalize(N+(Nb-N)*2.2)); float st=step(.72,n4.g)*n4.a*ss(30.,4.,dist); c+=hl*(1.-.72*pud)*(.050+.075*grain+.55*st)*(1.-.4*tr.g)+hl*pud*.030; } /* wet stones throw the beam back, puddles let it slide past */ gl_FragColor=vec4(atmos(c,P),1.); return;
      }
      // sand, darkened where the last waves reached
      float rip=ss(.35,.9,n2.r); vec3 sand=mix(vec3(.56,.415,.265),vec3(.66,.51,.35),n2.a)*(.86+.24*n3.b);
      float wet=0.; for(int i=0;i<6;i++){float a=float(i)*1.35; wet=max(wet,ss(-.02,.07,swash(P.z,uTime-a)+.03-a*.021-P.y)*(1.-a*.075));}
      wet=max(wet,ss(.10,-.2,P.y))*ss(60.,20.,d); 
      alb=mix(sand,sand*vec3(.40,.37,.36),wet); ro=mix(.92,.16+.12*n2.r,wet*wet);
      vec2 rp=vec2(sin(P.x*3.1+n2.r*9.+P.z*.6),0.)*.10*rip*(1.-wet)*ss(50.,6.,dist);
      vec3 Nb=bump(N,P.xz*.52,mix(.30,.03,wet)*(P.x<-560.?ss(28.,4.,dist):ss(90.,10.,dist))); if(P.x<-560.){Nb=bump(Nb,mat2(.788,-.616,.616,.788)*P.xz*.147,.24*ss(110.,14.,dist));Nb=bump(Nb,P.zx*.031+.2,.26*ss(500.,60.,dist));} Nb=normalize(Nb+vec3(rp.x,0.,rp.y));
      if(tr.r>.004){float e=.045; float tx=trailAt(P+vec3(e,0.,0.)).r-trailAt(P-vec3(e,0.,0.)).r,tz=trailAt(P+vec3(0.,0.,e)).r-trailAt(P-vec3(0.,0.,e)).r; Nb=normalize(Nb+vec3(tx,0.,tz)*1.5); alb*=1.-.38*tr.r; ao=1.-.35*tr.r;}
      // grass and rock above the beach
      float hill=ss(4.4,7.,P.y+n2.r*2.)*ss(66.,80.,d); float dune=ss(34.,48.,d)*(1.-hill);
      vec3 grass=mix(vec3(.060,.085,.035),vec3(.13,.125,.050),n1.a)*(.6+.8*n3.r); vec3 dg=mix(vec3(.30,.25,.13),vec3(.20,.20,.095),n2.b);
      alb=mix(alb,dg*(.7+.5*n3.b),dune*ss(.44,.60,n1.b*.5+n2.r*.5)*.85); alb=mix(alb,grass,max(hill,ss(74.,79.,d)*(1.-ss(-103.,-101.,P.x))));
      if(P.x<-440.){vec4 wm=texture(uWMap,(vec2(P.x+2440.,P.z+800.)/2.5+.5)/vec2(817.,641.));vec3 duff=mix(vec3(.050,.040,.024),mix(vec3(.10,.075,.040),vec3(.26,.085,.022),wm.a),n3.r*.6+n2.g*.4);alb=mix(alb,duff,wm.b*.85);ao*=1.-.38*wm.b;float ed=ss(3.,.6,wm.g+n2.r*2.-1.);alb=mix(alb,mix(vec3(.13,.105,.075),vec3(.20,.17,.13),n3.r),ed*.7);}
      float steep=ss(.80,.62,N.y); vec3 rock=mix(vec3(.10,.095,.10),vec3(.21,.18,.165),n2.r)*(.7+.6*n3.a); alb=mix(alb,rock,steep*ss(3.,6.,P.y)); ro=mix(ro,.85,hill);
      if(P.x>147.&&P.x<299.&&P.z<-93.&&P.z>-435.){ // the prison island: thin grass, ice plant in flower, broken sandstone
        float up2=ss(1.3,2.9,P.y+n2.r*1.2-.4),st2=ss(.90,.68,N.y); vec3 g2=mix(vec3(.105,.125,.045),vec3(.27,.225,.105),ss(.36,.64,n1.b*.55+n2.g*.45))*(.55+.9*n3.r); float ice=ss(.60,.70,n1.a*.5+n2.r*.5); g2=mix(g2,mix(vec3(.10,.17,.05),vec3(.62,.13,.33),ss(.46,.60,n3.b)),ice*.75); g2=mix(g2,vec3(.30,.25,.17)*(.7+.6*n3.g),ss(.60,.72,n2.b*.6+n1.g*.4)*.7);
        float ly=texture(uNoise,vec2(P.y*.11+n2.r*.12,(P.x+P.z)*.012)).r; vec3 rk=mix(vec3(.17,.135,.105),vec3(.40,.33,.245),ly)*(.55+.75*n3.a); rk=mix(rk,vec3(.62,.60,.55),ss(.66,.80,n2.a*.6+n3.r*.4)*ss(4.,9.,P.y)*.5); alb=mix(alb,g2,up2*(1.-st2)); alb=mix(alb,rk,max(st2*ss(.3,1.2,P.y),ss(1.1,.2,abs(P.y-.6))*ss(.94,.86,N.y))); ro=mix(ro,.93,up2); Nb=bump(Nb,P.xz*.21,.5*st2); }
      if(uMem[11]>.01&&dune>.1){vec2 q=P.xz*1.4,c=floor(q);vec2 h=h22(c);float r=length(fract(q)-.25-.5*h);float f=ss(.16,.03,r)*step(.72,h.x);emi+=mix(vec3(.9,.30,.55),vec3(.35,.65,1.),h.y)*f*uMem[11]*dune*.9*ss(70.,20.,dist);}
      vec3 c=shade(P,Nb,V,alb,ro,0.,ao)+emi;
      if(wet>.5&&uMem[7]>.01){float sp=step(.93,h21(floor(P.xz*7.)))*ss(.6,1.,wet); c+=vec3(.05,.65,.95)*sp*uMem[7]*(.3+.7*tr.r)*.5;}
      gl_FragColor=vec4(atmos(c,P),1.); return;
    }
    // the sea bed
    float k=-P.y; vec3 sand=mix(vec3(.52,.44,.31),vec3(.62,.56,.42),n2.a)*(.85+.3*n3.b);
    float steep=ss(.86,.60,N.y); vec3 rock=mix(vec3(.085,.10,.115),vec3(.20,.19,.18),n2.r)*(.6+.8*n3.a);
    vec3 algae=mix(vec3(.10,.17,.09),vec3(.24,.13,.17),n1.b); float reef=ss(42.,80.,s)*ss(235.,170.,s);
    alb=mix(sand,rock,max(steep,ss(180.,240.,s)*.65)); alb=mix(alb,algae,reef*ss(.45,.66,n1.r*.5+n2.r*.5)*.8); alb=mix(alb,rock*.6,ss(520.,575.,s));
    float w2=sin(P.x*2.4+n2.r*8.+P.z*.8); vec3 Nb=bump(N,P.xz*.31,.55); Nb=normalize(Nb+vec3(w2*.12*(1.-steep)*ss(40.,5.,dist),0.,0.));
    if(P.x>600.){Nb=normalize(N+(texture(uNorm,P.zy*.06).rgb-.5)*1.1+(texture(uNorm,P.zy*.31).rgb-.5)*.6);}
    vec3 c=shade(P,Nb,V,alb,.92,0.,1.);
    if(k>70.){ // living light clinging to the trench walls
      vec2 q=P.zy*.55; vec2 cc=floor(q),h=h22(cc); float r=length(fract(q)-.36-.28*h); float on=step(.80,h.x)*ss(.30,.72,n1.r+.25*n2.r);
      float pulse=.55+.45*sin(uTime*.7+h.y*40.-P.y*.12); c+=mix(vec3(.02,.75,.95),vec3(.25,.30,1.),h.y)*(ss(.12,.015,r)*1.9+pow(ss(.355,.0,r),2.)*.34)*on*pulse*ss(70.,105.,k);
      float vein=ss(.72,.98,texture(uNoise,P.zy*.017+.03*n2.rg).g)*ss(.45,.7,n1.a); c+=mix(vec3(.0,.24,.34),vec3(.16,.10,.42),n1.b)*vein*vein*ss(80.,130.,k)*(.5+.5*sin(uTime*.5+P.y*.09+P.z*.03));
    }
    vec3 o=atmos(c,P);
    float op=ss(172.,202.,k); if(op>0.){vec3 rd=-V; float sh=texture(uNoise,P.xz*.03+uTime*.006).g; o=mix(o,cosmos(rd)+vec3(.02,.05,.09)*sh*sh,op*ss(.0,.5,uDeepStar+ss(170.,60.,dist)*.0+ss(115.,180.,-cameraPosition.y)));}
    gl_FragColor=vec4(o,1.);
  }`,
});
{
  const C = 5; const seg = (TN - 1) / C; // 5 x 5 tiles, each split in rows for culling
  for (let cz = 0; cz < C; cz++) for (let cx = 0; cx < C; cx++) {
    const n = seg + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), idx = new Uint32Array(seg * seg * 6); let q = 0, w = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, q += 3) {
      const gi = cx * seg + i, gj = cz * seg + j, x = TX0 + gi * TS, z = TZ0 + gj * TS; pos[q] = x; pos[q + 1] = HG[gj * TN + gi]; pos[q + 2] = z;
      const l = HG[gj * TN + Math.max(gi - 1, 0)], r = HG[gj * TN + Math.min(gi + 1, TN - 1)], a = HG[Math.max(gj - 1, 0) * TN + gi], b = HG[Math.min(gj + 1, TN - 1) * TN + gi]; const L = Math.hypot(l - r, 5, a - b); nor[q] = (l - r) / L; nor[q + 1] = 5 / L; nor[q + 2] = (a - b) / L;
      if (i < seg && j < seg) { const k = j * n + i; idx[w++] = k; idx[w++] = k + n; idx[w++] = k + 1; idx[w++] = k + 1; idx[w++] = k + n; idx[w++] = k + n + 1; }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); if (cx < 2) g.boundingSphere.radius += 260;
    const m = new THREE.Mesh(g, terrainMat); m.matrixAutoUpdate = false; m.renderOrder = 2; scene.add(m); if (cx < 3) caster(m);
    if (LITE) { const s = 4, o = new Uint16Array((seg / s) ** 2 * 6), t = new THREE.BufferGeometry(); let e = 0; for (let j = 0; j < seg; j += s) for (let i = 0; i < seg; i += s) { const k = j * n + i; o[e++] = k; o[e++] = k + n * s; o[e++] = k + s; o[e++] = k + s; o[e++] = k + n * s; o[e++] = k + n * s + s; } t.setAttribute('position', g.attributes.position); t.setAttribute('normal', g.attributes.normal); t.setIndex(new THREE.BufferAttribute(o, 1)); t.boundingSphere = g.boundingSphere; g.userData.mate = t; m.userData.whole = g; m.userData.thin = t; thin.push(m); }
  }
}
let farFloor; { // the open sea floor and hills beyond the map edge
  const g = new THREE.RingGeometry(690 * Math.SQRT2, 9000, 4, 3, Math.PI / 4); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mkMat({ vs: 'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fs: 'varying vec3 vP;void main(){gl_FragColor=vec4(atmos(vec3(.01,.02,.03),vP),1.);}' })); m.position.set(160, -60, 0); scene.add(m); farFloor = m;
}

// ---------- sky ----------
const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mkMat({
  vs: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
  fs: `varying vec3 vD;void main(){vec3 d=normalize(vD),c; 
    if(uUnder>.5)c=mix(uSpace>.5?vec3(.005,.007,.020):deepCol(cameraPosition.y+d.y*14.,d),cosmos(d),max(uDeepStar,uSpace*.75));
    else {c=uPass>.5&&uPass<1.5?mix(skyLo(d),cosmos(d),uSpace):skyFull(d); if(uCloudFog>.001){vec3 cc=mix(vec3(.62,.42,.42),vec3(.10,.085,.19),max(ss(200.,250.,cameraPosition.y),nightSky(d)));c=mix(c,cc,1.-exp(-uCloudFog*4.*exp(-abs(d.y)*1.5)));}}
    if(uCityW.y>.0005&&uUnder<.5)c=mix(c,mistCol(d),1.-exp(-uCityW.y*24.)); gl_FragColor=vec4(c,1.);}`, side: THREE.BackSide, depthWrite: false }));
skyMesh.frustumCulled = false; skyMesh.renderOrder = 50; scene.add(skyMesh);

// ---------- the cloud sea between the air and the stars ----------
const cloudMesh = new THREE.Mesh(new THREE.CircleGeometry(4200, 64).rotateX(-Math.PI / 2), mkMat({
  vs: 'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fs: `varying vec3 vP;
  float dens(vec2 p){float w=texture(uNoise,p*.00031+uTime*.00008).r;return texture(uNoise,p*.00090+w*.22+uTime*.00016).r*.62+texture(uNoise,p*.0037+w*.4-uTime*.0003).a*.27+texture(uNoise,p*.016+uTime*.0007).r*.11;}
  void main(){ vec3 v=vP-cameraPosition; float dist=length(v); vec3 rd=v/dist; float up=step(vP.y,cameraPosition.y);
    vec2 p=vP.xz; 
    float d0=0.,a=0.; vec2 st=rd.xz/max(abs(rd.y),.30)*5.; float acc=1.; vec3 col=vec3(0.);
    float n=1.-ss(-420.,-40.,p.x);
    vec3 top=mix(vec3(.21,.125,.23),vec3(.075,.062,.145),n),bot=mix(vec3(.62,.36,.32),vec3(.034,.036,.075),n);
    for(int i=0;i<5;i++){ float h=float(i)*.2; float d=ss(mix(.42,.30,uSpace)+.20*(up>.5?1.-h:h),.90,dens(p+st*float(i))); vec3 c=mix(up>.5?top*.30:bot*.55,up>.5?top*1.35:bot,up>.5?1.-h:h); float al=d*.62; col+=c*al*acc; acc*=1.-al; }
    a=1.-acc; col/=max(a,.001);
    float sd=pow(max(dot(rd,uSunDir),0.),6.); col+=vec3(.75,.36,.18)*sd*(1.-n)*.6;
    if(up>.5)col+=vec3(.34,.14,.07)*ss(200.,-60.,abs(p.x+40.))*.22;
    a*=mix(ss(.02,.16,abs(rd.y)),1.,.35)*ss(8.,70.,dist)*ss(4100.,2200.,length(p)); a*=mix(.62,.96,uSpace);
    gl_FragColor=vec4(col,a);}`, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
cloudMesh.position.y = CLOUD_Y; cloudMesh.renderOrder = 60; cloudMesh.frustumCulled = false; scene.add(cloudMesh);
