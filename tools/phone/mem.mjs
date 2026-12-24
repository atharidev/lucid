import fs from 'fs';import {run} from './H.mjs';
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const init=`Object.defineProperty(navigator,'userAgent',{get:()=>${JSON.stringify(UA)}});Object.defineProperty(navigator,'platform',{get:()=>'iPhone'});`+(process.env.SAVE?`localStorage.setItem('lucid.v1',${JSON.stringify(process.env.SAVE)});`:'')+fs.readFileSync('gpu.js','utf8');
let peakJS=0,peakAll=0,log=[],stop=false;
await run(async({ev,wait,shot,cmd,errs})=>{
 const heap=async()=>{const r=(await cmd('Runtime.getHeapUsage')).result||{};return ((r.usedSize||0)+(r.backingStorageSize||0))/1048576;};
 const say=async(name)=>{const g=await ev('__gpu.say()'),j=await heap();await cmd('HeapProfiler.collectGarbage');const h=await heap();const r=(await cmd('Runtime.getHeapUsage')).result;console.log(name.padEnd(12),'gpu tex/rb/buf/peak',g.join('/'),'| js',j.toFixed(0),'after gc',h.toFixed(0),'(arrays',(r.backingStorageSize/1048576||0).toFixed(0)+')','| fps',(await ev('L.fps')||0).toFixed(0));};
 console.log('Q',await ev('JSON.stringify(L.Q)'),'peak at',await ev('__gpu.pt+" ms "+__gpu.pk'));await wait(1500);
 await say('start');console.log(await ev('__gpu.top(34)'));await shot('ph0.jpg');
 const to=async(n,js,ms=5000)=>{await ev('__gpu.reset();0');await ev(js+';0');await wait(ms);await say(n);await shot('ph_'+n+'.jpg');};
 const at=(x,y,z,a)=>`{const P=L.P;P.mode='walk';P.pos.set(${x},${y},${z});P.prev.copy(P.pos);P.vel.set(0,0,0);L.Cam.yaw=P.yaw=P.pyaw=${a}}`;
 await to('gates',at(-196.5,4.1,-312,3.1));await to('gamegates',at(-190,4.1,-275,0));await to('meet',at(-126,4.1,-300,0));await to('beach',at(-40,3.4,10,1.57));await to('space',at(557,447,-138,3.1));await to('town',at(-135,4.1,3,3.1));
 for(const id of ['ebisu','haruna'])await to(id,`{const s=L.GATE.L.find(e=>e.id==='${id}').B;const P=L.P;P.pos.copy(s.p);P.prev.copy(P.pos)}`);
 await to('dust',`L.Dust.S.mode='team';L.Dust.enter(true);document.getElementById('dplay').click()`,9000);await to('back',`L.Dust.leave()`,4000);
 console.log(errs.slice(0,3));
},{w:393,h:659,dpr:3,mobile:true,init});
