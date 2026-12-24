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
