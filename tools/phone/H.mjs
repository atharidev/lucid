// run(fn,{q:'?debug',w,h,mobile,dpr}) : one headless Chrome per run, own server
import { room, mind } from '../../../site-zero/tools/chrome.mjs'; // waits for free memory, stops if it runs low
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const ROOT=process.cwd(), wait=ms=>new Promise(r=>setTimeout(r,ms));
export async function run(fn,{q='?debug',w=1280,h=720,mobile=false,dpr=1,init=''}={}){
  const srv=http.createServer((rq,s)=>{const p=path.join(process.env.ROOT||ROOT,decodeURIComponent(rq.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(p,(e,d)=>{if(e){s.statusCode=404;return s.end();}if(process.env.COI){s.setHeader('Cross-Origin-Opener-Policy','same-origin');s.setHeader('Cross-Origin-Embedder-Policy','require-corp');}s.setHeader('content-type',{'.html':'text/html','.js':'text/javascript','.png':'image/png'}[path.extname(p)]||'application/octet-stream');s.end(d);});}).listen(0,'127.0.0.1');await new Promise(r=>srv.once('listening',r));
  const port=srv.address().port,PORT=9500+Math.floor(Math.random()*400),DIR='/private/tmp/claude-501/s/060401846421/scratchpad/n/prof'+PORT;
  await room(); const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+DIR,'--use-angle=metal','--enable-gpu','--no-first-run',...(process.env.EXPOSE?['--js-flags=--expose-gc']:[]),'--enable-precise-memory-info','--mute-audio','--autoplay-policy=no-user-gesture-required',`--window-size=${w},${h}`,'about:blank'],{stdio:'ignore'}); mind(ch);
  const errs=[];try{
  for(let i=0;i<80;i++){try{await(await fetch(`http://127.0.0.1:${PORT}/json`)).json();break;}catch{await wait(150);}}
  const T=await(await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`,{method:'PUT'})).json(),ws=new WebSocket(T.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let n=0;const pend=new Map();
  let snapCb=null;ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.method==='HeapProfiler.addHeapSnapshotChunk'){snapCb?.(d.params.chunk);return;}if(d.id){pend.get(d.id)?.(d);pend.delete(d.id);}else if(d.method==='Runtime.exceptionThrown'){const t=(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text).slice(0,600);errs.push(t);if(errs.length<6)console.log('EXC',t);}else if(d.method==='Runtime.consoleAPICalled'&&/error|warning/.test(d.params.type)){const t=d.params.args.map(a=>a.value||a.description||'').join(' ').slice(0,900);errs.push(t);if(errs.length<6)console.log('CON',t);}};
  const snap=async()=>{const parts=[];snapCb=c=>parts.push(c);await cmd('HeapProfiler.enable');await cmd('HeapProfiler.collectGarbage');await cmd('HeapProfiler.takeHeapSnapshot',{reportProgress:false});snapCb=null;return parts.join('');};const cmd=(method,params={})=>new Promise(r=>{const i=++n;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}));});
  const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:typeof e==='function'?`(${e})()`:e,awaitPromise:true,returnByValue:true,replMode:true});if(r.result?.exceptionDetails)return 'ERR '+(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text);return r.result?.result?.value;};
  await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dpr,mobile});if(mobile){await cmd('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await cmd('Emulation.setEmitTouchEventsForMouse',{enabled:false});}
  if(init)await cmd('Page.addScriptToEvaluateOnNewDocument',{source:init});
  await cmd('Page.navigate',{url:`http://127.0.0.1:${port}/${q}`});
  const ready=async()=>{for(let i=0;i<300;i++){if(await ev('!!(window.L&&L.ready)')===true)return true;await wait(200);}console.log('NOT READY',errs);return false;};
  const shot=async(name,o={})=>{const r=await cmd('Page.captureScreenshot',{format:'jpeg',quality:86,...o});fs.writeFileSync(path.resolve(name),Buffer.from(r.result.data,'base64'));};
  const touch=(type,pts)=>cmd('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id=0])=>({x,y,id}))});
  const key=async(code,down=true)=>cmd('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key:code.replace('Key','').toLowerCase()});
  const ok=q.includes('debug')?await ready():(await wait(6000),true); if(ok)await fn({ev,shot,wait,touch,key,cmd,errs,snap});
  }finally{ch.kill();srv.close();await wait(300);fs.rmSync(DIR,{recursive:true,force:true});}
  console.log('errors:',errs.length);return errs;}
export { wait };
