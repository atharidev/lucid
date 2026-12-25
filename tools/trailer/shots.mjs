// the storyboard. Every shot: the world's hour and weather, how long, and the code that sets it up inside the game
import fs from 'node:fs';
export const best = JSON.parse(fs.readFileSync(new URL('./best.json', import.meta.url)));
const o = (id, x = {}) => JSON.stringify({ ...best[id], ...x });
const drift = (id, n, t0, sec, lens, more = '') => `TR.car(${n});TR.drift('a','${id}',${n},${o(id)},${sec});TR.play('a',${t0}-TR.pre);${more}TR.lens=dt=>{const t=TR.lt,c=TR.at(TR.on,TR.t),p=c.p;${lens}};`;
const LANE = -92.4, clear = `for(let i=L.Traffic.V.length;i--;){const v=L.Traffic.V[i];if(v.hw_&&Math.cos(v.yaw||(v.dir>0?0:3.14))*1>0||v.hw_&&v.vz>0)L.Traffic.V.splice(i,1);}`;
const road = (n, z0, v, sec, t0, lens) => `TR.car(${n});TR.line('a',${n},[[${LANE},${z0}],[${LANE},700]],${v},${sec},{v0:${v}});TR.play('a',${t0}-TR.pre);${clear}TR.lens=dt=>{const t=TR.lt,c=TR.at(TR.on,TR.t),p=c.p;${lens}};`;
export const shots = {
  // ---- the quiet town
  s01: { time: 'night', sky: 'rain', len: 4.4, pre: 3, set: `L.P.pos.set(-215,4.2,8.6);L.P.prev.copy(L.P.pos);TR.free();TR.lens=()=>{const t=TR.lt,k=ss(-1,5.5,t);TR.look(V(-190-t*2.2,mix(17,11.4,k),3.6),V(-300,mix(14.5,9.5,k),2),44)};` },
  s02: { time: 'night', sky: 'rain', len: 3.6, pre: 3, set: `L.P.pos.set(-150,4.2,6);L.P.prev.copy(L.P.pos);TR.free();TR.lens=()=>{const t=TR.lt;TR.round(.62-t*.03,5.6-t*.35,.02+t*.02,[0,0,.12],36)};return JSON.stringify([L.Car.pos,L.Car.yaw,L.Garage.L.map(c=>[c.pos.x|0,c.pos.z|0])]);` },
  s03: { time: 'night', sky: 'rain', len: 3.7, pre: 1, set: `L.store.s.inside=true;const c=L.Car;L.P.pos.set(c.pos.x+Math.cos(c.yaw)*1.6,4.2,c.pos.z-Math.sin(c.yaw)*1.6);L.P.prev.copy(L.P.pos);L.Game.state='play';L.Game.frozen=false;let on=0;TR.tick=t=>{if(!on&&t>-.55){on=1;L.Game.enter();}};` },
  s04: { time: 'night', sky: 'rain', len: 2.6, pre: 2.3, set: `const c=L.Car;L.P.pos.set(c.pos.x+Math.cos(c.yaw)*1.6,4.2,c.pos.z-Math.sin(c.yaw)*1.6);L.P.prev.copy(L.P.pos);let on=0;TR.tick=t=>{if(!on){on=1;L.store.s.inside=false;L.Game.enter();TR.free();}};TR.free();TR.lens=()=>{const t=TR.lt;TR.round(.42-t*.05,3.5-t*.12,-.06,[.9,0,.02],38)};` },
  // people crossing on the light
  s05: { time: 'night', sky: 'rain', len: 3.2, pre: 15.4, look: 6, set: `L.P.pos.set(-215,4.2,8.6);L.P.prev.copy(L.P.pos);TR.near=9;TR.free();TR.lens=()=>{const t=TR.lt;TR.look(V(-206.4-t*.35,4.95,.6+t*.25),V(-219,5.35,1.6),40)};` },
  // ---- six cars
  r1: { time: 'night', sky: 'rain', len: 2.2, pre: 2, set: `TR.hold(1,-206,4,-1.57); TR.near=14;let k=0;TR.tick=t=>{if(!k&&t>.25){k=1;L.Snd.rev?.(L.Car.pos,1,false);}};TR.lens=()=>{const t=TR.lt;TR.round(2.62+t*.10,4.3,-.02,[-1.2,0,.05],38)};` },
  r2: { time: 'night', sky: 'rain', len: 2.2, pre: 2, set: `TR.hold(2,-141,-3.4,.5);TR.lens=()=>{const t=TR.lt;TR.round(-.75+t*.10,4.6,.05,[.4,0,.08],38)};` },
  r3: { time: 'sunset', sky: 'dry', len: 2.2, pre: 2, set: `TR.hold(3,-104,40,0);TR.lens=()=>{const t=TR.lt;TR.round(-1.05-t*.09,4.7,-.02,[.1,0,.06],40)};` },
  r4: { time: 'noon', sky: 'dry', len: 2.2, pre: 2, set: `const q=L.Tracks.by.ebisu.pad;TR.hold(4,q.x,q.z,q.a+.6,{y:q.y});TR.lens=()=>{const t=TR.lt;TR.round(.7-t*.10,4.5,.0,[.3,0,.06],40)};` },
  r5: { time: 'night', sky: 'dry', len: 2.2, pre: 2, set: `const q=L.Tracks.by.haruna.pad;TR.hold(5,q.x,q.z,q.a+.4,{y:q.y});TR.lens=()=>{const t=TR.lt;TR.round(-.66+t*.10,4.3,.06+t*.05,[.3,0,.06],40)};` },
  // ---- lamps that rise out of the bonnet
  p0: { time: 'night', sky: 'rain', len: 2.4, pre: 3, set: `TR.hold(0,-206,4,-1.57,{lamps:false});TR.near=12;let k=0;TR.tick=t=>{if(!k&&t>.32){k=1;L.Car.S.lamps=true;}};TR.lens=()=>{const t=TR.lt;TR.round(.50-t*.09,3.25-t*.10,.10,[1.15,.22,.13],35)};` },
  p3: { time: 'sunset', sky: 'dry', len: 2.4, pre: 3, set: `TR.hold(3,-104,40,0,{lamps:false});let k=0;TR.tick=t=>{if(!k&&t>.32){k=1;L.Car.S.lamps=true;}};TR.lens=()=>{const t=TR.lt;TR.round(-.62+t*.08,3.3-t*.08,.22,[1.2,-.30,.02],34)};` },
  p5: { time: 'night', sky: 'dry', len: 2.4, pre: 3, set: `const q=L.Tracks.by.haruna.pad;TR.hold(5,q.x,q.z,q.a+.4,{y:q.y,lamps:false});let k=0;TR.tick=t=>{if(!k&&t>.32){k=1;L.Car.S.lamps=true;}};TR.lens=()=>{const t=TR.lt;TR.round(.40-t*.10,3.2-t*.10,.16,[1.2,.18,.13],35)};` },
  // ---- six wheels, turned by hand
  w0: { time: 'night', sky: 'rain', len: 2, pre: 3, set: `TR.hold(0,-206,4,-1.57,{steer:t=>-1*Math.sin((t+.25)*3.1)*.62,hands:1});TR.near=8;TR.lens=()=>{const t=TR.lt;TR.seat([-1*(.10-t*.09),-.13+t*.02,.10-t*.05],.42,40)};` },
  w1: { time: 'noon', sky: 'dry', len: 2, pre: 3, set: `const q=L.Tracks.by.ebisu.pad;TR.hold(1,q.x,q.z,q.a+.6,{y:q.y,steer:t=>1*Math.sin((t+.25)*3.1)*.62,hands:1});TR.lens=()=>{const t=TR.lt;TR.seat([1*(.10-t*.09),-.13+t*.02,.10-t*.05],.42,40)};` },
  w2: { time: 'sunset', sky: 'dry', len: 2, pre: 3, set: `TR.hold(2,-104,40,0,{steer:t=>-1*Math.sin((t+.25)*3.1)*.62,hands:1});TR.lens=()=>{const t=TR.lt;TR.seat([-1*(.10-t*.09),-.13+t*.02,.10-t*.05],.42,40)};` },
  w3: { time: 'noon', sky: 'dry', len: 2, pre: 3, set: `const q=L.Tracks.by.ebisu.pad;TR.hold(3,q.x,q.z,q.a+.6,{y:q.y,steer:t=>1*Math.sin((t+.25)*3.1)*.62,hands:1});TR.lens=()=>{const t=TR.lt;TR.seat([1*(.10-t*.09),-.13+t*.02,.10-t*.05],.42,40)};` },
  w4: { time: 'night', sky: 'rain', len: 2, pre: 3, set: `TR.hold(4,-206,4,-1.57,{steer:t=>-1*Math.sin((t+.25)*3.1)*.62,hands:1});TR.near=8;TR.lens=()=>{const t=TR.lt;TR.seat([-1*(.10-t*.09),-.13+t*.02,.10-t*.05],.42,40)};` },
  w5: { time: 'sunset', sky: 'dry', len: 2, pre: 3, set: `TR.hold(5,-104,40,0,{steer:t=>1*Math.sin((t+.25)*3.1)*.62,hands:1});TR.lens=()=>{const t=TR.lt;TR.seat([1*(.10-t*.09),-.13+t*.02,.10-t*.05],.42,40)};` },
  // ---- the coast road
  h1: { time: 'sunset', sky: 'dry', len: 3.6, pre: 2, set: road(1, -330, 44, 12, 4, `TR.look(TR.off(4.6-t*2.3,-3.1,-.12,4).add(TR.shake(t,.018)),V(p.x,p.y+.12,p.z+.6),46);`) },
  h2: { time: 'sunset', sky: 'dry', len: 3.4, pre: 2, set: road(2, 90, 46, 9, 2.7, `TR.look(TR.off(-5.4,mix(1.6,.2,ss(0,3,t)),.35,3).add(TR.shake(t,.02)),V(p.x-.2,p.y+.35,p.z+6),58);`) },
  h3: { time: 'sunset', sky: 'dry', len: 3.2, pre: 2, set: road(3, -300, 46, 12, 5, `L.Cam.view=1;L.Cam.seatY=0;L.Cam.seatP=.07;L.Car.camera(dt);`) },
  h4: { time: 'sunset', sky: 'dry', len: 3.4, pre: 2, set: road(3, -330, 48, 12, 5, `const k=ss(-.4,3.6,t);TR.look(TR.off(mix(-9,5.5,k),mix(-7.5,-5.5,k),mix(4.6,1.2,k),8),TR.off(1.5,.6,.1,6),46);`) },
  // ---- the mountain
  d1: { time: 'sunset', sky: 'dry', len: 3.6, pre: 2, set: drift('haruna', 4, 18.6, 40, `if(!TR.st){const s=TR.at(TR.on,20.6,4);TR.st=V(s.p.x+Math.cos(s.dir)*6,s.p.y+.9,s.p.z-Math.sin(s.dir)*6);}const d=TR.st.distanceTo(p);TR.look(TR.st,TR.off(.4,0,.05,2),Math.min(60,Math.max(16,2*Math.atan(3.6/Math.max(d,3))*57.3)));`) },
  d2: { time: 'sunset', sky: 'dry', len: 2.4, pre: 2, set: drift('haruna', 4, 20.7, 40, `const y=c.yaw,X=V(Math.cos(y),0,-Math.sin(y)),Z=V(Math.sin(y),0,Math.cos(y));TR.look(p.clone().addScaledVector(X,1.75).addScaledVector(Z,-3.0).setY(p.y-.05).add(TR.shake(t,.012)),p.clone().addScaledVector(X,.6).addScaledVector(Z,-.9).setY(p.y-.2),46);`) },
  d3: { time: 'sunset', sky: 'dry', len: 3.0, pre: 2, set: drift('haruna', 4, 21.0, 40, `const q=TR.off(-10.5+t*1.2,1.6-t*1.2,mix(6.2,3.6,ss(0,3,t)),12);TR.look(q,TR.off(1.5,0,0,4),46);`) },
  d4: { time: 'sunset', sky: 'dry', len: 2.6, pre: 2, set: drift('haruna', 4, 19.7, 40, `L.Cam.view=1;L.Cam.seatY=0;L.Cam.seatP=.13;L.Car.camera(dt);`) },
  // ---- every track
  m1: { time: 'noon', sky: 'dry', len: 1.8, pre: 2.5, set: drift('ebisu', 4, 14.2, 30, `TR.look(TR.off(5.6,2.2,-.05,6),p,48);`) },
  m2: { time: 'noon', sky: 'dry', len: 1.8, pre: 2.5, set: drift('meihan', 0, 10.0, 30, `TR.look(TR.off(-1.5,-6.5+t,.2,8),TR.off(.4,0,0,2),46);`) },
  m3: { time: 'night', sky: 'rain', len: 1.8, pre: 2.5, set: drift('nikko', 2, 32.7, 50, `TR.look(TR.off(4.2-t*.8,4.6,.25,6),TR.off(-.2,0,0,2),44);`) },
  m4: { time: 'sunset', sky: 'dry', len: 1.8, pre: 2.5, set: drift('tsukuba', 1, 14.9, 30, `TR.look(TR.off(5.4-t*.9,-3.4,.1,6),TR.off(-.3,0,0,2),46);`) },
  m5: { time: 'noon', sky: 'dry', len: 1.8, pre: 2.5, set: drift('iroha', 5, 8.9, 30, `const s=TR.off(0,0,0,14);TR.look(V(s.x+Math.sin(t*.4)*9,s.y+11,s.z+Math.cos(t*.4)*9),p,44);`) },
  m6: { time: 'night', sky: 'dry', len: 1.8, pre: 2.5, set: drift('haruna', 5, 17.0, 40, `TR.look(TR.off(4.4+t*.9,3.0-t*1.3,.0,6),TR.off(-.2,0,0,2),46);`) },
  // ---- two cars, one line
  t1: { time: 'sunset', sky: 'dry', len: 9.8, pre: 2.5, look: 16, set: drift('haruna', 4, 16.6, 40, `const s=TR.off(-2.6,0,0,14),a=mix(.32,3.5,ss(0,10.6,t)),R=mix(7.4,9.2,ss(0,5,t))-1.2*ss(7,9.8,t),h=mix(.2,4.6,ss(1.2,5,t))-2.6*ss(6.5,9.8,t),d=TR.at(TR.on,TR.t,14).dir;const q=V(s.x+Math.sin(d+a)*R,s.y+h,s.z+Math.cos(d+a)*R);q.y=Math.max(q.y,TR.floor(q.x,q.y+1,q.z)+.35);TR.look(q,TR.off(-2.8,0,.1,4),50);`, `TR.rival(0,'a',-.38);`) },
  // the same take heard from the second car: only its sound is used
  t1b: { time: 'sunset', sky: 'dry', len: 9.8, pre: 2.5, look: 1, set: drift('haruna', 4, 16.6 - .38, 40, `const s=TR.off(-2.6,0,0,14),a=mix(.32,3.5,ss(0,10.6,t)),R=mix(10.4,6.2,ss(0,9,t)),d=TR.at(TR.on,TR.t,14).dir;TR.look(V(s.x+Math.sin(d+a)*R,s.y+2,s.z+Math.cos(d+a)*R),p,50);`).replace("TR.play('a'", "TR.runs.a.car=0;TR.car(0);TR.play('a'") },
  // the game's own mechanical sounds, a second and a half apart, for the cuts
  fx: { time: 'noon', sky: 'dry', len: 15, pre: 2, look: 1, set: `const q=L.Tracks.by.ebisu.pad;TR.hold(4,q.x,q.z,q.a+.6,{y:q.y,off:1});TR.lens=()=>TR.round(.7,3,.3,[.3,0,.06],40);const N=L.Snd,p=()=>L.Car.iPos,S=[()=>N.carDoor(p()),()=>N.lock(p(),0),()=>N.lock(p(),1),()=>N.lock(p(),2),()=>N.fire(p()),()=>N.shift(true,1),()=>N.blowoff(1),()=>N.pop(p(),1),()=>N.thud(p(),1)];let k=0;TR.tick=t=>{if(k<S.length&&t>=.5+k*1.5)S[k++]();};` },
  // ---- quiet again
  e1: { time: 'night', sky: 'rain', len: 7, pre: 2, set: `TR.hold(0,-104,60,.35,{off:0});TR.lens=()=>{const t=TR.lt;TR.round(2.75+t*.02,5+t*.55,.25+t*.28,[0,0,.2+t*.12],38)};` },
};
// pictures of each car for previews/cars: day and lamps on, all round, and from the driver's seat
export const VIEWS = { front: [.62, 4.7, .28], rear: [2.55, 4.8, .32], side: [1.57, 5.4, .1], nose: [0, 5, .1], tail: [3.14, 5, .15], off: [-.75, 4.9, 1.5] };
for (let n = 0; n < 6; n++) for (const [k, time, sky] of [['day', 'noon', 'dry'], ['lamps', 'night', 'rain']]) {
  const at = time === 'noon' ? `const q=L.Tracks.by.ebisu.pad;TR.hold(${n},q.x,q.z,q.a+.6,{y:q.y,lamps:false});` : `TR.hold(${n},-206,4,-1.57);TR.near=16;`;
  shots[`c${n}_${k}`] = { time, sky, len: .1, pre: 3, set: at + `const W=Object.values(${JSON.stringify(VIEWS)});TR.lens=()=>{const v=W[Math.max(0,Math.min(5,Math.round(TR.lt*60)))];TR.round(v[0],v[1],v[2],[0,0,.05],40);};` };
  if (k === 'day') shots[`c${n}_seat`] = { time, sky, len: .1, pre: 3, set: at + `TR.lens=dt=>{L.Cam.view=1;L.Cam.seatY=0;L.Cam.seatP=.10;L.Car.S.seq=9;L.Car.S.fit=1;L.Car.camera(dt||.016);};` };
}
// ---------- Project Lucid: the dream itself ----------
// the dreamer somewhere, led by the film: heading, walking 0..1, on foot, in the air or in the water
const put = (x, y, z, yaw, o = {}) => `{const P=L.P;if(P.mode==='drive')L.Car.S.active=false;P.mode='${o.m || 'walk'}';P.pos.set(${x},${y},${z});P.prev.copy(P.pos);P.vel.set(0,0,0);L.Cam.yaw=P.yaw=P.pyaw=${yaw};L.Cam.pitch=${o.pitch || 0};L.Cam.out=true;L.Dreamer.snap();L.Dream.rain.on=false;L.Dream.rain.t=99;L.Dream.rain.s.fill(0);L.Game.pilot=()=>{const I=L.I,t=TR.lt;I.mx=0;I.my=${o.my ?? 0};I.shift=${o.sh ? 'true' : 'false'};I.jump=false;};}`;
const up = `L.Dream.rain.force=1;`, me = `const P=L.P,q=L.U.uFocus.value;`;
const free = lens => `TR.free();TR.lens=dt=>{const t=TR.lt;${me}${lens}};`;
const live = (out, view = 0) => `L.Game.state='play';L.Cam.out=${out};L.Cam.view=${view};L.Cam.focus.set(0,-9999,0);`;
const DR = { time: 'dream', sky: 'dream' }, gate = id => `const G=L.GATE.L.find(e=>e.id==='${id}').A,gx=G.p.x,gz=G.p.z,gs=Math.sin(G.yaw),gc=Math.cos(G.yaw);`;
Object.assign(shots, {
  g01: { ...DR, len: 4.4, pre: 5, set: up + put(-204, 4.1, 4.2, -1.57, { my: '.42' }) + `TR.near=5;` + free(`TR.look(V(q.x+4.6-t*.28,q.y+.55+t*.10,q.z+.75-t*.10),V(q.x-3,q.y+1.75,q.z-.1),46);`) },
  g02: { ...DR, len: 4, pre: 6.5, set: up + `L.Signs.noon.force=1;TR.near=22;` + put(-190, 4.1, 3, -1.57) + free(`const k=ss(.9,3.4,t);TR.look(V(-213.4-t*.22,5.1+.45*k,2.6),V(-217.6-k*14,mix(3.1,6.6,k),2.4),mix(54,48,k));`) },
  g03: { ...DR, len: 2.8, pre: 3, set: put(-154.45, 4.2, -184.75, 3.14) + `let k=0;TR.tick=t=>{if(!k&&t>-.35){k=1;L.Game.touch();}};` + free(`const c=L.Signs.can.L[0].p,y=Math.max(5.0,Math.min(c.y,7.6));TR.look(V(-152.65,mix(5.05,5.3,ss(0,2.6,t)),-183.55),V(-154.3,mix(5.05,y,.75),-185.6),44);`) },
  g04: { ...DR, len: 3.4, pre: 11, set: up + `L.Signs.still.force=1;` + put(-216.5, 4.1, 6.6, -1.2) + `TR.near=4;` + free(`TR.look(V(-209.4-t*.75,5.35+t*.05,2.2+t*.55),V(-219,5.4,3.8),44);`) },
  g05: { ...DR, len: 3.4, pre: 8, set: put(-290, 4.1, -78, 0, { my: 't<2.0?.6:0' }) + `L.Signs.two.force=1;TR.near=11;` + free(`TR.look(V(q.x+.62,q.y+1.62,q.z-2.4),V(q.x-.25,q.y+1.25,q.z+7),40);`) },
  g06: { ...DR, len: 5, pre: 2, set: put(-222, 60, 3.4, -1.57) + `L.P.pos.y=60;let k=0;TR.near=6;TR.tick=t=>{if(!k){L.P.pos.y=48;L.P.prev.y=48;L.P.vel.set(0,0,0);if(t>-2.35)k=1;}};` + free(`const k=ss(1.5,4.8,t);TR.look(V(mix(-213.2,-209.6,k),mix(4.55,6.3,k),mix(4.9,4.5,k)),V(-223,mix(5.5,Math.max(5.6,Math.min(q.y+1.3,15)),1-k),3.3),50);`) },
  g07: { ...DR, len: 6, pre: 3, set: put(-214, 33, -9.5, -1.57, { m: 'fly' }) + `for(const [k,f] of [['want',()=>1],['v',()=>ss(-.2,4.6,TR.lt)]])Object.defineProperty(L.Dream.fold,k,{get:f,set(){}});` + free(`TR.look(V(q.x+5.4+t*.35,q.y+.9-t*.12,q.z+1.5),V(q.x-10,q.y+mix(-.6,4.4,ss(.6,5,t)),q.z-1),60);`) },
  g08: { ...DR, len: 5, pre: 8, set: put(-300, 4.1, 60, 0) + `L.U.uMem.value[4]=1;Object.assign(L.Signs.whale,{on:true,x:-262,y:50,z:112,yaw:Math.PI,k:0,age:0});` + free(`const w=L.Signs.whale;TR.look(V(w.x+31-t*1.1,(w.py||50)-3-t*.5,w.z-15+t*2.2),V(w.x-1,(w.py||50)-1.4,w.z-1.5),58);`) },
  g09: { ...DR, len: 3.6, pre: 7.5, set: put(-290, 4.1, 0, 0) + `Object.assign(L.Signs.whale,{on:true,x:-290,y:34,z:84,yaw:Math.PI,k:0,age:0});` + free(`const w=L.Signs.whale;TR.look(V(-290.4,5.0,-22+t*.4),V(w.x*.3-290*.7,(w.py||34)*.9,w.z-4),66);`) },
  g10: { ...DR, len: 3.4, pre: 7, set: put(-290, 4.1, -88, 0, { my: '.5' }) + free(`TR.look(V(q.x+.5,q.y+.40,q.z-4.6+t*.2),V(q.x+.05,q.y+.55,q.z+2),38);`) },
  g11: { ...DR, len: 4, pre: 3, set: (() => `const D=L.GATE.D[0].A;` + put(-48.6, 3.3, 9.5, 1.5708, { my: 't>.1?.95:0' }) + live(false))() },
  g12: { ...DR, len: 3.2, pre: 3, set: put(-49.6, 3.3, 9.8, 1.5708) + free(`TR.look(V(-54.6+t*.3,4.95,3.6+t*.3),V(-46,4.3,9.2),44);`) },
  g13: { ...DR, len: 3.6, pre: 4, set: put(470, -21, 52, 3.5, { m: 'swim', my: '.75', pitch: -.12 }) + free(`TR.look(V(q.x+1.5-t*.35,q.y+.9,q.z+2.7),V(q.x-1.4,q.y-.5,q.z-7),54);`) },
  g14: { ...DR, len: 3.6, pre: 4, set: put(520, 446, -118, 2.4, { m: 'fly', my: '.35' }) + free(`TR.look(V(q.x-3.2,q.y+1.0+t*.2,q.z+4.2),V(q.x+7,q.y+1.2,q.z-8),58);`) },
  g15: { ...DR, len: 4.4, pre: 4, set: up + put(-196.5, 4.1, -312, 3.1, { my: '.5' }) + free(`const k=ss(-.5,4.6,t);TR.look(V(mix(-206,-190,k),mix(5.2,5.9,k),mix(-302,-306.5,k)),V(mix(-198,-192,k),7.3,-336),62);`) },
  g16: { ...DR, len: 3.4, pre: 2, set: gate('iroha') + up + put(-226.6, 4.1, -322, 2.9, { my: 't>1.3?0:.5' }) + free(`TR.look(V(gx+gs*(17-t*1.1)+2.4,5.3,gz+gc*(17-t*1.1)),V(gx-.4,7.0,gz),46);`) },
  g17: { ...DR, len: 4.4, pre: .8, set: `TR.free();` + gate('ebisu') + `L.store.s.assist='sport';const pi=Pilot(L.Tracks.by.ebisu,{vmax:21});SetCar(0,gx+gs*44,4.05,gz+gc*44,G.yaw+Math.PI);L.Car.vel.set(-gs*21,0,-gc*21);L.Cam.yaw=G.yaw+Math.PI;L.Cam.pitch=-.10;L.Game.pilot=()=>{const I=L.I;I.analog=true;if(L.Gates.passed){pi();return;}I.steer=0;I.thr=.45;I.brk=0;};` + live(true) },
  g18: { ...DR, len: 3.4, pre: .8, set: `TR.free();` + gate('iroha') + `L.store.s.assist='sport';const pi=Pilot(L.Tracks.by.iroha,{vmax:21});SetCar(1,gx+gs*36,4.05,gz+gc*36,G.yaw+Math.PI);L.Car.vel.set(-gs*17,0,-gc*17);L.Cam.yaw=G.yaw+Math.PI;L.Game.pilot=()=>{const I=L.I;I.analog=true;if(L.Gates.passed){pi();return;}I.steer=0;I.thr=.35;};` + live(true, 1) },
  g19: { ...DR, len: 9, pre: 9, set: put(-206, 33, -6, -1.57, { m: 'fly' }) + `L.U.uMem.value[4]=1;for(const [k,f] of [['want',()=>1],['v',()=>1]])Object.defineProperty(L.Dream.fold,k,{get:f,set(){}});Object.assign(L.Signs.whale,{on:true,x:-250,y:32.5,z:88,yaw:Math.PI,k:0,age:0});` + free(`TR.look(V(q.x+6.2+t*.42,q.y+.7+t*.10,q.z+.4),V(q.x-10,q.y+5.4,q.z),58);`) },
});
// ---------- the second film: the shop, the night meet, the levers, the two gates, the Hourglass ----------
const K0 = 'const kx=-141,kz=-17;', meetUp = `L.Meet.start();{const T0=performance.now();while((L.Meet.wait.size||!L.Meet.shapes.size)&&performance.now()-T0<25000)await new Promise(r=>setTimeout(r,120));}`;
const lever = (n, a = 2.6) => ({ ...DR, time: 'noon', len: 1.6, pre: 3, set: `TR.hold(${n},-137.5,-2.2,${a},{hands:1});TR.near=20;let k=0;TR.tick=t=>{const S=L.Car.S;if(!k&&t>.55){k=1;S.gear=3;L.Snd.shift(true,1);}if(t>-.05&&t<1.25)S.shiftT=.2;};TR.lens=()=>{const t=TR.lt;TR.seat([-.03+t*.03,-.10+t*.015,-.12-t*.04],.60,38,.52);};` });
const swing = `const sw=(a,b,t0,t1)=>mix(a,b,ss(t0,t1,TR.lt));`;
Object.assign(shots, {
  k00: { ...DR, len: 4, pre: 3, set: put(-214, 4.1, 3.4, -1.57) + `for(const [k,f] of [['want',()=>1],['v',()=>ss(-1.2,3.0,TR.lt)]])Object.defineProperty(L.Dream.fold,k,{get:f,set(){}});` + free(`TR.look(V(q.x+3.3-t*.18,q.y+.45,q.z+1.0-t*.1),V(q.x-14,q.y+mix(6,13,ss(-.5,3,t)),q.z-.6),68);`) },
  k00b: { ...DR, len: 4, pre: 3, set: put(-214, 62, 3.4, -1.57, { m: 'fly', my: '.6' }) + `for(const [k,f] of [['want',()=>1],['v',()=>ss(-1.2,3.0,TR.lt)]])Object.defineProperty(L.Dream.fold,k,{get:f,set(){}});` + free(`TR.look(V(q.x+3.0-t*.1,q.y+.5+t*.12,q.z+1.3),V(q.x-14,q.y+mix(-4,3,ss(-.5,3,t)),q.z-.6),64);`) },
  k01: { time: 'night', sky: 'rain', len: 6.4, pre: 4, set: put(-141.2, 4.1, -.4, 3.14, { my: 't>.2?.36:0' }) + 'TR.near=34;' + free(`${swing}TR.look(V(sw(-134.2,-137.6,-1,6.4),sw(4.32,5.7,0,6.4),sw(8.4,3.6,-1,6.6)),V(sw(-139.5,-140.4,0,6),sw(6.0,5.9,0,6),-13),40);`) },
  k02: { time: 'night', sky: 'rain', len: 3.6, pre: 3, set: put(-137.2, 4.16, -7.2, 1.0) + live(false) + `L.Hand.inv.length=0;L.Hand.cur=0;L.Hand.pick(L.Hand.add('coffee',1,{hot:true}),true);let k=0;TR.tick=t=>{L.P.yaw=L.P.pyaw=L.Cam.yaw=.9-t*.05;L.Cam.pitch=-.02+t*.01;if(!k&&t>.75){k=1;L.press('fire');}};` },
  k03: { ...DR, len: 4, pre: 4, set: put(-292, 40, -300, 0, { m: 'fly', my: '1', sh: 1 }) + free(`TR.look(V(q.x+1.7-t*.3,q.y+1.5-t*.1,q.z-4.2),V(q.x-1,q.y-2.2,q.z+20),60);`) },
  k04: { ...DR, len: 5.4, pre: 4, set: put(-126, 4.1, -330, 0) + meetUp + free(`${swing}TR.look(V(sw(-131.6,-130.2,-1,5.4),sw(4.55,7.4,.6,5.4),sw(-262.5,-259.5,-1,5.6)),V(sw(-135.6,-134.6,0,5),sw(4.7,4.3,0,5),sw(-278,-284,0,5)),sw(30,33,0,5));`) },
  k05: { ...DR, len: 3.2, pre: 4, set: put(-126, 4.1, -330, 0) + meetUp + free(`TR.look(V(-131.0,4.62,-307+t*2.3),V(-134.6,4.72,-301.5+t*2.3),36);`) },
  k05b: { ...DR, len: 3.2, pre: 4, set: put(-126, 4.1, -330, 0) + meetUp + free(`TR.look(V(-120.2,4.55,-280-t*2.3),V(-116.8,4.75,-285.2-t*2.3),36);`) },
  k05c: { ...DR, len: 3.2, pre: 4, set: put(-126, 4.1, -330, 0) + meetUp + free(`TR.look(V(-132.9,4.55,-272.5-t*2.2),V(-136.0,4.72,-277.4-t*2.2),40);`) },
  k05d: { ...DR, len: 3.2, pre: 4, set: put(-126, 4.1, -330, 0) + meetUp + free(`TR.look(V(-118.5,4.6,-303+t*2.2),V(-115.4,4.75,-298.0+t*2.2),40);`) },
  k05e: { ...DR, len: 3.6, pre: 4, set: put(-126, 4.1, -330, 0) + meetUp + free(`TR.look(V(-129.6,6.5-t*.15,-268-t*2.4),V(-136.4,4.5,-276-t*2.4),40);`) },
  k05f: { ...DR, len: 3.6, pre: 4, set: put(-126, 4.1, -330, 0) + meetUp + free(`TR.look(V(-122.6+t*.4,4.42,-291.5+t*.5),V(-115.4,4.95,-287),34);`) },
  k06: lever(0), k06b: lever(3), k06c: lever(5), k06d: lever(4),
  k07: { time: 'night', sky: 'rain', len: 3, pre: 1.5, set: `TR.car(1);TR.line('a',1,[[-178,-330],[-178,-200]],17,5,{v0:17});TR.play('a',2.05-TR.pre);TR.lens=dt=>{const t=TR.lt,c=TR.at(TR.on,TR.t),p=c.p;TR.look(V(-178+1.9-t*.35,mix(4.75,5.3,ss(0,3,t)),p.z-6.2-t*.3),V(-178,mix(5.6,6.2,ss(0,3,t)),-252),46);};` },
  k11: { time: 'night', sky: 'rain', len: 3, pre: 1.5, set: `TR.car(3);TR.line('a',3,[[-226,-330],[-226,-200]],17,5,{v0:17});TR.play('a',2.05-TR.pre);TR.lens=dt=>{const t=TR.lt,c=TR.at(TR.on,TR.t),p=c.p;TR.look(V(-226-2.3+t*.4,mix(4.6,5.2,ss(0,3,t)),p.z-5.8-t*.3),V(-226,mix(5.7,6.3,ss(0,3,t)),-252),46);};` },
  k08: { time: 'night', sky: 'rain', len: 3.4, pre: 3, set: put(-202, 4.1, -261, 0, { my: '.62' }) + free(`TR.look(V(-202.9+t*.15,5.15,q.z-3.3),V(-202,6.2,-252),40);`) },
  k09: { time: 'sunset', sky: 'dry', len: 14.5, pre: 4, set: put(-46, 3.4, 26, 1.5708, { my: 't<2.4?.34:0' }) + free(`${swing}TR.look(V(q.x-7.6+t*.16,q.y+1.35+t*.10,q.z+.9-t*.06),V(q.x+12,q.y+sw(1.9,3.3,2,9.5),q.z-.2-sw(4.4,5.4,0,10)),42);`) },
  k10: { time: 'sunset', sky: 'dry', len: 6, pre: 4, set: put(-141.2, 4.1, 1.2, 3.14) + free(`TR.look(V(-137.6-t*.2,5.0+t*.06,8.6),V(-140.6,5.9,-13),40);`) },
  u1: { ...DR, len: 6, pre: 3, look: 10, set: `L.Dust.S.mode='team';L.Dust.enter(true);const c=L.camera,um=c.updateMatrixWorld;let k=0,busy=0;TR.tick=t=>{if(!k&&t>.35){k=1;L.Dust.turnNow();}};c.updateMatrixWorld=function(f){if(!busy){busy=1;const t=TR.lt,a=.7+t*.05,R=104-t*3;c.up.set(0,1,0);c.position.set(300+Math.sin(a)*R,72+t*1.2,Math.cos(a)*R);c.lookAt(300,76,0);c.fov=46;c.updateProjectionMatrix();busy=0;}return um.call(this,f);};` },
  // flowers: a rifle that shoots blossom, somebody going in petals
  f02: { ...DR, len: 4, pre: 6, look: 12, set: `L.Dust.S.mode='team';L.Dust.enter(true);document.getElementById('dplay').click();const Q=[[-1.5,4.6],[.3,5.6],[1.9,5]];let U=null,A=0,B=null;L.Game.pilot=()=>{const m=L.Dust.me,I=L.I,t=TR.lt,c=L.camera.position;m.hp=100;m.shield=9;I.mouse=0;I.fire=false;if(!U){if(t<-1.2)return;U=L.Dust.units.filter(u=>!u.me&&u.alive&&u.team!==m.team).slice(0,3);{const v=new L.THREE.Vector3(),d=new L.THREE.Vector3(),e=new L.THREE.Vector3();let bs=0;for(let i=0;i<90;i++){L.Sands.at(L.Sands.any(-1),v);e.copy(v);e.y+=1.5;for(let a=0;a<6.28;a+=.35){let c=99;for(const o of [-.32,-.16,0,.16,.32]){for(const h of [0,-1.1]){e.y=v.y+1.5+h;d.set(Math.sin(a+o),0,Math.cos(a+o));const q=L.Guns.cast(e,d,30);c=Math.min(c,q?q.t:30);}}if(c>bs){bs=c;A=a;B=v.clone();}}}}m.p.copy(B);L.Cam.yaw=A;L.Cam.pitch=-.02;}U.forEach((u,i)=>{if(u.off)return;if(!u.alive){u.off=1;return;}const [s,f]=Q[i];u.p.set(B.x+Math.sin(A)*f-Math.cos(A)*s,B.y,B.z+Math.cos(A)*f+Math.sin(A)*s);u.shield=0;u.hp=Math.min(u.hp,95);});const T=U.find(u=>!u.off);if(!T||t<0)return;const dx=T.p.x-c.x,dz=T.p.z-c.z,dy=T.p.y+1.25-c.y,w=Math.atan2(dx,dz)-L.Cam.yaw,a=Math.atan2(Math.sin(w),Math.cos(w));L.Cam.yaw+=a*.13;L.Cam.pitch+=(Math.atan2(dy,Math.hypot(dx,dz))-L.Cam.pitch)*.13;I.fire=t>.35&&Math.abs(a)<.05;};` },
  f03: { ...DR, len: 4, pre: 6, look: 12, set: `L.Dust.S.mode='team';L.Dust.enter(true);document.getElementById('dplay').click();let W=null,o=null,k=0;L.Game.pilot=()=>{if(L.Arms.id)L.Arms.equip(null,true);L.Dust.me.hp=100;L.Dust.me.shield=9;};const c=L.camera,um=c.updateMatrixWorld;let busy=0;TR.tick=t=>{if(!W&&t>-.5){W=L.Dust.units.filter(u=>u.alive&&!u.me)[2];}if(W&&!k&&t>1){k=1;o=W.p.clone();o.yaw=W.yaw;W.shield=0;L.Dust.hurt(W,900,L.Dust.me,'kestrel',false);}};c.updateMatrixWorld=function(f){if(!busy&&W){busy=1;const t=TR.lt,p=o||W.p,y=(o?o.yaw:W.yaw)+.6-t*.06,d=2.7-t*.12;c.up.set(0,1,0);c.position.set(p.x+Math.sin(y)*d,p.y+1.6,p.z+Math.cos(y)*d);c.lookAt(p.x,p.y+1.2,p.z);c.fov=46;c.updateProjectionMatrix();busy=0;}return um.call(this,f);};` },
  u2: { ...DR, len: 4, pre: 7, look: 10, set: `L.Dust.S.mode='team';L.Dust.enter(true);document.getElementById('dplay').click();` + dustRun() },
  u3: { ...DR, len: 5, pre: 9, look: 10, set: `L.Dust.S.mode='team';L.Dust.enter(true);document.getElementById('dplay').click();` + dustRun() + `let k=0;TR.tick=t=>{if(!k&&t>0){k=1;L.Dust.turnNow();}};` },
});
// a walk through the glass: the runner follows the paths the others use, looks where it goes, and never meets anyone at close range
function dustRun() { return `let wp=null;L.Game.pilot=()=>{const m=L.Dust.me,I=L.I;I.mouse=0;m.hp=100;if(!m.alive||L.Dust.turn)return;I.keys.delete('KeyW');I.keys.delete('ShiftLeft');if(!wp||wp.i>=wp.p.length){const w=L.Sands.way(L.Sands.node(m.p.x,m.p.y,m.p.z),L.Sands.any(-1),3);wp=w?{p:w,i:1}:null;}if(wp){const v=L.Sands.at(wp.p[wp.i],new L.THREE.Vector3()),dx=v.x-m.p.x,dz=v.z-m.p.z;if(Math.hypot(dx,dz)<.6)wp.i++;const a=Math.atan2(dx,dz)-L.Cam.yaw;L.Cam.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*.045;L.Cam.pitch+=(.02-L.Cam.pitch)*.05;I.keys.add('KeyW');I.keys.add('ShiftLeft');}};`; }
// ---------- the third film: half a minute that shows all of it. n.. = new pictures ----------
// the city folding by the film's own clock: a at the first frame, b after sec seconds
const foldTo = (a, b, sec) => `for(const [k,f] of [['want',()=>1],['v',()=>mix(${a},${b},ss(-.6,${sec},TR.lt))]])Object.defineProperty(L.Dream.fold,k,{get:f,set(){}});`;
// the whale kept beside whoever flies: right, up, ahead
const whaleBy = (x, y, z, yaw = 0) => `L.U.uMem.value[4]=1;TR.tick=()=>{const w=L.Signs.whale,q=L.P.pos;Object.assign(w,{on:true,k:1,x:q.x+${x},y:q.y+${y}-Math.sin(w.age*.11)*5,z:q.z+${z},yaw:${yaw}});};L.Signs.whale.age=0;`;
Object.assign(shots, {
  // the opening: a car on an evening street that climbs into the sky
  n01: { time: 'sunset', sky: 'dry', len: 2.8, pre: 3, set: `TR.car(2);TR.line('a',2,[[-110,3.4],[-420,3.4]],11,14,{v0:11});TR.play('a',9.4-TR.pre);` + up + foldTo(.62, 1, 2.4) + `TR.near=13;TR.lens=dt=>{const t=TR.lt,p=TR.at(TR.on,TR.t,6).p;TR.look(V(p.x+6.0-t*.4,p.y+.7+t*.05,p.z+1.5-t*.35),V(p.x-14,p.y+mix(6.1,7.0,ss(0,2.6,t)),p.z-.2),84);};` },
  // coffee from the shop, and rain that falls upward
  n02: { ...DR, len: 2.6, pre: 3, set: up + put(-139.4, 4.1, -5.9, 3.0) + live(false) + `L.Hand.inv.length=0;L.Hand.cur=0;L.Hand.pick(L.Hand.add('coffee',1,{hot:true}),true);let k=0;TR.tick=t=>{L.P.yaw=L.P.pyaw=L.Cam.yaw=3.02+t*.06;L.Cam.pitch=.09+t*.02;if(k<1&&t>-1.2){k=1;L.press('fire');}if(k<2&&t>1.2){k=2;L.press('fire');}};` },
  // over the endless city beside the whale
  n03: { ...DR, len: 3.6, pre: 4, set: put(-292, 44, -300, 0, { m: 'fly', my: '1', sh: 1 }) + whaleBy(15, 8.6, 18) + free(`TR.look(V(q.x-1.1+t*.2,q.y+.95-t*.05,q.z-3.1),V(q.x+3.6,q.y+2.0,q.z+18),66);`) },
  // through the lone door on the beach, in one shot
  n05: { ...DR, len: 4, pre: 3, look: 40, set: put(-49.0, 3.3, 9.5, 1.5708, { my: 't>.1?.95:0' }) + live(true) },
  // lamps in the neon street
  n07: { ...DR, len: 2.2, pre: 3, set: `TR.hold(0,-206,4,-1.57,{lamps:false});TR.near=12;let k=0;TR.tick=t=>{if(!k&&t>.32){k=1;L.Car.S.lamps=true;}};TR.lens=()=>{const t=TR.lt;TR.round(.50-t*.10,3.15-t*.12,.10,[1.15,.22,.13],35)};` },
  // through a dream gate, out on a track and into a drift, in one shot
  n09: { ...DR, len: 5.2, pre: .8, look: 14, set: `TR.free();` + gate('ebisu') + `L.store.s.assist='sport';const pi=DriftPilot(L.Tracks.by.ebisu,{vmax:28,...${JSON.stringify(best.ebisu)}});SetCar(2,gx+gs*40,4.05,gz+gc*40,G.yaw+Math.PI);L.Car.vel.set(-gs*22,0,-gc*22);L.Cam.yaw=G.yaw+Math.PI;L.Cam.pitch=-.10;L.Game.pilot=()=>{const I=L.I;I.analog=true;if(L.Gates.passed){pi(1/60);return;}I.steer=0;I.thr=.5;I.brk=0;};` + live(true) },
  n10: { time: 'noon', sky: 'dry', len: 3.2, pre: 2.5, look: 10, set: drift('ebisu', 2, 13.0, 30, `TR.look(TR.off(5.4-t*.5,2.6-t*.3,-.05+t*.1,6),TR.off(-.3,0,0,2),48);`, `TR.rival(5,'a',-.42);`) },
  // the last door: somebody goes in, and it stays open
  n16: { time: 'sunset', sky: 'dry', len: 6.4, pre: 4, set: put(-51.0, 3.3, 9.5, 1.5708, { my: 't>-1&&L.P.pos.x<-43.9?.55:0' }) + `TR.tick=t=>{L.Dreamer.see(L.P.pos.x>-44.05?0:1);};` + free(`const k=ss(-.5,6.9,t);TR.look(V(mix(-52.2,-48.4,k),mix(4.35,4.45,k),mix(7.0,7.9,k)),V(-44,mix(4.75,4.6,k),mix(7.3,7.95,k)),46);`) },
  // more of the game's own sounds, two and a half seconds apart
  fx2: { time: 'noon', sky: 'dry', len: 23, pre: 2, look: 1, set: `const q=L.Tracks.by.ebisu.pad;TR.hold(2,q.x,q.z,q.a+.6,{y:q.y,off:1});TR.lens=()=>TR.round(.7,3,.3,[.3,0,.06],40);const N=L.Snd,p=()=>L.Car.iPos,S=[()=>N.arrive(p()),()=>N.splash(p(),1),()=>N.whoosh(p(),2.4),()=>N.boom(p(),.8),()=>N.glassTurn(),()=>N.moved(),()=>N.shift(true,1),()=>N.thud(p(),1.2),()=>N.cap()];let k=0;TR.tick=t=>{if(k<S.length&&t>=.5+k*2.5)S[k++]();};` },
  // the other lone door, in town: down to the shop on the sea bed (a test of the lens at a doorway)
  n05b: { ...DR, len: 4, pre: 3, look: 24, set: `const D=L.GATE.D[1].A,sx=Math.sin(D.yaw),sz=Math.cos(D.yaw);` + put('D.p.x+sx*3', 4.1, 'D.p.z+sz*3', 'D.yaw+Math.PI', { my: 't>-.5?.8:0' }) + live(true) },
});
