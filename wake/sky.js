// Still water, a vast sky, stars, and one slow dawn. Sky.to(0..1) says how far the morning has come.
window.Sky = (() => {
  const cv = document.getElementById('sky'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' }) ; let want = 0, now = 0, on = true, k = Math.min(devicePixelRatio || 1, 1.5), slow = 0, prog = null, U = {};
  const FS = `precision highp float;uniform vec2 R;uniform float T,D;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
  vec3 SUN;
  // a star is a point: about one pixel wide however large the screen; a few are bright, most are faint
  float stars(vec3 d,float g,float cut,float soft){vec2 u=d.xy/max(-d.z,.05)*g,c=floor(u);vec2 q=vec2(h(c+3.1),h(c+7.7))*.7+.15,e=(fract(u)-q)/g;float m=h(c+1.3),b=(m-cut)/(1.-cut),px=.62*soft/(1.25*min(R.y,R.x*1.35)),tw=1.-.22*sin(T*(.6+m*1.7)+m*40.);
    float w=px*(1.+.9*b*b*b);return step(cut,m)*tw*exp(-dot(e,e)/(2.*w*w))*(.10+.30*b*b+1.5*pow(b,9.));}
  vec3 sky(vec3 d,float full){float y=max(d.y,0.),e=SUN.y;
    float day=smoothstep(-.17,.05,e),glow=smoothstep(-.31,-.03,e);
    vec3 top=mix(vec3(.0022,.0042,.014),vec3(.030,.090,.255),day),mid=mix(vec3(.0055,.0105,.030),vec3(.150,.250,.420),day);
    vec3 c=mix(mid,top,smoothstep(0.,.62,y));
    float toward=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(SUN.x,0.,SUN.z))),0.);
    c+=glow*(mix(vec3(.80,.24,.08),vec3(1.05,.50,.17),day)*exp(-y*(10.-3.*day))*(.16+.84*pow(toward,5.))+vec3(.40,.17,.15)*exp(-y*4.6)*(.10+.55*pow(toward,3.)))*mix(.5,1.,day);
    float s=max(dot(d,SUN),0.);c+=day*(vec3(1.,.60,.26)*(pow(s,14.)*.16+pow(s,90.)*.34+pow(s,700.)*.9));
    float night=1.-smoothstep(-.24,-.03,e);
    if(night>.002&&d.y>0.){float mw=exp(-pow(dot(d,normalize(vec3(.62,.42,-.55)))*2.6,2.));float dust=fb(d.xy*3.2+d.z*2.);
      c+=night*vec3(.026,.030,.046)*mw*smoothstep(.25,.85,dust)*smoothstep(0.,.25,d.y);
      float st=stars(d,30.,.60,1.)+(full>.5?stars(vec3(d.xy+.37*-d.z,d.z),62.,.55-.35*mw,.8)*.30*(.35+mw):0.);c+=night*st*vec3(.90,.94,1.)*1.5*smoothstep(.0,.13,d.y);}
    // high, thin cloud that takes the first colour
    if(d.y>.01){vec2 p=d.xz/(d.y+.13);float cl=smoothstep(.46,.86,fb(vec2(p.x*.42,p.y*1.15)+vec2(T*.0035,0.)));float lit=glow*(.25+.75*pow(toward,2.));
      vec3 cc=mix(vec3(.010,.014,.03),mix(vec3(.60,.22,.14),vec3(1.05,.66,.38),day),glow)*(.35+.9*lit);c=mix(c,cc,cl*.46*smoothstep(.01,.16,d.y)*(.25+.75*glow));}
    if(full>.5){float a=acos(clamp(dot(d,SUN),-1.,1.));c+=vec3(5.,3.6,2.1)*smoothstep(.0225,.0175,a)*smoothstep(-.02,.0,d.y)*step(-.03,e);}
    return c;}
  void main(){vec2 p=(gl_FragCoord.xy-.5*R)/min(R.y,R.x*1.35);
    float el=mix(-.37,.052,D);SUN=normalize(vec3(.30*cos(el),sin(el),-cos(el)));
    float yaw=.10*sin(T*.021)+.05*sin(T*.013+1.),lift=.06+.012*sin(T*.05);
    vec3 f=normalize(vec3(sin(yaw),lift,-cos(yaw))),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f),d=normalize(f*1.25+r*p.x+u*(p.y+.115)),o=vec3(0.,1.7+.10*sin(T*.07),-T*.10);
    vec3 c;
    if(d.y>0.)c=sky(d,1.);
    else{float t=o.y/max(-d.y,1e-4);vec2 w=o.xz+d.xz*t;float far=exp(-t*.016),fw=1./(1.+t*t*.0016);
      vec2 g=vec2(0.);float a=.018;vec2 q=w*.55;for(int i=0;i<4;i++){float e=.11;float b=n(q+T*.11);g+=a*vec2(n(q+vec2(e,0.)+T*.11)-b,n(q+vec2(0.,e)+T*.11)-b)/e;q=q*2.1+vec2(3.7,8.2)-T*.03;a*=.62;}
      vec3 N=normalize(vec3(-g.x*fw,1.,-g.y*fw*1.7)),rd=reflect(d,N);rd.y=abs(rd.y)+.0015;rd=normalize(rd);
      float F=.03+.97*pow(1.-max(dot(-d,N),0.),5.);vec3 s=sky(rd,0.);
      float day=smoothstep(-.17,.05,SUN.y);vec3 deep=mix(vec3(.0025,.006,.014),vec3(.010,.042,.075),day);
      c=mix(deep,s,clamp(F*1.05+.05,0.,1.));
      float sp=max(dot(rd,SUN),0.);c+=day*vec3(1.,.63,.32)*(pow(sp,420.)*3.2+pow(sp,40.)*.16);
      float st=(1.-smoothstep(-.24,-.03,SUN.y));if(st>.01)c+=st*F*stars(normalize(rd),30.,.86,3.)*.9*vec3(.8,.9,1.)*far;
      c=mix(c,sky(normalize(vec3(d.x,.004,d.z)),0.),smoothstep(60.,900.,t)*.6);}
    {vec2 e=(gl_FragCoord.xy/R-vec2(.5,.56))*vec2(1.5,1.75);c*=mix(1.25,.80,D)*(1.-.52*smoothstep(.1,1.,D)*exp(-dot(e,e)*2.4));}c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(gl_FragCoord.xy+fract(T))-.5)/255.*1.6;gl_FragColor=vec4(c,1.);}`;
  function make() { if (!gl) return; const s = (t, x) => { const q = gl.createShader(t); gl.shaderSource(q, x); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(q)); return q; }; prog = gl.createProgram(); gl.attachShader(prog, s(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(prog, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); for (const n of ['R', 'T', 'D']) U[n] = gl.getUniformLocation(prog, n); size(); }
  function size() { if (!gl) return; const c = Math.sqrt(Math.min(1, 2.1e6 / (innerWidth * innerHeight * k * k))) * k; cv.width = Math.max(2, Math.round(innerWidth * c)); cv.height = Math.max(2, Math.round(innerHeight * c)); gl.viewport(0, 0, cv.width, cv.height); if (calm) paint(0); }
  function paint(t) { if (!prog || gl.isContextLost()) return; gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, calm ? 40 : 40 + t); gl.uniform1f(U.D, now); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  let last = 0, t = 0; function tick(ms) { if (!on) return; requestAnimationFrame(tick); const dt = Math.min(.1, (ms - last) / 1000); last = ms; t += dt; const was = now; now += (want - now) * (calm ? 1 : 1 - Math.exp(-dt * .22)); if (calm && was === now && t > 1) return;
    slow = slow * .95 + dt * .05; if (slow > .027 && k > .6 && t > 3) { k *= .85; slow = .016; size(); } paint(t); }
  if (gl) { make(); addEventListener('resize', size); cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', make); } else cv.style.background = 'linear-gradient(#060b1c,#27395f 60%,#0a1428)'; requestAnimationFrame(tick);
  return { to(v, now_) { want = v; if (now_) now = v; }, get at() { return now; }, get want() { return want; }, get k() { return k; }, end() { on = false; gl?.getExtension('WEBGL_lose_context')?.loseContext(); } };
})();
