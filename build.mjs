// Joins src/ into the single deliverable, index.html.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(dir, 'src');
const parts = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort();
let js = parts.map(f => `// ======== ${f.replace(/^\d+-|\.js$/g, '')} ========\n` + fs.readFileSync(path.join(src, f), 'utf8').trim() + (+f.slice(0, 2) > 34 && +f.slice(0, 2) < 66 ? '\nawait breathe();' : '')).join('\n\n'); // a phone gets a breath after each part of the world
// Your own badge pictures (assets/badges/<car>/<slot>.png) are packed into assets/badges/own.js, so they also show when index.html is opened by double click. Untouched placeholders are left out.
const bdir = path.join(dir, 'assets/badges'), own = {}, sum = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
if (fs.existsSync(bdir)) { const known = JSON.parse(fs.readFileSync(path.join(bdir, 'placeholders.json'), 'utf8')); for (const c of fs.readdirSync(bdir)) { const d = path.join(bdir, c); if (fs.statSync(d).isDirectory()) for (const f of fs.readdirSync(d)) if (f.endsWith('.png') && known[`${c}/${f}`] !== sum(path.join(d, f))) own[`${c}/${f.slice(0, -4)}`] = 'data:image/png;base64,' + fs.readFileSync(path.join(d, f)).toString('base64'); } }
js = js.replace('/*__BADGES__*/0', () => Object.keys(own).length ? '1' : '0'); { const f = path.join(bdir, 'own.js'); if (Object.keys(own).length) fs.writeFileSync(f, '// written by build.mjs\nwindow.LUCID_BADGES = ' + JSON.stringify(own) + ';\n'); else fs.rmSync(f, { force: true }); } if (Object.keys(own).length) console.log('own badges:', Object.keys(own).join(', '));
const html = fs.readFileSync(path.join(src, 'shell.html'), 'utf8').replace('/*__GAME__*/', () => js);
fs.writeFileSync(path.join(dir, 'index.html'), html);
fs.writeFileSync(process.argv[2] || '/dev/null', js);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB,', html.split('\n').length, 'lines');

// The second half of the gate for pages of their own (phones): the other games load it as /twist.js
fs.writeFileSync(path.join(dir, 'twist.js'), `// Made by lucid/build.mjs from lucid/src/62-twist.js. Do not edit here.
(() => {
${fs.readFileSync(path.join(src, '62-twist.js'), 'utf8').trim()}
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
`);
