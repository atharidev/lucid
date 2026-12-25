// ---------- pooled particles: smoke, spray, bubbles, sparks ----------
const Fx = (() => {
  const MAX = 1500, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const mk = n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; }; const A = mk(4), B = mk(4), C = mk(4); g.setAttribute('aA', A); g.setAttribute('aB', B); g.setAttribute('aC', C);
  // aA: position, size | aB: colour, alpha | aC: kind, rotation, height of the ground it was born on, seed
  const m = new THREE.Mesh(g, mkMat({ uniforms: { uGlyph: u(null), uKeep: u(new THREE.Vector4()) }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vs: 'uniform vec4 uKeep;attribute vec4 aA,aB,aC;varying vec2 q;varying vec4 vC;varying vec3 vP;varying vec3 vK;varying vec4 vW;varying float vF;void main(){q=position.xy;vF=aC.z;vC=aB;vP=aA.xyz;vK=vec3(aC.x,aC.w,aC.y);float s=sin(aC.y),c=cos(aC.y);vec2 o=vec2(position.x*c-position.y*s,position.x*s+position.y*c)*aA.w;vec4 v=viewMatrix*vec4(aA.xyz,1.);if(uKeep.w>.5&&(aC.x<.5||aC.x>3.5)&&v.z>-uKeep.z-1.2){float z=max(-v.z,.3),d=length((v.xy/z-uKeep.xy)*vec2(1.,1.35))*uKeep.z-aA.w*uKeep.z/z,f=smoothstep(.75,1.7,d);o*=aC.x<.5?1.:f;vC.a*=f;}if(aC.x>7.5)o=vec2(o.x,o.y)*vec2(1.,.40+.60*abs(sin(uTime*(2.+aC.w*3.)+aC.w*50.)));v.xy+=o;vW=vec4(aA.xyz+vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x)*o.x+vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y)*o.y,aA.w);gl_Position=projectionMatrix*v;}',
    fs: HUV + `uniform sampler2D uGlyph;varying vec2 q;varying vec4 vC;varying vec3 vP;varying vec3 vK;varying vec4 vW;varying float vF;
      vec3 lamp(){float ng=nightAt(vP);vec3 L=mix(uSunCol*.30,uMoonCol*.7,ng)+ambient(vP,vec3(0.,1.,0.),ng,spaceAt(vP.y))*.8+volLightFog(vP)*.8+konLight(vP,vec3(0.,0.,1.))*.5;float l=max(dot(L,vec3(.3,.59,.11)),1e-4);return L*clamp(l,.20,.95)/l;} // painted things never sink into the dark
      void main(){float r=length(q);
      if(vK.x>6.5){ vec3 c;float a; if(vK.x<7.5){vec4 b=bloom(q,vK.y,1.,vC.rgb);c=b.rgb;a=b.a;} else { float y=q.y*.5+.5,h=.62*pow(max(sin(3.14159*pow(y,.80)),0.),.75)*(1.-.0*y),e=abs(q.x)-h+.20*ss(.86,1.,y)*ss(.22,0.,abs(q.x)); a=ss(.04,-.04,e)*step(0.,y)*step(y,1.); c=vC.rgb*mix(.62,1.08,y)*(1.-.14*exp(-q.x*q.x*120.)); } a*=ss(0.,.30,vC.a)*ss(.16,.50,distance(vP,cameraPosition)); if(a<.02)discard; c=atmos(c*(lamp()*.85+.16),vP); gl_FragColor=vec4(c*a,a); return; }
      if(vK.x>4.5){ vec2 t=(vec2(mod(floor(vK.y+.01),8.),vK.y>7.5?0.:1.)+clamp(q*.5+.5,.01,.99))/vec2(8.,2.); vec4 g=texture(uGlyph,t); float a=clamp((g.a-.4)/(fwidth(g.a)+.02)+.5,0.,1.)*ss(0.,.35,vC.a); if(a<.02)discard; vec3 c=mix(vec3(.008,.006,.014),vC.rgb*(vK.x<5.5?lamp():vec3(.95)),ss(.35,.65,g.r/max(g.a,.01))); a*=ss(.5,1.6,distance(vP,cameraPosition)); gl_FragColor=vec4(c*a,a); return; }
      if(r>1.)discard;
      if(vK.x>3.5){ float up0=sin(vK.z),up1=cos(vK.z),body=-1.,h=0.,k=ss(0.,.55,vC.a); /* six round billows and one in the middle; each has its own light and its own shade */
        for(int i=0;i<7;i++){ float f=float(i),hs=fract(sin(f*12.98+vK.y*78.2)*43758.5),an=f*1.047+vK.y*40.,ra=i==6?.56:.30+.20*hs; vec2 c=i==6?vec2(0.):vec2(cos(an),sin(an))*(.42+.13*fract(hs*7.)); ra*=mix(.25+.35*hs,1.,k); c*=mix(1.25,1.,k); vec2 d=q-c; float b=(ra-length(d))/mix(1.,ra*2.,.35); if(b>body){body=b;h=(d.x*up0+d.y*up1)/ra;} } if(vW.y<vF-.02||body<0.)discard; float n=texture(uNoise,q*.2+vK.y*3.).r; h+=(n-.5)*1.1-.10; float w=fwidth(body)+.004,a=ss(0.,w,body)*ss(1.4,3.4,distance(vP,cameraPosition))*ss(0.,.10,vW.y-vF); float e=fwidth(h)+.01; vec3 L=lamp(),hi=mix(vec3(1.),vC.rgb,.22),mid=mix(vec3(.80,.80,.86),vC.rgb,.62),lo=vC.rgb*vC.rgb*.55+vec3(.05,.04,.09);
        vec3 c=mix(lo,mid,ss(-.34-e,-.34+e,h));c=mix(c,hi,ss(.16-e,.16+e,h));c*=L;c=mix(vec3(.012,.010,.020),c,ss(.030,.030+w,body)); gl_FragColor=vec4(c*a,a); return; }float a;vec3 c;
      float near=ss(.25,1.6,distance(vP,cameraPosition));
      if(vK.x<.5){ // smoke, lit by whatever is near it
        float n=texture(uNoise,q*.22+vK.y).r*.6+texture(uNoise,q*.55+vK.y*3.).a*.4; a=ss(1.,.15,r+(n-.5)*.9)*ss(1.,.62,r)*vC.a*near;
        float ng=nightAt(vP),sp=spaceAt(vP.y); vec3 N=normalize(vec3(q,.8)); vec3 L=mix(uSunCol*.42*(.45+.55*max(dot(normalize(uSunDir.xz),normalize(vP.xz-cameraPosition.xz)),0.)),uMoonCol*.7,ng)*(1.-sp*.5)+ambient(vP,vec3(0.,1.,0.),ng,sp)*mix(.9,.38,ng);
        L+=volLightFog(vP)*1.1+konLight(vP,vec3(0.,0.,1.))*.6+min(headLight(vP,normalize(cameraPosition-vP)),vec3(3.))*.22; if(uFlOn>.01)L+=flood(vP,vec3(0.,1.,0.))*.42; c=vC.rgb*L; a*=ss(1.6,4.5,distance(vP,cameraPosition))*ss(0.,min(.6,vW.w*.6),vW.y-(vP.x<-430.?vF:max(hmap(vW.xz),vF))); /* thins out to nothing where it touches the road */ c=atmos(c,vP);
      } else if(vK.x<1.5){ float br=texture(uNoise,q*.16+vK.y*7.).a*.55+texture(uNoise,q*.47+vK.y*3.).b*.45; a=(ss(1.,0.,r)*ss(1.,0.,r)*.40+ss(.55,.80,br+.34*(1.-r))*ss(1.,.5,r)*.42)*vC.a*near; if(vP.x>-30.)a*=ss(-.30,.05,vW.y)*(1.-uUnder*step(vP.y,20.)); if(a<.003)discard; float ng=nightAt(vP); c=vC.rgb*(mix(uSunCol*.34,uMoonCol*1.2,ng)+ambient(vP,vec3(0.,1.,0.),ng,spaceAt(vP.y))+volLightFog(vP)); if(uMem[7]>.01)c+=vec3(0.,.4,.6)*uMem[7]*.6; c=atmos(c,vP); }
      else if(vK.x<2.5){ float ring=ss(.62,.93,r)*ss(1.,.95,r);float sp=ss(.28,.0,length(q-vec2(-.35,.42))); a=(ring*.55+sp*.8+.05)*vC.a; c=vC.rgb*(uSpace>.5?vec3(.3,.35,.6):vec3(.30,.62,.62)*exp(min(vP.y,0.)*.018)+.04); c=atmos(c,vP); }
      else { a=0.; c=vC.rgb*vC.a*(ss(1.,.0,r)*.35+ss(.38,.0,r)*1.4); gl_FragColor=vec4(c,0.); return; }
      if(!(dot(c,c)<1e6))c=vec3(0.); gl_FragColor=vec4(c*a,a);}` }));
  m.frustumCulled = false; m.renderOrder = 80; m.layers.set(2); scene.add(m);
  const P = []; for (let i = 0; i < MAX; i++) P.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, gs: 0, r: 0, g: 0, b: 0, a: 0, kind: 0, fl: 0, rot: 0, vr: 0, drag: 0, grav: 0, seed: 0, d: 0 }); let head = 0; const live = []; const R = Math.random;
  const spawn = (kind, x, y, z, vx, vy, vz, s, gs, life, r, g1, b, a, drag, grav) => { const lim = Math.floor(MAX * Q.parts); head = (head + 1) % lim; const p = P[head]; p.kind = kind; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.s = s; p.gs = gs; p.life = p.max = life; p.r = r; p.g = g1; p.b = b; p.a = a; p.drag = drag; p.grav = grav; p.fl = -1e3; p.rot = R() * TAU; p.vr = (R() - .5) * 1.2; p.seed = R(); return p; };
  return {
    mesh: m, spawn, keep: m.material.uniforms.uKeep.value, // the car as the camera sees it: nothing painted may stand in front of it
    smoke(p, v, amt, tint = 1) { const q = spawn(0, p.x + (R() - .5) * .25, p.y + .12, p.z + (R() - .5) * .25, v.x * .22 + (R() - .5) * 1.3, .5 + R() * .7, v.z * .22 + (R() - .5) * 1.3, .24 + R() * .18, 1.35 + R() * 1.1, 1.3 + R() * 1.8, .74 * tint, .74 * tint, .78 * tint, .22 * amt, 1.5, -.35); q.fl = p.y; },
    dust(p, v, amt) { const q = spawn(0, p.x, p.y + .08, p.z, v.x * .3 + (R() - .5), .5 + R() * .8, v.z * .3 + (R() - .5), .15, 1.1, .9 + R() * .5, .72, .56, .38, .26 * amt, 1.6, .5); q.fl = p.y; },
    splash(x, y, z, k) { const n = Math.floor(clamp(k, .15, 1.6) * 110); for (let i = 0; i < n; i++) { const a = R() * TAU, s = (.4 + R()) * 3.4 * Math.sqrt(k); spawn(1, x + Math.cos(a) * .4 * k, y + .05, z + Math.sin(a) * .4 * k, Math.cos(a) * s * .8, s * (.9 + R() * 1.6), Math.sin(a) * s * .8, .03 + R() * R() * .15 * (1 + k), .35, .7 + R() * .8, .95, .97, 1, .62, .6, 9); } },
    spray(x, y, z, vx, vy, vz, s = .08) { spawn(1, x, y, z, vx, vy, vz, s * (.6 + R() * .7), .20, .45 + R() * .45, .95, .97, 1, .40, .9, 8); },
    bubble(x, y, z, s = .03, vx = 0, vy = 0, vz = 0) { spawn(2, x, y, z, vx + (R() - .5) * .3, vy + .3, vz + (R() - .5) * .3, s * (.6 + R()), .01, 2 + R() * 2.5, 1, 1, 1, .85, 2.2, -2.4); },
    spark(x, y, z, vx, vy, vz, s, life, r, g1, b, a = 1, drag = 1, grav = 0) { spawn(3, x, y, z, vx, vy, vz, s, 0, life, r, g1, b, a, drag, grav); },
    HUES: [[1, .50, .68], [1, .93, .93], [1, .64, .30], [.70, .50, 1], [1, .36, .44], [.48, .70, 1], [1, .83, .32]],
    // a whole flower, and one petal of one. c: its colour, or none for any
    flower(x, y, z, vx, vy, vz, s, gs, life, c, drag = .4, grav = 0) { c ||= this.HUES[Math.floor(R() * 7)]; const p = spawn(7, x, y, z, vx, vy, vz, s, gs, life, c[0], c[1], c[2], 1, drag, grav); p.vr = (R() - .5) * 9; return p; },
    petal(x, y, z, vx, vy, vz, s, life, c, drag = 1.6, grav = .5) { c ||= this.HUES[Math.floor(R() * 7)]; const p = spawn(8, x, y, z, vx, vy, vz, s, 0, life, c[0], c[1], c[2], 1, drag, grav); p.vr = (R() - .5) * 6; return p; },
    step(dt, eye) {
      live.length = 0; const t = U.uTime.value;
      for (const p of P) { if (p.life <= 0) continue; p.life -= dt; if (p.life <= 0) continue; if (p.kind < 2 && p.y < 0 && p.y < waveY(p.x, p.z, t) - .1) { p.life = 0; continue; } const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k - p.grav * dt; p.vz *= k; if (p.kind === 2) { p.vx += Math.sin(t * 5 + p.seed * 40) * dt * .9; p.vz += Math.cos(t * 4.3 + p.seed * 31) * dt * .9; if (U.uSpace.value < .5 && p.y > waveY(p.x, p.z, t) - .05) { p.life = 0; continue; } } if (p.kind === 8) { p.vx += Math.sin(t * 2.3 + p.seed * 40) * dt * 1.1; p.vz += Math.cos(t * 1.9 + p.seed * 31) * dt * 1.1; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.gs * dt; p.rot += p.vr * dt; p.d = (p.x - eye.x) ** 2 + (p.y - eye.y) ** 2 + (p.z - eye.z) ** 2; live.push(p); }
      live.sort((a, b) => b.d - a.d); let i = 0; for (const p of live) { const f = p.life / p.max, a = p.a * Math.min(1, f * 1.8) * Math.min(1, (1 - f) * 9 + .25); A.setXYZW(i, p.x, p.y, p.z, p.s); B.setXYZW(i, p.r, p.g, p.b, a); C.setXYZW(i, p.kind, p.rot, p.fl, p.seed); i++; }
      g.instanceCount = i; m.visible = i > 0; A.needsUpdate = B.needsUpdate = C.needsUpdate = true;
    },
    warp(fn) { const v = V3(); for (const p of P) if (p.life > 0) { fn(v.set(p.x, p.y, p.z)); p.x = v.x; p.y = v.y; p.z = v.z; } },
  };
})();

