// Joins src/ into the single deliverable, index.html.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(dir, 'src');
const parts = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort();
let js = parts.map(f => `// ======== ${f.replace(/^\d+-|\.js$/g, '')} ========\n` + fs.readFileSync(path.join(src, f), 'utf8').trim() + (+f.slice(0, 2) > 34 && +f.slice(0, 2) < 66 ? '\nawait breathe();' : '')).join('\n\n'); // a phone gets a breath after each part of the world
// Your own badge pictures (assets/badges/<car>/<slot>.png) travel inside index.html, so they also show when the file is opened by double click. Untouched placeholders are left out.
const bdir = path.join(dir, 'assets/badges'), own = {}, sum = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
if (fs.existsSync(bdir)) { const known = JSON.parse(fs.readFileSync(path.join(bdir, 'placeholders.json'), 'utf8')); for (const c of fs.readdirSync(bdir)) { const d = path.join(bdir, c); if (fs.statSync(d).isDirectory()) for (const f of fs.readdirSync(d)) if (f.endsWith('.png') && known[`${c}/${f}`] !== sum(path.join(d, f))) own[`${c}/${f.slice(0, -4)}`] = 'data:image/png;base64,' + fs.readFileSync(path.join(d, f)).toString('base64'); } }
js = js.replace('/*__BADGES__*/{}', () => JSON.stringify(own)); if (Object.keys(own).length) console.log('own badges:', Object.keys(own).join(', '));
const html = fs.readFileSync(path.join(src, 'shell.html'), 'utf8').replace('/*__GAME__*/', () => js);
fs.writeFileSync(path.join(dir, 'index.html'), html);
fs.writeFileSync(process.argv[2] || '/dev/null', js);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB,', html.split('\n').length, 'lines');
