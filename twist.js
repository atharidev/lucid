// Made by lucid/build.mjs from lucid/src/62-twist.js. Do not edit here.
(() => {
// ---------- the way between two games: the last picture of the one you leave winds itself into a tunnel, and the next one unwinds out of its far end ----------
// It is drawn on a canvas of its own and, where the browser can, by a thread of its own, so that a whole game may start underneath without a stutter.
const Twist = (() => {
  // everything the drawing needs is inside this one function, because its text is what the other thread is given
  function engine(cv, say) {
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const mk = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    const FULL = 'out vec2 v;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;v=q;gl_Position=vec4(q*2.-1.,0.,1.);}';
    const way = mk(FULL, `in vec2 v;out vec4 o;uniform sampler2D uPic;uniform float uT,uW,uO,uS,uHas,uAsp,uCalm,uIn;uniform vec3 uA,uB;
      float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);} mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
      vec3 pic(vec2 q){vec2 m=abs(mod(q,2.)-1.);return mix(mix(uB,uA,m.y)*.16,texture(uPic,vec2(1.-m.x,m.y)).rgb,uHas);}
      void main(){vec2 p=(v-.5)*vec2(uAsp,1.);float r=length(p),a=atan(p.y,p.x),far=.5*length(vec2(uAsp,1.));
        if(uCalm>.5){float k=uIn>.5?uW*(1.-uO):(1.-uO)*uW;o=vec4(uA*.05*k,k);return;}
        // the picture itself, wound tighter the nearer the middle, and drawn in
        float w=uW*uW*(3.-2.*uW),wind=w*(5.2*exp(-r*2.6)+.9*w);vec2 q=rot(wind)*p*(1.+w*.55*exp(-r*1.2)+w*.25);vec3 flat_=pic(q/vec2(uAsp,1.)+.5);
        // the same picture as the walls of a tunnel: round it once, and away along it
        float d=.20/max(r,.004),z=d+uS,tw=a/6.28318+d*.10*(1.-uO*.8)+uT*.035;vec3 wall=pic(vec2(tw*4.,z*.55));wall=mix(wall,wall.brg,.12);float lum=dot(wall,vec3(.3,.6,.1));
        float fog=exp(-d*.42),side=.5+.5*sin(tw*6.28318+1.1);wall=(wall*.95+mix(uB,uA,side)*(.10+lum*.55))*fog;
        // threads of light along it, and rings going by
        float n=36.,c=tw*n,id=floor(c),f=fract(c)-.5,run=fract(z*(.16+.10*h1(id))+h1(id+9.)*7.),lit=step(.52,h1(id+3.))*pow(run,9.);wall+=mix(uA,vec3(1.),run*.5)*lit*exp(-f*f*38.)*1.5*fog;
        float ring=fract(z*.42),rg=exp(-pow((ring-.5)*13.,2.));wall+=mix(uB,uA,ring)*rg*.34*fog;
        // the light at the end
        float end_=exp(-r*r*46.)*.95+exp(-r*7.)*.30;wall+=mix(uA,vec3(1.),.55)*end_*(1.-uO);
        float open=smoothstep(0.,1.,clamp((w*1.55-.16-r/far)*3.2,0.,1.));vec3 col=mix(flat_,wall,uIn>.5?open:1.);col*=1.-.25*w*r*r;
        // the far end opens: what lies behind this canvas is the other game
        float R=uO<=0.?-1.:(pow(uO,1.9)*(far+.34)),lip=R*(1.+.055*sin(a*3.+uT*5.-R*9.)+.03*sin(a*5.-uT*7.)),e=.012+.05*R,k=uO<=0.?1.:smoothstep(lip-e,lip+e*.4,r),rim=uO<=0.?0.:exp(-pow((r-lip)/(.010+.07*R),2.));
        col+=mix(uA,vec3(1.),.45)*rim*1.25*(1.-uO*uO);float al=clamp(k+rim*.7*(1.-uO),0.,1.);col=col*k+mix(uA,vec3(1.),.45)*rim*(1.-k)*.8*(1.-uO);
        float q8=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5;o=vec4(max(col+q8/255.,0.),al);o.rgb=min(o.rgb,vec3(1.));}`);
    // what you brought along: a handful of views of it, turned a little from one to the next
    const thing = mk('uniform vec4 uP;uniform vec2 uR;out vec2 v;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);v=q;vec2 s=(q-.5)*uP.zw;float c=uR.x,n=uR.y;gl_Position=vec4(uP.xy+vec2(s.x*c-s.y*n,s.x*n+s.y*c)*vec2(1./ASP,1.)*2.,0.,1.);}'.replace('ASP', 'uK').replace('uniform vec4 uP;', 'uniform vec4 uP;uniform float uK;'), `in vec2 v;out vec4 o;uniform sampler2D uTx;uniform vec4 uG;uniform float uAl;uniform vec3 uA;
      vec4 at(float n){vec2 c=vec2(mod(n,uG.x),floor(n/uG.x));vec2 q=(c+clamp(v,.004,.996)*vec2(1.,-1.)+vec2(0.,1.))/uG.xy;return texture(uTx,q);}
      void main(){float f=clamp(uG.w,0.,uG.z-1.),n=floor(f),t=smoothstep(.0,1.,f-n);vec4 c=mix(at(n),at(min(n+1.,uG.z-1.)),t);c.rgb+=uA*.10*c.a*v.y;o=c*uAl;}`);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const tex = b => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (b) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    let S = null, raf = 0, t0 = 0, last = 0, run = 0, spd = 0, w = 0, op = 0, opening = false, told = {}, gap = 0, frames = 0; const ease = t => t * t * (3 - 2 * t), once = (k, x) => { if (!told[k]) { told[k] = 1; say(k, x); } };
    function draw(now) {
      if (!S) return; raf = requestAnimationFrame(draw); const first = !t0; if (first) t0 = last = now; const real = (now - last) / 1000, dt = Math.min(.05, real); last = now; if (!first) { gap = Math.max(gap, real); frames++; } const t = (now - t0) / 1000, IN = S.mode === 'in';
      // in: the picture winds up. out: the tunnel closes over what is there, from the edges
      if (IN) w = first ? 0 : Math.min(1, w + dt / S.wind); else { w = 1; if (!opening) op = first ? 1 : Math.max(0, op - dt / .55); }
      if (opening) op = Math.min(1, op + dt / S.open); spd += ((IN ? .5 + w * 2.6 : 2.6) + (opening ? 3.2 * op : 0) - spd) * Math.min(1, dt * 4); run += (IN ? 1 : opening ? 1 : -1) * spd * dt;
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND); gl.useProgram(way.p); const u = way.u, asp = cv.width / cv.height; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.pic); gl.uniform1i(u.uPic, 0);
      gl.uniform1f(u.uT, t); gl.uniform1f(u.uW, w); gl.uniform1f(u.uO, op); gl.uniform1f(u.uS, run); gl.uniform1f(u.uHas, S.has); gl.uniform1f(u.uAsp, asp); gl.uniform1f(u.uCalm, S.calm ? 1 : 0); gl.uniform1f(u.uIn, IN ? 1 : 0); gl.uniform3fv(u.uA, S.a); gl.uniform3fv(u.uB, S.b); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (S.tx && !S.calm) { // it goes ahead of you, leans with the winding, and is the first through the end
        const come = S.came ? 1 : ease(Math.min(1, Math.max(0, (t - .30) / .75))), go = opening ? ease(Math.min(1, op * 1.75)) : 0, far = (1 - go) ** 1.7, sz = S.size * (1.5 - .5 * come) * (.03 + .97 * far), al = come * (1 - Math.max(0, go - .82) / .18), sway = Math.sin(t * 1.35), k = S.grid, lean = .13 * Math.sin(t * 1.35 + 1.1) - (1 - come) * .5, y = (-.40 - (1 - come) * .5 + .035 * Math.sin(t * 2.1)) * far;
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(thing.p); const v = thing.u; gl.bindTexture(gl.TEXTURE_2D, S.tx); gl.uniform1i(v.uTx, 0); gl.uniform4f(v.uP, .10 * sway * far, y, sz * k[3], sz); gl.uniform2f(v.uR, Math.cos(lean), Math.sin(lean)); gl.uniform1f(v.uK, asp); gl.uniform4f(v.uG, k[0], k[1], k[2], (sway * .5 + .5) * (k[2] - 1)); gl.uniform1f(v.uAl, al); gl.uniform3fv(v.uA, S.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (frames > 1) once('shown'); if (IN ? w >= 1 : op <= 0 && !opening) once('covered'); if (opening && op >= 1) { once('opened', { gap: Math.round(gap * 1000), frames }); stop(); }
    }
    function stop() { S = null; cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
    return m => {
      if (m.size) { cv.width = m.size[0]; cv.height = m.size[1]; }
      if (m.go) { const g = m.go; S = { ...g, pic: tex(g.pic), has: g.pic ? 1 : 0, tx: g.thing ? (gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false), tex(g.thing)) : null }; w = op = 0; g.pic?.close?.(); g.thing?.close?.(); raf = requestAnimationFrame(draw); }
      if (m.open) { opening = true; }  if (m.stop) stop();
    };
  }
  // where it is shown, and who draws it
  let live = null, spare = null; const sizeNow = () => { const k = Math.min(devicePixelRatio || 1, 1600 / innerWidth, 1000 / innerHeight); return [Math.max(2, Math.round(innerWidth * k)), Math.max(2, Math.round(innerHeight * k))]; };
  function mk() {
    const cv = document.createElement('canvas'); [cv.width, cv.height] = sizeNow(); cv.id = 'twist'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none;display:block';
    const hear = {}, L = { cv, thread: false, on(n, f) { hear[n] = f; if (n === 'failed' && L.bad) f(); return L; }, send: null, end: null, bad: false }, say = (n, x) => { if (n === 'failed') L.bad = true; if (live === L) hear[n]?.(x); };
    if (cv.transferControlToOffscreen && window.Worker) try {
      const url = URL.createObjectURL(new Blob([`"use strict";let f=null;onmessage=e=>{const m=e.data;if(m.cv){if(!self.requestAnimationFrame){postMessage(['failed']);return;}f=(${engine})(m.cv,(n,x)=>postMessage([n,x]));if(!f){postMessage(['failed']);return;}}f&&f(m);}`], { type: 'text/javascript' })), W = new Worker(url), of = cv.transferControlToOffscreen(); L.thread = true;
      W.onmessage = e => say(...e.data); W.onerror = () => say('failed'); W.postMessage({ cv: of }, [of]); L.send = m => W.postMessage(m, m.go ? [m.go.pic, m.go.thing].filter(Boolean) : []); L.end = () => { W.terminate(); URL.revokeObjectURL(url); };
    } catch { L.thread = false; }
    if (!L.thread) { const f = engine(cv, say); if (!f) { L.bad = true; L.send = () => {}; } else { L.send = f; L.end = () => f({ stop: 1 }); } }
    return L;
  }
  // near a gate one is made ready, so that nothing has to be waited for at the step itself
  function warm(on) { if (on && !spare && !live) spare = mk(); else if (!on && spare) { spare.end?.(); spare = null; } }
  function begin(o) {
    end(); const L = live = spare || mk(); spare = null; document.body.append(L.cv); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; L.send({ size: sizeNow(), go: { mode: 'in', wind: .95, open: 1.0, size: .62, grid: [1, 1, 1, 1], a: [1, .55, .2], b: [.2, .5, 1], pic: null, thing: null, calm, ...o } }); return L;
  }
  function end() { const L = live; live = null; if (!L) return; L.end?.(); L.cv.remove(); }
  addEventListener('resize', () => { live?.send?.({ size: sizeNow() }); });
  return { begin, end, warm, get live() { return live; } };
})();
let note = null; try { note = JSON.parse(sessionStorage.getItem('lucid.twist')); sessionStorage.removeItem('lucid.twist'); } catch { return; }
if (!note || Date.now() - note.at > 20000 || window.parent !== window) return;
const cover = document.createElement('div'); cover.style.cssText = 'position:fixed;inset:0;z-index:59;background:#07090d'; document.documentElement.append(cover);
const pic = s => s ? fetch(s).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'premultiply' })) : null, t0 = performance.now(), away = () => { cover.remove(); Twist.end(); };
setTimeout(() => cover.isConnected && away(), 15000);
const start = () => Promise.all([pic(note.pic), pic(note.th)]).then(([p, t]) => {
  const T = Twist.begin({ mode: 'in', wind: .001, came: true, pic: p, thing: t, grid: note.g || undefined, size: note.size, a: note.a, b: note.b }); T.on('failed', away); T.on('shown', () => cover.remove()); T.on('opened', away);
  const iv = setInterval(() => { if (document.documentElement.dataset.gate !== 'ready' || performance.now() - t0 < 700) return; clearInterval(iv); T.send({ open: 1 }); }, 50);
}).catch(away);
document.body ? start() : addEventListener('DOMContentLoaded', start);
})();