// ---------- what always hangs in the air: plankton, drizzle, dust, stardust ----------
const Motes = (() => {
  const n = Math.floor(3400 * QB.parts), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new Float32Array(n * 4), r = rng(4); for (let i = 0; i < n * 4; i++) s[i] = r(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n; share(g, n, 'parts');
  const un = { uRain: u(0), uRainV: u(1), uCab: u(0), uSect: u(new Array(8).fill(0)), uPetal: u(0), uMoteShift: u(V3()) };
  const m = new THREE.Mesh(g, mkMat({ uniforms: un, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vs: `attribute vec4 aS;varying vec2 q;varying vec3 vP;varying vec4 vS;varying float vK,vA;uniform float uRain,uRainV,uCab,uSect[8],uPetal,uUnder,uSpace,uNight;uniform vec3 uMoteShift;
    void main(){ q=position.xy; vS=aS; vec3 c=cameraPosition; float box=uUnder>.5?30.:34.; vec3 p; float t=uTime; vK=0.; vA=1.; float sz=.018; vec2 st=vec2(1.);
      bool rain=aS.w<.72&&uRain>.01&&uUnder<.5&&uSpace<.5;
      if(rain){ box=26.; p=aS.xyz*box; p.y-=uRainV*(9.+3.*aS.w); p.xz+=t*vec2(.6,.2)*(aS.w); vK=2.; }
      else { p=aS.xyz*box+vec3(sin(t*.21+aS.x*40.),sin(t*.17+aS.y*50.)+(uUnder>.5?-t*.10*aS.w:t*.05*aS.w),cos(t*.19+aS.z*40.))*.55; if(uPetal>.01&&aS.w>.86&&uUnder<.5&&uSpace<.5){ p.y-=t*(.45+.4*aS.x); p.xz+=t*vec2(.55,.25)+vec2(sin(t*1.1+aS.x*30.),cos(t*.9+aS.y*20.))*.6; vK=3.; sz=.040; } }
      p+=uMoteShift; p=c+mod(p-c+box*.5,box)-box*.5; vP=p; vec3 v=p-c; float d=length(v); vA=smoothstep(box*.5,box*.30,d)*smoothstep(.25,1.1,d);
      if(uCab>.5)vA*=smoothstep(1.6,2.4,d); if(rain){ float a=atan(v.z,v.x)/6.28318+.5; vA*=uSect[int(clamp(floor(a*8.),0.,7.))]*uRain*smoothstep(1.1,3.2,d); vec4 a0=viewMatrix*vec4(p,1.),a1=viewMatrix*vec4(p+vec3(0.,.46,0.),1.); vec4 vp=mix(a0,a1,position.y*.5+.5); vec2 dir=normalize(a1.xy-a0.xy+1e-5); vp.xy+=vec2(dir.y,-dir.x)*position.x*.0078*(1.+d*.17); gl_Position=projectionMatrix*vp; return; }
      if(uUnder>.5){sz=.007+.020*aS.w*aS.w*aS.w;} else if(vK<1.){ sz=.006+.010*aS.w*aS.w; vA*=mix(.55,.30,uNight); }
      vec4 vv=viewMatrix*vec4(p,1.); float ro=vK>2.5?t*(1.+aS.x)+aS.y*9.:0.; vec2 o=position.xy*sz; if(vK>2.5)o*=vec2(1.,.45+.5*abs(sin(t*1.7+aS.z*20.))); o=vec2(o.x*cos(ro)-o.y*sin(ro),o.x*sin(ro)+o.y*cos(ro)); vv.xy+=o; gl_Position=projectionMatrix*vv; }`,
    fs: `varying vec2 q;varying vec3 vP;varying vec4 vS;varying float vK,vA;uniform float uPetal;
    void main(){ float r=length(q); if(vA<.01)discard;
      if(vK>2.5){ if(r>1.)discard; float a=ss(1.,.8,r+.25*max(q.y,0.)*abs(q.x))*vA*uPetal; vec3 c=vec3(.95,.60,.68)*(ambient(vP,vec3(0.,1.,0.),nightAt(vP),0.)+volLightFog(vP)*.9+konLight(vP,vec3(0.,0.,1.))*.6+mix(uSunCol*.25,uMoonCol,nightAt(vP))); gl_FragColor=vec4(c*a,a); return; }
      if(vK>1.5){ float a=ss(1.,.2,abs(q.x))*ss(1.,.3,abs(q.y))*vA*.75; vec3 c=(vec3(.11,.145,.22)+ambient(vP,vec3(0.,1.,0.),nightAt(vP),0.)*2.6+volLightFog(vP)*2.2+konLight(vP,vec3(0.,0.,1.))*1.4+headLight(vP,normalize(cameraPosition-vP))*.8); if(inKon(vP)||tun(vP)>.15)discard; gl_FragColor=vec4(c*a,a*.25); return; }
      if(r>1.)discard; float s=ss(1.,0.,r)*vA; vec3 c;
      if(uUnder>.5){ float k=max(-vP.y,0.); vec3 day=vec3(.42,.62,.56)*exp(-k*.035)*.36; float g=step(.80,vS.x)*ss(45.,110.,k)+.10*ss(80.,150.,k); vec3 bio=mix(vec3(.05,.80,.95),vec3(.45,.40,1.),vS.y)*g*(.5+.5*sin(uTime*(.6+vS.z)+vS.x*60.))*1.5; if(uSpace>.5){day=vec3(.05,.06,.12);bio=vec3(.6,.6,1.)*step(.8,vS.x)*.6;} if(uDeepStar>.0)bio+=vec3(.8,.85,1.)*step(.6,vS.x)*uDeepStar*.7; c=day+bio; if(inKon(vP)&&inKon(cameraPosition))discard; }
      else { float ng=nightAt(vP),sd=pow(max(dot(normalize(vP-cameraPosition),uSunDir),0.),3.); c=mix(vec3(1.,.62,.32)*(.10+1.5*sd),vec3(.05,.06,.11)+volLightFog(vP)*.55,ng); c=mix(c,vec3(.85,.72,.55)*(.25+.75*step(.8,vS.x)),uSpace); }
      gl_FragColor=vec4(c*s,0.); }` }));
  m.frustumCulled = false; m.layers.set(2); m.renderOrder = 82; scene.add(m); return { mesh: m, un, n };
})();
