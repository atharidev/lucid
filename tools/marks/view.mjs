// A sheet of drawings to look at: node tools/marks/view.mjs out.jpg "<js that draws on q, W, H>" [W H]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { open } from '../../../site-zero/tools/chrome.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), [out, js, W = 1500, H = 1000] = process.argv.slice(2), src = ['marks.js', 'cars.js'].filter(f => fs.existsSync(path.join(here, f))).map(f => fs.readFileSync(path.join(here, f), 'utf8')).join('\n');
const c = await open(), p = await c.page('about:blank', { w: 400, h: 300 }); await new Promise(r => setTimeout(r, 300));
const u = await p.ev(`(()=>{${src}\nconst e=document.createElement('canvas');e.width=${W};e.height=${H};const q=e.getContext('2d'),W=${W},H=${H};q.fillStyle='#6b7078';q.fillRect(0,0,W,H);${js}\nreturn e.toDataURL('image/jpeg',.9)})()`);
if (!String(u).startsWith('data:')) console.log(u); else fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await c.close(); process.exit();
