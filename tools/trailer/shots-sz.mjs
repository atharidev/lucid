// shots taken inside Site Zero, staged by sz-lib.js
const base = (map, o, set) => ({ page: `play.html?go&map=${map}&mode=warm&seed=${o.sd || 4}&quality=high`, noqa: 1, cv: '#view', k: 1.5, ready: '!!window.SZ?.G&&SZ.G.sc.ready&&SZ.G.my.alive', begin: `await import('/sitezero/shots-lib.js');`, go: `window.READY===1`, settle: 300, ...o, set: `D.clear();${set}` });
const foe = (i, x, z, yaw, o = '{}') => `D.put(D.foes[${i}],${x},${z},${yaw},${o});`, mate = (i, x, z, yaw, o = '{}') => `D.put(D.mates[${i}],${x},${z},${yaw},${o});`;
export const sites = {
  // five walk out of the neon rain, slowly
  z01: base('lantern', { len: 3.6, pre: 1.2, look: 8 }, `const N=['anvil','heron','mill','swift','meridian'];[[24.3,-14],[23.1,-15.2],[25.5,-15.4],[22.2,-16.8],[26.3,-17]].forEach((q,i)=>{const p=i<4?D.mates[i]:D.me;D.put(p,q[0],q[1],Math.PI,{gun:N[i],f:1,btn:4});});D.seen=1;window.SPEED=()=>.62;
    D.cam=t=>{const b=D.mates[0].b;D.view(24.0+t*.10,.36+t*.04,b.z+5.6-t*.35,24.2,1.28,b.z-1,40);};`),
  // run, corner, three shots
  z02: base('lantern', { len: 3.4, pre: 1.4, look: 10 }, `D.put(D.me,24,-23,Math.PI,{gun:'heron',way:[[24,-10],[24.4,1]],turn:6});${foe(0, 22.4, -5.4, 0, "{gun:'anvil',s:.35,hp:115}")}${foe(1, 25.6, 1.5, 0, "{gun:'anvil',hp:115}")}${foe(2, 25.8, -3.2, 0, "{gun:'anvil',s:-.35,hp:115}")}
    D.play=(t,c)=>{D.press=0;const T=[[.35,1.15,0],[1.3,1.95,2],[2.1,3.1,1]].find(q=>t>q[0]&&t<q[1]);D.lock=!!T;if(T&&D.foes[T[2]].alive){c.f=t<.8?.9:.2;const ok=D.aim(D.foes[T[2]],1.42,15);if(ok&&t>T[0]+.18)D.press=8;}};`),
  // shoulder to shoulder in the market, the lens circling
  z03: base('lantern', { len: 3.2, pre: 1.2, look: 8 }, `D.put(D.me,-2,-34,0,{});${mate(0, -8.6, 3.2, -1.2, "{gun:'anvil'}")}${mate(1, -9.6, 5.4, -1.3, "{gun:'mill'}")}${foe(0, 8.4, 1.2, 1.4, "{gun:'heron',hp:400}")}${foe(1, 8.8, -2.4, 1.4, "{gun:'swift',hp:400}")}
    const A=D.mates[0],E=D.foes[0],w=D.who;w.get(A).at=E;w.get(D.mates[1]).at=D.foes[1];w.get(A).btn=t=>t>.2&&t<1.5||t>1.9&&t<3?8:0;w.get(D.mates[1]).btn=t=>t>.5?8:0;w.get(E).at=A;w.get(E).off=.09;w.get(D.foes[1]).at=A;w.get(D.foes[1]).off=-.12;w.get(E).btn=t=>t>.9&&t<1.7?8:0;w.get(D.foes[1]).btn=t=>t>1.6?8:0;window.SPEED=t=>D.mix(1,.35,D.ss(.6,1,t))+D.mix(0,.65,D.ss(2,2.4,t));
    D.cam=t=>D.view(-5.6-t*.25,1.25+t*.06,1.2+t*.75,-9.3,1.38,4.3,46);`),
  // along the quay, the bay behind them, and something bursts
  z04: base('saltreach', { len: 3.2, pre: 1.4, look: 8 }, `D.put(D.me,40,30,0,{});[[-6.5,-31],[-8.6,-30],[-10.6,-31.4],[-12.6,-30.2]].forEach((q,i)=>D.put(D.mates[i],q[0],q[1],-Math.PI/2,{gun:['heron','anvil','swift','gale'][i],way:[[30,q[1]]],turn:4}));let k=0;D.play=t=>{if(!k&&t>1.0){k=1;const b=D.mates[3].b;D.toss('burr',b.x-1.5,0,b.z+2.4);}if(k<2&&t>1.9){k=2;const b=D.mates[2].b;D.toss('burr',b.x-2.4,0,b.z+1.6);}};D.safe=new Set(D.mates);window.SPEED=t=>D.mix(1,.4,D.ss(.95,1.15,t))+D.mix(0,.6,D.ss(1.7,1.9,t));
    D.cam=t=>{const b=D.mates[0].b,s=D.shake(t*8,.02+.10*Math.exp(-Math.max(0,t-1)*3)*(t>1));D.view(b.x+3.6,1.5+s[1],-34.1+s[0],b.x-2.4,1.2+s[2],b.z+.4,48);};`),
  // one breath, one shot
  z05: base('highline', { len: 3.2, pre: 1.2, look: 10 }, `D.put(D.me,31.5,46.2,Math.PI/2+.05,{gun:'meridian'});${foe(0, -13, 45.4, -1.2, "{gun:'heron',hp:90,s:.35,btn:4}")}D.play=(t,c)=>{D.press=0;D.aim(D.foes[0],1.5,t<.9?3.2:9);if(t>-.4&&t<-.3)D.press=16;if(t>.55&&t<.65)D.press=16;if(t>1.6&&t<1.7)D.press=8;};`),
  // fire in the wheelhouse
  z06: base('highline', { len: 3, pre: 1.8, look: 8 }, `D.put(D.me,30,46,0,{});[[-17.4,-2.4],[-18.7,-.9],[-16.3,-.7]].forEach((q,i)=>D.put(D.mates[i],q[0],q[1],0,{y:3,gun:['mill','anvil','swift'][i],f:1,btn:4}));D.safe=new Set(D.mates);let k=0;D.play=t=>{if(!k&&t>-1.2){k=1;D.toss('kindle',-18.8,3,1.6);D.toss('kindle',-15.6,3,1.9);}};window.SPEED=()=>.6;
    D.cam=t=>{const b=D.mates[0].b;D.view(b.x+.6-t*.1,3.5+t*.05,b.z-4.4,b.x,4.45,b.z+2,40);};`),
  // three in two seconds
  z09: base('saltreach', { len: 3.4, pre: 1.2, look: 10 }, `D.put(D.me,-2,-31.6,-Math.PI/2,{gun:'anvil',f:.55});${foe(0, 16, -32.7, 1.6, "{gun:'heron',s:.3,hp:110}")}${foe(1, 21, -28.2, 1.6, "{gun:'heron',s:-.35,hp:110}")}${foe(2, 24, -32.4, 1.6, "{gun:'swift',s:.25,hp:110}")}
    for(const i of [0,1,2]){D.who.get(D.foes[i]).at=D.me;D.who.get(D.foes[i]).off=.05*(i-1)||.045;D.who.get(D.foes[i]).btn=t=>t>.1+i*.5&&(t*2.2+i*.3)%1<.6?8:0;}let e=null,n=0;D.play=(t,c)=>{D.press=0;if(!e||!e.alive){if(e&&!n)n=t+.12;if(!e||t>n){e=D.foes.slice(0,3).find(f=>f.alive);n=0;}}D.lock=1;if(e&&e.alive){const ok=D.aim(e,1.35,8);if(ok&&t>.25)D.press=8;}};`),
  // out of the smoke
  z07: base('lantern', { len: 3, pre: 2, look: 8 }, `D.put(D.me,24,-30,0,{});[[-11.2,-28.5],[-12.4,-29.9],[-13.2,-27.8]].forEach((q,i)=>D.put(D.mates[i],q[0],q[1],-Math.PI/2,{gun:['mill','anvil','heron'][i],f:1,btn:4}));let k=0;D.play=t=>{if(!k&&t>-1.9){k=1;D.toss('haze',-10.5,0,-28.8);}};window.SPEED=t=>.7;
    D.cam=t=>D.view(-.4-t*.15,.75+t*.06,-29.8+t*.1,-9,1.4,-28.6,36);`),
  // the piece in the hands
  z10: base('lantern', { len: 2.6, pre: 1.4, look: 10 }, `D.put(D.me,24,-14,Math.PI,{gun:'anvil'});let k=0;D.play=t=>{if(!k&&t>-.3){k=1;D.G.hands.act('look');}D.I.yaw=Math.PI-.1+t*.05;D.I.pitch=-.02;};`),
  // the three places
  z21a: base('saltreach', { len: 2.4, pre: 1, look: 3 }, `D.put(D.me,38,-16,0,{});D.cam=t=>D.see(4,t,2.4);`),
  z21b: base('saltreach', { len: 2.4, pre: 1, look: 3 }, `D.put(D.me,38,-16,0,{});D.cam=t=>D.see(3,t,2.4);`),
  z21c: base('saltreach', { len: 2.4, pre: 1, look: 3 }, `D.put(D.me,38,-16,0,{});D.cam=t=>D.see(0,t,2.4);`),
  z22a: base('highline', { len: 2.4, pre: 1, look: 3 }, `D.put(D.me,0,-31,0,{});D.cam=t=>D.see(1,t,2.4);`),
  z22b: base('highline', { len: 2.4, pre: 1, look: 3 }, `D.put(D.me,0,-31,0,{});D.cam=t=>D.see(2,t,2.4);`),
  z22c: base('highline', { len: 2.4, pre: 1, look: 3 }, `D.put(D.me,0,-31,0,{});D.cam=t=>D.see(3,t,2.4);`),
  z23a: base('lantern', { len: 2.4, pre: 1, look: 3 }, `D.put(D.me,12,-30,0,{});D.cam=t=>D.see(5,t,2.4);`),
  z23b: base('lantern', { len: 2.4, pre: 1, look: 3 }, `D.put(D.me,12,-30,0,{});D.cam=t=>D.see(3,t,2.4);`),
  z23c: base('lantern', { len: 2.4, pre: 1, look: 3 }, `D.put(D.me,12,-30,0,{});D.cam=t=>D.see(2,t,2.4);`),
  // one flower too many: somebody goes in petals, slowly
  z31: base('saltreach', { len: 4, pre: 1.4, look: 12 }, `D.put(D.me,4,-31.6,-Math.PI/2,{gun:'anvil'});${foe(0, 13, -31.6, 1.57, "{gun:'heron',hp:60}")}D.play=(t,c)=>{D.press=0;D.aim(D.foes[0],1.25,14);if(t>.7&&D.foes[0].alive)D.press=8;};window.SPEED=t=>D.mix(1,.34,D.ss(.7,.95,t));D.cam=t=>D.view(10.6+t*.12,1.55,-29.9-t*.08,13,1.25,-31.6,46);`),
  // a rose in the hand
  z32: base('lantern', { len: 3, pre: 1.4, look: 10 }, `D.put(D.me,24,-20,Math.PI,{gun:'anvil',way:[[24,-8]],f:1,btn:4});D.play=t=>{D.me.cur=3;D.press=t>1.5&&t<1.6?8:0;};`),
  // a posy goes off at their feet and the yard is a garden
  z33: base('saltreach', { len: 3.4, pre: 1.2, look: 10 }, `D.put(D.me,38,-16,0,{});${foe(0, 13, -31.2, 1.4, "{gun:'heron',hp:30}")}${foe(1, 14.6, -30, 1.7, "{gun:'anvil',hp:30}")}${foe(2, 14.8, -32.4, 1.5, "{gun:'swift',hp:30}")}let k=0;D.play=t=>{if(!k&&t>.5){k=1;D.toss('burr',13.8,0,-31.1);}};window.SPEED=t=>D.mix(1,.4,D.ss(.55,.75,t));D.cam=t=>D.view(8.6+t*.2,1.5,-29.6,13.8,1.2,-31.2,50);`),
};
